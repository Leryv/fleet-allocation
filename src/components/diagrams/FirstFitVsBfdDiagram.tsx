import type { DiagramMeta } from '../../types/domain';
import { DiagramFigure } from './DiagramFigure';

interface FirstFitVsBfdDiagramProps {
  meta: DiagramMeta;
}

export function FirstFitVsBfdDiagram({ meta }: FirstFitVsBfdDiagramProps) {
  return (
    <DiagramFigure meta={meta}>
      <svg
        viewBox="0 0 820 220"
        role="img"
        aria-labelledby="compare-diagram-title"
        className="w-full min-w-[620px] max-w-full"
      >
        <title id="compare-diagram-title">{meta.title}</title>
        <defs>
          <marker
            id="cmp-muted"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-muted)" />
          </marker>
          <marker
            id="cmp-accent"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
          </marker>
        </defs>

        {/* FIRST_FIT Lane */}
        <rect x="10" y="12" width="800" height="90" rx="8" fill="var(--surface-muted)" stroke="var(--border)" />
        <text x="26" y="34" fill="var(--text-muted)" fontSize="12" fontWeight="600">
          FIRST_FIT (Baseline — Arrival Order)
        </text>
        <rect x="26" y="44" width="160" height="44" rx="6" fill="var(--surface)" stroke="var(--border)" />
        <text x="106" y="70" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="600">Input Order Sequence</text>
        <line x1="186" y1="66" x2="226" y2="66" stroke="var(--text-muted)" strokeWidth="2" markerEnd="url(#cmp-muted)" />
        <rect x="228" y="44" width="210" height="44" rx="6" fill="var(--surface)" stroke="var(--border)" />
        <text x="333" y="70" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="600">First Feasible Vehicle</text>
        <line x1="438" y1="66" x2="478" y2="66" stroke="var(--text-muted)" strokeWidth="2" markerEnd="url(#cmp-muted)" />
        <rect x="480" y="44" width="310" height="44" rx="6" fill="var(--surface)" stroke="var(--border)" />
        <text x="635" y="70" textAnchor="middle" fill="var(--text-muted)" fontSize="12">Final Allocation (no sorting or swaps)</text>

        {/* VSO-BFD Lane */}
        <rect x="10" y="118" width="800" height="90" rx="8" fill="var(--surface-muted)" stroke="var(--accent)" strokeWidth="1.5" />
        <text x="26" y="140" fill="var(--accent)" fontSize="12" fontWeight="600">
          VSO-AWARE BFD + LOCAL SEARCH
        </text>
        <rect x="26" y="150" width="175" height="44" rx="6" fill="var(--surface)" stroke="var(--border)" />
        <text x="113" y="176" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="600">Partition &amp; Sort ↓</text>
        <line x1="201" y1="172" x2="233" y2="172" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#cmp-accent)" />
        <rect x="235" y="150" width="185" height="44" rx="6" fill="var(--surface)" stroke="var(--accent)" />
        <text x="327" y="176" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="600">Best-Fit VSO Placement</text>
        <line x1="420" y1="172" x2="452" y2="172" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#cmp-accent)" />
        <rect x="454" y="150" width="165" height="44" rx="6" fill="var(--surface)" stroke="var(--accent)" />
        <text x="536" y="176" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="600">Relocate &amp; Swap</text>
        <line x1="619" y1="172" x2="651" y2="172" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#cmp-accent)" />
        <rect x="653" y="150" width="137" height="44" rx="6" fill="var(--surface)" stroke="var(--border)" />
        <text x="721" y="176" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="600">Validated Trips</text>
      </svg>
    </DiagramFigure>
  );
}
