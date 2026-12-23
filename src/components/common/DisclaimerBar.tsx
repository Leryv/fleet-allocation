import { InfoCircleOutlined } from '@ant-design/icons';
import { useAppSelector } from '../../store';
import { translations } from '../../i18n/translations';

interface DisclaimerBarProps {
  compact?: boolean;
}

export function DisclaimerBar({ compact = false }: DisclaimerBarProps) {
  const locale = useAppSelector((s) => s.ui.locale);
  const t = translations[locale].disclaimers;

  if (compact) {
    return (
      <div
        role="note"
        className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs text-text-muted"
      >
        <span className="inline-flex items-center gap-1.5">
          <InfoCircleOutlined style={{ color: 'var(--accent)' }} />
          <span>{t.simulation}</span>
        </span>
        <span className="hidden h-3 w-px bg-border sm:inline-block" aria-hidden="true" />
        <span>{t.illustrative}</span>
      </div>
    );
  }

  return (
    <div
      role="note"
      className="grid gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-xs text-text-muted sm:grid-cols-2"
    >
      <p className="m-0 flex items-start gap-2">
        <InfoCircleOutlined className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
        <span>{t.simulation}</span>
      </p>
      <p className="m-0 flex items-start gap-2 sm:border-l sm:border-border sm:pl-4">
        <InfoCircleOutlined className="mt-0.5 shrink-0" style={{ color: 'var(--amber)' }} />
        <span>{t.illustrative}</span>
      </p>
    </div>
  );
}
