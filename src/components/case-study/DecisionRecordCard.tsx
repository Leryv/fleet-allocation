import type { DecisionRecordItem } from '../../types/domain';

interface DecisionRecordCardProps {
  item: DecisionRecordItem;
}

export function DecisionRecordCard({ item }: DecisionRecordCardProps) {
  return (
    <article className="rounded-lg border border-border bg-surface p-5">
      <h3 className="text-lg font-semibold text-text">{item.decision}</h3>
      <dl className="mt-4 space-y-3 text-sm">
        <div>
          <dt className="font-semibold text-text">Context</dt>
          <dd className="mt-0.5 text-text-muted">{item.context}</dd>
        </div>
        <div>
          <dt className="font-semibold text-text">Alternatives considered</dt>
          <dd className="mt-1">
            <ul className="list-disc space-y-1 pl-5 text-text-muted">
              {item.alternatives.map((alt) => (
                <li key={alt}>{alt}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-text">Why</dt>
          <dd className="mt-0.5 text-text-muted">{item.why}</dd>
        </div>
        <div>
          <dt className="font-semibold text-text">Trade-off</dt>
          <dd className="mt-0.5 text-text-muted">{item.tradeOff}</dd>
        </div>
      </dl>
    </article>
  );
}
