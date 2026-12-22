# AGENTS.md — Project 03: Logistics Fleet Allocation System

## Purpose
Blueprint and implementation rules for **Project 03 (`fleet-allocation`)**, comparing `FIRST_FIT` against a VSO-aware multi-dimensional Best-Fit Decreasing (BFD) heuristic with local search using 100% client-side Redux Toolkit state and pure TypeScript helpers.

## Non-Negotiable Rules
1. **Zero backend / zero database.** All calculations run client-side via pure helpers (`src/lib/allocation.ts`) and Redux Toolkit (`src/store/allocationSlice.ts`).
2. **Label illustrative data honestly.** Always display: *"Illustrative example with invented data. Not production results."* and never claim unverified real-world superiority or savings.
3. **Never hand-type percentages.** Compute every volume %, payload %, VSO, and utilization class using tested pure functions.
4. **Exact boundary testing.** Unit tests must verify `0.4999 -> LOW`, `0.5 -> MODERATE`, `0.7999 -> MODERATE`, `0.8 -> OPTIMAL`, `0.9999 -> OPTIMAL`, `1.0 -> PERFECT`, and either dimension `> 1.0 -> OVER_CAPACITY`.
5. **Hide unconfirmed badges.** Keep status and contribution badges hidden while `statusConfirmed` / `contributionConfirmed` are `false`.
6. **Simulation disclaimer.** Display: *"Interactive client-side simulation using mock data (Redux state, no database). Not production data."*
