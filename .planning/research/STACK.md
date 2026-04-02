# Stack Research

**Domain:** Fake Door MVP — Single-page React frontend, webview environment, rich animations
**Researched:** 2026-04-03
**Confidence:** HIGH (core stack verified via multiple sources including official release announcements)

---

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Vite | ^8.0.3 | Build tool & dev server | Current standard for React SPAs. Vite 8 ships with Rolldown fully integrated (Rust-based bundler), delivering ~3x faster dev startup and 10x fewer network requests vs v6. `@vitejs/plugin-react` v6 drops Babel in favor of Oxc for React Refresh, shrinking install size significantly. No config needed beyond plugin registration. |
| React | ^19.2.4 | UI framework | Stable since Dec 2024, v19.2 released Oct 2025. For this MVP, the new `use()` hook and `useOptimistic` are not needed, but using current React avoids tech debt from day one. `react-dom/client` root API is the only correct way now — legacy `ReactDOM.render` is gone. |
| TypeScript | ^5.9 | Type safety | Vite 8 has first-class TS support with `isolatedModules`. Catches LocalStorage shape mismatches and animation ref types at compile time. Use `moduleResolution: "bundler"` in tsconfig — it's the right setting for Vite projects and avoids fake `exports` resolution bugs. |
| Tailwind CSS | ^4.2.2 | Utility-first styling | v4 is stable (released early 2025, now at 4.2.x). CSS-native configuration replaces `tailwind.config.js` — all theming lives in a `@theme {}` block inside your CSS file. Use `@tailwindcss/vite` plugin (NOT PostCSS plugin) for best performance with Vite. A single `@import "tailwindcss"` in the entry CSS is the entire setup. Build times are 5x faster than v3. |

### Animation & Scroll Libraries

| Library | Version | Purpose | Why Recommended |
|---------|---------|---------|-----------------|
| gsap | ^3.14.2 | Microinteractions — Number Ticker, Text Reveal, Spring animations | The production standard for DOM animation. `gsap.to()` with `ease: "elastic.out"` / `"power4.out"` covers every interaction in this MVP. Handles simultaneous tweens on the same property gracefully, unlike CSS transitions. Required for the fake scraping loading animation with precise timing control. |
| @gsap/react | ^2.1.2 | React lifecycle integration for GSAP | Provides `useGSAP()` hook — a drop-in replacement for `useLayoutEffect()` that wraps `gsap.context()` automatically. All animations and ScrollTriggers created inside the hook are reverted on unmount with zero boilerplate. This is the official Greensock-authored package; use it instead of raw `useEffect`. |
| lenis | ^1.3.21 | Smooth scrolling | The `@studio-freight/*` packages are deprecated. Current canonical package is plain `lenis`. Import React integration via `import { ReactLenis, useLenis } from 'lenis/react'`. The `<ReactLenis root />` approach makes the instance globally accessible — correct for a single-page app without a router. Addresses stiff webview scroll feel on mobile. |
| canvas-confetti | ^1.9.4 | Confetti/fireworks on reservation completion | Lightweight (no React dep), imperative API, works perfectly in webview canvas contexts. Call `confetti({ ... })` directly from a GSAP onComplete callback for tight animation choreography. No wrapper needed — the raw package is simpler and more controllable than `react-canvas-confetti`. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| `@vitejs/plugin-react` | React Refresh + JSX transform | v6 uses Oxc, no Babel. Register in `vite.config.ts` as the sole plugin. No `jsxRuntime` config needed — automatic JSX runtime is default. |
| `@tailwindcss/vite` | Tailwind v4 Vite integration | Do NOT use `@tailwindcss/postcss` for Vite projects — the dedicated Vite plugin is faster and avoids PostCSS pipeline overhead. |
| `@types/canvas-confetti` | TypeScript types for canvas-confetti | `canvas-confetti` ships without bundled types; this package provides them. Install as devDependency. |
| ESLint + `eslint-plugin-react-hooks` | Hook rules enforcement | Prevents stale closure bugs in `useGSAP` callbacks, which are easy to introduce when combining animation refs with React state. |

---

## Installation

```bash
# Scaffold with Vite (React + TypeScript template)
npm create vite@latest . -- --template react-ts

# Core animation & scroll
npm install gsap @gsap/react lenis canvas-confetti

# Tailwind CSS v4 with Vite plugin
npm install tailwindcss @tailwindcss/vite

# Dev: types
npm install -D @types/canvas-confetti
```

**vite.config.ts — minimal correct setup:**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

**src/index.css — entire Tailwind setup:**

```css
@import "tailwindcss";
```

**tsconfig.json — key settings for Vite + React:**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "strict": true,
    "isolatedModules": true,
    "noEmit": true,
    "skipLibCheck": true
  }
}
```

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Vite 8 | Create React App | Never — CRA is unmaintained since 2023 |
| Vite 8 | Next.js | Only if SSR/SSG is needed; this project has no backend |
| Tailwind CSS v4 | CSS Modules | When you need strict encapsulation in a large team codebase — overkill for a 2-day MVP |
| Tailwind CSS v4 | styled-components | When you need dynamic runtime styles keyed on JS values; not needed here |
| `lenis` | `@studio-freight/lenis` | Never — it's deprecated; they're the same package from the same team, renamed |
| `canvas-confetti` (raw) | `react-canvas-confetti` | Only if you need a declarative React component API; the wrapper adds complexity for this use case |
| GSAP `useGSAP()` | `useEffect()` for GSAP | Never — `useEffect` leaves orphaned tweens and ScrollTriggers on unmount; always use `useGSAP` |
| Step-based conditional render | React Router | Only for apps with URL-addressable routes; this is a linear single-flow MVP |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| `@studio-freight/lenis` | Deprecated, unmaintained | `lenis` (same package, renamed) |
| `@studio-freight/react-lenis` | Deprecated | `import { ReactLenis, useLenis } from 'lenis/react'` |
| `react-canvas-confetti` | Last published 2 years ago; adds abstraction over a 3-line API | `canvas-confetti` directly |
| `framer-motion` | Large bundle (~140KB gzipped), overlaps with GSAP; two animation systems fight each other | GSAP for all animations |
| `Zustand` / `Redux Toolkit` | Overkill — PROJECT.md explicitly rules out global state managers | Custom hooks + `useState` + LocalStorage |
| `React Router` | Overkill for a linear step flow with 4 states | `useState` step enum: `'onboarding' | 'loading' | 'result' | 'reserved'` |
| `PostCSS + autoprefixer` | Tailwind v4 bundles its own engine; adding PostCSS creates a redundant pipeline | `@tailwindcss/vite` plugin handles everything |
| `@vitejs/plugin-react-swc` | SWC plugin is slower to cold-start than the Oxc-based v6 react plugin in Vite 8 | `@vitejs/plugin-react` v6 |
| `useLayoutEffect` directly with GSAP | Doesn't auto-clean gsap.context; causes animation leaks on hot reload | `useGSAP()` from `@gsap/react` |

---

## Stack Patterns by Variant

**Webview environment (this project):**
- Set `<ReactLenis root options={{ lerp: 0.1, duration: 1.2 }} />` — webview inertia differs from browser; tune `lerp` lower for a more native feel
- Avoid GSAP `ScrollTrigger` for core interactions — the webview scroll container may differ from `window`; use GSAP timeline + React step state instead
- Use `will-change: transform` sparingly via Tailwind's `will-change-transform` utility — webview GPU memory is constrained on mid-range Android devices

**If animation budget becomes complex (>20 simultaneous tweens):**
- Group tweens into a `gsap.timeline()` to manage sequencing declaratively
- Use `gsap.matchMedia()` for `prefers-reduced-motion` respect

**If LocalStorage is unavailable (incognito mode):**
- Wrap `localStorage.setItem` in try/catch, fall back to in-memory `Map` at module scope
- This is in scope per PROJECT.md — handle it in the persistence service layer

---

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| `gsap@3.14.2` | `@gsap/react@2.1.2` | These are co-released by Greensock; always keep in sync |
| `gsap@3.14.2` | `lenis@1.3.21` | Lenis exposes `raf` callback — use `lenis.raf(time)` inside `gsap.ticker.add()` if you want GSAP-driven scroll tick (advanced); for MVP, `autoRaf: true` (default) is sufficient |
| `tailwindcss@4.x` | `@tailwindcss/vite@4.x` | Major version must match; do not mix v4 tailwindcss with v3 plugin |
| `react@19.x` | `@gsap/react@2.1.2` | Tested against React 18+; works with 19.x |
| `vite@8.x` | `@vitejs/plugin-react@6.x` | Co-released; use matching majors |

---

## Sources

- [Vite 8.0 Release Announcement](https://vite.dev/blog/announcing-vite8) — Vite 8 + plugin-react v6 confirmed (MEDIUM confidence — official blog)
- [npm: vite releases page](https://www.npmjs.com/package/vite?activeTab=versions) — version 8.0.3 confirmed current (HIGH confidence)
- [React v19 blog post](https://react.dev/blog/2024/12/05/react-19) — React 19 stable release (HIGH confidence — official)
- [React 19.2 blog post](https://react.dev/blog/2025/10/01/react-19-2) — 19.2.4 confirmed latest (HIGH confidence — official)
- [Tailwind CSS v4.0 announcement](https://tailwindcss.com/blog/tailwindcss-v4) — v4 setup, @tailwindcss/vite plugin (HIGH confidence — official)
- [Tailwind CSS v4.1 announcement](https://tailwindcss.com/blog/tailwindcss-v4-1) — v4.2.2 confirmed current (HIGH confidence — official)
- [GSAP React docs](https://gsap.com/resources/React/) — useGSAP hook, contextSafe, cleanup (HIGH confidence — official)
- [npm: gsap](https://www.npmjs.com/package/gsap) — version 3.14.2 confirmed (HIGH confidence)
- [npm: @gsap/react](https://www.npmjs.com/package/@gsap/react) — version 2.1.2 confirmed (HIGH confidence)
- [Lenis GitHub README](https://github.com/darkroomengineering/lenis) — lenis/react import path, ReactLenis root pattern (HIGH confidence — official)
- [npm: lenis](https://www.npmjs.com/package/lenis) — version 1.3.21 confirmed (HIGH confidence)
- [canvas-confetti GitHub](https://github.com/catdad/canvas-confetti) — version 1.9.4 confirmed (MEDIUM confidence — WebSearch)
- [WebSearch: Vite 8 + plugin-react v6 TypeScript setup 2026] — TypeScript 5.9, moduleResolution "bundler" (MEDIUM confidence — multiple 2026 articles agree)

---

*Stack research for: 숨은 카드포인트 찾기 — Fake Door MVP SPA*
*Researched: 2026-04-03*
