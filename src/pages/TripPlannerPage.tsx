import {
  CheckCircleOutlined,
  EnvironmentOutlined,
  PlayCircleOutlined,
  SwapOutlined,
  TruckOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Empty,
  Progress,
  Switch,
  Table,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMemo, useRef, useState } from 'react';
import { DisclaimerBar } from '../components/common/DisclaimerBar';
import {
  getUtilizationStroke,
  UtilizationTag,
} from '../components/common/UtilizationTag';
import { translations } from '../i18n/translations';
import { runFirstFit, runVsoBfd } from '../lib/allocation';
import { useAppDispatch, useAppSelector } from '../store';
import {
  loadPreset,
  setFocusedVehicleId,
  setSelectedOrderIds,
  toggleVehicleActive,
  type PresetId,
} from '../store/allocationSlice';
import type { AllocatedTrip, AllocationResult, DeliveryOrder } from '../types/domain';

const PRESET_ORDER: PresetId[] = [
  'mixed-bottleneck',
  'multi-hub-constraints',
  'tight-capacity-stress',
  'vso-boundary-showcase',
];

function formatPct(ratio: number): string {
  return `${(ratio * 100).toFixed(1)}%`;
}

export function TripPlannerPage() {
  const dispatch = useAppDispatch();
  const locale = useAppSelector((s) => s.ui.locale);
  const { activePresetId, vehicles, orders, selectedOrderIds, focusedVehicleId } =
    useAppSelector((s) => s.allocation);
  const t = translations[locale];

  const [quickStep, setQuickStep] = useState<number>(2);
  const [optimizationRanAt, setOptimizationRanAt] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const selectedOrders = useMemo(
    () => orders.filter((order) => selectedOrderIds.includes(order.id)),
    [orders, selectedOrderIds],
  );

  const groupCounts = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const o of orders) {
      const key = `${o.origin}::${o.destinationZone}::${o.deliveryWindow}`;
      const set = map.get(key) ?? new Set<string>();
      set.add(o.stopId);
      map.set(key, set);
    }
    return map;
  }, [orders]);

  const firstFitResult = useMemo(
    () => runFirstFit(selectedOrders, vehicles),
    [selectedOrders, vehicles],
  );

  const vsoBfdResult = useMemo(
    () => runVsoBfd(selectedOrders, vehicles),
    [selectedOrders, vehicles],
  );

  const totalVolume = useMemo(
    () => selectedOrders.reduce((acc, o) => acc + o.volumeM3, 0),
    [selectedOrders],
  );
  const totalPayload = useMemo(
    () => selectedOrders.reduce((acc, o) => acc + o.payloadKg, 0),
    [selectedOrders],
  );

  const dropTypeCounts = useMemo(() => {
    let single = 0;
    let multi = 0;
    for (const o of selectedOrders) {
      const key = `${o.origin}::${o.destinationZone}::${o.deliveryWindow}`;
      const stopCount = groupCounts.get(key)?.size ?? 1;
      if (stopCount > 1) {
        multi += 1;
      } else {
        single += 1;
      }
    }
    return { single, multi };
  }, [selectedOrders, groupCounts]);

  const vehiclesSaved = firstFitResult.vehiclesUsed - vsoBfdResult.vehiclesUsed;
  const vsoDelta = vsoBfdResult.averageVso - firstFitResult.averageVso;
  const activeVehiclesCount = vehicles.filter((v) => v.active).length;

  const focusedVehicle =
    vehicles.find((v) => v.id === focusedVehicleId) ?? vehicles[0] ?? null;

  const handleRunOptimization = () => {
    setQuickStep(2);
    setOptimizationRanAt(new Date().toLocaleTimeString(locale === 'id' ? 'id-ID' : 'en-US'));
    if (resultsRef.current && typeof resultsRef.current.scrollIntoView === 'function') {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const orderColumns: ColumnsType<DeliveryOrder> = [
    {
      title: t.planner.columns.order,
      dataIndex: 'orderCode',
      key: 'orderCode',
      width: 100,
      render: (code: string) => (
        <span className="font-mono text-xs font-semibold tabular-nums text-text">
          {code}
        </span>
      ),
    },
    {
      title: t.planner.columns.hubZone,
      key: 'hubZone',
      render: (_, record) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-text">{record.origin}</span>
          <span className="wb-badge wb-badge-neutral">{t.zones[record.destinationZone]}</span>
        </div>
      ),
    },
    {
      title: t.planner.columns.stopDrop,
      key: 'stopDrop',
      render: (_, record) => {
        const key = `${record.origin}::${record.destinationZone}::${record.deliveryWindow}`;
        const isMulti = (groupCounts.get(key)?.size ?? 1) > 1;
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11.5px] tabular-nums text-text-muted">
              {record.stopId}
            </span>
            <span className={`wb-badge ${isMulti ? 'wb-badge-info' : 'wb-badge-neutral'}`}>
              {isMulti ? t.planner.multiDropTag : t.planner.singleDropTag}
            </span>
          </div>
        );
      },
    },
    {
      title: t.planner.columns.window,
      dataIndex: 'deliveryWindow',
      key: 'deliveryWindow',
      width: 120,
      render: (w: DeliveryOrder['deliveryWindow']) => (
        <span
          className={`wb-badge ${
            w === 'COLD_CHAIN'
              ? 'wb-badge-info'
              : w === 'PM_WINDOW'
                ? 'wb-badge-warning'
                : 'wb-badge-neutral'
          }`}
        >
          <span className="wb-badge-dot" aria-hidden="true" />
          {t.windows[w]}
        </span>
      ),
    },
    {
      title: t.planner.columns.volume,
      dataIndex: 'volumeM3',
      key: 'volumeM3',
      align: 'right',
      width: 96,
      render: (v: number) => (
        <span className="font-mono text-xs tabular-nums text-text">{v.toFixed(2)} m³</span>
      ),
    },
    {
      title: t.planner.columns.payload,
      dataIndex: 'payloadKg',
      key: 'payloadKg',
      align: 'right',
      width: 100,
      render: (p: number) => (
        <span className="font-mono text-xs tabular-nums text-text">
          {p.toLocaleString()} kg
        </span>
      ),
    },
    {
      title: t.planner.columns.allowed,
      dataIndex: 'allowedCategories',
      key: 'allowedCategories',
      responsive: ['md'],
      render: (cats: DeliveryOrder['allowedCategories']) => (
        <div className="flex flex-wrap gap-1">
          {cats.map((c) => (
            <span key={c} className="wb-badge wb-badge-neutral font-mono text-[10px]">
              {t.categories[c]}
            </span>
          ))}
        </div>
      ),
    },
  ];

  const renderTripCard = (trip: AllocatedTrip, index: number, accent: boolean) => {
    const isMultiDrop = trip.distinctStops.length > 1;
    const stroke = getUtilizationStroke(trip.utilizationClass);
    const bottleneckLabel =
      trip.bottleneck === 'Volume'
        ? t.planner.bottleneckVolume
        : trip.bottleneck === 'Payload'
          ? t.planner.bottleneckPayload
          : t.planner.bottleneckBalanced;

    return (
      <div
        key={`${trip.vehicle.id}-${index}`}
        className={`rounded-[6px] border bg-surface p-3 ${
          accent ? 'border-accent/40' : 'border-border'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-semibold text-text">
                <TruckOutlined className="mr-1.5 text-text-muted" />
                {trip.vehicle.name}
              </span>
              <span
                className={`wb-badge text-[10px] ${
                  isMultiDrop ? 'wb-badge-info' : 'wb-badge-neutral'
                }`}
              >
                {isMultiDrop ? t.planner.multiDropTag : t.planner.singleDropTag}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-text-muted">
              <span>{t.categories[trip.vehicle.category]}</span>
              <span aria-hidden="true">·</span>
              <span>{trip.origin}</span>
              <span aria-hidden="true">·</span>
              <span>{t.zones[trip.destinationZone]}</span>
              <span aria-hidden="true">·</span>
              <span>{t.windows[trip.deliveryWindow]}</span>
            </div>
          </div>
          <UtilizationTag
            utilizationClass={trip.utilizationClass}
            label={t.classes[trip.utilizationClass].label}
          />
        </div>

        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          <div className="wb-progress">
            <div className="mb-1 flex items-center justify-between gap-1 text-[11px]">
              <span className="text-text-muted">{t.planner.volumeBarLabel}</span>
              <span className="font-mono font-medium tabular-nums text-text">
                {trip.usedVolume}/{trip.vehicle.volumeCapacity} m³ ({formatPct(trip.volumeRatio)})
              </span>
            </div>
            <Progress
              percent={Math.min(100, Number((trip.volumeRatio * 100).toFixed(1)))}
              showInfo={false}
              size={['100%', 5]}
              strokeColor={trip.volumeRatio >= trip.payloadRatio ? stroke : 'var(--accent)'}
            />
          </div>
          <div className="wb-progress">
            <div className="mb-1 flex items-center justify-between gap-1 text-[11px]">
              <span className="text-text-muted">{t.planner.payloadBarLabel}</span>
              <span className="font-mono font-medium tabular-nums text-text">
                {trip.usedPayload.toLocaleString()}/{trip.vehicle.payloadCapacity.toLocaleString()} kg ({formatPct(trip.payloadRatio)})
              </span>
            </div>
            <Progress
              percent={Math.min(100, Number((trip.payloadRatio * 100).toFixed(1)))}
              showInfo={false}
              size={['100%', 5]}
              strokeColor={trip.payloadRatio >= trip.volumeRatio ? stroke : 'var(--amber)'}
            />
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-border bg-surface-muted/55 px-2.5 py-1.5 text-[11px]">
          <span className="text-text-muted">
            {t.planner.vsoBreakdownLabel}:{' '}
            <code className="font-mono tabular-nums text-text">
              max({formatPct(trip.volumeRatio)}, {formatPct(trip.payloadRatio)}) ={' '}
              <strong>{formatPct(trip.vso)}</strong>
            </code>
          </span>
          <span className="font-mono text-[10.5px] font-medium text-text">
            {t.planner.bottleneckLabel}: {bottleneckLabel}
          </span>
        </div>

        <div className="mt-2.5">
          <div className="mb-1 flex items-center gap-1 text-[10.5px] font-medium text-text-muted">
            <EnvironmentOutlined />
            <span>
              {t.planner.stopSequenceLabel} (
              <span className="font-mono tabular-nums">
                {trip.distinctStops.length}/{trip.vehicle.maxStops}
              </span>{' '}
              {t.planner.stopsLabel})
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {trip.distinctStops.map((stopId, stopIdx) => {
              const stopOrders = trip.orders.filter((o) => o.stopId === stopId);
              return (
                <div
                  key={stopId}
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-border bg-bg px-1.5 py-0.5 text-[11px]"
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-[3px] bg-navy font-mono text-[10px] font-semibold tabular-nums text-white">
                    {stopIdx + 1}
                  </span>
                  <span className="font-mono font-semibold text-text">{stopId}</span>
                  <span className="font-mono text-[10.5px] text-text-muted">
                    ({stopOrders.map((o) => o.orderCode).join(', ')})
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderStrategyPanel = (
    result: AllocationResult,
    title: string,
    subtitle: string,
    regionAria: string,
    accent: boolean,
  ) => (
    <section
      aria-label={regionAria}
      className={`flex h-full flex-col overflow-hidden rounded-[6px] border bg-surface ${
        accent ? 'border-accent/55' : 'border-border'
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 ${
          accent ? 'bg-accent/5' : 'bg-surface-muted/35'
        }`}
      >
        <div className="min-w-0">
          <h3 className="m-0 font-mono text-[13px] font-bold text-text">{title}</h3>
          <p className="m-0 mt-0.5 text-[11.5px] text-text-muted">{subtitle}</p>
        </div>
        <span
          className={`wb-badge font-mono text-[11px] font-semibold tabular-nums ${
            accent ? 'wb-badge-info' : 'wb-badge-neutral'
          }`}
        >
          {result.vehiclesUsed} {t.planner.tripCountLabel}
        </span>
      </div>

      <div className="grid grid-cols-2 divide-x divide-y divide-border border-b border-border bg-bg/50 sm:grid-cols-4 sm:divide-y-0">
        <div className="px-3 py-2 text-center">
          <div className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            {t.planner.avgVsoLabel}
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-text">
            {formatPct(result.averageVso)}
          </div>
        </div>
        <div className="px-3 py-2 text-center">
          <div className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            {t.planner.avgVolLabel}
          </div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-text">
            {formatPct(result.averageVolumeRatio)}
          </div>
        </div>
        <div className="px-3 py-2 text-center">
          <div className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            {t.planner.avgPayLabel}
          </div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-text">
            {formatPct(result.averagePayloadRatio)}
          </div>
        </div>
        <div className="px-3 py-2 text-center">
          <div className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            {accent ? t.planner.localSearchMovesLabel : t.planner.optimalTripsLabel}
          </div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-text">
            {accent ? result.localSearchMovesApplied : result.optimalOrPerfectCount}
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-2.5 bg-bg/35 p-3">
        {result.trips.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={t.planner.noTripsEmpty}
          />
        ) : (
          result.trips.map((trip, idx) => renderTripCard(trip, idx, accent))
        )}
      </div>

      {result.unassignedOrders.length > 0 && (
        <div className="border-t border-border p-3">
          <Alert
            type="warning"
            showIcon
            message={`${t.planner.unassignedLabel}: ${result.unassignedOrders.length}`}
            description={
              <ul className="m-0 mt-1 list-disc space-y-0.5 pl-4 text-xs">
                {result.unassignedOrders.map((item) => (
                  <li key={item.order.id}>
                    <strong className="font-mono">{item.order.orderCode}</strong>: {item.reason}
                  </li>
                ))}
              </ul>
            }
          />
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-4">
      {/* Flat Solver Workbench Header */}
      <div className="flex flex-col gap-3 border-b border-border pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-accent">
            {t.planner.eyebrow}
          </div>
          <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-text">
            {t.planner.pageTitle}
          </h1>
          <p className="m-0 mt-1 text-[13px] text-text-muted">{t.planner.pageSubtitle}</p>
        </div>

        <div
          role="group"
          aria-label="Scenario preset switcher"
          className="inline-flex flex-wrap gap-0.5 self-start rounded-[6px] border border-border bg-surface p-0.5 lg:self-end"
        >
          {PRESET_ORDER.map((presetId) => {
            const active = activePresetId === presetId;
            return (
              <button
                key={presetId}
                type="button"
                onClick={() => {
                  dispatch(loadPreset(presetId));
                  setQuickStep(1);
                }}
                aria-pressed={active}
                className={`rounded-[4px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                  active
                    ? 'bg-accent text-accent-contrast'
                    : 'bg-transparent text-text-muted hover:bg-surface-muted hover:text-text'
                }`}
              >
                {t.presets[presetId].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Slim Inline Disclaimer Metadata Strip */}
      <DisclaimerBar compact />

      {/* Horizontal 3-Step Workflow Task Strip */}
      <div className="overflow-hidden rounded-[6px] border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-muted/40 px-3.5 py-1.5 text-[11px]">
          <span className="font-mono font-semibold uppercase tracking-wider text-text">
            {t.planner.quickTryTitle}
          </span>
          <span className="text-text-muted">{t.presets[activePresetId].description}</span>
        </div>
        <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {t.planner.quickTrySteps.map((step, idx) => {
            const active = quickStep === idx;
            const completed = quickStep > idx;
            return (
              <button
                key={step.title}
                type="button"
                onClick={() => setQuickStep(idx)}
                className={`flex items-start gap-2.5 px-3.5 py-2.5 text-left transition-colors ${
                  active ? 'bg-accent/5' : 'bg-transparent hover:bg-surface-muted/40'
                }`}
              >
                <span
                  className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] font-mono text-[10px] font-semibold tabular-nums ${
                    active
                      ? 'bg-accent text-accent-contrast'
                      : completed
                        ? 'border border-accent/40 bg-accent/10 text-accent'
                        : 'border border-border bg-surface-muted text-text-muted'
                  }`}
                >
                  0{idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-text">{step.title}</div>
                  <div className="mt-0.5 text-[11px] leading-snug text-text-muted">
                    {step.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Unified 4-Cell Hairline Telemetry Bar */}
      <div className="grid grid-cols-2 divide-x divide-y divide-border overflow-hidden rounded-[6px] border border-border bg-surface lg:grid-cols-4 lg:divide-y-0">
        <div className="px-4 py-3">
          <div className="text-[10.5px] font-medium uppercase tracking-wider text-text-muted">
            {t.planner.kpi.selectedOrders}
          </div>
          <div className="mt-1 flex items-baseline gap-1 font-mono tabular-nums">
            <span className="text-xl font-bold text-accent">{selectedOrders.length}</span>
            <span className="text-xs text-text-muted">/ {orders.length}</span>
          </div>
          <div className="mt-0.5 text-[11px] tabular-nums text-text-muted">
            {dropTypeCounts.single} {t.planner.kpi.singleDrop} · {dropTypeCounts.multi}{' '}
            {t.planner.kpi.multiDrop}
          </div>
        </div>

        <div className="px-4 py-3">
          <div className="text-[10.5px] font-medium uppercase tracking-wider text-text-muted">
            {t.planner.kpi.totalLoad}
          </div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-text">
            {totalVolume.toFixed(1)} <span className="text-xs font-medium text-text-muted">m³</span>
          </div>
          <div className="mt-0.5 font-mono text-[11px] tabular-nums text-text-muted">
            {totalPayload.toLocaleString()} kg
          </div>
        </div>

        <div className="px-4 py-3">
          <div className="text-[10.5px] font-medium uppercase tracking-wider text-text-muted">
            {t.planner.kpi.resultingTrips}
          </div>
          <div
            className={`mt-1 font-mono text-xl font-bold tabular-nums ${
              vehiclesSaved > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-text'
            }`}
          >
            {vsoBfdResult.vehiclesUsed}
          </div>
          <div className="mt-0.5 text-[11px] tabular-nums text-text-muted">
            {vehiclesSaved > 0
              ? `${vehiclesSaved} ${t.planner.kpi.vehiclesSaved}`
              : `${activeVehiclesCount} ${t.planner.allActiveLabel}`}
          </div>
        </div>

        <div className="px-4 py-3">
          <div className="text-[10.5px] font-medium uppercase tracking-wider text-text-muted">
            {t.planner.kpi.avgVso}
          </div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-amber">
            {(vsoBfdResult.averageVso * 100).toFixed(1)}%
          </div>
          <div className="mt-0.5 text-[11px] tabular-nums text-text-muted">
            {t.planner.kpi.vsBaseline}:{' '}
            <span className="font-mono">{formatPct(firstFitResult.averageVso)}</span>
          </div>
        </div>
      </div>

      {/* Step 1: Fused Order Selection Table */}
      <div className="overflow-hidden rounded-[6px] border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <div>
            <h2 className="m-0 text-[13px] font-semibold text-text">
              {t.planner.ordersCardTitle}
            </h2>
            <p className="m-0 mt-0.5 text-[11.5px] text-text-muted">
              {t.planner.ordersCardSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              size="small"
              onClick={() => {
                dispatch(setSelectedOrderIds(orders.map((o) => o.id)));
                setQuickStep(1);
              }}
            >
              {t.planner.selectAll}
            </Button>
            <Button
              size="small"
              onClick={() => dispatch(setSelectedOrderIds([]))}
            >
              {t.planner.clearAll}
            </Button>
          </div>
        </div>

        <Table<DeliveryOrder>
          className="fleet-table"
          rowKey="id"
          size="small"
          pagination={false}
          scroll={{ x: 680 }}
          dataSource={orders}
          columns={orderColumns}
          rowSelection={{
            selectedRowKeys: selectedOrderIds,
            onChange: (keys) => {
              dispatch(setSelectedOrderIds(keys.map(String)));
              setQuickStep(1);
            },
          }}
        />
      </div>

      {/* Step 2: Compact Fleet Availability Strip */}
      <div className="overflow-hidden rounded-[6px] border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <div className="min-w-0">
            <h2 className="m-0 text-[13px] font-semibold text-text">
              {t.planner.vehicleCardTitle}
            </h2>
            <p className="m-0 mt-0.5 text-[11.5px] text-text-muted">
              {t.planner.vehicleCardSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="hidden font-mono text-[11px] tabular-nums text-text-muted sm:inline">
              {activeVehiclesCount}/{vehicles.length} {t.planner.allActiveLabel}
            </span>
            <Button
              type="primary"
              size="small"
              icon={<PlayCircleOutlined />}
              onClick={handleRunOptimization}
              disabled={selectedOrders.length === 0 || activeVehiclesCount === 0}
            >
              {t.planner.runOptimization}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {vehicles.map((vehicle) => {
            const focused = focusedVehicle?.id === vehicle.id;
            return (
              <div
                key={vehicle.id}
                role="button"
                tabIndex={0}
                onClick={() => dispatch(setFocusedVehicleId(vehicle.id))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    dispatch(setFocusedVehicleId(vehicle.id));
                  }
                }}
                className={`flex cursor-pointer flex-col justify-between gap-1.5 px-3 py-2.5 transition-colors ${
                  focused
                    ? 'bg-accent/5 ring-1 ring-inset ring-accent/50'
                    : 'bg-surface hover:bg-surface-muted/40'
                } ${!vehicle.active ? 'opacity-55' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-text">
                      {vehicle.name}
                    </div>
                    <div className="truncate text-[10.5px] text-text-muted">
                      {t.categories[vehicle.category]} · {vehicle.origin}
                    </div>
                  </div>
                  <Switch
                    size="small"
                    checked={vehicle.active}
                    aria-label={`Toggle ${vehicle.name} availability`}
                    onChange={() => dispatch(toggleVehicleActive(vehicle.id))}
                    onClick={(_, e) => e.stopPropagation()}
                  />
                </div>
                <div className="flex items-center gap-2 font-mono text-[10.5px] tabular-nums text-text-muted">
                  <span>{vehicle.volumeCapacity} m³</span>
                  <span aria-hidden="true">·</span>
                  <span>{vehicle.payloadCapacity.toLocaleString()} kg</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {vehicle.maxStops} {t.planner.stopsLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {focusedVehicle && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border bg-surface-muted/40 px-4 py-1.5 text-[11px] text-text-muted">
            <span className="font-semibold text-text">
              {t.planner.focusedVehicleHint}: {focusedVehicle.name}
            </span>
            <span>{t.categories[focusedVehicle.category]}</span>
            <span className="font-mono tabular-nums">
              Max {focusedVehicle.volumeCapacity} m³ /{' '}
              {focusedVehicle.payloadCapacity.toLocaleString()} kg
            </span>
            <span className="font-mono tabular-nums">
              Max {focusedVehicle.maxStops} {t.planner.stopsLabel}
            </span>
          </div>
        )}
      </div>

      {/* Step 3: Side-by-Side Solver Diff View */}
      <div ref={resultsRef} className="space-y-3 scroll-mt-16">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 flex items-center gap-2 text-[15px] font-bold text-text">
            <SwapOutlined className="text-accent" />
            {t.planner.comparisonHeading}
          </h2>
          {optimizationRanAt && (
            <span className="wb-badge wb-badge-success text-[11px]">
              <CheckCircleOutlined />
              <span>
                {t.planner.optimizedBanner} ({optimizationRanAt})
              </span>
            </span>
          )}
        </div>

        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-[6px] border px-3.5 py-2 text-xs ${
            vehiclesSaved > 0 || vsoDelta > 0.001
              ? 'border-emerald-500/30 bg-emerald-500/5'
              : 'border-border bg-surface'
          }`}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
            <span className="font-semibold text-text">{t.planner.footerDeltaTitle}</span>
            <span className="text-text-muted">
              {vehiclesSaved > 0
                ? `${vehiclesSaved} ${t.planner.footerDeltaSaved}`
                : t.planner.footerDeltaSame}
            </span>
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-text">
            {vsoDelta >= 0 ? '+' : ''}
            {(vsoDelta * 100).toFixed(1)}% {t.planner.footerDeltaVsoGain}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {renderStrategyPanel(
            firstFitResult,
            t.planner.firstFitLabel,
            t.planner.firstFitSub,
            t.planner.firstFitRegionAria,
            false,
          )}
          {renderStrategyPanel(
            vsoBfdResult,
            t.planner.vsoBfdLabel,
            t.planner.vsoBfdSub,
            t.planner.vsoBfdRegionAria,
            true,
          )}
        </div>
      </div>
    </div>
  );
}
