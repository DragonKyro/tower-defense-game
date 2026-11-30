import { lazy, Suspense } from 'react';
import { useFlow } from '@/store/flow';
import { SaveConflict } from './shared/Settings';
import { Title } from './screens/Title';

const CampaignMap = lazy(() => import('./screens/CampaignMap').then((m) => ({ default: m.CampaignMap })));
const Briefing = lazy(() => import('./screens/Briefing').then((m) => ({ default: m.Briefing })));
const BattleScreen = lazy(() => import('./battle/BattleScreen').then((m) => ({ default: m.BattleScreen })));
const Results = lazy(() => import('./screens/Results').then((m) => ({ default: m.Results })));

export function App() {
  const screen = useFlow((s) => s.screen);
  return (
    <div className="app">
      <Suspense fallback={<div className="loading">Lighting the beacons…</div>}>
        {screen === 'title' && <Title />}
        {screen === 'map' && <CampaignMap />}
        {screen === 'briefing' && <Briefing />}
        {screen === 'battle' && <BattleScreen />}
        {screen === 'results' && <Results />}
      </Suspense>
      <SaveConflict />
    </div>
  );
}
