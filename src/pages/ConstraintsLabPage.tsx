import {
  ExperimentOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  InputNumber,
  Progress,
  Select,
  Slider,
  Switch,
  Table,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMemo, useState } from 'react';
import { DisclaimerBar } from '../components/common/DisclaimerBar';
import {
  getUtilizationStroke,
  UtilizationTag,
} from '../components/common/UtilizationTag';
import { project03 } from '../data/project03';
import { translations } from '../i18n/translations';
import { classify, computeVso, VSO_EPSILON } from '../lib/allocation';
import { useAppDispatch, useAppSelector } from '../store';
import { toggleVehicleActive } from '../store/allocationSlice';
import type { ConstraintDefinition, UtilizationClass } from '../types/domain';

const BOUNDARY_PRESETS = [
  { label: '0.4999 (LOW)', ratio: 0.4999 },
  { label: '0.5000 (MODERATE)', ratio: 0.5 },
  { label: '0.7999 (MODERATE)', ratio: 0.7999 },
  { label: '0.8000 (OPTIMAL)', ratio: 0.8 },
  { label: '0.9999 (OPTIMAL)', ratio: 0.9999 },
  { label: '1.0000 (PERFECT)', ratio: 1.0 },
  { label: '1.0500 (>1.0)', ratio: 1.05 },
];

const UTILIZATION_ORDER: UtilizationClass[] = [
  'PERFECT',
  'OPTIMAL',
  'MODERATE',
  'LOW',
  'OVER_CAPACITY',
];

export function ConstraintsLabPage() {
  const dispatch = useAppDispatch();
  const locale = useAppSelector((s) => s.ui.locale);
  const { vehicles } = useAppSelector((s) => s.allocation);
  const t = translations[locale];

  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    vehicles[0]?.id ?? '',
  );
  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === selectedVehicleId) ?? vehicles[0] ?? null,
    [vehicles, selectedVehicleId],
  );

  const [usedVolume, setUsedVolume] = useState<number>(
    selectedVehicle ? Number((selectedVehicle.volumeCapacity * 0.8).toFixed(4)) : 8,
  );
  const [usedPayload, setUsedPayload] = useState<number>(
    selectedVehicle ? Number((selectedVehicle.payloadCapacity * 0.55).toFixed(2)) : 550,
  );

  const handleVehicleChange = (nextId: string) => {
    setSelectedVehicleId(nextId);
    const v = vehicles.find((item) => item.id === nextId);
    if (v) {
      setUsedVolume(Number((v.volumeCapacity * 0.8).toFixed(4)));
      setUsedPayload(Number((v.payloadCapacity * 0.55).toFixed(2)));
    }
  };

  const applyBoundaryRatio = (ratio: number) => {
    if (!selectedVehicle) return;
    setUsedVolume(Number((selectedVehicle.volumeCapacity * ratio).toFixed(4)));
    setUsedPayload(
      Number((selectedVehicle.payloadCapacity * Math.min(0.5, ratio * 0.65)).toFixed(2)),
    );
  };

  const safeVol = Math.max(0, usedVolume);
  const safePay = Math.max(0, usedPayload);

  const computed = useMemo(() => {
    if (!selectedVehicle) {
      return {
        volumeRatio: 0,
        payloadRatio: 0,
        vso: 0,
        utilizationClass: 'LOW' as UtilizationClass,
      };
    }
    const volumeRatio = safeVol / selectedVehicle.volumeCapacity;
    const payloadRatio = safePay / selectedVehicle.payloadCapacity;
    const vso = computeVso(
      safeVol,
      selectedVehicle.volumeCapacity,
      safePay,
      selectedVehicle.payloadCapacity,
    );
    const utilizationClass = classify(
      safeVol,
      selectedVehicle.volumeCapacity,
      safePay,
      selectedVehicle.payloadCapacity,
    );
    return { volumeRatio, payloadRatio, vso, utilizationClass };
  }, [selectedVehicle, safeVol, safePay]);

  const constraintColumns: ColumnsType<ConstraintDefinition> = [
    {
      title: '#',
      dataIndex: 'number',
      key: 'number',
      width: 44,
      align: 'center',
      render: (num: number) => (
        <span className="font-mono text-xs font-semibold tabular-nums text-text-muted">
          {num}
        </span>
      ),
    },
    {
      title: 'Key',
      dataIndex: 'key',
      key: 'key',
      width: 220,
      render: (key: ConstraintDefinition['key']) => (
        <code className="rounded-[4px] border border-border bg-surface-muted/70 px-1.5 py-0.5 text-[10.5px] font-semibold text-text">
          {key}
        </code>
      ),
    },
    {
      title: locale === 'id' ? 'Aturan' : 'Rule',
      key: 'name',
      render: (_, record) => (
        <div>
          <div className="text-xs font-semibold text-text">
            {t.constraintDetails[record.key].name}
          </div>
          <div className="text-[11.5px] text-text-muted">
            {t.constraintDetails[record.key].explanation}
          </div>
        </div>
      ),
    },
  ];

  const thresholdRows = UTILIZATION_ORDER.map((cls) => ({
    key: cls,
    classification: cls,
    rule: t.classes[cls].rule,
    interpretation: t.classes[cls].interpretation,
  }));

  return (
    <div className="space-y-4">
      {/* Flat Header */}
      <div className="border-b border-border pb-4">
        <h1 className="m-0 text-2xl font-bold tracking-tight text-text">
          {t.constraints.pageTitle}
        </h1>
        <p className="m-0 mt-1 max-w-3xl text-[13px] text-text-muted">
          {t.constraints.pageSubtitle}
        </p>
      </div>

      <DisclaimerBar compact />

      {/* 2-Pane VSO Formula & Boundary Inspector */}
      {selectedVehicle && (
        <div className="overflow-hidden rounded-[6px] border border-border bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-muted/35 px-4 py-2.5">
            <div>
              <h2 className="m-0 flex items-center gap-1.5 text-[13px] font-semibold text-text">
                <ExperimentOutlined className="text-accent" />
                {t.constraints.labTitle}
              </h2>
              <p className="m-0 mt-0.5 text-[11.5px] text-text-muted">
                {t.constraints.labSubtitle}
              </p>
            </div>
            <UtilizationTag
              utilizationClass={computed.utilizationClass}
              label={t.classes[computed.utilizationClass].label}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-bg/60 px-4 py-2 text-[11px]">
            <code className="font-mono font-semibold text-text">
              {project03.vsoFormulaText}
            </code>
            <span className="text-text-muted">
              <code className="font-mono tabular-nums text-text">
                VSO_EPSILON = {VSO_EPSILON}
              </code>
            </span>
          </div>

          <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left Pane: Controls */}
            <div className="space-y-4 p-4 lg:col-span-7">
              <div>
                <label
                  htmlFor="vso-lab-vehicle"
                  className="mb-1 block text-xs font-semibold text-text"
                >
                  {t.constraints.selectVehicleLabel}
                </label>
                <Select
                  id="vso-lab-vehicle"
                  className="w-full"
                  value={selectedVehicle.id}
                  onChange={handleVehicleChange}
                  options={vehicles.map((v) => ({
                    value: v.id,
                    label: `${v.name} — ${t.categories[v.category]} (${v.volumeCapacity} m³ / ${v.payloadCapacity.toLocaleString()} kg)`,
                  }))}
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label htmlFor="vso-vol-input" className="text-xs font-semibold text-text">
                    {t.constraints.usedVolumeLabel}{' '}
                    <span className="font-mono font-normal tabular-nums text-text-muted">
                      (max {selectedVehicle.volumeCapacity} m³)
                    </span>
                  </label>
                  <InputNumber
                    id="vso-vol-input"
                    size="small"
                    min={0}
                    max={Number((selectedVehicle.volumeCapacity * 1.3).toFixed(2))}
                    step={0.01}
                    value={safeVol}
                    onChange={(val) => setUsedVolume(Number(val ?? 0))}
                    style={{ width: 112 }}
                    className="font-mono tabular-nums"
                  />
                </div>
                <Slider
                  min={0}
                  max={Number((selectedVehicle.volumeCapacity * 1.2).toFixed(2))}
                  step={0.001}
                  value={safeVol}
                  onChange={setUsedVolume}
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label htmlFor="vso-pay-input" className="text-xs font-semibold text-text">
                    {t.constraints.usedPayloadLabel}{' '}
                    <span className="font-mono font-normal tabular-nums text-text-muted">
                      (max {selectedVehicle.payloadCapacity.toLocaleString()} kg)
                    </span>
                  </label>
                  <InputNumber
                    id="vso-pay-input"
                    size="small"
                    min={0}
                    max={Number((selectedVehicle.payloadCapacity * 1.3).toFixed(2))}
                    step={1}
                    value={safePay}
                    onChange={(val) => setUsedPayload(Number(val ?? 0))}
                    style={{ width: 112 }}
                    className="font-mono tabular-nums"
                  />
                </div>
                <Slider
                  min={0}
                  max={Number((selectedVehicle.payloadCapacity * 1.2).toFixed(2))}
                  step={0.5}
                  value={safePay}
                  onChange={setUsedPayload}
                />
              </div>

              <div className="border-t border-border pt-3">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  {t.constraints.quickBoundariesLabel}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BOUNDARY_PRESETS.map((bp) => {
                    const active = Math.abs(computed.vso - bp.ratio) < 0.0001;
                    return (
                      <Button
                        key={bp.label}
                        size="small"
                        type={active ? 'primary' : 'default'}
                        onClick={() => applyBoundaryRatio(bp.ratio)}
                        className="font-mono text-[11px] tabular-nums"
                      >
                        {bp.label}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Pane: High-Contrast Monospace Formula Readout */}
            <div className="flex flex-col justify-between bg-surface-muted/30 p-4 lg:col-span-5">
              <div className="space-y-3">
                <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-text-muted">
                  {t.constraints.formulaBreakdownTitle}
                </div>

                <div className="wb-progress">
                  <div className="mb-1 flex justify-between gap-2 text-xs">
                    <span className="text-text-muted">{t.constraints.ratioVolume}</span>
                    <span className="font-mono font-semibold tabular-nums text-text">
                      {safeVol}/{selectedVehicle.volumeCapacity} = {computed.volumeRatio.toFixed(4)}
                    </span>
                  </div>
                  <Progress
                    percent={Math.min(100, Number((computed.volumeRatio * 100).toFixed(2)))}
                    showInfo={false}
                    size={['100%', 6]}
                    strokeColor={
                      computed.volumeRatio > 1 + VSO_EPSILON ? '#dc2626' : 'var(--accent)'
                    }
                  />
                </div>

                <div className="wb-progress">
                  <div className="mb-1 flex justify-between gap-2 text-xs">
                    <span className="text-text-muted">{t.constraints.ratioPayload}</span>
                    <span className="font-mono font-semibold tabular-nums text-text">
                      {safePay}/{selectedVehicle.payloadCapacity} = {computed.payloadRatio.toFixed(4)}
                    </span>
                  </div>
                  <Progress
                    percent={Math.min(100, Number((computed.payloadRatio * 100).toFixed(2)))}
                    showInfo={false}
                    size={['100%', 6]}
                    strokeColor={
                      computed.payloadRatio > 1 + VSO_EPSILON ? '#dc2626' : 'var(--amber)'
                    }
                  />
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-[6px] border border-border bg-surface p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                        {t.constraints.exactVso}
                      </div>
                      <div
                        data-testid="lab-vso-value"
                        className="mt-0.5 font-mono text-3xl font-bold leading-none tabular-nums"
                        style={{ color: getUtilizationStroke(computed.utilizationClass) }}
                      >
                        {computed.vso.toFixed(4)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-text-muted">
                        {t.constraints.classificationLabel}
                      </div>
                      <div data-testid="lab-vso-badge">
                        <UtilizationTag
                          utilizationClass={computed.utilizationClass}
                          label={t.classes[computed.utilizationClass].label}
                        />
                      </div>
                    </div>
                  </div>
                  <p className="m-0 mt-2.5 border-t border-border pt-2 text-[11.5px] leading-snug text-text-muted">
                    {t.classes[computed.utilizationClass].interpretation}
                  </p>
                </div>

                <p className="m-0 text-[11px] leading-snug text-text-muted">
                  {t.constraints.boundaryNote}
                </p>

                {computed.utilizationClass === 'OVER_CAPACITY' && (
                  <Alert
                    type="error"
                    showIcon
                    icon={<WarningOutlined />}
                    message={t.constraints.overflowWarning}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compact Fleet Spec Strip */}
      <div className="overflow-hidden rounded-[6px] border border-border bg-surface">
        <div className="border-b border-border px-4 py-2.5">
          <h2 className="m-0 text-[13px] font-semibold text-text">
            {t.constraints.fleetCatalogTitle}
          </h2>
          <p className="m-0 mt-0.5 text-[11.5px] text-text-muted">
            {t.constraints.fleetCatalogSub}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => {
            const selected = vehicle.id === selectedVehicle?.id;
            return (
              <div
                key={vehicle.id}
                className={`flex flex-col justify-between gap-2.5 p-3.5 transition-colors ${
                  selected ? 'bg-accent/5' : 'bg-surface'
                } ${!vehicle.active ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold text-text">
                      {vehicle.name}
                    </div>
                    <div className="text-[11px] text-text-muted">
                      {t.categories[vehicle.category]} · {vehicle.origin}
                    </div>
                  </div>
                  <Switch
                    size="small"
                    checked={vehicle.active}
                    aria-label={`Toggle ${vehicle.name} active`}
                    onChange={() => dispatch(toggleVehicleActive(vehicle.id))}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
                  <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-text">
                    <span>{vehicle.volumeCapacity} m³</span>
                    <span className="text-border" aria-hidden="true">
                      |
                    </span>
                    <span>{vehicle.payloadCapacity.toLocaleString()} kg</span>
                    <span className="text-border" aria-hidden="true">
                      |
                    </span>
                    <span>
                      {vehicle.maxStops} {locale === 'id' ? 'stop' : 'stops'}
                    </span>
                  </div>
                  <Button
                    size="small"
                    type={selected ? 'primary' : 'default'}
                    onClick={() => handleVehicleChange(vehicle.id)}
                    className="text-[11px]"
                  >
                    {t.constraints.inspectVehicle}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Fused 7-Constraints & Thresholds Reference Tables */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="overflow-hidden rounded-[6px] border border-border bg-surface xl:col-span-7">
          <div className="border-b border-border px-4 py-2.5">
            <h2 className="m-0 text-[13px] font-semibold text-text">
              {t.constraints.constraintsListTitle}
            </h2>
          </div>
          <Table<ConstraintDefinition>
            className="fleet-table"
            rowKey="key"
            size="small"
            pagination={false}
            scroll={{ x: 520 }}
            dataSource={project03.constraints}
            columns={constraintColumns}
          />
        </div>

        <div className="overflow-hidden rounded-[6px] border border-border bg-surface xl:col-span-5">
          <div className="border-b border-border px-4 py-2.5">
            <h2 className="m-0 text-[13px] font-semibold text-text">
              {t.constraints.thresholdsTableTitle}
            </h2>
          </div>
          <Table
            className="fleet-table"
            rowKey="key"
            size="small"
            pagination={false}
            dataSource={thresholdRows}
            columns={[
              {
                title: 'Class',
                dataIndex: 'classification',
                key: 'classification',
                render: (cls: UtilizationClass) => (
                  <UtilizationTag utilizationClass={cls} label={t.classes[cls].label} />
                ),
              },
              {
                title: 'Rule',
                dataIndex: 'rule',
                key: 'rule',
                render: (rule: string) => (
                  <code className="font-mono text-[11px] tabular-nums text-text">{rule}</code>
                ),
              },
              {
                title: locale === 'id' ? 'Interpretasi' : 'Interpretation',
                dataIndex: 'interpretation',
                key: 'interpretation',
                render: (val: string) => (
                  <span className="text-[11.5px] text-text-muted">{val}</span>
                ),
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
