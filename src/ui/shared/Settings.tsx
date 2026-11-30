// Settings modal (volume, story) + the cloud-save chip and conflict prompt.

import { useState } from 'react';
import { create } from 'zustand';
import { signIn, signOut, useCloud } from '@/net/cloud';
import { setPrefs, usePrefs } from '@/store/prefsStore';
import { resetSave } from '@/store/saveStore';

export function CloudChip() {
  const c = useCloud();
  const label =
    c.status === 'off' ? 'Cloud save: off' : c.status === 'connecting' ? 'Connecting…' : c.status === 'syncing' ? 'Saving…' : c.status === 'synced' ? 'Saved to cloud' : 'Cloud error';
  return (
    <div className={`cloud-chip ${c.status}`} title={c.error ?? c.user?.email ?? ''}>
      <span className="dot" />
      {label}
    </div>
  );
}

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const p = usePrefs();
  const c = useCloud();
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="panel modal" onClick={(e) => e.stopPropagation()}>
        <h2>Settings</h2>
        <label className="row">
          Music
          <input type="range" min={0} max={1} step={0.05} value={p.music} onChange={(e) => setPrefs({ music: Number(e.target.value) })} />
        </label>
        <label className="row">
          Sound effects
          <input type="range" min={0} max={1} step={0.05} value={p.sfx} onChange={(e) => setPrefs({ sfx: Number(e.target.value) })} />
        </label>
        <label className="row check">
          <input type="checkbox" checked={p.alwaysStory} onChange={(e) => setPrefs({ alwaysStory: e.target.checked })} />
          Replay level story every time
        </label>
        <h3>Cloud save</h3>
        {c.user ? (
          <div className="cloud-box">
            <div>
              Signed in as <b>{c.user.name}</b>
              <br />
              <small>{c.user.email}</small>
            </div>
            <button className="btn small" onClick={() => void signOut()}>
              Sign out
            </button>
          </div>
        ) : (
          <div className="cloud-box">
            <div>Sign in with Google to keep your campaign on every device.</div>
            <button className="btn small" onClick={() => void signIn()} disabled={c.status === 'connecting'}>
              Sign in
            </button>
          </div>
        )}
        {c.error && <div className="error">{c.error}</div>}
        <h3>Progress</h3>
        {confirmReset ? (
          <button
            className="btn danger"
            onClick={() => {
              resetSave();
              setConfirmReset(false);
            }}
          >
            Erase all progress? Click again to confirm
          </button>
        ) : (
          <button className="btn small" onClick={() => setConfirmReset(true)}>
            Reset campaign…
          </button>
        )}
        <div className="modal-foot">
          <button className="btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

// "Which save?" prompt when the cloud and this device both changed.
interface Ask {
  local: string;
  remote: string;
  resolve: (v: 'local' | 'remote') => void;
}
const useAsk = create<{ ask: Ask | null }>(() => ({ ask: null }));

export function askWhichSave(local: string, remote: string): Promise<'local' | 'remote'> {
  return new Promise((resolve) => useAsk.setState({ ask: { local, remote, resolve } }));
}

export function SaveConflict() {
  const ask = useAsk((s) => s.ask);
  if (!ask) return null;
  const pick = (v: 'local' | 'remote') => {
    ask.resolve(v);
    useAsk.setState({ ask: null });
  };
  return (
    <div className="modal-back">
      <div className="panel modal">
        <h2>Which campaign?</h2>
        <p>This device and your cloud save both have progress.</p>
        <button className="btn" onClick={() => pick('local')}>
          Keep this device · {ask.local}
        </button>
        <button className="btn" onClick={() => pick('remote')}>
          Use cloud save · {ask.remote}
        </button>
      </div>
    </div>
  );
}
