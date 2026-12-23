import { useAppSelector } from '../../store';
import { translations } from '../../i18n/translations';

interface DisclaimerBarProps {
  compact?: boolean;
}

export function DisclaimerBar({ compact = false }: DisclaimerBarProps) {
  const locale = useAppSelector((s) => s.ui.locale);
  const t = translations[locale].disclaimers;

  return (
    <div
      role="note"
      className={`border-l-2 border-accent/75 bg-surface-muted/60 px-3 text-[11px] leading-snug text-text-muted ${
        compact ? 'py-1.5' : 'py-2'
      }`}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
        <span>{t.simulation}</span>
        <span className="hidden h-2.5 w-px bg-border sm:inline-block" aria-hidden="true" />
        <span>{t.illustrative}</span>
      </div>
    </div>
  );
}
