---
trigger: always_on
---

# Project 03 Standards — Logistics Fleet Allocation System

- Keep allocation algorithms pure and deterministic inside `src/lib/allocation.ts` (zero backend, zero database).
- Use `VSO = max(usedVolume / volumeCapacity, usedPayload / payloadCapacity)`.
- Classify strictly: `OVER_CAPACITY` (>1.0 on either dimension), `PERFECT` (=1.0), `OPTIMAL` ([0.8, 1.0)), `MODERATE` ([0.5, 0.8)), `LOW` (<0.5).
- Always label datasets *"Illustrative example with invented data. Not production results."*
- Do not render status or contribution badges while unconfirmed.
- Wrap the allocation pipeline SVG diagram in `<figure>` with `<figcaption>` and screen-reader step list.
