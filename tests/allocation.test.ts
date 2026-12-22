import { describe, expect, it } from 'vitest';
import {
  canAssignOrderToTrip,
  classify,
  computeVso,
  runFirstFit,
  runVsoBfd,
  VSO_EPSILON,
} from '../src/lib/allocation';
import { ALLOCATION_PRESETS } from '../src/store/allocationSlice';
import type { DeliveryOrder, FleetVehicle } from '../src/types/domain';

const baseVehicle: FleetVehicle = {
  id: 'V1',
  name: 'Test CDD',
  category: 'CDD_BOX',
  origin: 'Hub-Jakarta',
  volumeCapacity: 10,
  payloadCapacity: 1000,
  maxStops: 2,
  active: true,
};

const baseOrder: DeliveryOrder = {
  id: 'O1',
  orderCode: 'DO-1',
  origin: 'Hub-Jakarta',
  destinationZone: 'Corridor-North',
  stopId: 'STOP-1',
  volumeM3: 4,
  payloadKg: 400,
  deliveryWindow: 'AM_WINDOW',
  allowedCategories: ['CDD_BOX'],
};

describe('VSO calculation and classification boundaries', () => {
  it('computes VSO as max(volume ratio, payload ratio)', () => {
    expect(computeVso(5, 10, 800, 1000)).toBeCloseTo(0.8, 9);
    expect(computeVso(9, 10, 300, 1000)).toBeCloseTo(0.9, 9);
    expect(computeVso(0, 10, 0, 1000)).toBe(0);
  });

  it('throws RangeError for non-positive capacities or negative usage', () => {
    expect(() => computeVso(1, 0, 1, 10)).toThrow(RangeError);
    expect(() => computeVso(1, 10, 1, -5)).toThrow(RangeError);
    expect(() => computeVso(-1, 10, 1, 10)).toThrow(RangeError);
  });

  it('classifies all required boundary values accurately', () => {
    // 0.4999 -> LOW
    expect(classify(4.999, 10, 200, 1000)).toBe('LOW');
    // 0.5 -> MODERATE
    expect(classify(5.0, 10, 200, 1000)).toBe('MODERATE');
    // 0.7999 -> MODERATE
    expect(classify(2.0, 10, 799.9, 1000)).toBe('MODERATE');
    // 0.8 -> OPTIMAL
    expect(classify(2.0, 10, 800, 1000)).toBe('OPTIMAL');
    // 0.9999 -> OPTIMAL
    expect(classify(9.999, 10, 500, 1000)).toBe('OPTIMAL');
    // 1.0 -> PERFECT
    expect(classify(10.0, 10, 700, 1000)).toBe('PERFECT');
    expect(classify(6.0, 10, 1000, 1000)).toBe('PERFECT');
    // Volume > 1.0 -> OVER_CAPACITY
    expect(classify(10.01, 10, 500, 1000)).toBe('OVER_CAPACITY');
    // Payload > 1.0 -> OVER_CAPACITY
    expect(classify(5.0, 10, 1001, 1000)).toBe('OVER_CAPACITY');
    // Documented epsilon keeps floating-point sum exact at 1.0 as PERFECT
    expect(classify(10 + VSO_EPSILON / 2, 10, 500, 1000)).toBe('PERFECT');
  });
});

describe('canAssignOrderToTrip enforces all 7 constraints', () => {
  it('allows compatible order and rejects each constraint independently', () => {
    expect(canAssignOrderToTrip([], baseOrder, baseVehicle)).toEqual({ feasible: true });

    // 1. ORIGIN_PARTITION
    expect(
      canAssignOrderToTrip([], { ...baseOrder, origin: 'Hub-Bekasi' }, baseVehicle),
    ).toEqual({ feasible: false, violatedConstraint: 'ORIGIN_PARTITION' });

    // 2. VEHICLE_CATEGORY
    expect(
      canAssignOrderToTrip(
        [],
        { ...baseOrder, allowedCategories: ['REEFER_BOX'] },
        baseVehicle,
      ),
    ).toEqual({ feasible: false, violatedConstraint: 'VEHICLE_CATEGORY' });

    // 3. DESTINATION_GROUPING
    expect(
      canAssignOrderToTrip(
        [baseOrder],
        { ...baseOrder, id: 'O2', destinationZone: 'Corridor-East' },
        baseVehicle,
      ),
    ).toEqual({ feasible: false, violatedConstraint: 'DESTINATION_GROUPING' });

    // 4. DELIVERY_ORDER_CONSTRAINT
    expect(
      canAssignOrderToTrip(
        [baseOrder],
        { ...baseOrder, id: 'O2', deliveryWindow: 'PM_WINDOW' },
        baseVehicle,
      ),
    ).toEqual({ feasible: false, violatedConstraint: 'DELIVERY_ORDER_CONSTRAINT' });

    // 5. MAX_STOPS
    const stop2: DeliveryOrder = { ...baseOrder, id: 'O2', stopId: 'STOP-2', volumeM3: 1, payloadKg: 100 };
    const stop3: DeliveryOrder = { ...baseOrder, id: 'O3', stopId: 'STOP-3', volumeM3: 1, payloadKg: 100 };
    expect(canAssignOrderToTrip([baseOrder, stop2], stop3, baseVehicle)).toEqual({
      feasible: false,
      violatedConstraint: 'MAX_STOPS',
    });

    // 6. VOLUME_CAPACITY
    expect(
      canAssignOrderToTrip(
        [baseOrder],
        { ...baseOrder, id: 'O2', stopId: 'STOP-1', volumeM3: 7, payloadKg: 100 },
        baseVehicle,
      ),
    ).toEqual({ feasible: false, violatedConstraint: 'VOLUME_CAPACITY' });

    // 7. PAYLOAD_CAPACITY
    expect(
      canAssignOrderToTrip(
        [baseOrder],
        { ...baseOrder, id: 'O2', stopId: 'STOP-1', volumeM3: 1, payloadKg: 700 },
        baseVehicle,
      ),
    ).toEqual({ feasible: false, violatedConstraint: 'PAYLOAD_CAPACITY' });
  });
});

describe('FIRST_FIT vs VSO-BFD presets', () => {
  it('produces zero OVER_CAPACITY trips and deterministic output on all presets', () => {
    for (const preset of Object.values(ALLOCATION_PRESETS)) {
      const ff = runFirstFit(preset.orders, preset.vehicles);
      const bfd = runVsoBfd(preset.orders, preset.vehicles);
      const bfdRepeat = runVsoBfd(preset.orders, preset.vehicles);

      expect(bfd).toEqual(bfdRepeat);
      expect(ff.trips.every((t) => t.utilizationClass !== 'OVER_CAPACITY')).toBe(true);
      expect(bfd.trips.every((t) => t.utilizationClass !== 'OVER_CAPACITY')).toBe(true);
      expect(bfd.assignedOrdersCount + bfd.unassignedOrders.length).toBe(preset.orders.length);
      expect(ff.assignedOrdersCount + ff.unassignedOrders.length).toBe(preset.orders.length);
    }
  });

  it('keeps VSO-BFD feasible and >= FIRST_FIT utilization on mixed-bottleneck preset', () => {
    const preset = ALLOCATION_PRESETS['mixed-bottleneck'];
    const ff = runFirstFit(preset.orders, preset.vehicles);
    const bfd = runVsoBfd(preset.orders, preset.vehicles);

    expect(bfd.assignedOrdersCount).toBe(preset.orders.length);
    expect(bfd.unassignedOrders).toHaveLength(0);
    expect(bfd.vehiclesUsed).toBeLessThanOrEqual(ff.vehiclesUsed);
    expect(bfd.averageVso).toBeGreaterThanOrEqual(ff.averageVso - VSO_EPSILON);
  });
});
