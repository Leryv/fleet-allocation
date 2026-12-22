import { describe, expect, it } from 'vitest';
import { createAppStore } from '../src/store';
import {
  addOrder,
  ALLOCATION_PRESETS,
  loadPreset,
  removeOrder,
  resetMockData,
  toggleVehicleActive,
  updateOrder,
} from '../src/store/allocationSlice';

describe('allocationSlice', () => {
  it('loads presets cleanly', () => {
    const store = createAppStore();
    store.dispatch(loadPreset('multi-hub-constraints'));
    const state = store.getState().allocation;
    expect(state.activePresetId).toBe('multi-hub-constraints');
    expect(state.orders.length).toBe(ALLOCATION_PRESETS['multi-hub-constraints'].orders.length);
  });

  it('validates addOrder and rejects invalid entries', () => {
    const store = createAppStore();
    const initialCount = store.getState().allocation.orders.length;

    store.dispatch(
      addOrder({
        orderCode: '  ',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-1',
        volumeM3: 2,
        payloadKg: 200,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['CDD_BOX'],
      }),
    );

    expect(store.getState().allocation.validationError).toContain('Order Code');
    expect(store.getState().allocation.orders.length).toBe(initialCount);
  });

  it('adds, updates, and removes mock orders cleanly', () => {
    const store = createAppStore();
    store.dispatch(
      addOrder({
        orderCode: 'do-777',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-North',
        stopId: 'stop-z1',
        volumeM3: 2.2,
        payloadKg: 450,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['CDE_BOX', 'CDD_BOX'],
      }),
    );

    const added = store.getState().allocation.orders.find((o) => o.orderCode === 'DO-777');
    expect(added).toBeDefined();
    if (!added) return;

    store.dispatch(
      updateOrder({
        id: added.id,
        orderCode: 'DO-778',
        origin: added.origin,
        destinationZone: added.destinationZone,
        stopId: added.stopId,
        volumeM3: 3.1,
        payloadKg: 600,
        deliveryWindow: added.deliveryWindow,
        allowedCategories: ['CDD_BOX'],
      }),
    );
    expect(
      store.getState().allocation.orders.find((o) => o.id === added.id)?.orderCode,
    ).toBe('DO-778');

    store.dispatch(removeOrder(added.id));
    expect(store.getState().allocation.orders.some((o) => o.id === added.id)).toBe(false);
  });

  it('toggles vehicle availability and resets to deterministic seed state', () => {
    const store = createAppStore();
    const targetId = store.getState().allocation.vehicles[0]?.id;
    expect(targetId).toBeDefined();
    if (!targetId) return;

    store.dispatch(toggleVehicleActive(targetId));
    expect(store.getState().allocation.vehicles[0]?.active).toBe(false);

    store.dispatch(loadPreset('tight-capacity-stress'));
    store.dispatch(resetMockData());

    const state = store.getState().allocation;
    expect(state.activePresetId).toBe('mixed-bottleneck');
    expect(state.vehicles[0]?.active).toBe(true);
    expect(state.orders.length).toBe(ALLOCATION_PRESETS['mixed-bottleneck'].orders.length);
  });
});
