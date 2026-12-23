import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  DeliveryOrder,
  DeliveryWindow,
  DestinationZone,
  FleetVehicle,
  OriginHub,
  VehicleCategory,
} from '../types/domain';

export type PresetId =
  | 'mixed-bottleneck'
  | 'multi-hub-constraints'
  | 'tight-capacity-stress'
  | 'vso-boundary-showcase';

export interface AllocationPresetMeta {
  id: PresetId;
  label: string;
  description: string;
  vehicles: FleetVehicle[];
  orders: DeliveryOrder[];
}

export const ALLOCATION_PRESETS: Record<PresetId, AllocationPresetMeta> = {
  'mixed-bottleneck': {
    id: 'mixed-bottleneck',
    label: 'Mixed Bottleneck',
    description:
      'Same 8 Corridor-North/East orders arriving small-first so FIRST_FIT wastes a large vehicle while VSO-BFD consolidates cleanly.',
    vehicles: [
      {
        id: 'VH-01',
        name: 'CDD Box #1',
        category: 'CDD_BOX',
        origin: 'Hub-Jakarta',
        volumeCapacity: 14,
        payloadCapacity: 4000,
        maxStops: 3,
        active: true,
      },
      {
        id: 'VH-02',
        name: 'CDE Box #1',
        category: 'CDE_BOX',
        origin: 'Hub-Jakarta',
        volumeCapacity: 8,
        payloadCapacity: 2000,
        maxStops: 3,
        active: true,
      },
      {
        id: 'VH-03',
        name: 'Blind Van #1',
        category: 'BLIND_VAN',
        origin: 'Hub-Jakarta',
        volumeCapacity: 4,
        payloadCapacity: 800,
        maxStops: 2,
        active: true,
      },
      {
        id: 'VH-04',
        name: 'CDE Box #2',
        category: 'CDE_BOX',
        origin: 'Hub-Jakarta',
        volumeCapacity: 8,
        payloadCapacity: 2200,
        maxStops: 3,
        active: true,
      },
      {
        id: 'VH-05',
        name: 'Reefer Box #1',
        category: 'REEFER_BOX',
        origin: 'Hub-Jakarta',
        volumeCapacity: 10,
        payloadCapacity: 2500,
        maxStops: 3,
        active: true,
      },
    ],
    orders: [
      {
        id: 'ORD-01',
        orderCode: 'DO-101',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-N1',
        volumeM3: 1.5,
        payloadKg: 300,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['BLIND_VAN', 'CDE_BOX', 'CDD_BOX'],
      },
      {
        id: 'ORD-02',
        orderCode: 'DO-102',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-N2',
        volumeM3: 2.0,
        payloadKg: 450,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['BLIND_VAN', 'CDE_BOX', 'CDD_BOX'],
      },
      {
        id: 'ORD-03',
        orderCode: 'DO-103',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-East',
        stopId: 'STOP-E1',
        volumeM3: 3.5,
        payloadKg: 700,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['CDE_BOX', 'CDD_BOX'],
      },
      {
        id: 'ORD-04',
        orderCode: 'DO-104',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-N3',
        volumeM3: 6.0,
        payloadKg: 1400,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['CDD_BOX'],
      },
      {
        id: 'ORD-05',
        orderCode: 'DO-105',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-East',
        stopId: 'STOP-E2',
        volumeM3: 2.5,
        payloadKg: 1100,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['CDE_BOX', 'CDD_BOX'],
      },
      {
        id: 'ORD-06',
        orderCode: 'DO-106',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-N1',
        volumeM3: 3.5,
        payloadKg: 1200,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['CDE_BOX', 'CDD_BOX'],
      },
      {
        id: 'ORD-07',
        orderCode: 'DO-107',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-South',
        stopId: 'STOP-S1',
        volumeM3: 4.5,
        payloadKg: 950,
        deliveryWindow: 'COLD_CHAIN',
        allowedCategories: ['REEFER_BOX'],
      },
      {
        id: 'ORD-08',
        orderCode: 'DO-108',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-South',
        stopId: 'STOP-S2',
        volumeM3: 4.0,
        payloadKg: 1150,
        deliveryWindow: 'COLD_CHAIN',
        allowedCategories: ['REEFER_BOX'],
      },
    ],
  },
  'multi-hub-constraints': {
    id: 'multi-hub-constraints',
    label: 'Multi-Hub Constraints',
    description:
      'Orders split across Hub-Jakarta and Hub-Bekasi with separate AM/PM windows and strict stop limits.',
    vehicles: [
      {
        id: 'VH-11',
        name: 'JKT Wingbox #1',
        category: 'WINGBOX',
        origin: 'Hub-Jakarta',
        volumeCapacity: 24,
        payloadCapacity: 8000,
        maxStops: 3,
        active: true,
      },
      {
        id: 'VH-12',
        name: 'JKT CDE #1',
        category: 'CDE_BOX',
        origin: 'Hub-Jakarta',
        volumeCapacity: 8,
        payloadCapacity: 2000,
        maxStops: 2,
        active: true,
      },
      {
        id: 'VH-13',
        name: 'BKS CDD #1',
        category: 'CDD_BOX',
        origin: 'Hub-Bekasi',
        volumeCapacity: 14,
        payloadCapacity: 4000,
        maxStops: 3,
        active: true,
      },
      {
        id: 'VH-14',
        name: 'BKS Blind Van #1',
        category: 'BLIND_VAN',
        origin: 'Hub-Bekasi',
        volumeCapacity: 4,
        payloadCapacity: 850,
        maxStops: 2,
        active: true,
      },
    ],
    orders: [
      {
        id: 'ORD-21',
        orderCode: 'DO-201',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-East',
        stopId: 'STOP-JE1',
        volumeM3: 9.0,
        payloadKg: 3200,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['WINGBOX'],
      },
      {
        id: 'ORD-22',
        orderCode: 'DO-202',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-East',
        stopId: 'STOP-JE2',
        volumeM3: 11.0,
        payloadKg: 3800,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['WINGBOX'],
      },
      {
        id: 'ORD-23',
        orderCode: 'DO-203',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-East',
        stopId: 'STOP-JE3',
        volumeM3: 6.5,
        payloadKg: 1400,
        deliveryWindow: 'PM_WINDOW',
        allowedCategories: ['CDE_BOX', 'CDD_BOX', 'WINGBOX'],
      },
      {
        id: 'ORD-24',
        orderCode: 'DO-204',
        origin: 'Hub-Bekasi',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-BN1',
        volumeM3: 2.0,
        payloadKg: 420,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['BLIND_VAN', 'CDE_BOX', 'CDD_BOX'],
      },
      {
        id: 'ORD-25',
        orderCode: 'DO-205',
        origin: 'Hub-Bekasi',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-BN2',
        volumeM3: 10.0,
        payloadKg: 2900,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['CDD_BOX'],
      },
      {
        id: 'ORD-26',
        orderCode: 'DO-206',
        origin: 'Hub-Bekasi',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-BN3',
        volumeM3: 3.0,
        payloadKg: 700,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['BLIND_VAN', 'CDD_BOX'],
      },
    ],
  },
  'tight-capacity-stress': {
    id: 'tight-capacity-stress',
    label: 'Tight Capacity Stress',
    description:
      'Near-exact-fit loads testing PERFECT (100%) and OPTIMAL (80–<100%) boundaries under payload bottlenecks.',
    vehicles: [
      {
        id: 'VH-31',
        name: 'CDD Box #A',
        category: 'CDD_BOX',
        origin: 'Hub-Jakarta',
        volumeCapacity: 12,
        payloadCapacity: 3000,
        maxStops: 3,
        active: true,
      },
      {
        id: 'VH-32',
        name: 'CDE Box #B',
        category: 'CDE_BOX',
        origin: 'Hub-Jakarta',
        volumeCapacity: 8,
        payloadCapacity: 2000,
        maxStops: 2,
        active: true,
      },
      {
        id: 'VH-33',
        name: 'Blind Van #C',
        category: 'BLIND_VAN',
        origin: 'Hub-Jakarta',
        volumeCapacity: 4,
        payloadCapacity: 1000,
        maxStops: 2,
        active: true,
      },
    ],
    orders: [
      {
        id: 'ORD-31',
        orderCode: 'DO-301',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-T1',
        volumeM3: 4.0,
        payloadKg: 1500,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['CDE_BOX', 'CDD_BOX'],
      },
      {
        id: 'ORD-32',
        orderCode: 'DO-302',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-T2',
        volumeM3: 5.0,
        payloadKg: 1500,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['CDE_BOX', 'CDD_BOX'],
      },
      {
        id: 'ORD-33',
        orderCode: 'DO-303',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-T3',
        volumeM3: 3.2,
        payloadKg: 820,
        deliveryWindow: 'PM_WINDOW',
        allowedCategories: ['BLIND_VAN', 'CDE_BOX', 'CDD_BOX'],
      },
      {
        id: 'ORD-34',
        orderCode: 'DO-304',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-T4',
        volumeM3: 6.4,
        payloadKg: 1200,
        deliveryWindow: 'PM_WINDOW',
        allowedCategories: ['CDE_BOX', 'CDD_BOX'],
      },
    ],
  },
  'vso-boundary-showcase': {
    id: 'vso-boundary-showcase',
    label: 'VSO Boundary Showcase',
    description:
      'Reference orders calibrated against 10 m³ / 1000 kg units to inspect 0.4999, 0.5, 0.7999, 0.8, 0.9999, 1.0, and >1.0.',
    vehicles: [
      {
        id: 'VH-B1',
        name: 'Ref CDD 10m³ #1',
        category: 'CDD_BOX',
        origin: 'Hub-Jakarta',
        volumeCapacity: 10,
        payloadCapacity: 1000,
        maxStops: 2,
        active: true,
      },
      {
        id: 'VH-B2',
        name: 'Ref CDD 10m³ #2',
        category: 'CDD_BOX',
        origin: 'Hub-Jakarta',
        volumeCapacity: 10,
        payloadCapacity: 1000,
        maxStops: 2,
        active: true,
      },
      {
        id: 'VH-B3',
        name: 'Ref CDD 10m³ #3',
        category: 'CDD_BOX',
        origin: 'Hub-Jakarta',
        volumeCapacity: 10,
        payloadCapacity: 1000,
        maxStops: 2,
        active: true,
      },
      {
        id: 'VH-B4',
        name: 'Ref CDD 10m³ #4',
        category: 'CDD_BOX',
        origin: 'Hub-Jakarta',
        volumeCapacity: 10,
        payloadCapacity: 1000,
        maxStops: 2,
        active: true,
      },
    ],
    orders: [
      {
        id: 'ORD-B1',
        orderCode: 'DO-B4999',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-LOW',
        volumeM3: 4.999,
        payloadKg: 250,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['CDD_BOX'],
      },
      {
        id: 'ORD-B2',
        orderCode: 'DO-B5000',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-East',
        stopId: 'STOP-MOD1',
        volumeM3: 5.0,
        payloadKg: 350,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['CDD_BOX'],
      },
      {
        id: 'ORD-B3',
        orderCode: 'DO-B7999',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-South',
        stopId: 'STOP-MOD2',
        volumeM3: 3.0,
        payloadKg: 799.9,
        deliveryWindow: 'PM_WINDOW',
        allowedCategories: ['CDD_BOX'],
      },
      {
        id: 'ORD-B4',
        orderCode: 'DO-B8000',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-North',
        stopId: 'STOP-OPT1',
        volumeM3: 2.0,
        payloadKg: 800,
        deliveryWindow: 'PM_WINDOW',
        allowedCategories: ['CDD_BOX'],
      },
      {
        id: 'ORD-B5',
        orderCode: 'DO-B9999',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-East',
        stopId: 'STOP-OPT2',
        volumeM3: 9.999,
        payloadKg: 500,
        deliveryWindow: 'PM_WINDOW',
        allowedCategories: ['CDD_BOX'],
      },
      {
        id: 'ORD-B6',
        orderCode: 'DO-B1000',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-South',
        stopId: 'STOP-PRF',
        volumeM3: 10.0,
        payloadKg: 700,
        deliveryWindow: 'AM_WINDOW',
        allowedCategories: ['CDD_BOX'],
      },
      {
        id: 'ORD-B7',
        orderCode: 'DO-BOVER',
        origin: 'Hub-Jakarta',
        destinationZone: 'Corridor-South',
        stopId: 'STOP-OVR',
        volumeM3: 10.5,
        payloadKg: 600,
        deliveryWindow: 'PM_WINDOW',
        allowedCategories: ['CDD_BOX'],
      },
    ],
  },
};

export interface AllocationState {
  activePresetId: PresetId;
  vehicles: FleetVehicle[];
  orders: DeliveryOrder[];
  selectedOrderIds: string[];
  focusedVehicleId: string | null;
  validationError: string | null;
  actionNotice: string | null;
  nextOrderSeq: number;
}

function clonePreset(
  presetId: PresetId,
): Pick<AllocationState, 'vehicles' | 'orders' | 'selectedOrderIds' | 'focusedVehicleId'> {
  const preset = ALLOCATION_PRESETS[presetId];
  return {
    vehicles: preset.vehicles.map((v) => ({ ...v })),
    orders: preset.orders.map((o) => ({
      ...o,
      allowedCategories: [...o.allowedCategories],
    })),
    selectedOrderIds: preset.orders.map((o) => o.id),
    focusedVehicleId: preset.vehicles[0]?.id ?? null,
  };
}

export function createInitialAllocationState(): AllocationState {
  const seed = clonePreset('mixed-bottleneck');
  return {
    activePresetId: 'mixed-bottleneck',
    vehicles: seed.vehicles,
    orders: seed.orders,
    selectedOrderIds: seed.selectedOrderIds,
    focusedVehicleId: seed.focusedVehicleId,
    validationError: null,
    actionNotice: null,
    nextOrderSeq: 500,
  };
}

export interface AddOrderPayload {
  orderCode: string;
  origin: OriginHub;
  destinationZone: DestinationZone;
  stopId: string;
  volumeM3: number;
  payloadKg: number;
  deliveryWindow: DeliveryWindow;
  allowedCategories: VehicleCategory[];
}

export interface UpdateOrderPayload extends AddOrderPayload {
  id: string;
}

function validateOrderInput(input: AddOrderPayload): string | null {
  if (!input.orderCode.trim()) {
    return 'Order Code is required.';
  }
  if (!input.stopId.trim()) {
    return 'Stop ID is required.';
  }
  if (!Number.isFinite(input.volumeM3) || input.volumeM3 <= 0) {
    return 'Volume (m³) must be a positive number.';
  }
  if (!Number.isFinite(input.payloadKg) || input.payloadKg <= 0) {
    return 'Payload (kg) must be a positive number.';
  }
  if (input.allowedCategories.length === 0) {
    return 'Select at least one allowed vehicle category.';
  }
  return null;
}

const allocationSlice = createSlice({
  name: 'allocation',
  initialState: createInitialAllocationState,
  reducers: {
    loadPreset(state, action: PayloadAction<PresetId>) {
      const preset = clonePreset(action.payload);
      state.activePresetId = action.payload;
      state.vehicles = preset.vehicles;
      state.orders = preset.orders;
      state.selectedOrderIds = preset.selectedOrderIds;
      state.focusedVehicleId = preset.focusedVehicleId;
      state.validationError = null;
      state.actionNotice = `Loaded preset "${ALLOCATION_PRESETS[action.payload].label}".`;
    },
    addOrder(state, action: PayloadAction<AddOrderPayload>) {
      const err = validateOrderInput(action.payload);
      if (err) {
        state.validationError = err;
        state.actionNotice = null;
        return;
      }
      const id = `ORD-${state.nextOrderSeq}`;
      state.nextOrderSeq += 1;
      state.orders.push({
        id,
        orderCode: action.payload.orderCode.trim().toUpperCase(),
        origin: action.payload.origin,
        destinationZone: action.payload.destinationZone,
        stopId: action.payload.stopId.trim().toUpperCase(),
        volumeM3: action.payload.volumeM3,
        payloadKg: action.payload.payloadKg,
        deliveryWindow: action.payload.deliveryWindow,
        allowedCategories: [...action.payload.allowedCategories],
      });
      state.selectedOrderIds.push(id);
      state.validationError = null;
      state.actionNotice = `Added mock order ${action.payload.orderCode.trim().toUpperCase()} and recomputed both strategies.`;
    },
    updateOrder(state, action: PayloadAction<UpdateOrderPayload>) {
      const err = validateOrderInput(action.payload);
      if (err) {
        state.validationError = err;
        state.actionNotice = null;
        return;
      }
      const target = state.orders.find((o) => o.id === action.payload.id);
      if (!target) {
        state.validationError = `Order ${action.payload.id} was not found.`;
        return;
      }
      target.orderCode = action.payload.orderCode.trim().toUpperCase();
      target.origin = action.payload.origin;
      target.destinationZone = action.payload.destinationZone;
      target.stopId = action.payload.stopId.trim().toUpperCase();
      target.volumeM3 = action.payload.volumeM3;
      target.payloadKg = action.payload.payloadKg;
      target.deliveryWindow = action.payload.deliveryWindow;
      target.allowedCategories = [...action.payload.allowedCategories];
      state.validationError = null;
      state.actionNotice = `Updated mock order ${target.orderCode}.`;
    },
    removeOrder(state, action: PayloadAction<string>) {
      const idx = state.orders.findIndex((o) => o.id === action.payload);
      if (idx === -1) {
        return;
      }
      const removed = state.orders[idx];
      state.orders.splice(idx, 1);
      state.selectedOrderIds = state.selectedOrderIds.filter((id) => id !== action.payload);
      state.validationError = null;
      state.actionNotice = removed
        ? `Removed mock order ${removed.orderCode}.`
        : 'Removed mock order.';
    },
    setSelectedOrderIds(state, action: PayloadAction<string[]>) {
      const validIds = new Set(state.orders.map((o) => o.id));
      state.selectedOrderIds = action.payload.filter((id) => validIds.has(id));
    },
    toggleOrderSelected(state, action: PayloadAction<string>) {
      const exists = state.selectedOrderIds.includes(action.payload);
      if (exists) {
        state.selectedOrderIds = state.selectedOrderIds.filter((id) => id !== action.payload);
      } else if (state.orders.some((o) => o.id === action.payload)) {
        state.selectedOrderIds.push(action.payload);
      }
    },
    setFocusedVehicleId(state, action: PayloadAction<string | null>) {
      state.focusedVehicleId = action.payload;
    },
    toggleVehicleActive(state, action: PayloadAction<string>) {
      const vehicle = state.vehicles.find((v) => v.id === action.payload);
      if (!vehicle) {
        return;
      }
      vehicle.active = !vehicle.active;
      state.actionNotice = `${vehicle.name} is now ${vehicle.active ? 'active' : 'inactive'}.`;
    },
    clearValidationError(state) {
      state.validationError = null;
    },
    resetMockData() {
      return createInitialAllocationState();
    },
  },
});

export const {
  loadPreset,
  addOrder,
  updateOrder,
  removeOrder,
  setSelectedOrderIds,
  toggleOrderSelected,
  setFocusedVehicleId,
  toggleVehicleActive,
  clearValidationError,
  resetMockData,
} = allocationSlice.actions;

export const allocationReducer = allocationSlice.reducer;
