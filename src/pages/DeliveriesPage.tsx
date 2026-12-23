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
  Card,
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
  Tag,
  Typography,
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

const { Title, Paragraph } = Typography;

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
      width: 72,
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
      render: (code: string) => <span className="font-mono text-xs font-semibold">{code}</span>,
    },
    {
      title: t.deliveries.columns.origin,
      dataIndex: 'origin',
      key: 'origin',
      render: (origin: OriginHub) => <span className="text-xs">{origin}</span>,
    },
    {
      title: t.deliveries.columns.zone,
      dataIndex: 'destinationZone',
      key: 'destinationZone',
      render: (zone: DestinationZone) => (
        <Tag color="blue" className="m-0 text-[11px]">
          {t.zones[zone]}
        </Tag>
      ),
    },
    {
      title: t.deliveries.columns.stop,
      dataIndex: 'stopId',
      key: 'stopId',
      render: (stop: string) => <span className="font-mono text-xs">{stop}</span>,
    },
    {
      title: t.deliveries.columns.window,
      dataIndex: 'deliveryWindow',
      key: 'deliveryWindow',
      render: (w: DeliveryWindow) => (
        <Tag
          color={w === 'COLD_CHAIN' ? 'geekblue' : w === 'PM_WINDOW' ? 'gold' : 'default'}
          className="m-0 text-[11px]"
        >
          {t.windows[w]}
        </Tag>
      ),
    },
    {
      title: t.deliveries.columns.volume,
      dataIndex: 'volumeM3',
      key: 'volumeM3',
      align: 'right',
      sorter: (a, b) => a.volumeM3 - b.volumeM3,
      render: (v: number) => <span className="font-mono text-xs">{v} m³</span>,
    },
    {
      title: t.deliveries.columns.payload,
      dataIndex: 'payloadKg',
      key: 'payloadKg',
      align: 'right',
      sorter: (a, b) => a.payloadKg - b.payloadKg,
      render: (p: number) => <span className="font-mono text-xs">{p.toLocaleString()} kg</span>,
    },
    {
      title: t.deliveries.columns.categories,
      dataIndex: 'allowedCategories',
      key: 'allowedCategories',
      responsive: ['lg'],
      render: (cats: VehicleCategory[]) => (
        <div className="flex flex-wrap gap-1">
          {cats.map((c) => (
            <Tag key={c} className="m-0 text-[10px]">
              {t.categories[c]}
            </Tag>
          ))}
        </div>
      ),
    },
    {
      title: t.deliveries.columns.actions,
      key: 'actions',
      width: 100,
      align: 'center',
      render: (_, record) => (
        <Space size={4}>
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Title level={1} className="!m-0 !text-2xl !font-bold text-text">
            {t.deliveries.pageTitle}
          </Title>
          <Paragraph className="!mb-0 !mt-1 max-w-3xl text-sm text-text-muted">
            {t.deliveries.pageSubtitle}
          </Paragraph>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>
          {t.deliveries.addOrderButton}
        </Button>
      </div>

      <DisclaimerBar compact />

      <Card size="small" className="border-border bg-surface">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              {t.deliveries.presetHeading}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESET_ORDER.map((presetId) => (
                <Button
                  key={presetId}
                  size="small"
                  type={activePresetId === presetId ? 'primary' : 'default'}
                  onClick={() => dispatch(loadPreset(presetId))}
                >
                  {t.presets[presetId].label}
                </Button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs md:max-w-sm">
            <div className="font-semibold text-text">
              <ExperimentOutlined className="mr-1.5" style={{ color: 'var(--amber)' }} />
              {t.deliveries.boundaryQuickTitle}
            </div>
            <div className="mt-0.5 text-text-muted">{t.deliveries.boundaryQuickDesc}</div>
            <Button
              type="link"
              size="small"
              className="!h-auto !p-0 !pt-1 text-xs font-semibold"
              onClick={() => navigate('/constraints')}
            >
              {t.nav.constraints} →
            </Button>
          </div>
        </div>
      </Card>

      {validationError && <Alert type="error" showIcon message={validationError} />}
      {actionNotice && <Alert type="info" showIcon closable message={actionNotice} />}

      <Card
        size="small"
        className="border-border bg-surface"
        title={
          <div className="flex flex-wrap items-center justify-between gap-2 py-1">
            <h2 className="m-0 text-sm font-semibold text-text">
              {t.deliveries.tableHeading(filteredOrders.length)}
            </h2>
            <Space wrap size="small">
              <Input
                allowClear
                size="small"
                prefix={<SearchOutlined />}
                placeholder={t.deliveries.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: 200 }}
              />
              <Select
                size="small"
                value={originFilter}
                onChange={setOriginFilter}
                style={{ width: 130 }}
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
                style={{ width: 145 }}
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
                style={{ width: 140 }}
                aria-label={t.deliveries.filterWindow}
                options={[
                  { label: `${t.deliveries.filterWindow}: ${t.deliveries.allFilter}`, value: 'ALL' },
                  ...ALL_WINDOWS.map((w) => ({ label: t.windows[w], value: w })),
                ]}
              />
            </Space>
          </div>
        }
      >
        <Table<DeliveryOrder>
          className="fleet-table"
          rowKey="id"
          size="small"
          scroll={{ x: 860 }}
          pagination={{ pageSize: 10, hideOnSinglePage: true }}
          dataSource={filteredOrders}
          columns={columns}
        />
      </Card>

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
