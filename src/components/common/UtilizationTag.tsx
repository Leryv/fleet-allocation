import { Tag } from 'antd';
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

export function getUtilizationStroke(utilizationClass: UtilizationClass): string {
  switch (utilizationClass) {
    case 'PERFECT':
      return '#16a34a';
    case 'OPTIMAL':
      return '#038fde';
    case 'MODERATE':
      return '#f59e0b';
    case 'LOW':
      return '#64748b';
    case 'OVER_CAPACITY':
      return '#dc2626';
  }
}

export function UtilizationTag({ utilizationClass, label }: UtilizationTagProps) {
  return (
    <Tag
      color={getUtilizationColor(utilizationClass)}
      className="m-0 font-mono text-[11px] font-semibold tracking-wide"
    >
      {label ?? utilizationClass}
    </Tag>
  );
}
