import {
  ExperimentOutlined,
  TruckOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  InputNumber,
  Progress,
  Row,
  Select,
  Slider,
  Switch,
  Table,
  Typography,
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

const { Title, Paragraph, Text } = Typography;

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
      width: 48,
      align: 'center',
      render: (num: number) => <span className="font-mono text-xs font-semibold">{num}</span>,
    },
    {
      title: 'Key',
      dataIndex: 'key',
      key: 'key',
      width: 230,
      render: (key: ConstraintDefinition['key']) => (
        <code className="rounded bg-surface-muted px-1.5 py-0.5 text-[11px] font-semibold">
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
          <div className="text-xs text-text-muted">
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
    <div className="space-y-5">
      <div>
        <Title level={1} className="!m-0 !text-2xl !font-bold text-text">
          {t.constraints.pageTitle}
        </Title>
        <Paragraph className="!mb-0 !mt-1 max-w-3xl text-sm text-text-muted">
          {t.constraints.pageSubtitle}
        </Paragraph>
      </div>

      <DisclaimerBar compact />

      {/* Interactive VSO Formula & Boundary Explorer */}
      {selectedVehicle && (
        <Card
          size="small"
          className="border-sky-500/40 bg-surface shadow-sm"
          title={
            <div className="flex flex-wrap items-center justify-between gap-2 py-1">
              <div>
                <div className="text-sm font-semibold text-text">
                  <ExperimentOutlined className="mr-1.5 text-accent" />
                  {t.constraints.labTitle}
                </div>
                <div className="text-xs font-normal text-text-muted">
                  {t.constraints.labSubtitle}
                </div>
              </div>
              <UtilizationTag
                utilizationClass={computed.utilizationClass}
                label={t.classes[computed.utilizationClass].label}
              />
            </div>
          }
        >
          <div className="mb-4 rounded-lg border border-border bg-surface-muted px-3.5 py-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              {t.constraints.formulaCardTitle}
            </div>
            <code className="mt-0.5 block font-mono text-xs font-semibold text-text sm:text-sm">
              {project03.vsoFormulaText}
            </code>
            <div className="mt-1 text-[11px] text-text-muted">
              {t.constraints.boundaryNote} (<code>VSO_EPSILON = {VSO_EPSILON}</code>)
            </div>
          </div>

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={13}>
              <div className="space-y-4">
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
                      {t.constraints.usedVolumeLabel} (max {selectedVehicle.volumeCapacity} m³)
                    </label>
                    <InputNumber
                      id="vso-vol-input"
                      size="small"
                      min={0}
                      max={Number((selectedVehicle.volumeCapacity * 1.3).toFixed(2))}
                      step={0.01}
                      value={safeVol}
                      onChange={(val) => setUsedVolume(Number(val ?? 0))}
                      style={{ width: 115 }}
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
                      {t.constraints.usedPayloadLabel} (max{' '}
                      {selectedVehicle.payloadCapacity.toLocaleString()} kg)
                    </label>
                    <InputNumber
                      id="vso-pay-input"
                      size="small"
                      min={0}
                      max={Number((selectedVehicle.payloadCapacity * 1.3).toFixed(2))}
                      step={1}
                      value={safePay}
                      onChange={(val) => setUsedPayload(Number(val ?? 0))}
                      style={{ width: 115 }}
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

                <div>
                  <div className="mb-2 text-xs font-semibold text-text">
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
                          className="font-mono text-[11px]"
                        >
                          {bp.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Col>

            <Col xs={24} lg={11}>
              <div className="flex h-full flex-col justify-between rounded-lg border border-border bg-bg p-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                    {t.constraints.formulaBreakdownTitle}
                  </div>

                  <div className="mt-3 space-y-3">
                    <div>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-text-muted">{t.constraints.ratioVolume}</span>
                        <span className="font-mono font-semibold text-text">
                          {safeVol} / {selectedVehicle.volumeCapacity} ={' '}
                          {computed.volumeRatio.toFixed(4)} ({(computed.volumeRatio * 100).toFixed(2)}%)
                        </span>
                      </div>
                      <Progress
                        percent={Math.min(100, Number((computed.volumeRatio * 100).toFixed(2)))}
                        showInfo={false}
                        strokeColor={
                          computed.volumeRatio > 1 + VSO_EPSILON
                            ? '#dc2626'
                            : '#038fde'
                        }
                      />
                    </div>

                    <div>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-text-muted">{t.constraints.ratioPayload}</span>
                        <span className="font-mono font-semibold text-text">
                          {safePay} / {selectedVehicle.payloadCapacity} ={' '}
                          {computed.payloadRatio.toFixed(4)} ({(computed.payloadRatio * 100).toFixed(2)}%)
                        </span>
                      </div>
                      <Progress
                        percent={Math.min(100, Number((computed.payloadRatio * 100).toFixed(2)))}
                        showInfo={false}
                        strokeColor={
                          computed.payloadRatio > 1 + VSO_EPSILON
                            ? '#dc2626'
                            : '#f59e0b'
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-lg border border-border bg-surface p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-text-muted">
                        {t.constraints.exactVso}
                      </div>
                      <div
                        data-testid="lab-vso-value"
                        className="font-mono text-2xl font-bold"
                        style={{ color: getUtilizationStroke(computed.utilizationClass) }}
                      >
                        {computed.vso.toFixed(4)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="mb-1 text-[11px] uppercase tracking-wider text-text-muted">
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
                  <Text className="mt-2 block text-xs text-text-muted">
                    {t.classes[computed.utilizationClass].interpretation}
                  </Text>
                </div>

                {computed.utilizationClass === 'OVER_CAPACITY' && (
                  <Alert
                    type="error"
                    showIcon
                    icon={<WarningOutlined />}
                    className="mt-3"
                    message={t.constraints.overflowWarning}
                  />
                )}
              </div>
            </Col>
          </Row>
        </Card>
      )}

      {/* Fleet Vehicle Catalog */}
      <Card
        size="small"
        className="border-border bg-surface"
        title={
          <div className="py-1">
            <div className="text-sm font-semibold text-text">
              {t.constraints.fleetCatalogTitle}
            </div>
            <div className="text-xs font-normal text-text-muted">
              {t.constraints.fleetCatalogSub}
            </div>
          </div>
        }
      >
        <Row gutter={[12, 12]}>
          {vehicles.map((vehicle) => (
            <Col key={vehicle.id} xs={24} sm={12} lg={8}>
              <div
                className={`flex h-full flex-col justify-between rounded-lg border p-4 transition-colors ${
                  vehicle.id === selectedVehicle?.id
                    ? 'border-sky-500 bg-sky-500/5'
                    : 'border-border bg-bg'
                } ${!vehicle.active ? 'opacity-60' : ''}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-text">
                        <TruckOutlined className="mr-1.5 text-accent" />
                        {vehicle.name}
                      </div>
                      <div className="mt-0.5 text-xs text-text-muted">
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
                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-md bg-surface p-2 text-center text-[11px]">
                    <div>
                      <div className="text-text-muted">{t.constraints.maxVolume}</div>
                      <div className="font-mono font-semibold text-text">
                        {vehicle.volumeCapacity} m³
                      </div>
                    </div>
                    <div>
                      <div className="text-text-muted">{t.constraints.maxPayload}</div>
                      <div className="font-mono font-semibold text-text">
                        {vehicle.payloadCapacity.toLocaleString()} kg
                      </div>
                    </div>
                    <div>
                      <div className="text-text-muted">{t.constraints.maxStops}</div>
                      <div className="font-mono font-semibold text-text">
                        {vehicle.maxStops}
                      </div>
                    </div>
                  </div>
                </div>
                <Button
                  size="small"
                  className="mt-3"
                  type={vehicle.id === selectedVehicle?.id ? 'primary' : 'default'}
                  onClick={() => handleVehicleChange(vehicle.id)}
                >
                  {t.constraints.inspectVehicle}
                </Button>
              </div>
            </Col>
          ))}
        </Row>
      </Card>

      {/* Constraints & Thresholds Reference */}
      <Row gutter={[16, 16]}>
        <Col xs={24} xl={14}>
          <Card
            size="small"
            className="h-full border-border bg-surface"
            title={
              <span className="text-sm font-semibold text-text">
                {t.constraints.constraintsListTitle}
              </span>
            }
          >
            <Table<ConstraintDefinition>
              className="fleet-table"
              rowKey="key"
              size="small"
              pagination={false}
              scroll={{ x: 520 }}
              dataSource={project03.constraints}
              columns={constraintColumns}
            />
          </Card>
        </Col>
        <Col xs={24} xl={10}>
          <Card
            size="small"
            className="h-full border-border bg-surface"
            title={
              <span className="text-sm font-semibold text-text">
                {t.constraints.thresholdsTableTitle}
              </span>
            }
          >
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
                  render: (rule: string) => <code className="text-xs">{rule}</code>,
                },
                {
                  title: locale === 'id' ? 'Interpretasi' : 'Interpretation',
                  dataIndex: 'interpretation',
                  key: 'interpretation',
                  render: (val: string) => (
                    <span className="text-xs text-text-muted">{val}</span>
                  ),
                },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
