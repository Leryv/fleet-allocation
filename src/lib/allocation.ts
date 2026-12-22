import type {
  AllocatedTrip,
  AllocationResult,
  ConstraintKey,
  DeliveryOrder,
  FleetVehicle,
  UnassignedOrder,
  UtilizationClass,
} from '../types/domain';

/**
 * Floating-point comparison tolerance used when evaluating VSO thresholds
 * (0.5, 0.8, 1.0) and vehicle capacity limits so decimal sums such as
 * 0.1 + 0.2 do not spuriously overflow or drop down a class.
 */
export const VSO_EPSILON = 1e-9;

const CONSTRAINT_LABELS: Record<ConstraintKey, string> = {
  ORIGIN_PARTITION: 'origin hub mismatch',
  DESTINATION_GROUPING: 'destination corridor mismatch',
  VEHICLE_CATEGORY: 'vehicle category suitability',
  DELIVERY_ORDER_CONSTRAINT: 'delivery window mismatch',
  MAX_STOPS: 'maximum stops per trip exceeded',
  VOLUME_CAPACITY: 'volume capacity exceeded',
  PAYLOAD_CAPACITY: 'payload capacity exceeded',
};

export interface FeasibilityCheck {
  feasible: boolean;
  violatedConstraint?: ConstraintKey;
}

export function computeVso(
  usedVolume: number,
  volumeCapacity: number,
  usedPayload: number,
  payloadCapacity: number,
): number {
  if (volumeCapacity <= 0 || payloadCapacity <= 0) {
    throw new RangeError('Vehicle volume and payload capacities must be positive numbers.');
  }
  if (usedVolume < 0 || usedPayload < 0) {
    throw new RangeError('Used volume and payload cannot be negative.');
  }
  return Math.max(usedVolume / volumeCapacity, usedPayload / payloadCapacity);
}

export function classify(
  usedVolume: number,
  volumeCapacity: number,
  usedPayload: number,
  payloadCapacity: number,
): UtilizationClass {
  const vso = computeVso(usedVolume, volumeCapacity, usedPayload, payloadCapacity);
  const volumeRatio = usedVolume / volumeCapacity;
  const payloadRatio = usedPayload / payloadCapacity;

  if (volumeRatio > 1 + VSO_EPSILON || payloadRatio > 1 + VSO_EPSILON) {
    return 'OVER_CAPACITY';
  }
  if (Math.abs(vso - 1) <= VSO_EPSILON) {
    return 'PERFECT';
  }
  if (vso >= 0.8 - VSO_EPSILON) {
    return 'OPTIMAL';
  }
  if (vso >= 0.5 - VSO_EPSILON) {
    return 'MODERATE';
  }
  return 'LOW';
}

export function sumVolume(orders: readonly DeliveryOrder[]): number {
  return orders.reduce((total, order) => total + order.volumeM3, 0);
}

export function sumPayload(orders: readonly DeliveryOrder[]): number {
  return orders.reduce((total, order) => total + order.payloadKg, 0);
}

export function distinctStops(orders: readonly DeliveryOrder[]): string[] {
  return Array.from(new Set(orders.map((order) => order.stopId))).sort();
}

export function canAssignOrderToTrip(
  existingOrders: readonly DeliveryOrder[],
  order: DeliveryOrder,
  vehicle: FleetVehicle,
): FeasibilityCheck {
  if (vehicle.origin !== order.origin) {
    return { feasible: false, violatedConstraint: 'ORIGIN_PARTITION' };
  }
  if (!order.allowedCategories.includes(vehicle.category)) {
    return { feasible: false, violatedConstraint: 'VEHICLE_CATEGORY' };
  }

  const anchor = existingOrders[0];
  if (anchor) {
    if (anchor.origin !== order.origin) {
      return { feasible: false, violatedConstraint: 'ORIGIN_PARTITION' };
    }
    if (anchor.destinationZone !== order.destinationZone) {
      return { feasible: false, violatedConstraint: 'DESTINATION_GROUPING' };
    }
    if (anchor.deliveryWindow !== order.deliveryWindow) {
      return { feasible: false, violatedConstraint: 'DELIVERY_ORDER_CONSTRAINT' };
    }
  }

  const nextStops = new Set(existingOrders.map((o) => o.stopId));
  nextStops.add(order.stopId);
  if (nextStops.size > vehicle.maxStops) {
    return { feasible: false, violatedConstraint: 'MAX_STOPS' };
  }

  const nextVolume = sumVolume(existingOrders) + order.volumeM3;
  if (nextVolume > vehicle.volumeCapacity + VSO_EPSILON) {
    return { feasible: false, violatedConstraint: 'VOLUME_CAPACITY' };
  }

  const nextPayload = sumPayload(existingOrders) + order.payloadKg;
  if (nextPayload > vehicle.payloadCapacity + VSO_EPSILON) {
    return { feasible: false, violatedConstraint: 'PAYLOAD_CAPACITY' };
  }

  return { feasible: true };
}

function isTripFeasible(orders: readonly DeliveryOrder[], vehicle: FleetVehicle): boolean {
  const placed: DeliveryOrder[] = [];
  for (const order of orders) {
    if (!canAssignOrderToTrip(placed, order, vehicle).feasible) {
      return false;
    }
    placed.push(order);
  }
  return true;
}

function buildTrip(vehicle: FleetVehicle, orders: DeliveryOrder[]): AllocatedTrip {
  const anchor = orders[0];
  if (!anchor) {
    throw new Error('Cannot build an allocated trip with zero orders.');
  }
  const usedVolume = sumVolume(orders);
  const usedPayload = sumPayload(orders);
  const volumeRatio = usedVolume / vehicle.volumeCapacity;
  const payloadRatio = usedPayload / vehicle.payloadCapacity;
  const vso = computeVso(
    usedVolume,
    vehicle.volumeCapacity,
    usedPayload,
    vehicle.payloadCapacity,
  );
  const utilizationClass = classify(
    usedVolume,
    vehicle.volumeCapacity,
    usedPayload,
    vehicle.payloadCapacity,
  );

  let bottleneck: AllocatedTrip['bottleneck'] = 'Balanced';
  if (volumeRatio - payloadRatio > 1e-4) {
    bottleneck = 'Volume';
  } else if (payloadRatio - volumeRatio > 1e-4) {
    bottleneck = 'Payload';
  }

  return {
    vehicle,
    orders: [...orders],
    origin: anchor.origin,
    destinationZone: anchor.destinationZone,
    deliveryWindow: anchor.deliveryWindow,
    distinctStops: distinctStops(orders),
    usedVolume: Number(usedVolume.toFixed(3)),
    usedPayload: Number(usedPayload.toFixed(2)),
    volumeRatio,
    payloadRatio,
    vso,
    bottleneck,
    utilizationClass,
  };
}

function summarizeAllocation(
  strategy: AllocationResult['strategy'],
  trips: AllocatedTrip[],
  unassignedOrders: UnassignedOrder[],
  localSearchMovesApplied: number,
): AllocationResult {
  const count = trips.length;
  const averageVso =
    count === 0 ? 0 : trips.reduce((acc, trip) => acc + trip.vso, 0) / count;
  const averageVolumeRatio =
    count === 0 ? 0 : trips.reduce((acc, trip) => acc + trip.volumeRatio, 0) / count;
  const averagePayloadRatio =
    count === 0 ? 0 : trips.reduce((acc, trip) => acc + trip.payloadRatio, 0) / count;
  const optimalOrPerfectCount = trips.filter(
    (trip) =>
      trip.utilizationClass === 'OPTIMAL' || trip.utilizationClass === 'PERFECT',
  ).length;
  const assignedOrdersCount = trips.reduce((acc, trip) => acc + trip.orders.length, 0);

  return {
    strategy,
    trips,
    unassignedOrders,
    vehiclesUsed: count,
    assignedOrdersCount,
    averageVso,
    averageVolumeRatio,
    averagePayloadRatio,
    optimalOrPerfectCount,
    localSearchMovesApplied,
  };
}

function explainUnassigned(
  order: DeliveryOrder,
  activeVehicles: readonly FleetVehicle[],
): string {
  const matchingOrigin = activeVehicles.filter((v) => v.origin === order.origin);
  if (matchingOrigin.length === 0) {
    return `No active vehicle at ${order.origin} (${CONSTRAINT_LABELS.ORIGIN_PARTITION}).`;
  }
  const matchingCategory = matchingOrigin.filter((v) =>
    order.allowedCategories.includes(v.category),
  );
  if (matchingCategory.length === 0) {
    return `No active vehicle matches allowed categories (${order.allowedCategories.join(', ')}).`;
  }
  const singleFit = matchingCategory.find(
    (v) => canAssignOrderToTrip([], order, v).feasible,
  );
  if (singleFit) {
    return 'All compatible active vehicles were already filled by earlier orders.';
  }
  return 'Order exceeds remaining volume, payload, or stop limits of available compatible vehicles.';
}

interface MutableTrip {
  vehicle: FleetVehicle;
  orders: DeliveryOrder[];
}

export function runFirstFit(
  orders: readonly DeliveryOrder[],
  vehicles: readonly FleetVehicle[],
): AllocationResult {
  const activeVehicles = vehicles.filter((vehicle) => vehicle.active);
  const usedVehicleIds = new Set<string>();
  const trips: MutableTrip[] = [];
  const unassignedOrders: UnassignedOrder[] = [];

  for (const order of orders) {
    let placed = false;

    for (const trip of trips) {
      if (canAssignOrderToTrip(trip.orders, order, trip.vehicle).feasible) {
        trip.orders.push(order);
        placed = true;
        break;
      }
    }

    if (!placed) {
      for (const vehicle of activeVehicles) {
        if (usedVehicleIds.has(vehicle.id)) {
          continue;
        }
        if (canAssignOrderToTrip([], order, vehicle).feasible) {
          trips.push({ vehicle, orders: [order] });
          usedVehicleIds.add(vehicle.id);
          placed = true;
          break;
        }
      }
    }

    if (!placed) {
      unassignedOrders.push({
        order,
        reason: explainUnassigned(order, activeVehicles),
      });
    }
  }

  return summarizeAllocation(
    'FIRST_FIT',
    trips.map((trip) => buildTrip(trip.vehicle, trip.orders)),
    unassignedOrders,
    0,
  );
}

function pairScore(tripA: MutableTrip, tripB: MutableTrip): number {
  const vsoA = computeVso(
    sumVolume(tripA.orders),
    tripA.vehicle.volumeCapacity,
    sumPayload(tripA.orders),
    tripA.vehicle.payloadCapacity,
  );
  const vsoB = computeVso(
    sumVolume(tripB.orders),
    tripB.vehicle.volumeCapacity,
    sumPayload(tripB.orders),
    tripB.vehicle.payloadCapacity,
  );
  const imbA = Math.abs(
    sumVolume(tripA.orders) / tripA.vehicle.volumeCapacity -
      sumPayload(tripA.orders) / tripA.vehicle.payloadCapacity,
  );
  const imbB = Math.abs(
    sumVolume(tripB.orders) / tripB.vehicle.volumeCapacity -
      sumPayload(tripB.orders) / tripB.vehicle.payloadCapacity,
  );
  return vsoA + vsoB - 0.15 * (imbA + imbB);
}

function evaluateVehicleForGroupLookahead(
  vehicle: FleetVehicle,
  seedOrder: DeliveryOrder,
  remainingGroupOrders: readonly DeliveryOrder[],
): { canFitAll: boolean; slackScore: number; packedCount: number; packedVso: number } {
  const groupVol = sumVolume(remainingGroupOrders);
  const groupPay = sumPayload(remainingGroupOrders);
  const groupStops = distinctStops(remainingGroupOrders).length;
  const allMatchCategory = remainingGroupOrders.every((o) =>
    o.allowedCategories.includes(vehicle.category),
  );

  const canFitAll =
    allMatchCategory &&
    groupStops <= vehicle.maxStops &&
    groupVol <= vehicle.volumeCapacity + VSO_EPSILON &&
    groupPay <= vehicle.payloadCapacity + VSO_EPSILON;

  const slackScore =
    (vehicle.volumeCapacity - groupVol) / vehicle.volumeCapacity +
    (vehicle.payloadCapacity - groupPay) / vehicle.payloadCapacity;

  const simOrders: DeliveryOrder[] = [seedOrder];
  for (const candidate of remainingGroupOrders) {
    if (candidate.id === seedOrder.id) {
      continue;
    }
    if (canAssignOrderToTrip(simOrders, candidate, vehicle).feasible) {
      simOrders.push(candidate);
    }
  }

  const packedVso = computeVso(
    sumVolume(simOrders),
    vehicle.volumeCapacity,
    sumPayload(simOrders),
    vehicle.payloadCapacity,
  );

  return {
    canFitAll,
    slackScore,
    packedCount: simOrders.length,
    packedVso,
  };
}

function applyLocalSearch(trips: MutableTrip[]): number {
  let moves = 0;

  // Pass 1: Relocate single orders from lowest-VSO trips into higher-VSO feasible trips.
  let relocated = true;
  let guard = 0;
  while (relocated && guard < 20) {
    relocated = false;
    guard += 1;

    const indexed = trips
      .map((trip, idx) => ({
        idx,
        vso: computeVso(
          sumVolume(trip.orders),
          trip.vehicle.volumeCapacity,
          sumPayload(trip.orders),
          trip.vehicle.payloadCapacity,
        ),
      }))
      .sort((a, b) => a.vso - b.vso);

    for (const sourceMeta of indexed) {
      const source = trips[sourceMeta.idx];
      if (!source || source.orders.length === 0) {
        continue;
      }

      for (let orderIdx = source.orders.length - 1; orderIdx >= 0; orderIdx -= 1) {
        const order = source.orders[orderIdx];
        if (!order) {
          continue;
        }
        let bestTargetIdx = -1;
        let bestTargetVso = -1;

        for (let targetIdx = 0; targetIdx < trips.length; targetIdx += 1) {
          if (targetIdx === sourceMeta.idx) {
            continue;
          }
          const target = trips[targetIdx];
          if (!target || target.orders.length === 0) {
            continue;
          }
          if (!canAssignOrderToTrip(target.orders, order, target.vehicle).feasible) {
            continue;
          }
          const nextVso = computeVso(
            sumVolume(target.orders) + order.volumeM3,
            target.vehicle.volumeCapacity,
            sumPayload(target.orders) + order.payloadKg,
            target.vehicle.payloadCapacity,
          );
          if (nextVso > bestTargetVso + VSO_EPSILON) {
            bestTargetVso = nextVso;
            bestTargetIdx = targetIdx;
          }
        }

        if (bestTargetIdx >= 0) {
          const target = trips[bestTargetIdx];
          if (target) {
            source.orders.splice(orderIdx, 1);
            target.orders.push(order);
            moves += 1;
            relocated = true;
            break;
          }
        }
      }

      if (relocated) {
        break;
      }
    }

    // Remove emptied trips right away so vehicle count decreases cleanly.
    for (let i = trips.length - 1; i >= 0; i -= 1) {
      const t = trips[i];
      if (t && t.orders.length === 0) {
        trips.splice(i, 1);
      }
    }
  }

  // Pass 2: Deterministic 1-for-1 swaps between compatible trips to balance utilization.
  let swapped = true;
  guard = 0;
  while (swapped && guard < 15) {
    swapped = false;
    guard += 1;

    for (let i = 0; i < trips.length && !swapped; i += 1) {
      const tripA = trips[i];
      if (!tripA) continue;
      for (let j = i + 1; j < trips.length && !swapped; j += 1) {
        const tripB = trips[j];
        if (!tripB) continue;
        const anchorA = tripA.orders[0];
        const anchorB = tripB.orders[0];
        if (
          !anchorA ||
          !anchorB ||
          anchorA.origin !== anchorB.origin ||
          anchorA.destinationZone !== anchorB.destinationZone ||
          anchorA.deliveryWindow !== anchorB.deliveryWindow
        ) {
          continue;
        }

        const currentScore = pairScore(tripA, tripB);
        for (let ai = 0; ai < tripA.orders.length && !swapped; ai += 1) {
          for (let bi = 0; bi < tripB.orders.length && !swapped; bi += 1) {
            const orderA = tripA.orders[ai];
            const orderB = tripB.orders[bi];
            if (!orderA || !orderB) continue;

            const nextAOrders = tripA.orders.map((o, idx) => (idx === ai ? orderB : o));
            const nextBOrders = tripB.orders.map((o, idx) => (idx === bi ? orderA : o));
            if (
              !isTripFeasible(nextAOrders, tripA.vehicle) ||
              !isTripFeasible(nextBOrders, tripB.vehicle)
            ) {
              continue;
            }

            const candidateScore = pairScore(
              { vehicle: tripA.vehicle, orders: nextAOrders },
              { vehicle: tripB.vehicle, orders: nextBOrders },
            );
            if (candidateScore > currentScore + 1e-6) {
              tripA.orders = nextAOrders;
              tripB.orders = nextBOrders;
              moves += 1;
              swapped = true;
            }
          }
        }
      }
    }
  }

  return moves;
}

export function runVsoBfd(
  orders: readonly DeliveryOrder[],
  vehicles: readonly FleetVehicle[],
): AllocationResult {
  const activeVehicles = vehicles.filter((vehicle) => vehicle.active);
  const maxFleetVol = Math.max(1, ...activeVehicles.map((v) => v.volumeCapacity));
  const maxFleetPay = Math.max(1, ...activeVehicles.map((v) => v.payloadCapacity));

  // Stage 1 & 2: Partition by origin, then group by destination corridor and delivery window.
  const groupMap = new Map<string, DeliveryOrder[]>();
  for (const order of orders) {
    const key = `${order.origin}::${order.destinationZone}::${order.deliveryWindow}`;
    const bucket = groupMap.get(key);
    if (bucket) {
      bucket.push(order);
    } else {
      groupMap.set(key, [order]);
    }
  }

  // Sort groups descending by total normalized demand.
  const sortedGroups = Array.from(groupMap.values()).sort((a, b) => {
    const scoreA = sumVolume(a) / maxFleetVol + sumPayload(a) / maxFleetPay;
    const scoreB = sumVolume(b) / maxFleetVol + sumPayload(b) / maxFleetPay;
    if (Math.abs(scoreB - scoreA) > VSO_EPSILON) {
      return scoreB - scoreA;
    }
    const anchorA = a[0]?.id ?? '';
    const anchorB = b[0]?.id ?? '';
    return anchorA.localeCompare(anchorB);
  });

  const usedVehicleIds = new Set<string>();
  const trips: MutableTrip[] = [];
  const unassignedOrders: UnassignedOrder[] = [];

  for (const group of sortedGroups) {
    // Stage 3: Sort Decreasing by dominant normalized dimension.
    const sortedOrders = [...group].sort((a, b) => {
      const normVolA = a.volumeM3 / maxFleetVol;
      const normPayA = a.payloadKg / maxFleetPay;
      const normVolB = b.volumeM3 / maxFleetVol;
      const normPayB = b.payloadKg / maxFleetPay;
      const domA = Math.max(normVolA, normPayA);
      const domB = Math.max(normVolB, normPayB);
      if (Math.abs(domB - domA) > VSO_EPSILON) {
        return domB - domA;
      }
      const sumDiff = normVolB + normPayB - (normVolA + normPayA);
      if (Math.abs(sumDiff) > VSO_EPSILON) {
        return sumDiff;
      }
      return a.id.localeCompare(b.id);
    });

    const placedIds = new Set<string>();

    for (const order of sortedOrders) {
      // Stage 4a: Try best-fit open trip maximizing resulting VSO (tie-break: lower imbalance).
      let bestTrip: MutableTrip | null = null;
      let bestTripVso = -1;
      let bestTripImbalance = Number.POSITIVE_INFINITY;

      for (const trip of trips) {
        if (!canAssignOrderToTrip(trip.orders, order, trip.vehicle).feasible) {
          continue;
        }
        const nextVol = sumVolume(trip.orders) + order.volumeM3;
        const nextPay = sumPayload(trip.orders) + order.payloadKg;
        const nextVso = computeVso(
          nextVol,
          trip.vehicle.volumeCapacity,
          nextPay,
          trip.vehicle.payloadCapacity,
        );
        const imbalance = Math.abs(
          nextVol / trip.vehicle.volumeCapacity -
            nextPay / trip.vehicle.payloadCapacity,
        );

        if (
          nextVso > bestTripVso + VSO_EPSILON ||
          (Math.abs(nextVso - bestTripVso) <= VSO_EPSILON &&
            imbalance < bestTripImbalance - VSO_EPSILON)
        ) {
          bestTrip = trip;
          bestTripVso = nextVso;
          bestTripImbalance = imbalance;
        }
      }

      if (bestTrip) {
        bestTrip.orders.push(order);
        placedIds.add(order.id);
        continue;
      }

      // Stage 4b: Open the best-matching unused vehicle using group lookahead.
      const remainingGroupOrders = sortedOrders.filter((o) => !placedIds.has(o.id));
      let bestVehicle: FleetVehicle | null = null;
      let bestEval: ReturnType<typeof evaluateVehicleForGroupLookahead> | null = null;

      for (const vehicle of activeVehicles) {
        if (usedVehicleIds.has(vehicle.id)) {
          continue;
        }
        if (!canAssignOrderToTrip([], order, vehicle).feasible) {
          continue;
        }
        const evaluation = evaluateVehicleForGroupLookahead(
          vehicle,
          order,
          remainingGroupOrders,
        );

        if (!bestEval) {
          bestVehicle = vehicle;
          bestEval = evaluation;
          continue;
        }

        const preferCandidate =
          (evaluation.canFitAll && !bestEval.canFitAll) ||
          (evaluation.canFitAll &&
            bestEval.canFitAll &&
            evaluation.slackScore < bestEval.slackScore - VSO_EPSILON) ||
          (!evaluation.canFitAll &&
            !bestEval.canFitAll &&
            (evaluation.packedCount > bestEval.packedCount ||
              (evaluation.packedCount === bestEval.packedCount &&
                evaluation.packedVso > bestEval.packedVso + VSO_EPSILON)));

        if (preferCandidate) {
          bestVehicle = vehicle;
          bestEval = evaluation;
        }
      }

      if (bestVehicle) {
        trips.push({ vehicle: bestVehicle, orders: [order] });
        usedVehicleIds.add(bestVehicle.id);
        placedIds.add(order.id);
      } else {
        unassignedOrders.push({
          order,
          reason: explainUnassigned(order, activeVehicles),
        });
        placedIds.add(order.id);
      }
    }
  }

  // Stage 5: Deterministic local search (relocate + swap).
  const localSearchMovesApplied = applyLocalSearch(trips);

  // Stage 6 & 7: Build validated recommendation output.
  const builtTrips = trips
    .filter((trip) => trip.orders.length > 0)
    .map((trip) => buildTrip(trip.vehicle, trip.orders))
    .sort((a, b) => b.vso - a.vso);

  return summarizeAllocation(
    'VSO_BFD',
    builtTrips,
    unassignedOrders,
    localSearchMovesApplied,
  );
}
