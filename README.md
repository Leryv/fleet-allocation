# Project 03 — Logistics Fleet Allocation System

Case study specification and AI-ready scaffold for **Logistics Fleet Allocation System** (`fleet-allocation`), designed for 100% client-side interactive deployment on **Vercel** with **Redux Toolkit** and pure TypeScript allocation helpers (no backend, no database).

> **Disclosure:** `sanitized-only` | **Confidential:** `false`
> **Note:** Uses illustrative mock datasets. Not production results.

## Summary

A fleet-allocation recommender that assigns delivery orders to vehicles under volume, payload, stop, and routing constraints, comparing **FIRST_FIT** with a **VSO-aware Best-Fit Decreasing (BFD)** approach with local search.

## Seven Constraints

1. Vehicle volume capacity
2. Vehicle payload capacity
3. Destination grouping
4. Delivery order constraints
5. Origin partitioning
6. Maximum stops per trip
7. Vehicle category suitability

## VSO Formula & Utilization Classes

$$\text{VSO} = \max\left(\frac{\text{used volume}}{\text{volume capacity}},\ \frac{\text{used payload}}{\text{payload capacity}}\right)$$

| Class | Rule |
| --- | --- |
| `PERFECT` | VSO = 100% |
| `OPTIMAL` | 80% ≤ VSO < 100% |
| `MODERATE` | 50% ≤ VSO < 80% |
| `LOW` | VSO < 50% |
| `OVER_CAPACITY` | Either dimension > 100% (invalid allocation) |

## Planned Interactive Redux Demo (`allocationSlice.ts` + `src/lib/allocation.ts`)

- Pure TypeScript helpers: `computeVso`, `classify`, `runFirstFit`, `runVsoBfd`.
- Unit tests covering exact boundaries: `0.4999`, `0.5`, `0.7999`, `0.8`, `0.9999`, `1.0`, and `> 1.0` in either dimension.
- Redux store holding mock orders & vehicles, allowing visitors to add/remove/edit mock orders or switch presets and compare **FIRST_FIT** vs. **VSO-BFD** side by side (vehicles used, volume %, payload %, VSO, utilization class).
- **Reset Mock Data** button restoring deterministic seed state.

## Required SVG Diagram

`Orders + Vehicles → Origin Partition → Destination Grouping → Sort Decreasing → VSO Best-Fit → Local Search → Validate → Recommendation`

## AI Agent Configuration

- `.agents/rules/project-standards.md` — Always-on Antigravity workspace rules
- `.agents/skills/` & `.claude/skills/` — `content-sanitization-guard`, `vso-bfd-allocation-engine`
- `.claude/commands/` — `/check` and `/sanitize`
