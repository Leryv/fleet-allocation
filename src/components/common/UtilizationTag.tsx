import type { UtilizationClass } from '../../types/domain';

interface UtilizationTagProps {
  utilizationClass: UtilizationClass;
  label?: string;
}

export function getUtilizationColor(utilizationClass: UtilizationClass): string {
  switch (utilizationClass) {
    case 'PERFECT':
      return 'success';
    case 'OPTIMAL':
      return 'processing';
    case 'MODERATE':
      return 'warning';
    case 'LOW':
      return 'default';
    case 'OVER_CAPACITY':
      return 'error';
  }
}

export function getUtilizationBadgeVariant(utilizationClass: UtilizationClass): string {
  switch (utilizationClass) {
    case 'PERFECT':
      return 'wb-badge-success';
    case 'OPTIMAL':
      return 'wb-badge-info';
    case 'MODERATE':
      return 'wb-badge-warning';
    case 'LOW':
      return 'wb-badge-neutral';
    case 'OVER_CAPACITY':
      return 'wb-badge-danger';
  }
}

export function getUtilizationStroke(utilizationClass: UtilizationClass): string {
  switch (utilizationClass) {
    case 'PERFECT':
      return '#16a34a';
    case 'OPTIMAL':
      return '#038fde';
    case 'MODERATE':
      return '#d97706';
    case 'LOW':
      return '#64748b';
    case 'OVER_CAPACITY':
      return '#dc2626';
  }
}

export function UtilizationTag({ utilizationClass, label }: UtilizationTagProps) {
  return (
    <span
      className={`wb-badge font-mono text-[10.5px] font-semibold tracking-wide ${getUtilizationBadgeVariant(
        utilizationClass,
      )}`}
    >
      <span className="wb-badge-dot" aria-hidden="true" />
      {label ?? utilizationClass}
    </span>
  );
}
