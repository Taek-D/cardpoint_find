# Project Research Summary

**Project:** 숨은 카드포인트 찾기
**Domain:** Fake Door MVP — Fintech Point Discovery Simulation (Mini App / WebView SPA)
**Researched:** 2026-04-03
**Confidence:** HIGH

## Executive Summary

This is a frontend-only Fake Door MVP delivered as a single-page React app inside a native app webview. The product simulates card point discovery to validate user demand for a fintech investment feature before building real API integrations. Experts build this class of product with a step-state machine (no router), a layered service architecture that can swap stubs for real APIs later, and animation-heavy UX that compensates for the absence of real data by creating a dopamine-driven discovery experience. The recommended stack — Vite 8, React 19, TypeScript 5.9, Tailwind CSS v4, GSAP 3, Lenis, canvas-confetti — is well-established, with no experimental dependencies.

The core product risk is not technical: it is the trust/disclosure balance inherent to any Fake Door in a financial context. Korean users are acutely sensitive to feeling misled about money. Framing the experience as "simulation" rather than "real-time API retrieval" at every copy touchpoint is as load-bearing as any technical decision. If that framing is wrong, recovery requires a full copy and UX redesign — not a code fix. All other risks are tractable infrastructure decisions that must be resolved in Phase 1 before writing any feature code.

The entire app is deliverable in 3 phases over approximately 2 days. Phase 1 establishes the non-negotiable infrastructure (storage service, GSAP lifecycle, Tailwind build config, viewport conventions). Phase 2 builds the complete user flow with copy review. Phase 3 polishes animations and hardens for mobile device testing. The architecture research provides a precise build order within those phases — follow it to avoid dependency-driven rework.

---

## Key Findings

### Recommended Stack

The stack is a tight, opinionated set of current-generation tools with zero redundancy. Vite 8 with Rolldown gives fast builds; `@vitejs/plugin-react` v6 drops Babel entirely. Tailwind v4 uses CSS-native configuration — there is no `tailwind.config.js` file. GSAP is the sole animation system; Framer Motion must be explicitly excluded to avoid two animation runtimes fighting over the same DOM nodes. The `lenis` package (plain, not `@studio-freight/lenis` which is deprecated) handles smooth scroll for the webview environment.

**Core technologies:**
- **Vite 8 + `@vitejs/plugin-react` v6**: Build tool — Rolldown-powered, 3x faster dev startup, Oxc replaces Babel
- **React 19.2 + TypeScript 5.9**: UI framework — `moduleResolution: "bundler"` required for correct Vite resolution
- **Tailwind CSS v4.2 + `@tailwindcss/vite`**: Styling — CSS-native config, `@import "tailwindcss"` is the entire setup; do NOT use PostCSS plugin
- **GSAP 3.14 + `@gsap/react` 2.1**: Animations — `useGSAP()` hook is mandatory; `useEffect` for GSAP is a hard anti-pattern
- **Lenis 1.3**: Smooth scroll — webview-native inertia feel; `syncTouch: false` on iOS
- **canvas-confetti 1.9**: Confetti — raw package (no React wrapper), triggered from GSAP `onComplete`

**Version constraints:**
- `tailwindcss@4.x` and `@tailwindcss/vite@4.x` major versions must match
- `gsap` and `@gsap/react` are co-released; keep in sync
- `vite@8.x` and `@vitejs/plugin-react@6.x` are co-released; use matching majors

### Expected Features

**Must have — table stakes (all are P1):**
- 진입 훅 화면 (Onboarding Hero) — entry without context loses users immediately
- 가짜 스크래핑 로딩 애니메이션 with 카드사명 로테이션 — the dopamine loop engine; 2.5–4s duration is the sweet spot
- 포인트 금액 결과 노출 + 숫자 카운터 애니메이션 (Number Ticker) — payoff moment; static display kills impact
- 투자 종목 카드 선택 UI — bridges point discovery to investment intent; primary validation data point
- 사전예약 바텀시트 (single primary CTA) — the Fake Door gate; single CTA achieves 13.5% conversion vs 10.5% for 5+ CTAs
- 폭죽 애니메이션 (canvas-confetti) — emotional reward on completion; without it, the conversion moment feels hollow
- LocalStorage 영속성 + 재방문 분기 처리 — four use-case coverage (신규, 완료재방문, 이탈재방문, 시크릿모드)

**Should have — differentiators (P2):**
- Spring 물리 기반 마이크로 인터랙션 — removes webview's "plastic" feel; GSAP spring tuning required
- Lenis smooth scroll — webview inertia normalization; native-app polish

**Defer to v1.x / v2+:**
- 사전예약자 수 실시간 카운터 — FOMO mechanic; add after core validates
- 소셜 공유 / 추천인 링크 — premature at Fake Door stage
- 실제 카드사 API 연동 — only if PMF is confirmed; entire point of MVP is to validate before building this
- 다크 모드 — 2x style maintenance cost; defer until host app theme integration is scoped

**Explicit anti-features (never build for this MVP):**
- React Router (4-step linear flow; webview back-button behavior is unpredictable with router)
- Redux / Zustand (YAGNI; custom hooks + LocalStorage are sufficient)
- 복수 CTA (conversion rate data says single CTA wins)
- 사용자 인증 / 로그인 (maximum friction = minimum conversion)

### Architecture Approach

The architecture is a 4-layer frontend stack with a single-hook step state machine at the center. `useAppFlow` is the sole orchestrator — it owns `currentStep`, `userData`, and return-visit routing logic. `App.tsx` is a pure conditional renderer keyed on `currentStep`. Service modules (`StorageService`, `PointService`, `ReservationService`) are plain TypeScript with no React imports, making them independently testable and replaceable when real APIs arrive. The `resolveInitialStep()` function in `useAppFlow` handles all four re-entry use cases at initialization time, eliminating flash-of-wrong-screen.

**Major components:**
1. `useAppFlow` hook — step state machine, user data, return-visit routing; single source of truth
2. `StorageService` — LocalStorage with in-memory Map fallback; the only storage abstraction in the codebase
3. `PointService` / `ReservationService` — pure TS stubs; zero React deps; swap surfaces for real APIs
4. Screen components (`OnboardingScreen`, `ScrapingScreen`, `ResultScreen`, `ReservationSheet`, `CompletionScreen`) — stateless about their own visibility; receive `goTo` as props
5. Shared components (`NumberTicker`, `BottomSheet`, `ProgressBar`, `StockCard`, `TextReveal`) — presentational atoms; GSAP scoped to `containerRef` via `useGSAP({ scope })`

**Key patterns:**
- All GSAP animations inside `useGSAP({ scope: containerRef })` — never in `useEffect`
- Single `<ReactLenis root>` at app root in `main.tsx` — never inside step components
- Step transitions exclusively through `useAppFlow.goTo()` — screens never manage their own visibility
- All storage access through `StorageService` — `localStorage` never called directly in components

### Critical Pitfalls

1. **GSAP animations not cleaned up on unmount** — use `useGSAP()` from `@gsap/react` exclusively; `useEffect` for GSAP causes memory leaks and StrictMode duplicate animations. Address in Phase 1 before writing any feature animation.

2. **LocalStorage throws in Safari Private mode** — Safari blocks `localStorage` entirely in private browsing, crashing the app for iOS users. Wrap all access in `StorageService` with try/catch + in-memory Map fallback. Address in Phase 1 as the first service built.

3. **Multiple Lenis instances from StrictMode double-mount** — initialize Lenis as a single `<ReactLenis root>` at app root only; always return `lenis.destroy()` from cleanup. Address in Phase 1 infrastructure.

4. **Tailwind dynamic class names purged in production** — string interpolation (`bg-${color}-500`) produces classes absent from the production CSS bundle. Use static lookup objects: `const colorMap = { positive: 'text-green-500' }`. Address in Phase 1 project setup with early `npm run build` validation.

5. **iOS `100vh` cuts off bottom CTAs** — `h-screen` / `min-h-screen` hides content behind Safari chrome. Replace with `h-[100dvh]` / `min-h-[100svh]`; add `pb-[env(safe-area-inset-bottom)]` to fixed bottom elements. Address in Phase 2 layout foundation.

6. **Fake Door trust violation destroys conversion** — copy that implies real-time card API calls ("카드사 조회 중") rather than simulation framing will trigger "속았다" responses in fintech users. Recovery requires full copy redesign — not a code fix. Address in Phase 2 copy review, before any user testing.

7. **canvas-confetti frame drops on mid-range Android** — default `particleCount: 100` causes jank at the conversion moment. Reduce to 60–80 particles, set `ticks: 200`, use two offset bursts. Address in Phase 3 device testing.

---

## Implications for Roadmap

Based on combined research, three phases are sufficient for this MVP. The architecture research provides a precise internal build order; these phases map that order to deliverable milestones.

### Phase 1: Infrastructure Foundation

**Rationale:** Every pitfall that says "address in Phase 1" must be resolved before feature code is written. StorageService, GSAP lifecycle conventions, Tailwind build config, and viewport unit standards are load-bearing infrastructure. If these are wrong, every feature built on top must be reworked.

**Delivers:** A running Vite 8 + React 19 + TypeScript project with correct configurations; verified StorageService (LS + memory fallback); `useGSAP` established as sole animation entry point; early `npm run build && npm run preview` validation confirming Tailwind production output; `<ReactLenis root>` at app root.

**Addresses:** Types + constants, StorageService, PointService, ReservationService, `useAppFlow` hook, App.tsx skeleton (step switch only, no real screens), Lenis root integration.

**Avoids:** GSAP memory leaks (Pitfall 1), LocalStorage Safari crash (Pitfall 2), Lenis double-instance (Pitfall 3), Tailwind class purging (Pitfall 5).

**Build order within phase:** `types/index.ts` → `constants/` → `StorageService` → `PointService` + `ReservationService` → `useAppFlow` → `App.tsx` skeleton → Lenis root wrap.

**Research flag:** Standard patterns — no additional research needed. GSAP, Lenis, and Tailwind v4 are well-documented.

---

### Phase 2: Core User Flow

**Rationale:** Screens depend on the services and hooks from Phase 1. All 5 screens can now be built in dependency order (Onboarding → Scraping → Result → Reservation → Completion). Copy review and UX trust audit belong here — before any user testing — because trust failure has the highest recovery cost of any pitfall. Viewport and back-navigation conventions must be established with the first full-screen layout.

**Delivers:** Complete user journey (all 5 screens), return-visit routing fully operational, four re-entry use cases tested, copy reviewed for simulation framing, `history.pushState` + `popstate` back-navigation guard, iOS `100dvh`/`safe-area-inset` viewport conventions applied.

**Addresses:** All P1 features — OnboardingScreen, ScrapingScreen (fake loading + card name rotation), ResultScreen (point display), StockCard selection UI, ReservationSheet (bottom sheet + single CTA), CompletionScreen, LocalStorage persistence + return-visit branching.

**Stack elements used:** GSAP timelines for screen entrance animations, Lenis smooth scroll, `useGSAP({ scope })` pattern across all animated components.

**Avoids:** iOS `100vh` CTA hidden (Pitfall 8), back-button ejection (Pitfall 6), Fake Door trust violation (Pitfall 9), random amount instability on revisit.

**Research flag:** Standard patterns for screen layout and bottom sheet. Back-navigation in webview environments may need light research if the host app provides a JS bridge — flag for confirmation with the native app team before implementing `popstate`.

---

### Phase 3: Animation Polish and Device Hardening

**Rationale:** Animations are deliberately added after layout is confirmed (per architecture build order: "GSAP entrance animations per screen — add after layout is confirmed; avoids reworking animations on layout changes"). This phase adds the P2 features (Spring microinteractions, Number Ticker, Text Reveal) and runs all real-device tests that cannot be verified in DevTools.

**Delivers:** Complete animation suite (Number Ticker, Text Reveal stagger, Spring microinteractions on card selection and bottom sheet, confetti tuned for Android), `prefers-reduced-motion` support, real device verification on iOS (Safari Private + webview viewport) and mid-range Android (confetti FPS), GSAP + Lenis ticker sync confirmed, all checklist items from "Looks Done But Isn't" cleared.

**Addresses:** Spring 물리 기반 마이크로 인터랙션 (P2), canvas-confetti Android tuning, Lenis `syncTouch: false` iOS webview confirmation, GSAP `lagSmoothing(0)` when Lenis drives rAF.

**Avoids:** canvas-confetti frame drops (Pitfall 7), Lenis iOS touch conflict (Pitfall 4), GSAP ticker + Lenis dual rAF loop (performance trap).

**Research flag:** No additional research needed. All patterns are documented in GSAP official docs and Lenis GitHub. Device testing is empirical, not research-dependent.

---

### Phase Ordering Rationale

- **Infrastructure before screens** prevents the most expensive rework pattern: discovering GSAP memory leaks or LocalStorage crashes after 5 screens are written.
- **Screens before animation polish** matches the explicit architecture recommendation — animating a layout that will change causes GSAP coordinate invalidation.
- **Copy review in Phase 2** rather than Phase 3 is the critical departure from "finish features, then review." Trust violation recovery is classified HIGH cost in PITFALLS.md; it cannot be patched in Phase 3.
- **Real device testing in Phase 3** is intentional — webview-specific issues (iOS `syncTouch`, Android confetti FPS) require a complete UI to test against.

### Research Flags

**Needs deeper investigation before/during implementation:**
- **Phase 2 — Back navigation:** Confirm whether the host native app (앱인토스) provides a JS bridge for back-button interception, or if `history.pushState` + `popstate` is the correct pattern. This requires coordination with the native app team and cannot be resolved from public documentation alone.

**Standard patterns (skip research-phase for these):**
- **Phase 1 — Infrastructure:** GSAP, Lenis, Tailwind v4, StorageService patterns are all fully documented with high-confidence official sources.
- **Phase 2 — Screen layout:** Step-state machine, bottom sheet, LocalStorage persistence are established React patterns.
- **Phase 3 — Animation polish:** All GSAP + Lenis integration patterns are verified from official documentation.

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All versions verified from official release announcements and npm. No experimental packages. |
| Features | HIGH | Supported by fintech UX research, conversion rate data (Unbounce), and psychological patterns. Feature set is well-scoped. |
| Architecture | HIGH | Patterns sourced from GSAP official docs, Lenis GitHub, and established React architecture articles. Build order is dependency-driven and verifiable. |
| Pitfalls | HIGH | Most pitfalls sourced from official documentation, GitHub issue trackers, and confirmed community reports. iOS-specific behaviors are well-documented. |

**Overall confidence:** HIGH

### Gaps to Address

- **Webview back-navigation bridge:** Whether the host app intercepts the Android hardware back button via a native JS bridge is unknown. If it does, the `history.pushState` implementation may be unnecessary or conflicting. Confirm with the native app team before implementing Phase 2 back-navigation.

- **Lenis `lerp` tuning for specific webview:** The recommended `lerp: 0.1` is a starting point for webview environments. The exact value that feels native on the target host app's webview requires empirical tuning on a real device. This is a Phase 3 calibration task, not a research gap.

- **StockCard selection data:** The specific investment categories/stocks to present in the card selection UI are a product/business decision, not a technical one. The architecture treats this as static data in `constants/stocks.ts`; the content must be defined by the product owner before Phase 2 ResultScreen implementation.

---

## Sources

### Primary (HIGH confidence)
- [Vite 8.0 Release Announcement](https://vite.dev/blog/announcing-vite8) — Vite 8, plugin-react v6, Rolldown integration
- [React 19 blog](https://react.dev/blog/2024/12/05/react-19) + [React 19.2 blog](https://react.dev/blog/2025/10/01/react-19-2) — React 19.2.4 stable
- [Tailwind CSS v4.0](https://tailwindcss.com/blog/tailwindcss-v4) + [v4.1](https://tailwindcss.com/blog/tailwindcss-v4-1) — CSS-native config, `@tailwindcss/vite` plugin
- [GSAP React Docs](https://gsap.com/resources/React/) — `useGSAP()`, `contextSafe`, cleanup, StrictMode handling
- [Lenis GitHub README](https://github.com/darkroomengineering/lenis) — `lenis/react` import, `ReactLenis root`, `destroy()` API, `syncTouch` iOS warnings
- [MDN: localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) — Safari Private Browsing restriction
- [Tailwind CSS dynamic class purging](https://github.com/tailwindlabs/tailwindcss/discussions/7568) — static analysis limitation, safelist usage

### Secondary (MEDIUM confidence)
- [Fake Door MVP guide — RST Software](https://www.rst.software/blog/fake-door-mvp-what-it-is-and-should-you-use-it) — Fake Door best practices
- [Fintech design patterns — Eleken 2026](https://www.eleken.co/blog-posts/modern-fintech-design-guide) — trust UX patterns
- [Landing page conversion stats — GenesysGrowth](https://genesysgrowth.com/blog/landing-page-conversion-stats-for-marketing-leaders) — single CTA 13.5% vs 5+ CTA 10.5%
- [Psychology of waiting in UX — Medium/Bootcamp](https://medium.com/design-bootcamp/the-psychology-of-waiting-in-ux-0f0b24cdeb8f) — dopamine loop, perceived performance
- [CSS dvh/svh fix for 100vh mobile](https://www.frontend.fyi/tutorials/finally-a-fix-for-100vh-on-mobile) — viewport unit guidance
- [GSAP + Lenis ScrollTrigger integration](https://gsap.com/community/forums/topic/40426-patterns-for-synchronizing-scrolltrigger-and-lenis-in-reactnext/) — ticker sync pattern
- [Fake Door trust ethics — Chameleon](https://www.chameleon.io/blog/fake-door-testing) — disclosure timing guidance
- [Martin Fowler: Modularizing React Apps](https://martinfowler.com/articles/modularizing-react-apps.html) — service layer separation
- [Fintech UX trust mistakes — EngineerBabu](https://engineerbabu.com/blog/ux-mistakes-in-fintech/) — security theater anti-patterns

### Tertiary (LOW confidence — needs validation during implementation)
- canvas-confetti mobile performance — [GitHub issue #230](https://github.com/catdad/canvas-confetti/issues/230) — Android webview frame drop reports; requires real device verification
- Lenis iOS webview `syncTouch` FPS issue — [GitHub discussion #322](https://github.com/darkroomengineering/lenis/discussions/322) — confirms `syncTouch: false` recommendation but exact behavior varies by webview host

---
*Research completed: 2026-04-03*
*Ready for roadmap: yes*
