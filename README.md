# Logistics Fleet Allocation System

Standalone, **100% client-side** multi-route interactive case study, pure TypeScript allocation engine, and trip optimization workbench for **Andika Ibnu Mubarok**'s portfolio (`fleet-allocation`), built with **React, TypeScript, Ant Design v5, React Router v6, Redux Toolkit, Tailwind CSS, and Vite** for static deployment on **Vercel**.

- **Live Demo:** https://fleet-allocation-peach.vercel.app
- **Theme:** Deep Maritime Navy Blue, Cyan/Amber Accents & White (Light & Dark mode)
- **Languages:** Bilingual **English (`EN`)** & **Bahasa Indonesia (`ID`)** via Redux Toolkit (`localStorage`: `andika_locale`, `andika_theme`)

> **Disclosure:** `sanitized-only` | **Confidential:** `false`
>
> **Simulation Disclaimer:** *Interactive client-side simulation using mock data (Redux state, no database). Not production data.*
>
> **Dataset Notice:** *Illustrative example with invented data. Not production results.*

## Multi-Route Interactive Experience

| Route | Screen | Highlights |
| --- | --- | --- |
| `/` | **Trip Optimization Planner** | Deep maritime navy hero, preset switchers, guided 3-step Recruiter Quick-Try bar, 4 live KPI `Statistic` cards, order selection table with Single-Drop/Multi-Drop tags, vehicle selector cards, and side-by-side `FIRST_FIT` vs `VSO-BFD + Local Search` comparison with dual CBM/Weight `Progress` bars and ordered stops |
| `/deliveries` | **Orders & Delivery Queue** | Searchable & filterable delivery queue (origin, corridor, window), inline include/exclude switches, Add/Edit `Modal` with validation, Delete `Popconfirm`, and Exact VSO Boundary Demo presets |
| `/constraints` | **Vehicle Fleet & VSO Boundary Lab** | Fleet catalog cards with availability switches, interactive **VSO Formula & Boundary Explorer** (live sliders + numeric inputs + one-click jumps to `0.4999`, `0.5000`, `0.7999`, `0.8000`, `0.9999`, `1.0000`, `1.0500`), 7 constraints table, and utilization threshold table |
| `/case-study` | **Architecture & Case Study** | Tabbed bilingual technical write-up preserving both hand-authored SVG diagrams, algorithm breakdown, decision records, limitations, and lessons learned |

## VSO Formula & Utilization Classes

$$\text{VSO} = \max\left(\frac{\text{used volume}}{\text{volume capacity}},\ \frac{\text{used payload}}{\text{payload capacity}}\right)$$

| Class | Rule |
| --- | --- |
| `PERFECT` | VSO = 100% |
| `OPTIMAL` | 80% ≤ VSO < 100% |
| `MODERATE` | 50% ≤ VSO < 80% |
| `LOW` | VSO < 50% |
| `OVER_CAPACITY` | Either dimension > 100% (invalid allocation) |

All 7 operational constraints (origin partitioning, destination grouping, vehicle category suitability, delivery window compatibility, max stops per trip, volume capacity, payload capacity) remain strictly enforced inside `src/lib/allocation.ts`. Unconfirmed badges (`statusConfirmed: false`, `contributionConfirmed: false`) stay hidden.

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
| `npm run build` | Typecheck + Vite production build into `dist/` (with `vendor` chunk splitting) |
| `npm run preview` | Preview production bundle locally |
| `npm run check:content` | Scan `src/`, `src/data/`, and `dist/` for banned words, confidential names, `TODO_`, and sensitive patterns |
| `npm run check` | Full gate: `lint && typecheck && test && build && check:content` |

## Deploy on Vercel

Imported directly from `Leryv/fleet-allocation` (`main` branch), Framework Preset: **Vite** (`npm run build` → `dist/`). `vercel.json` handles SPA rewrites for all sub-routes (`/deliveries`, `/constraints`, `/case-study`), security headers, and asset caching.

## AI Agent Configuration

- `.agents/rules/project-standards.md` — Always-on Antigravity workspace rules
- `.agents/skills/` & `.claude/skills/` — `content-sanitization-guard`, `vso-bfd-allocation-engine`, `vercel-static-qa`
- `.claude/commands/` — `/check` and `/sanitize`
