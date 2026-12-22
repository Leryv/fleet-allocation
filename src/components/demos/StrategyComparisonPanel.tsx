import type { AllocationResult, UtilizationClass } from '../../types/domain';

interface StrategyComparisonPanelProps {
  firstFit: AllocationResult;
  vsoBfd: AllocationResult;
}

function formatPct(ratio: number): string {
  return `${(ratio * 100).toFixed(1)}%`;
}

function badgeClass(classification: UtilizationClass): string {
  switch (classification) {
    case 'PERFECT':
      return 'badge-success';
    case 'OPTIMAL':
      return 'badge-info';
    case 'MODERATE':
      return 'badge-warning';
    case 'LOW':
      return 'badge-neutral';
    case 'OVER_CAPACITY':
      return 'badge-danger';
  }
}

function StrategyColumn({
  title,
  subtitle,
  result,
  highlight,
}: {
  title: string;
  subtitle: string;
  result: AllocationResult;
  highlight: boolean;
}) {
  return (
    <section
      aria-label={`${title} allocation result`}
      className={`flex min-w-0 flex-col rounded-lg border bg-surface p-4 ${
        highlight ? 'border-accent/60' : 'border-border'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
        <div>
          <h3 className="font-mono text-sm font-semibold text-text">{title}</h3>
          <p className="text-xs text-text-muted">{subtitle}</p>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
            highlight ? 'badge-info' : 'badge-neutral'
          }`}
        >
          {result.vehiclesUsed} {result.vehiclesUsed === 1 ? 'vehicle' : 'vehicles'}
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
        <div className="rounded-md bg-surface-muted p-2.5">
          <dt className="text-text-muted">Avg VSO</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold text-text">
            {formatPct(result.averageVso)}
          </dd>
        </div>
        <div className="rounded-md bg-surface-muted p-2.5">
          <dt className="text-text-muted">Avg Volume</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold text-text">
            {formatPct(result.averageVolumeRatio)}
          </dd>
        </div>
        <div className="rounded-md bg-surface-muted p-2.5">
          <dt className="text-text-muted">Avg Payload</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold text-text">
            {formatPct(result.averagePayloadRatio)}
          </dd>
        </div>
        <div className="rounded-md bg-surface-muted p-2.5">
          <dt className="text-text-muted">Assigned</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold text-text">
            {result.assignedOrdersCount} orders
          </dd>
        </div>
        <div className="rounded-md bg-surface-muted p-2.5">
          <dt className="text-text-muted">OPT / PERF</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold text-text">
            {result.optimalOrPerfectCount} trips
          </dd>
        </div>
        <div className="rounded-md bg-surface-muted p-2.5">
          <dt className="text-text-muted">LS Moves</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold text-text">
            {result.localSearchMovesApplied}
          </dd>
        </div>
      </dl>

      <div className="mt-4 overflow-x-auto rounded-md border border-border">
        <table className="w-full min-w-[430px] border-collapse text-left text-xs">
          <caption className="sr-only">{title} vehicle allocations</caption>
          <thead className="bg-surface-muted uppercase tracking-wide text-text-muted">
            <tr>
              <th scope="col" className="px-2.5 py-2 font-semibold">Vehicle</th>
              <th scope="col" className="px-2.5 py-2 font-semibold">Orders</th>
              <th scope="col" className="px-2.5 py-2 font-semibold">Vol %</th>
              <th scope="col" className="px-2.5 py-2 font-semibold">Pay %</th>
              <th scope="col" className="px-2.5 py-2 font-semibold">VSO</th>
              <th scope="col" className="px-2.5 py-2 font-semibold">Class</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {result.trips.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-center text-text-muted">
                  No trips allocated.
                </td>
              </tr>
            ) : (
              result.trips.map((trip) => (
                <tr key={`${result.strategy}-${trip.vehicle.id}`}>
                  <td className="px-2.5 py-2">
                    <span className="block font-semibold text-text">{trip.vehicle.name}</span>
                    <span className="font-mono text-[11px] text-text-muted">
                      {trip.origin} · {trip.destinationZone}
                    </span>
                  </td>
                  <td className="px-2.5 py-2 font-mono text-text">
                    {trip.orders.map((o) => o.orderCode).join(', ')}
                    <span className="block text-[10px] text-text-muted">
                      {trip.distinctStops.length}/{trip.vehicle.maxStops} stops · {trip.deliveryWindow}
                    </span>
                  </td>
                  <td className="px-2.5 py-2 font-mono text-text">{formatPct(trip.volumeRatio)}</td>
                  <td className="px-2.5 py-2 font-mono text-text">{formatPct(trip.payloadRatio)}</td>
                  <td className="px-2.5 py-2 font-mono font-semibold text-text">
                    {formatPct(trip.vso)}
                    <span className="block text-[10px] font-normal text-text-muted">
                      {trip.bottleneck}
                    </span>
                  </td>
                  <td className="px-2.5 py-2">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${badgeClass(trip.utilizationClass)}`}
                    >
                      {trip.utilizationClass}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {result.unassignedOrders.length > 0 && (
        <div className="mt-3 rounded-md badge-danger px-3 py-2 text-xs">
          <p className="font-semibold">
            Unassigned ({result.unassignedOrders.length}):
          </p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {result.unassignedOrders.map((item) => (
              <li key={item.order.id}>
                <span className="font-mono font-semibold">{item.order.orderCode}</span> —{' '}
                {item.reason}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function StrategyComparisonPanel({
  firstFit,
  vsoBfd,
}: StrategyComparisonPanelProps) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <StrategyColumn
        title="FIRST_FIT"
        subtitle="Sequential arrival-order baseline"
        result={firstFit}
        highlight={false}
      />
      <StrategyColumn
        title="VSO-BFD + Local Search"
        subtitle="Partitioned, sorted decreasing, VSO best-fit, local search"
        result={vsoBfd}
        highlight={true}
      />
    </div>
  );
}
