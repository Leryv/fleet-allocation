---
name: vso-bfd-allocation-engine
description: >-
  Use this skill when implementing or testing computeVso, classify, runFirstFit,
  runVsoBfd, local search moves, or allocationSlice.ts in Project 03.
---

# VSO-BFD Allocation Engine Skill

## Pure Helper API (`src/lib/allocation.ts`)

- `computeVso(usedVolume, volumeCapacity, usedPayload, payloadCapacity): number`
- `classify(usedVolume, volumeCapacity, usedPayload, payloadCapacity): UtilizationClass`
  - Return `'OVER_CAPACITY'` if `usedVolume / volumeCapacity > 1 + EPS` or `usedPayload / payloadCapacity > 1 + EPS`.
  - Return `'PERFECT'` if `Math.abs(vso - 1) <= EPS`.
  - Return `'OPTIMAL'` if `vso >= 0.8 - EPS`.
  - Return `'MODERATE'` if `vso >= 0.5 - EPS`.
  - Otherwise return `'LOW'`.
- `runFirstFit(orders, vehicles)` — assign each order in input order to the first feasible vehicle respecting constraints.
- `runVsoBfd(orders, vehicles)` — partition by origin, group by destination, sort decreasing by bottleneck dimension, place via best-fit VSO score, then apply deterministic local search swaps/moves that improve utilization or reduce vehicles without breaking constraints.

## Required Unit Tests (`tests/allocation.test.ts`)

- Boundaries: `0.4999`, `0.5`, `0.7999`, `0.8`, `0.9999`, `1.0`, `> 1.0` (volume overflow and payload overflow independently).
- Side-by-side `FIRST_FIT` vs `VSO-BFD` determinism on preset datasets.
- `resetMockData` restores initial mock orders and vehicles cleanly.
