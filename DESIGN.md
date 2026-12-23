# Fleet Allocation Workbench — Design Specification

This document describes the visual system and layout rules for the **Split-Pane Logistics Dispatch & Solver Workbench** in `fleet-allocation`.

## 1. Layout Architecture

- **Persistent Navigation Rail (`216px`)**: Fixed dark Maritime Navy rail (`#142B45` light / `#071324` dark) with a flat geometric SVG mark (`border-white/15 bg-white/5`) and a crisp `2px` cyan left indicator on the active route. Collapses to a drawer below `lg`.
- **Sticky Utility Header (`48px`)**: Flat `border-b` bar holding the route breadcrumb, a restrained `Simulation · Illustrative Data` status pill, `EN | ID` segmented locale switcher, theme toggle, and `Reset Mock Data` action.
- **Workbench Canvas (`max-width: 1280px`)**: Direct-to-canvas page headers (no gradient hero banners), followed by a slim `border-l-2` inline disclaimer strip (`DisclaimerBar`) preserving both simulation and illustrative notices on every route.
- **Fused Containers & Hairline Dividers**: Related controls and tables share one bordered outer frame (`rounded-[6px] border border-border bg-surface`) separated internally by `1px solid var(--border)` lines (`divide-x` / `divide-y`).
- **Route Structure**:
  - `/` (`TripPlannerPage`): Flat header + scenario preset switcher → slim disclaimer → 3-step horizontal workflow strip (`01` / `02` / `03`) → unified 4-cell telemetry bar → fused Order Selection table → compact Fleet Availability strip → side-by-side 2-pane diff view (`FIRST_FIT` vs `VSO-BFD + Local Search`).
  - `/deliveries` (`DeliveriesPage`): Flat header → slim disclaimer → compact preset & boundary-lab link bar → single fused `[search & filters + delivery table]` container.
  - `/constraints` (`ConstraintsLabPage`): Flat header → slim disclaimer → 2-pane VSO Formula & Boundary Inspector (controls left, monospace readout right) → compact fleet spec strip → fused 7-constraints & thresholds reference tables.
  - `/case-study` (`CaseStudyPage`): Flat editorial header → slim disclaimer → 2-column layout (`Tabs` content pane + `At a Glance` spec sheet) with inline SVG pipeline diagrams.

## 2. Color Palette & Restraint

| Token | Light Mode | Dark Mode | Usage |
| --- | --- | --- | --- |
| `--navy` | `#142B45` | `#071324` | Persistent navigation rail |
| `--bg` | `#F5F7FA` | `#060D18` | Outer workbench canvas |
| `--surface` | `#FFFFFF` | `#0F1B2D` | Primary panes, header, footer |
| `--surface-muted` | `#EDF2F7` | `#17263C` | Inline strips, formula bands, inactive tracks |
| `--border` | `#DCE3EC` | `#223654` | All `1px` hairlines and fused dividers |
| `--text` | `#1E293B` | `#F1F5F9` | Primary headings, data values, body copy |
| `--text-muted` | `#64748B` | `#94A3B8` | Labels, metadata, units, secondary copy |
| `--accent` | `#038FDE` (hover `#0277BD`) | `#38BDF8` | Active indicator, primary CTA, volume bar |
| `--amber` | `#F59E0B` | `#FBBF24` | Secondary payload bar, boundary-lab accent |

Semantic status colors (green, cyan, amber, red, slate) appear strictly on Utilization classification badges, capacity bar fills, and overflow/unassigned alerts.

## 3. Typography Scale

Self-hosted variable fonts loaded via `@fontsource-variable/*` with zero external CDN requests:

- **UI / Prose**: `Plus Jakarta Sans Variable` (`ui-sans-serif, system-ui, sans-serif`)
- **Code / Telemetry / IDs**: `JetBrains Mono Variable` (`ui-monospace, SFMono-Regular, monospace`)
- **Tabular Alignment**: `.tabular-nums` (`font-variant-numeric: tabular-nums`) applied to every KPI count, `m³` volume, `kg` payload, stop count, ratio, percentage, and VSO readout.
- **Heading Tracking**: `letter-spacing: -0.02em` on `h1`–`h4`.
- **Scale**: Page title `20–24px` (`font-semibold` / `font-bold`), section headings `13–14px` (`font-semibold`), body and table cells `12–13px`, eyebrows/column headers `10.5–11px` uppercase (`tracking-wider`).

## 4. Hairline & Elevation Rules

- **Zero Drop Shadows**: `box-shadow: none` globally on cards, buttons, segmented controls, and panes.
- **Corner Radius**: `6px` on panes, buttons, and modals; `4px` on inline badges and stop chips; `3px` on utilization progress bars.
- **Single-Border Nesting**: Avoid putting bordered cards inside bordered cards except trip items inside a solver diff column. Tables fused inside a panel strip outer padding and side borders.
- **Alerts Reserved for Exceptions**: Inline notices use the quiet `border-l-2` disclaimer strip or hairline delta bar. Ant Design `<Alert>` is used strictly for capacity overflows, unassigned orders, or form validation errors.

## 5. Status Pills & Badges

- Replace rainbow Ant Design `<Tag>` usage with monochrome or semantic **dot-status hairline badges** (`.wb-badge` with a `5px` dot, `1px` semantic border, and `10.5px` label).
- `UtilizationTag` maps the 5 deterministic tiers:
  - `PERFECT` → green hairline + dot (`VSO = 100%`)
  - `OPTIMAL` → cyan hairline + dot (`80% ≤ VSO < 100%`)
  - `MODERATE` → amber hairline + dot (`50% ≤ VSO < 80%`)
  - `LOW` → slate hairline + dot (`VSO < 50%`)
  - `OVER_CAPACITY` → red hairline + dot (`> 100%` on either dimension)
- Metadata tags (origin hub, corridor zone, delivery window, vehicle category, single/multi-drop) stay restrained in neutral slate or muted cyan hairline badges.
