// Cloud saves: Google sign-in and one Firestore document per player
// (`realmguard/{uid}` = { save, version, updated }), so the campaign follows
// you between computers. Firebase loads lazily (on sign-in, or at start-up
// if you were signed in before).
//
// localStorage stays the source of truth while playing; every change to the
// save is pushed, debounced. On sign-in and start-up we reconcile with the
// cloud copy, asking the player only when both sides changed.

import { create } from 'zustand';
import type { User } from 'firebase/auth';
import { getSaveDoc, hasProgress, importSaveDoc, normalize, onSaveChange, SAVE_VERSION, summarize, type SaveDoc } from '@/store/saveStore';
import { readJson, writeJson } from '@/store/storage';
import { FIREBASE_CONFIG, SAVE_COLLECTION } from './firebaseConfig';

export type CloudStatus = 'off' | 'connecting' | 'syncing' | 'synced' | 'error';

interface CloudState {
  status: CloudStatus;
  user: { name: string; email: string; photo: string | null } | null;
  error: string | null;
  lastSyncedAt: number;
}

interface CloudMeta {
  enabled: boolean;
  uid: string | null;
  lastSyncedAt: number;
}

const META_KEY = 'cloud';
const PUSH_DEBOUNCE_MS = 2500;
const readMeta = () => readJson<CloudMeta>(META_KEY, { enabled: false, uid: null, lastSyncedAt: 0 });

export const useCloud = create<CloudState>(() => ({ status: 'off', user: null, error: null, lastSyncedAt: readMeta().lastSyncedAt }));

type Summary = ReturnType<typeof summarize>;
export type ConflictResolver = (local: Summary, remote: Summary) => Promise<'local' | 'remote'>;
let resolveConflict: ConflictResolver = async () => 'local';

type Fb = {
  auth: import('firebase/auth').Auth;
  db: import('firebase/firestore/lite').Firestore;
  authMod: typeof import('firebase/auth');
  fsMod: typeof import('firebase/firestore/lite');
};

let fb: Promise<Fb> | null = null;
let user: User | null = null;
let pushTimer: ReturnType<typeof setTimeout> | null = null;

function loadFirebase(): Promise<Fb> {
  if (!fb) {
    fb = (async () => {
      const [{ initializeApp, getApps }, authMod, fsMod] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore/lite')]);
      const app = getApps()[0] ?? initializeApp(FIREBASE_CONFIG);
      return { auth: authMod.getAuth(app), db: fsMod.getFirestore(app), authMod, fsMod };
    })();
    fb.catch(() => {
      fb = null;
    });
  }
  return fb;
}

function setMeta(meta: CloudMeta): void {
  writeJson(META_KEY, meta);
  useCloud.setState({ lastSyncedAt: meta.lastSyncedAt });
}

function setUser(u: User | null): void {
  user = u;
  useCloud.setState({ user: u ? { name: u.displayName ?? 'Signed in', email: u.email ?? '', photo: u.photoURL } : null });
}

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

export function initCloud({ onConflict }: { onConflict?: ConflictResolver } = {}): void {
  if (onConflict) resolveConflict = onConflict;
  onSaveChange((_d, touched) => {
    if (touched) schedulePush();
  });
  if (!readMeta().enabled) return;
  useCloud.setState({ status: 'connecting' });
  void (async () => {
    try {
      const { auth, authMod } = await loadFirebase();
      const u = await new Promise<User | null>((resolve) => {
        const stop = authMod.onAuthStateChanged(auth, (x) => {
          stop();
          resolve(x);
        });
      });
      if (!u) {
        setMeta({ ...readMeta(), enabled: false });
        useCloud.setState({ status: 'off' });
        return;
      }
      setUser(u);
      await reconcile();
    } catch (err) {
      console.warn('[cloud] restore failed', err);
      useCloud.setState({ status: 'error', error: message(err) });
    }
  })();
}

export async function signIn(): Promise<void> {
  useCloud.setState({ status: 'connecting', error: null });
  try {
    const { auth, authMod } = await loadFirebase();
    const cred = await authMod.signInWithPopup(auth, new authMod.GoogleAuthProvider());
    setUser(cred.user);
    await reconcile();
  } catch (err) {
    const code = (err as { code?: string })?.code ?? '';
    const closed = code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request';
    useCloud.setState({ status: user ? 'synced' : 'off', error: closed ? null : friendlyAuthError(code, err) });
  }
}

export async function signOut(): Promise<void> {
  if (fb) {
    const { auth, authMod } = await fb;
    await authMod.signOut(auth);
  }
  setUser(null);
  if (pushTimer) clearTimeout(pushTimer);
  setMeta({ enabled: false, uid: null, lastSyncedAt: 0 });
  useCloud.setState({ status: 'off', error: null });
}

function friendlyAuthError(code: string, err: unknown): string {
  if (code === 'auth/unauthorized-domain') return `Sign-in isn't enabled for ${location.hostname} yet. Add it under Firebase Console → Authentication → Settings → Authorized domains.`;
  if (code === 'auth/popup-blocked') return 'Your browser blocked the sign-in popup. Allow popups for this site and try again.';
  if (code === 'auth/operation-not-allowed') return 'Google sign-in is disabled in the Firebase project.';
  if (code === 'permission-denied' || /permission/i.test(message(err))) return 'The cloud refused the save (Firestore rules not deployed yet?).';
  return message(err);
}

async function reconcile(): Promise<void> {
  if (!user) return;
  useCloud.setState({ status: 'syncing' });
  try {
    const { db, fsMod } = await loadFirebase();
    const uid = user.uid;
    const snap = await fsMod.getDoc(fsMod.doc(db, SAVE_COLLECTION, uid));
    const remote = snap.exists() ? (snap.data() as { save: SaveDoc; updated: number }) : null;
    const local = getSaveDoc();
    const meta = readMeta();
    const sameAccount = meta.uid === uid;
    const lastSynced = sameAccount ? meta.lastSyncedAt : 0;

    let action: 'push' | 'pull' | 'none';
    if (!remote) action = 'push';
    else if (!sameAccount) {
      const remoteDoc = normalize(remote.save);
      if (!hasProgress(local)) action = 'pull';
      else if (!hasProgress(remoteDoc)) action = 'push';
      else action = (await resolveConflict(summarize(local), summarize(remoteDoc))) === 'remote' ? 'pull' : 'push';
    } else {
      const localDirty = local.updatedAt > lastSynced;
      const remoteNewer = (remote.updated ?? 0) > lastSynced;
      if (localDirty && remoteNewer) action = (await resolveConflict(summarize(local), summarize(normalize(remote.save)))) === 'remote' ? 'pull' : 'push';
      else if (remoteNewer) action = 'pull';
      else if (localDirty) action = 'push';
      else action = 'none';
    }

    if (action === 'pull' && remote) {
      importSaveDoc(remote.save);
      markSynced(uid, remote.updated);
    } else if (action === 'push') {
      await push();
    } else {
      markSynced(uid, lastSynced);
    }
  } catch (err) {
    useCloud.setState({ status: 'error', error: friendlyAuthError((err as { code?: string })?.code ?? '', err) });
  }
}

function markSynced(uid: string, at: number): void {
  setMeta({ enabled: true, uid, lastSyncedAt: at });
  useCloud.setState({ status: 'synced', error: null });
}

async function push(): Promise<void> {
  if (!user) return;
  const { db, fsMod } = await loadFirebase();
  useCloud.setState({ status: 'syncing' });
  const updated = Date.now();
  // JSON round-trip strips undefined values, which Firestore rejects.
  const save = JSON.parse(JSON.stringify(getSaveDoc())) as SaveDoc;
  await fsMod.setDoc(fsMod.doc(db, SAVE_COLLECTION, user.uid), { save, version: SAVE_VERSION, updated });
  markSynced(user.uid, updated);
}

function schedulePush(): void {
  if (!user || !readMeta().enabled) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushTimer = null;
    push().catch((err) => {
      console.warn('[cloud] push failed', err);
      useCloud.setState({ status: 'error', error: friendlyAuthError((err as { code?: string })?.code ?? '', err) });
    });
  }, PUSH_DEBOUNCE_MS);
}
