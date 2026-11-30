// npm run validate — lints every level (spots, roads, waves, story).
import { LEVELS } from '../src/levels';
import { validateLevel } from '../src/game/validate';

let bad = 0;
for (const l of LEVELS) {
  const issues = validateLevel(l);
  bad += issues.length;
  console.log(`${l.id} ${l.name}: ${issues.length ? `${issues.length} issue(s)` : 'ok'} — ${l.spots.length} spots, ${l.waves.length} waves, ${l.paths.length} road(s)`);
  for (const i of issues) console.log(`   - ${i.msg}`);
}
if (bad) {
  console.log(`\n${bad} issue(s).`);
  process.exit(1);
}
console.log('\nAll levels valid.');
