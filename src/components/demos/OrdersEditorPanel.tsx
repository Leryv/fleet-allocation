import { AlertCircle, Plus, Trash2, Truck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  addOrder,
  clearValidationError,
  removeOrder,
  toggleVehicleActive,
  updateOrder,
} from '../../store/allocationSlice';
import type {
  DeliveryOrder,
  DeliveryWindow,
  DestinationZone,
  OriginHub,
  VehicleCategory,
} from '../../types/domain';

const ORIGINS: OriginHub[] = ['Hub-Jakarta', 'Hub-Bekasi'];
const ZONES: DestinationZone[] = ['Corridor-North', 'Corridor-East', 'Corridor-South'];
const WINDOWS: DeliveryWindow[] = ['AM_WINDOW', 'PM_WINDOW', 'COLD_CHAIN'];
const CATEGORIES: VehicleCategory[] = [
  'BLIND_VAN',
  'CDE_BOX',
  'CDD_BOX',
  'REEFER_BOX',
  'WINGBOX',
];

export function OrdersEditorPanel() {
  const dispatch = useAppDispatch();
  const orders = useAppSelector((s) => s.allocation.orders);
  const vehicles = useAppSelector((s) => s.allocation.vehicles);
  const validationError = useAppSelector((s) => s.allocation.validationError);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [orderCode, setOrderCode] = useState('DO-501');
  const [origin, setOrigin] = useState<OriginHub>('Hub-Jakarta');
  const [destinationZone, setDestinationZone] = useState<DestinationZone>('Corridor-North');
  const [stopId, setStopId] = useState('STOP-N2');
  const [volumeM3, setVolumeM3] = useState('2.5');
  const [payloadKg, setPayloadKg] = useState('500');
  const [deliveryWindow, setDeliveryWindow] = useState<DeliveryWindow>('AM_WINDOW');
  const [allowedCategories, setAllowedCategories] = useState<VehicleCategory[]>([
    'BLIND_VAN',
    'CDE_BOX',
    'CDD_BOX',
  ]);

  function openNewForm() {
    dispatch(clearValidationError());
    setEditingId(null);
    setOrderCode(`DO-${500 + orders.length + 1}`);
    setOrigin('Hub-Jakarta');
    setDestinationZone('Corridor-North');
    setStopId('STOP-N2');
    setVolumeM3('2.5');
    setPayloadKg('500');
    setDeliveryWindow('AM_WINDOW');
    setAllowedCategories(['BLIND_VAN', 'CDE_BOX', 'CDD_BOX']);
    setFormOpen(true);
  }

  function startEdit(order: DeliveryOrder) {
    dispatch(clearValidationError());
    setEditingId(order.id);
    setOrderCode(order.orderCode);
    setOrigin(order.origin);
    setDestinationZone(order.destinationZone);
    setStopId(order.stopId);
    setVolumeM3(String(order.volumeM3));
    setPayloadKg(String(order.payloadKg));
    setDeliveryWindow(order.deliveryWindow);
    setAllowedCategories([...order.allowedCategories]);
    setFormOpen(true);
  }

  function toggleCategory(cat: VehicleCategory) {
    setAllowedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      orderCode,
      origin,
      destinationZone,
      stopId,
      volumeM3: Number(volumeM3),
      payloadKg: Number(payloadKg),
      deliveryWindow,
      allowedCategories,
    };

    if (editingId) {
      dispatch(updateOrder({ id: editingId, ...payload }));
    } else {
      dispatch(addOrder(payload));
    }

    if (
      orderCode.trim() &&
      stopId.trim() &&
      Number(volumeM3) > 0 &&
      Number(payloadKg) > 0 &&
      allowedCategories.length > 0
    ) {
      setFormOpen(false);
      setEditingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-border bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-text">
              Mock Delivery Orders ({orders.length})
            </h3>
            <p className="text-xs text-text-muted">
              Add, edit, or remove orders to re-run FIRST_FIT and VSO-BFD side by side.
            </p>
          </div>
          <button
            type="button"
            aria-expanded={formOpen}
            onClick={() => (formOpen ? setFormOpen(false) : openNewForm())}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-contrast hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {formOpen ? 'Close Form' : 'Add Mock Order'}
          </button>
        </div>

        {validationError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-md badge-danger px-3 py-2 text-sm"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{validationError}</p>
          </div>
        )}

        {formOpen && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-3"
          >
            <div>
              <label htmlFor="ord-code" className="block text-xs font-semibold text-text">
                Order Code
              </label>
              <input
                id="ord-code"
                type="text"
                required
                value={orderCode}
                onChange={(e) => setOrderCode(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-bg px-2.5 py-1.5 font-mono text-sm text-text"
              />
            </div>

            <div>
              <label htmlFor="ord-origin" className="block text-xs font-semibold text-text">
                Origin Hub
              </label>
              <select
                id="ord-origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value as OriginHub)}
                className="mt-1 w-full rounded-md border border-border bg-bg px-2.5 py-1.5 text-sm text-text"
              >
                {ORIGINS.map((hub) => (
                  <option key={hub} value={hub}>{hub}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ord-zone" className="block text-xs font-semibold text-text">
                Destination Corridor
              </label>
              <select
                id="ord-zone"
                value={destinationZone}
                onChange={(e) => setDestinationZone(e.target.value as DestinationZone)}
                className="mt-1 w-full rounded-md border border-border bg-bg px-2.5 py-1.5 text-sm text-text"
              >
                {ZONES.map((zone) => (
                  <option key={zone} value={zone}>{zone}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ord-stop" className="block text-xs font-semibold text-text">
                Stop ID
              </label>
              <input
                id="ord-stop"
                type="text"
                required
                value={stopId}
                onChange={(e) => setStopId(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-bg px-2.5 py-1.5 font-mono text-sm text-text"
              />
            </div>

            <div>
              <label htmlFor="ord-vol" className="block text-xs font-semibold text-text">
                Volume (m³)
              </label>
              <input
                id="ord-vol"
                type="number"
                step="0.1"
                min="0.1"
                required
                value={volumeM3}
                onChange={(e) => setVolumeM3(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-bg px-2.5 py-1.5 font-mono text-sm text-text"
              />
            </div>

            <div>
              <label htmlFor="ord-pay" className="block text-xs font-semibold text-text">
                Payload (kg)
              </label>
              <input
                id="ord-pay"
                type="number"
                step="10"
                min="1"
                required
                value={payloadKg}
                onChange={(e) => setPayloadKg(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-bg px-2.5 py-1.5 font-mono text-sm text-text"
              />
            </div>

            <div>
              <label htmlFor="ord-win" className="block text-xs font-semibold text-text">
                Delivery Window
              </label>
              <select
                id="ord-win"
                value={deliveryWindow}
                onChange={(e) => setDeliveryWindow(e.target.value as DeliveryWindow)}
                className="mt-1 w-full rounded-md border border-border bg-bg px-2.5 py-1.5 text-sm text-text"
              >
                {WINDOWS.map((win) => (
                  <option key={win} value={win}>{win}</option>
                ))}
              </select>
            </div>

            <fieldset className="sm:col-span-2">
              <legend className="text-xs font-semibold text-text">Allowed Vehicle Categories</legend>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const checked = allowedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleCategory(cat)}
                      className={`rounded-md border px-2 py-1 font-mono text-[11px] font-medium ${
                        checked
                          ? 'border-accent bg-accent text-accent-contrast'
                          : 'border-border bg-surface-muted text-text-muted'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="sm:col-span-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                  dispatch(clearValidationError());
                }}
                className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-accent px-4 py-1.5 text-xs font-semibold text-accent-contrast hover:opacity-90"
              >
                {editingId ? 'Save Order Changes' : 'Save Order'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 overflow-x-auto rounded-md border border-border">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <caption className="sr-only">Mock delivery orders input queue</caption>
            <thead className="bg-surface-muted uppercase tracking-wide text-text-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">Order</th>
                <th scope="col" className="px-3 py-2 font-semibold">Route &amp; Window</th>
                <th scope="col" className="px-3 py-2 font-semibold">Vol / Pay</th>
                <th scope="col" className="px-3 py-2 font-semibold">Allowed Categories</th>
                <th scope="col" className="px-3 py-2 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => (
                <tr key={order.id} className="bg-surface">
                  <td className="px-3 py-2 font-mono font-semibold text-text">
                    {order.orderCode}
                    <span className="block text-[10px] font-normal text-text-muted">{order.stopId}</span>
                  </td>
                  <td className="px-3 py-2 text-text">
                    {order.origin} → {order.destinationZone}
                    <span className="block font-mono text-[10px] text-text-muted">
                      {order.deliveryWindow}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-text">
                    {order.volumeM3} m³ / {order.payloadKg} kg
                  </td>
                  <td className="px-3 py-2 font-mono text-[11px] text-text-muted">
                    {order.allowedCategories.join(', ')}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(order)}
                        aria-label={`Edit order ${order.orderCode}`}
                        className="rounded border border-border bg-surface-muted px-2 py-1 text-[11px] font-medium text-text hover:border-accent"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch(removeOrder(order.id))}
                        aria-label={`Remove order ${order.orderCode}`}
                        className="inline-flex items-center rounded border border-border bg-surface p-1 text-text-muted hover:text-text"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-surface p-5">
        <h3 className="inline-flex items-center gap-2 text-base font-semibold text-text">
          <Truck className="h-4 w-4 text-accent" aria-hidden="true" />
          Mock Fleet Vehicles ({vehicles.filter((v) => v.active).length} active)
        </h3>
        <p className="mt-0.5 text-xs text-text-muted">
          Toggle vehicles active/inactive to test capacity shortages and category suitability constraints.
        </p>

        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <li
              key={vehicle.id}
              className={`flex flex-col justify-between rounded-md border p-3.5 text-xs ${
                vehicle.active
                  ? 'border-border bg-surface-muted'
                  : 'border-border bg-bg opacity-65'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-text">{vehicle.name}</span>
                  <span className="rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[10px] text-text-muted">
                    {vehicle.category}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-text-muted">
                  {vehicle.origin} · max {vehicle.maxStops} stops
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-text">
                  {vehicle.volumeCapacity} m³ / {vehicle.payloadCapacity} kg
                </p>
              </div>
              <button
                type="button"
                aria-pressed={vehicle.active}
                onClick={() => dispatch(toggleVehicleActive(vehicle.id))}
                className={`mt-3 w-full rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  vehicle.active
                    ? 'border-accent/50 bg-surface text-accent hover:bg-accent hover:text-accent-contrast'
                    : 'border-border bg-surface text-text-muted hover:text-text'
                }`}
              >
                {vehicle.active ? 'Active — Click to Disable' : 'Inactive — Click to Enable'}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
