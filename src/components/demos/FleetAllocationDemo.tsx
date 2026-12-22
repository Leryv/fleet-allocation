import { useMemo } from 'react';
import { runFirstFit, runVsoBfd } from '../../lib/allocation';
import { useAppSelector } from '../../store';
import { AllocationToolbar } from './AllocationToolbar';
import { OrdersEditorPanel } from './OrdersEditorPanel';
import { StrategyComparisonPanel } from './StrategyComparisonPanel';

interface FleetAllocationDemoProps {
  simulationDisclaimer: string;
  illustrativeDisclaimer: string;
}

export function FleetAllocationDemo({
  simulationDisclaimer,
  illustrativeDisclaimer,
}: FleetAllocationDemoProps) {
  const orders = useAppSelector((s) => s.allocation.orders);
  const vehicles = useAppSelector((s) => s.allocation.vehicles);

  const firstFitResult = useMemo(
    () => runFirstFit(orders, vehicles),
    [orders, vehicles],
  );
  const vsoBfdResult = useMemo(
    () => runVsoBfd(orders, vehicles),
    [orders, vehicles],
  );

  return (
    <div className="space-y-6">
      <AllocationToolbar
        simulationDisclaimer={simulationDisclaimer}
        illustrativeDisclaimer={illustrativeDisclaimer}
      />

      <StrategyComparisonPanel firstFit={firstFitResult} vsoBfd={vsoBfdResult} />

      <OrdersEditorPanel />
    </div>
  );
}
