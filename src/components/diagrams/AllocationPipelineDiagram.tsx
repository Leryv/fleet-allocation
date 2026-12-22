import type { DiagramMeta } from '../../types/domain';
import { DiagramFigure } from './DiagramFigure';

interface AllocationPipelineDiagramProps {
  meta: DiagramMeta;
}

const STAGES = [
  { label: 'Orders +', sub: 'Vehicles', accent: false },
  { label: 'Origin', sub: 'Partition', accent: false },
  { label: 'Destination', sub: 'Grouping', accent: false },
  { label: 'Sort', sub: 'Decreasing', accent: false },
  { label: 'VSO', sub: 'Best-Fit', accent: true },
  { label: 'Local', sub: 'Search', accent: true },
  { label: 'Validate', sub: '7 Rules', accent: false },
  { label: 'Final', sub: 'Recommend', accent: true },
];

export function AllocationPipelineDiagram({ meta }: AllocationPipelineDiagramProps) {
  return (
    <DiagramFigure meta={meta}>
      <svg
        viewBox="0 0 880 120"
        role="img"
        aria-labelledby="pipeline-diagram-title"
        className="w-full min-w-[660px] max-w-full"
      >
        <title id="pipeline-diagram-title">{meta.title}</title>
        <defs>
          <marker
            id="pipe-arrow"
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

        {STAGES.map((stage, idx) => {
          const x = 10 + idx * 108;
          return (
            <g key={`${stage.label}-${stage.sub}`}>
              <rect
                x={x}
                y={22}
                width={92}
                height={70}
                rx={8}
                fill="var(--surface-muted)"
                stroke={stage.accent ? 'var(--accent)' : 'var(--border)'}
                strokeWidth={stage.accent ? 1.5 : 1}
              />
              <text
                x={x + 46}
                y={52}
                textAnchor="middle"
                fill="var(--text)"
                fontSize="12"
                fontWeight="600"
              >
                {stage.label}
              </text>
              <text
                x={x + 46}
                y={70}
                textAnchor="middle"
                fill={stage.accent ? 'var(--accent)' : 'var(--text-muted)'}
                fontSize="11"
                fontWeight={stage.accent ? '600' : '400'}
              >
                {stage.sub}
              </text>
              {idx < STAGES.length - 1 && (
                <line
                  x1={x + 92}
                  y1={57}
                  x2={x + 106}
                  y2={57}
                  stroke="var(--accent)"
                  strokeWidth="1.8"
                  markerEnd="url(#pipe-arrow)"
                />
              )}
            </g>
          );
        })}
      </svg>
    </DiagramFigure>
  );
}
