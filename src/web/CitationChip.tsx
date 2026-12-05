// The inline citation an agent reads in three seconds (docs/s7/spec.md, section 5):
// record id, the field the fact came from, the record version, and the plan name in a tooltip.
import type { Citation } from '../shared/contract.js';

export function CitationChip({ citation }: { citation: Citation }) {
  const { recordId, field, version, planName } = citation;
  if (version === null) {
    return (
      <span className="chip unverified" role="note" aria-label={`Unverified source ${recordId}`}>
        ⚠ {recordId} not in catalogue
      </span>
    );
  }
  return (
    <span className="chip" role="note" title={planName} aria-label={`Source ${recordId}, ${field}, version ${version}`}>
      {recordId} · {field} · v{version}
    </span>
  );
}
