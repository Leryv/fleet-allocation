import {
  CheckCircleOutlined,
  CompassOutlined,
  EnvironmentOutlined,
  PlayCircleOutlined,
  SwapOutlined,
  TruckOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Progress,
  Row,
  Space,
  Statistic,
  Steps,
  Switch,
  Table,
  Tag,
  Typography,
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

const { Title, Text } = Typography;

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
      width: 105,
      render: (code: string) => (
        <span className="font-mono text-xs font-semibold text-text">{code}</span>
      ),
    },
    {
      title: t.planner.columns.hubZone,
      key: 'hubZone',
      render: (_, record) => (
        <div className="space-y-0.5">
          <div className="text-xs font-medium text-text">{record.origin}</div>
          <Tag color="blue" className="m-0 text-[11px]">
            {t.zones[record.destinationZone]}
          </Tag>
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
            <span className="font-mono text-xs text-text-muted">{record.stopId}</span>
            <Tag
              color={isMulti ? 'cyan' : 'default'}
              className="m-0 text-[10px] font-medium"
            >
              {isMulti ? t.planner.multiDropTag : t.planner.singleDropTag}
            </Tag>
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
        <Tag
          color={w === 'COLD_CHAIN' ? 'geekblue' : w === 'PM_WINDOW' ? 'gold' : 'default'}
          className="m-0 text-[11px]"
        >
          {t.windows[w]}
        </Tag>
      ),
    },
    {
      title: t.planner.columns.volume,
      dataIndex: 'volumeM3',
      key: 'volumeM3',
      align: 'right',
      width: 95,
      render: (v: number) => <span className="font-mono text-xs">{v.toFixed(2)} m³</span>,
    },
    {
      title: t.planner.columns.payload,
      dataIndex: 'payloadKg',
      key: 'payloadKg',
      align: 'right',
      width: 100,
      render: (p: number) => (
        <span className="font-mono text-xs">{p.toLocaleString()} kg</span>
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
            <Tag key={c} className="m-0 text-[10px]">
              {t.categories[c]}
            </Tag>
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
        className={`rounded-lg border p-3.5 transition-colors ${
          accent
            ? 'border-sky-500/40 bg-surface'
            : 'border-border bg-surface'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-text">
                <TruckOutlined className="mr-1.5 text-accent" />
                {trip.vehicle.name}
              </span>
              <Tag color={isMultiDrop ? 'cyan' : 'default'} className="m-0 text-[10px]">
                {isMultiDrop ? t.planner.multiDropTag : t.planner.singleDropTag}
              </Tag>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-text-muted">
              <span>{t.categories[trip.vehicle.category]}</span>
              <span>·</span>
              <span>{trip.origin}</span>
              <span>·</span>
              <span>{t.zones[trip.destinationZone]}</span>
              <span>·</span>
              <span>{t.windows[trip.deliveryWindow]}</span>
            </div>
          </div>
          <UtilizationTag
            utilizationClass={trip.utilizationClass}
            label={t.classes[trip.utilizationClass].label}
          />
        </div>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="text-text-muted">{t.planner.volumeBarLabel}</span>
              <span className="font-mono font-medium text-text">
                {trip.usedVolume} / {trip.vehicle.volumeCapacity} m³ ({formatPct(trip.volumeRatio)})
              </span>
            </div>
            <Progress
              percent={Math.min(100, Number((trip.volumeRatio * 100).toFixed(1)))}
              showInfo={false}
              size="small"
              strokeColor={trip.volumeRatio >= trip.payloadRatio ? stroke : '#038fde'}
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="text-text-muted">{t.planner.payloadBarLabel}</span>
              <span className="font-mono font-medium text-text">
                {trip.usedPayload.toLocaleString()} / {trip.vehicle.payloadCapacity.toLocaleString()} kg ({formatPct(trip.payloadRatio)})
              </span>
            </div>
            <Progress
              percent={Math.min(100, Number((trip.payloadRatio * 100).toFixed(1)))}
              showInfo={false}
              size="small"
              strokeColor={trip.payloadRatio >= trip.volumeRatio ? stroke : '#f59e0b'}
            />
          </div>
        </div>

        <div className="mt-3 rounded-md bg-surface-muted px-2.5 py-2 text-[11px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-text-muted">
              {t.planner.vsoBreakdownLabel}:{' '}
              <code className="font-mono text-text">
                max({formatPct(trip.volumeRatio)}, {formatPct(trip.payloadRatio)}) ={' '}
                <strong>{formatPct(trip.vso)}</strong>
              </code>
            </span>
            <span className="font-medium text-text">
              {t.planner.bottleneckLabel}: {bottleneckLabel}
            </span>
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-1.5 text-[11px] font-medium text-text-muted">
            <EnvironmentOutlined className="mr-1" />
            {t.planner.stopSequenceLabel} ({trip.distinctStops.length}/{trip.vehicle.maxStops}{' '}
            {t.planner.stopsLabel})
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {trip.distinctStops.map((stopId, stopIdx) => {
              const stopOrders = trip.orders.filter((o) => o.stopId === stopId);
              return (
                <div
                  key={stopId}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-bg px-2 py-1 text-[11px]"
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-navy text-[10px] font-semibold text-white">
                    {stopIdx + 1}
                  </span>
                  <span className="font-mono font-semibold text-text">{stopId}</span>
                  <span className="text-text-muted">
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
      className={`flex h-full flex-col rounded-xl border bg-surface p-4 ${
        accent ? 'border-sky-500/50 shadow-sm' : 'border-border'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
        <div>
          <h3 className="m-0 flex items-center gap-2 font-mono text-sm font-bold text-text">
            {title}
          </h3>
          <p className="m-0 mt-0.5 text-xs text-text-muted">{subtitle}</p>
        </div>
        <Tag color={accent ? 'processing' : 'default'} className="m-0 font-mono text-xs">
          {result.vehiclesUsed} {t.planner.tripCountLabel}
        </Tag>
      </div>

      <div className="my-3 grid grid-cols-2 gap-2 rounded-lg bg-surface-muted p-2.5 text-center sm:grid-cols-4">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted">
            {t.planner.avgVsoLabel}
          </div>
          <div className="font-mono text-sm font-bold text-text">
            {formatPct(result.averageVso)}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted">
            {t.planner.avgVolLabel}
          </div>
          <div className="font-mono text-sm font-semibold text-text">
            {formatPct(result.averageVolumeRatio)}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted">
            {t.planner.avgPayLabel}
          </div>
          <div className="font-mono text-sm font-semibold text-text">
            {formatPct(result.averagePayloadRatio)}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted">
            {accent ? t.planner.localSearchMovesLabel : t.planner.optimalTripsLabel}
          </div>
          <div className="font-mono text-sm font-semibold text-text">
            {accent ? result.localSearchMovesApplied : result.optimalOrPerfectCount}
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-3">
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
        <Alert
          type="warning"
          showIcon
          className="mt-3"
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
      )}
    </section>
  );

  return (
    <div className="space-y-5">
      {/* Compact Navy Hero Header */}
      <div
        className="rounded-xl p-5 text-white shadow-sm sm:p-6"
        style={{
          background:
            'linear-gradient(125deg, var(--navy) 0%, var(--navy-deep) 68%, #025f92 100%)',
        }}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-sky-300">
              {t.planner.eyebrow}
            </div>
            <h1 className="m-0 mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {t.planner.pageTitle}
            </h1>
            <p className="m-0 mt-2 text-sm text-slate-200">{t.planner.pageSubtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESET_ORDER.map((presetId) => {
              const active = activePresetId === presetId;
              return (
                <Button
                  key={presetId}
                  size="small"
                  type={active ? 'primary' : 'default'}
                  onClick={() => {
                    dispatch(loadPreset(presetId));
                    setQuickStep(1);
                  }}
                  className={
                    active
                      ? 'font-medium'
                      : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                  }
                >
                  {t.presets[presetId].label}
                </Button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Prominent Simulation + Illustrative Disclaimers */}
      <DisclaimerBar />

      {/* Guided 3-Step Recruiter Quick-Try Bar */}
      <Card size="small" className="border-border bg-surface">
        <div className="mb-2 flex items-center justify-between gap-2">
          <Text strong className="text-xs uppercase tracking-wider text-accent">
            <CompassOutlined className="mr-1.5" />
            {t.planner.quickTryTitle}
          </Text>
          <Text type="secondary" className="text-[11px]">
            {t.presets[activePresetId].description}
          </Text>
        </div>
        <Steps
          size="small"
          current={quickStep}
          onChange={setQuickStep}
          items={t.planner.quickTrySteps.map((step) => ({
            title: step.title,
            description: step.description,
          }))}
        />
      </Card>

      {/* Live KPI Statistic Cards */}
      <Row gutter={[12, 12]}>
        <Col xs={12} lg={6}>
          <Card size="small" className="h-full border-border bg-surface">
            <Statistic
              title={t.planner.kpi.selectedOrders}
              value={selectedOrders.length}
              suffix={`/ ${orders.length}`}
              valueStyle={{ color: 'var(--accent)', fontWeight: 700 }}
            />
            <div className="mt-1 text-[11px] text-text-muted">
              {dropTypeCounts.single} {t.planner.kpi.singleDrop} · {dropTypeCounts.multi}{' '}
              {t.planner.kpi.multiDrop}
            </div>
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card size="small" className="h-full border-border bg-surface">
            <Statistic
              title={t.planner.kpi.totalLoad}
              value={`${totalVolume.toFixed(1)} m³`}
              valueStyle={{ fontWeight: 700, fontSize: 20 }}
            />
            <div className="mt-1 font-mono text-[11px] text-text-muted">
              {totalPayload.toLocaleString()} kg
            </div>
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card size="small" className="h-full border-border bg-surface">
            <Statistic
              title={t.planner.kpi.resultingTrips}
              value={vsoBfdResult.vehiclesUsed}
              valueStyle={{
                color: vehiclesSaved > 0 ? '#16a34a' : 'var(--text)',
                fontWeight: 700,
              }}
            />
            <div className="mt-1 text-[11px] text-text-muted">
              {vehiclesSaved > 0
                ? `${vehiclesSaved} ${t.planner.kpi.vehiclesSaved}`
                : `${activeVehiclesCount} ${t.planner.allActiveLabel}`}
            </div>
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card size="small" className="h-full border-border bg-surface">
            <Statistic
              title={t.planner.kpi.avgVso}
              value={Number((vsoBfdResult.averageVso * 100).toFixed(1))}
              suffix="%"
              valueStyle={{ color: 'var(--amber)', fontWeight: 700 }}
            />
            <div className="mt-1 text-[11px] text-text-muted">
              {t.planner.kpi.vsBaseline}: {formatPct(firstFitResult.averageVso)}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Step 1: Order Selection Table */}
      <Card
        size="small"
        className="border-border bg-surface"
        title={
          <div className="flex flex-wrap items-center justify-between gap-2 py-1">
            <div>
              <div className="text-sm font-semibold text-text">
                {t.planner.ordersCardTitle}
              </div>
              <div className="text-xs font-normal text-text-muted">
                {t.planner.ordersCardSubtitle}
              </div>
            </div>
            <Space size="small">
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
            </Space>
          </div>
        }
      >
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
      </Card>

      {/* Step 2: Vehicle Selector & Run Optimization */}
      <Card
        size="small"
        className="border-border bg-surface"
        title={
          <div className="flex flex-wrap items-center justify-between gap-2 py-1">
            <div>
              <div className="text-sm font-semibold text-text">
                {t.planner.vehicleCardTitle}
              </div>
              <div className="text-xs font-normal text-text-muted">
                {t.planner.vehicleCardSubtitle}
              </div>
            </div>
            <Button
              type="primary"
              size="middle"
              icon={<PlayCircleOutlined />}
              onClick={handleRunOptimization}
              disabled={selectedOrders.length === 0 || activeVehiclesCount === 0}
            >
              {t.planner.runOptimization}
            </Button>
          </div>
        }
      >
        <Row gutter={[10, 10]}>
          {vehicles.map((vehicle) => {
            const focused = focusedVehicle?.id === vehicle.id;
            return (
              <Col key={vehicle.id} xs={24} sm={12} lg={8} xl={6}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => dispatch(setFocusedVehicleId(vehicle.id))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      dispatch(setFocusedVehicleId(vehicle.id));
                    }
                  }}
                  className={`cursor-pointer rounded-lg border p-3 transition-all ${
                    focused
                      ? 'border-sky-500 bg-sky-500/5 shadow-sm'
                      : 'border-border bg-bg hover:border-sky-500/50'
                  } ${!vehicle.active ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-text">
                        {vehicle.name}
                      </div>
                      <div className="text-[11px] text-text-muted">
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
                  <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2 font-mono text-[11px] text-text-muted">
                    <span>{vehicle.volumeCapacity} m³</span>
                    <span>{vehicle.payloadCapacity.toLocaleString()} kg</span>
                    <span>
                      {vehicle.maxStops} {t.planner.stopsLabel}
                    </span>
                  </div>
                </div>
              </Col>
            );
          })}
        </Row>

        {focusedVehicle && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-surface-muted px-3 py-2 text-xs text-text-muted">
            <span className="font-semibold text-text">
              {t.planner.focusedVehicleHint}: {focusedVehicle.name}
            </span>
            <span>{t.categories[focusedVehicle.category]}</span>
            <span className="font-mono">
              Max {focusedVehicle.volumeCapacity} m³ /{' '}
              {focusedVehicle.payloadCapacity.toLocaleString()} kg
            </span>
            <span>
              Max {focusedVehicle.maxStops} {t.planner.stopsLabel}
            </span>
          </div>
        )}
      </Card>

      {/* Step 3: Baseline vs Optimized Comparison */}
      <div ref={resultsRef} className="space-y-3 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Title level={2} className="!m-0 !text-lg !font-bold text-text">
            <SwapOutlined className="mr-2 text-accent" />
            {t.planner.comparisonHeading}
          </Title>
          {optimizationRanAt && (
            <Tag icon={<CheckCircleOutlined />} color="success" className="m-0">
              {t.planner.optimizedBanner} ({optimizationRanAt})
            </Tag>
          )}
        </div>

        <Alert
          type={vehiclesSaved > 0 || vsoDelta > 0.001 ? 'success' : 'info'}
          showIcon
          message={t.planner.footerDeltaTitle}
          description={
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
              <span>
                {vehiclesSaved > 0
                  ? `${vehiclesSaved} ${t.planner.footerDeltaSaved}`
                  : t.planner.footerDeltaSame}
              </span>
              <span className="font-mono font-semibold">
                {vsoDelta >= 0 ? '+' : ''}
                {(vsoDelta * 100).toFixed(1)}% {t.planner.footerDeltaVsoGain}
              </span>
            </div>
          }
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} xl={12}>
            {renderStrategyPanel(
              firstFitResult,
              t.planner.firstFitLabel,
              t.planner.firstFitSub,
              t.planner.firstFitRegionAria,
              false,
            )}
          </Col>
          <Col xs={24} xl={12}>
            {renderStrategyPanel(
              vsoBfdResult,
              t.planner.vsoBfdLabel,
              t.planner.vsoBfdSub,
              t.planner.vsoBfdRegionAria,
              true,
            )}
          </Col>
        </Row>
      </div>
    </div>
  );
}
