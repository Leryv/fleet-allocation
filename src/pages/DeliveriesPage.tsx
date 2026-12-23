import {
  DeleteOutlined,
  EditOutlined,
  ExperimentOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Checkbox,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DisclaimerBar } from '../components/common/DisclaimerBar';
import { translations } from '../i18n/translations';
import { useAppDispatch, useAppSelector } from '../store';
import {
  addOrder,
  clearValidationError,
  loadPreset,
  removeOrder,
  toggleOrderSelected,
  updateOrder,
  type AddOrderPayload,
  type PresetId,
} from '../store/allocationSlice';
import type {
  DeliveryOrder,
  DeliveryWindow,
  DestinationZone,
  OriginHub,
  VehicleCategory,
} from '../types/domain';

const ALL_CATEGORIES: VehicleCategory[] = [
  'BLIND_VAN',
  'CDE_BOX',
  'CDD_BOX',
  'REEFER_BOX',
  'WINGBOX',
];

const ALL_ORIGINS: OriginHub[] = ['Hub-Jakarta', 'Hub-Bekasi'];
const ALL_ZONES: DestinationZone[] = ['Corridor-North', 'Corridor-East', 'Corridor-South'];
const ALL_WINDOWS: DeliveryWindow[] = ['AM_WINDOW', 'PM_WINDOW', 'COLD_CHAIN'];

const PRESET_ORDER: PresetId[] = [
  'mixed-bottleneck',
  'multi-hub-constraints',
  'tight-capacity-stress',
  'vso-boundary-showcase',
];

export function DeliveriesPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const locale = useAppSelector((s) => s.ui.locale);
  const { orders, selectedOrderIds, activePresetId, validationError, actionNotice } =
    useAppSelector((s) => s.allocation);
  const t = translations[locale];

  const [search, setSearch] = useState('');
  const [originFilter, setOriginFilter] = useState<string>('ALL');
  const [zoneFilter, setZoneFilter] = useState<string>('ALL');
  const [windowFilter, setWindowFilter] = useState<string>('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<DeliveryOrder | null>(null);
  const [form] = Form.useForm<AddOrderPayload>();

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (originFilter !== 'ALL' && o.origin !== originFilter) return false;
      if (zoneFilter !== 'ALL' && o.destinationZone !== zoneFilter) return false;
      if (windowFilter !== 'ALL' && o.deliveryWindow !== windowFilter) return false;
      if (
        q &&
        !o.orderCode.toLowerCase().includes(q) &&
        !o.stopId.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, search, originFilter, zoneFilter, windowFilter]);

  const openAddModal = () => {
    setEditingOrder(null);
    dispatch(clearValidationError());
    form.setFieldsValue({
      orderCode: `DO-${Math.floor(400 + orders.length * 7)}`,
      origin: 'Hub-Jakarta',
      destinationZone: 'Corridor-North',
      stopId: `STOP-N${orders.length + 1}`,
      deliveryWindow: 'AM_WINDOW',
      volumeM3: 2.5,
      payloadKg: 600,
      allowedCategories: ['CDE_BOX', 'CDD_BOX'],
    });
    setModalOpen(true);
  };

  const openEditModal = (order: DeliveryOrder) => {
    setEditingOrder(order);
    dispatch(clearValidationError());
    form.setFieldsValue({
      orderCode: order.orderCode,
      origin: order.origin,
      destinationZone: order.destinationZone,
      stopId: order.stopId,
      deliveryWindow: order.deliveryWindow,
      volumeM3: order.volumeM3,
      payloadKg: order.payloadKg,
      allowedCategories: [...order.allowedCategories],
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    if (editingOrder) {
      dispatch(updateOrder({ id: editingOrder.id, ...values }));
    } else {
      dispatch(addOrder(values));
    }
    setModalOpen(false);
    setEditingOrder(null);
  };

  const columns: ColumnsType<DeliveryOrder> = [
    {
      title: t.deliveries.columns.include,
      key: 'include',
      width: 68,
      align: 'center',
      render: (_, record) => (
        <Switch
          size="small"
          checked={selectedOrderIds.includes(record.id)}
          aria-label={`${t.deliveries.includeToggleAria} ${record.orderCode}`}
          onChange={() => dispatch(toggleOrderSelected(record.id))}
        />
      ),
    },
    {
      title: t.deliveries.columns.order,
      dataIndex: 'orderCode',
      key: 'orderCode',
      sorter: (a, b) => a.orderCode.localeCompare(b.orderCode),
      render: (code: string) => (
        <span className="font-mono text-xs font-semibold tabular-nums text-text">
          {code}
        </span>
      ),
    },
    {
      title: t.deliveries.columns.origin,
      dataIndex: 'origin',
      key: 'origin',
      render: (origin: OriginHub) => <span className="text-xs text-text">{origin}</span>,
    },
    {
      title: t.deliveries.columns.zone,
      dataIndex: 'destinationZone',
      key: 'zone',
      render: (zone: DestinationZone) => (
        <span className="wb-badge wb-badge-neutral">{t.zones[zone]}</span>
      ),
    },
    {
      title: t.deliveries.columns.stop,
      dataIndex: 'stopId',
      key: 'stopId',
      render: (stop: string) => (
        <span className="font-mono text-xs tabular-nums text-text-muted">{stop}</span>
      ),
    },
    {
      title: t.deliveries.columns.window,
      dataIndex: 'deliveryWindow',
      key: 'deliveryWindow',
      render: (w: DeliveryWindow) => (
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
      title: t.deliveries.columns.volume,
      dataIndex: 'volumeM3',
      key: 'volumeM3',
      align: 'right',
      sorter: (a, b) => a.volumeM3 - b.volumeM3,
      render: (v: number) => (
        <span className="font-mono text-xs tabular-nums text-text">{v} m³</span>
      ),
    },
    {
      title: t.deliveries.columns.payload,
      dataIndex: 'payloadKg',
      key: 'payloadKg',
      align: 'right',
      sorter: (a, b) => a.payloadKg - b.payloadKg,
      render: (p: number) => (
        <span className="font-mono text-xs tabular-nums text-text">
          {p.toLocaleString()} kg
        </span>
      ),
    },
    {
      title: t.deliveries.columns.categories,
      dataIndex: 'allowedCategories',
      key: 'allowedCategories',
      responsive: ['lg'],
      render: (cats: VehicleCategory[]) => (
        <div className="flex flex-wrap gap-1">
          {cats.map((c) => (
            <span key={c} className="wb-badge wb-badge-neutral font-mono text-[10px]">
              {t.categories[c]}
            </span>
          ))}
        </div>
      ),
    },
    {
      title: t.deliveries.columns.actions,
      key: 'actions',
      width: 92,
      align: 'center',
      render: (_, record) => (
        <Space size={2}>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            aria-label={`${t.deliveries.editAria} ${record.orderCode}`}
            onClick={() => openEditModal(record)}
          />
          <Popconfirm
            title={t.deliveries.confirmDelete}
            onConfirm={() => dispatch(removeOrder(record.id))}
            okText="Yes"
            cancelText={t.deliveries.cancel}
          >
            <Button
              type="text"
              danger
              size="small"
              icon={<DeleteOutlined />}
              aria-label={`${t.deliveries.removeAria} ${record.orderCode}`}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Flat Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
        <div className="max-w-3xl">
          <h1 className="m-0 text-2xl font-bold tracking-tight text-text">
            {t.deliveries.pageTitle}
          </h1>
          <p className="m-0 mt-1 text-[13px] text-text-muted">{t.deliveries.pageSubtitle}</p>
        </div>
        <Button type="primary" size="middle" icon={<PlusOutlined />} onClick={openAddModal}>
          {t.deliveries.addOrderButton}
        </Button>
      </div>

      <DisclaimerBar compact />

      {/* Compact Preset & Boundary-Lab Link Bar */}
      <div className="flex flex-col gap-3 rounded-[6px] border border-border bg-surface px-4 py-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-text-muted">
            {t.deliveries.presetHeading}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {PRESET_ORDER.map((presetId) => {
              const active = activePresetId === presetId;
              return (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => dispatch(loadPreset(presetId))}
                  aria-pressed={active}
                  className={`rounded-[5px] border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-accent bg-accent text-accent-contrast'
                      : 'border-border bg-bg text-text hover:bg-surface-muted'
                  }`}
                >
                  {t.presets[presetId].label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-l-2 border-amber pl-3 text-xs md:max-w-sm">
          <div className="flex items-center gap-1.5 font-semibold text-text">
            <ExperimentOutlined style={{ color: 'var(--amber)' }} />
            <span>{t.deliveries.boundaryQuickTitle}</span>
          </div>
          <div className="mt-0.5 text-[11px] leading-snug text-text-muted">
            {t.deliveries.boundaryQuickDesc}
          </div>
          <button
            type="button"
            onClick={() => navigate('/constraints')}
            className="mt-1 text-[11.5px] font-semibold text-accent hover:underline"
          >
            {t.nav.constraints} →
          </button>
        </div>
      </div>

      {validationError && <Alert type="error" showIcon message={validationError} />}
      {actionNotice && (
        <div className="border-l-2 border-accent bg-surface-muted/60 px-3 py-1.5 text-xs text-text-muted">
          {actionNotice}
        </div>
      )}

      {/* Single Fused Search/Filter Toolbar + Delivery Orders Table */}
      <div className="overflow-hidden rounded-[6px] border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border px-4 py-2.5">
          <h2 className="m-0 font-mono text-[13px] font-semibold tabular-nums text-text">
            {t.deliveries.tableHeading(filteredOrders.length)}
          </h2>
          <Space wrap size={6}>
            <Input
              allowClear
              size="small"
              prefix={<SearchOutlined className="text-text-muted" />}
              placeholder={t.deliveries.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 200 }}
            />
            <Select
              size="small"
              value={originFilter}
              onChange={setOriginFilter}
              style={{ width: 132 }}
              aria-label={t.deliveries.filterOrigin}
              options={[
                { label: `${t.deliveries.filterOrigin}: ${t.deliveries.allFilter}`, value: 'ALL' },
                ...ALL_ORIGINS.map((o) => ({ label: o, value: o })),
              ]}
            />
            <Select
              size="small"
              value={zoneFilter}
              onChange={setZoneFilter}
              style={{ width: 146 }}
              aria-label={t.deliveries.filterZone}
              options={[
                { label: `${t.deliveries.filterZone}: ${t.deliveries.allFilter}`, value: 'ALL' },
                ...ALL_ZONES.map((z) => ({ label: t.zones[z], value: z })),
              ]}
            />
            <Select
              size="small"
              value={windowFilter}
              onChange={setWindowFilter}
              style={{ width: 142 }}
              aria-label={t.deliveries.filterWindow}
              options={[
                { label: `${t.deliveries.filterWindow}: ${t.deliveries.allFilter}`, value: 'ALL' },
                ...ALL_WINDOWS.map((w) => ({ label: t.windows[w], value: w })),
              ]}
            />
          </Space>
        </div>

        <Table<DeliveryOrder>
          className="fleet-table"
          rowKey="id"
          size="small"
          scroll={{ x: 860 }}
          pagination={{ pageSize: 10, hideOnSinglePage: true }}
          dataSource={filteredOrders}
          columns={columns}
        />
      </div>

      <Modal
        open={modalOpen}
        title={editingOrder ? t.deliveries.editOrderTitle : t.deliveries.addOrderTitle}
        okText={t.deliveries.saveOrder}
        cancelText={t.deliveries.cancel}
        onOk={() => void handleSubmit()}
        onCancel={() => {
          setModalOpen(false);
          setEditingOrder(null);
        }}
        destroyOnHidden
      >
        <Form<AddOrderPayload> form={form} layout="vertical" className="mt-3">
          <div className="grid gap-x-3 sm:grid-cols-2">
            <Form.Item
              name="orderCode"
              label={t.deliveries.form.orderCode}
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="stopId"
              label={t.deliveries.form.stopId}
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>
            <Form.Item name="origin" label={t.deliveries.form.origin} rules={[{ required: true }]}>
              <Select options={ALL_ORIGINS.map((o) => ({ label: o, value: o }))} />
            </Form.Item>
            <Form.Item
              name="destinationZone"
              label={t.deliveries.form.zone}
              rules={[{ required: true }]}
            >
              <Select options={ALL_ZONES.map((z) => ({ label: t.zones[z], value: z }))} />
            </Form.Item>
            <Form.Item
              name="deliveryWindow"
              label={t.deliveries.form.window}
              rules={[{ required: true }]}
            >
              <Select options={ALL_WINDOWS.map((w) => ({ label: t.windows[w], value: w }))} />
            </Form.Item>
            <div />
            <Form.Item
              name="volumeM3"
              label={t.deliveries.form.volume}
              rules={[{ required: true }]}
            >
              <InputNumber min={0.01} step={0.1} className="w-full" />
            </Form.Item>
            <Form.Item
              name="payloadKg"
              label={t.deliveries.form.payload}
              rules={[{ required: true }]}
            >
              <InputNumber min={1} step={50} className="w-full" />
            </Form.Item>
          </div>
          <Form.Item
            name="allowedCategories"
            label={t.deliveries.form.allowedCategories}
            rules={[{ required: true }]}
          >
            <Checkbox.Group
              options={ALL_CATEGORIES.map((c) => ({ label: t.categories[c], value: c }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
