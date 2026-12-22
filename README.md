# Project 03 — Logistics Fleet Allocation System

Standalone, **100% client-side** interactive case study, pure TypeScript allocation engine, and Redux Toolkit comparison workbench for **Andika Ibnu Mubarok**'s portfolio (`fleet-allocation`), configured for static deployment on **Vercel**.

> **Disclosure:** `sanitized-only` | **Confidential:** `false`
>
> **Simulation Disclaimer:** *Interactive client-side simulation using mock data (Redux state, no database). Not production data.*
>
> **Dataset Notice:** *Illustrative example with invented data. Not production results.*

## Case Study Overview

A fleet-allocation recommender that assigns delivery orders to vehicles under seven capacity and routing constraints, comparing sequential **FIRST_FIT** against a **VSO-aware multi-dimensional Best-Fit Decreasing (BFD)** approach with deterministic local search.

### Seven Enforced Constraints

1. **Origin partitioning** — Orders only load onto vehicles assigned to the same origin hub.
2. **Destination grouping** — Orders on a single trip share a compatible destination corridor.
3. **Vehicle category suitability** — Each order is placed only onto an allowed vehicle category.
4. **Delivery order constraints** — Orders sharing a trip must satisfy compatible delivery window requirements.
5. **Maximum stops per trip** — Distinct stop IDs on a trip never exceed the vehicle's maximum stop limit.
6. **Vehicle volume capacity** — Total cubic volume (`m³`) stays within vehicle volume capacity.
7. **Vehicle payload capacity** — Total weight (`kg`) stays within vehicle payload capacity.

### VSO Formula & Utilization Classes

$$\text{VSO} = \max\left(\frac{\text{used volume}}{\text{volume capacity}},\ \frac{\text{used payload}}{\text{payload capacity}}\right)$$

| Class | Rule |
| --- | --- |
| `PERFECT` | VSO = 100% |
| `OPTIMAL` | 80% ≤ VSO < 100% |
| `MODERATE` | 50% ≤ VSO < 80% |
| `LOW` | VSO < 50% |
| `OVER_CAPACITY` | Either dimension > 100% (invalid allocation) |

## Interactive Redux Toolkit Workbench (`src/store/allocationSlice.ts` + `src/lib/allocation.ts`)

- **3 Deterministic Illustrative Presets** (`Mixed Bottleneck`, `Multi-Hub Constraints`, `Tight Capacity Stress`).
- **Side-by-Side Comparison** — Runs `runFirstFit(orders, vehicles)` and `runVsoBfd(orders, vehicles)` live on the exact same Redux state, reporting vehicles used, assigned orders, average VSO %, volume %, payload %, `OPTIMAL`/`PERFECT` count, and local search moves applied.
- **Order Editor & Vehicle Fleet Controls** — Add, edit, or remove mock delivery orders with strict reducer validation, and toggle fleet vehicles active/inactive to watch allocations recompute immediately.
- **Reset Mock Data** — Restores deterministic initial seed state and clears persisted `localStorage`.

## Project Structure

```text
03-fleet-allocation/
├─ .agents/                  # Antigravity rules & AI skills
├─ .claude/                  # Claude Code memory, skills & slash commands
├─ AGENTS.md / CLAUDE.md     # Agent instructions
├─ scripts/check-content.ts  # Banned-word, TODO_ & sensitive-pattern scanner
├─ src/
│  ├─ components/
│  │  ├─ case-study/         # AtAGlance, TableOfContents, DecisionRecordCard, ConstraintsTable
│  │  ├─ demos/              # FleetAllocationDemo, AllocationToolbar, StrategyComparisonPanel, OrdersEditorPanel
│  │  ├─ diagrams/           # DiagramFigure, AllocationPipelineDiagram, FirstFitVsBfdDiagram
│  │  └─ layout/             # SkipLink, SiteHeader, ThemeToggle, SiteFooter, ContactLinks
│  ├─ data/                  # profile.ts, project03.ts
│  ├─ lib/                   # allocation.ts (pure VSO/BFD engine), visibility.ts
│  ├─ store/                 # index.ts (store + localStorage sync), allocationSlice.ts
│  ├─ styles/globals.css     # Stone + blue design tokens, light/dark, focus, reduced-motion
│  └─ types/domain.ts        # Strict TypeScript domain models
├─ tests/                    # allocation.test.ts, store.test.ts, content.test.ts, demo.test.tsx
└─ vercel.json               # Security headers, asset caching & SPA fallback rewrite
```

## Local Development & Quality Checks

```bash
npm install
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run lint` | Run ESLint (TypeScript + React Hooks + `jsx-a11y`) |
| `npm run typecheck` | Run `tsc --noEmit` (`strict: true`, `noUncheckedIndexedAccess: true`) |
| `npm run test` | Run Vitest unit & component tests |
| `npm run build` | Typecheck + Vite production build into `dist/` |
| `npm run preview` | Preview production bundle locally |
| `npm run check:content` | Scan `src/data/` and `dist/` for banned words, `TODO_`, and sensitive patterns |
| `npm run check` | Full gate: `lint && typecheck && test && build && check:content` |

## Deploy on Vercel

1. Push this standalone repository's `main` branch to its GitHub repository (e.g., `Leryv/fleet-allocation`).
2. In Vercel, import that repository directly.
3. Preset: **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. Deploy — `vercel.json` is already configured.

## AI Agent Configuration

- `.agents/rules/project-standards.md` — Always-on Antigravity workspace rules
- `.agents/skills/` & `.claude/skills/` — `content-sanitization-guard`, `vso-bfd-allocation-engine`, `vercel-static-qa`
- `.claude/commands/` — `/check` and `/sanitize`
