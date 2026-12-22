import { Layers, RotateCcw } from 'lucide-react';
import {
  resetAndClearMockData,
  useAppDispatch,
  useAppSelector,
} from '../../store';
import {
  ALLOCATION_PRESETS,
  loadPreset,
  type PresetId,
} from '../../store/allocationSlice';

interface AllocationToolbarProps {
  simulationDisclaimer: string;
  illustrativeDisclaimer: string;
}

const PRESET_ORDER: PresetId[] = [
  'mixed-bottleneck',
  'multi-hub-constraints',
  'tight-capacity-stress',
];

export function AllocationToolbar({
  simulationDisclaimer,
  illustrativeDisclaimer,
}: AllocationToolbarProps) {
  const dispatch = useAppDispatch();
  const activePresetId = useAppSelector((s) => s.allocation.activePresetId);
  const actionNotice = useAppSelector((s) => s.allocation.actionNotice);
  const activePreset = ALLOCATION_PRESETS[activePresetId];

  return (
    <div className="space-y-4">
      <div
        role="note"
        aria-label="Simulation and illustrative data disclaimers"
        className="space-y-1 rounded-lg border border-accent/40 bg-surface-muted px-4 py-3 text-sm text-text"
      >
        <p className="font-medium">{simulationDisclaimer}</p>
        <p className="text-xs text-text-muted">{illustrativeDisclaimer}</p>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text-muted">
            <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Dataset Preset
          </p>
          <div className="flex flex-wrap gap-2">
            {PRESET_ORDER.map((presetId) => {
              const preset = ALLOCATION_PRESETS[presetId];
              const isActive = presetId === activePresetId;
              return (
                <button
                  key={presetId}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => dispatch(loadPreset(presetId))}
                  className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'border-accent bg-accent text-accent-contrast'
                      : 'border-border bg-surface-muted text-text hover:border-accent'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          <p className="max-w-prose text-xs text-text-muted">{activePreset.description}</p>
        </div>

        <button
          type="button"
          onClick={() => resetAndClearMockData(dispatch)}
          className="inline-flex min-h-[38px] items-center justify-center gap-1.5 self-start rounded-md border border-border bg-surface px-3.5 py-2 text-sm font-medium text-text transition-colors hover:bg-surface-muted lg:self-center"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset Mock Data
        </button>
      </div>

      {actionNotice && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-md border border-border bg-surface-muted px-3.5 py-2 text-sm text-text"
        >
          {actionNotice}
        </p>
      )}
    </div>
  );
}
