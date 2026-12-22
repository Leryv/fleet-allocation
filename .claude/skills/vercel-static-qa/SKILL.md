---
name: vercel-static-qa
description: >-
  Use this skill when verifying Project 03 accessibility, responsive layout,
  light/dark contrast, Vitest tests, Vite build, content scan, and Vercel
  static deployment configuration.
---

# Vercel Static QA (Project 03)

## Steps

1. Run `npm run check` (`lint && typecheck && test && build && check:content`).
2. Confirm single `<h1>`, semantic landmarks, skip link, visible `:focus-visible` outlines, `aria-live` feedback, and `prefers-reduced-motion` support.
3. Confirm `vercel.json` contains `cleanUrls: true`, security headers, immutable `/assets/` cache header, and SPA fallback rewrite to `/index.html`.
4. Confirm zero console errors or runtime Google Fonts requests.
