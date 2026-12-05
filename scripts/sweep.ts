// npm run sweep: runs validation at several confidence thresholds, so the threshold is chosen from evidence.
import { runValidation } from './validate.js';

console.log('threshold  shown  queued  ungrounded  answered');
for (const t of [0, 0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95]) {
  const { totals: x } = await runValidation({ threshold: t });
  console.log(`${t.toFixed(2).padStart(9)}  ${String(x.shown).padStart(5)}  ${String(x.queued).padStart(6)}  ${String(x.ungrounded).padStart(10)}  ${x.answered}/${x.answerable}`);
}
console.log('\nPick the lowest threshold with 0 ungrounded, then check what it costs in queue size (docs/s7/threshold.md).');
