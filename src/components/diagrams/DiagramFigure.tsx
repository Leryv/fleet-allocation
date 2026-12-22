import type { ReactNode } from 'react';
import type { DiagramMeta } from '../../types/domain';

interface DiagramFigureProps {
  meta: DiagramMeta;
  children: ReactNode;
}

export function DiagramFigure({ meta, children }: DiagramFigureProps) {
  return (
    <figure className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <div className="mb-3">
        <h3 className="text-base font-semibold text-text">{meta.title}</h3>
      </div>
      <div className="overflow-x-auto pb-1">{children}</div>
      <figcaption className="mt-3 border-t border-border pt-3 text-sm text-text-muted">
        {meta.caption}
      </figcaption>
      <ol className="sr-only">
        {meta.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </figure>
  );
}
