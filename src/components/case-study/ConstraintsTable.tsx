import type {
  ConstraintDefinition,
  UtilizationClass,
  UtilizationRuleRow,
} from '../../types/domain';

interface ConstraintsTableProps {
  constraints: ConstraintDefinition[];
  utilizationRules: UtilizationRuleRow[];
  formulaText: string;
}

function classBadgeTone(classification: UtilizationClass): string {
  switch (classification) {
    case 'PERFECT':
      return 'badge-success';
    case 'OPTIMAL':
      return 'badge-info';
    case 'MODERATE':
      return 'badge-warning';
    case 'LOW':
      return 'badge-neutral';
    case 'OVER_CAPACITY':
      return 'badge-danger';
  }
}

export function ConstraintsTable({
  constraints,
  utilizationRules,
  formulaText,
}: ConstraintsTableProps) {
  return (
    <div className="space-y-6">
      <div className="overflow-x-auto rounded-lg border border-border bg-surface">
        <table className="w-full min-w-[520px] border-collapse text-left text-sm">
          <caption className="border-b border-border bg-surface-muted px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
            Seven Allocation Constraints Enforced by canAssignOrderToTrip()
          </caption>
          <thead className="bg-surface-muted/60 text-xs uppercase tracking-wide text-text-muted">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-semibold">#</th>
              <th scope="col" className="px-4 py-2.5 font-semibold">Constraint</th>
              <th scope="col" className="px-4 py-2.5 font-semibold">Plain-language rule</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {constraints.map((c) => (
              <tr key={c.key}>
                <td className="px-4 py-2.5 font-mono text-xs text-text-muted">{c.number}</td>
                <td className="px-4 py-2.5 font-semibold text-text">{c.name}</td>
                <td className="px-4 py-2.5 text-text-muted">{c.explanation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-border bg-surface p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          VSO Formula (Bottleneck Ratio)
        </p>
        <p className="mt-2 overflow-x-auto rounded-md border border-border bg-surface-muted px-3.5 py-2.5 font-mono text-sm font-semibold text-text">
          {formulaText}
        </p>

        <div className="mt-4 overflow-x-auto rounded-md border border-border">
          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
            <caption className="sr-only">VSO utilization classification thresholds</caption>
            <thead className="bg-surface-muted text-xs uppercase tracking-wide text-text-muted">
              <tr>
                <th scope="col" className="px-3.5 py-2 font-semibold">Class</th>
                <th scope="col" className="px-3.5 py-2 font-semibold">Threshold</th>
                <th scope="col" className="px-3.5 py-2 font-semibold">Meaning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {utilizationRules.map((row) => (
                <tr key={row.classification}>
                  <td className="px-3.5 py-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${classBadgeTone(row.classification)}`}
                    >
                      {row.classification}
                    </span>
                  </td>
                  <td className="px-3.5 py-2 font-mono text-xs text-text">{row.rule}</td>
                  <td className="px-3.5 py-2 text-text-muted">{row.interpretation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
