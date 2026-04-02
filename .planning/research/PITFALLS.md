# Pitfalls Research

**Domain:** Frontend-only Fake Door MVP — Fintech simulation (webview, step-based flow, animation-heavy)
**Researched:** 2026-04-03
**Confidence:** HIGH (GSAP/Lenis official docs verified; Tailwind, LocalStorage, mobile viewport from multiple confirmed sources)

---

## Critical Pitfalls

### Pitfall 1: GSAP Animations Not Cleaned Up on Unmount

**What goes wrong:**
Animations created inside bare `useEffect()` or `useLayoutEffect()` — instead of `useGSAP()` — are not reverted when the component unmounts. ScrollTrigger instances remain attached to the DOM, timelines keep ticking, and repeated mount/unmount cycles (including React StrictMode's intentional double-invoke) produce duplicate animations that stack on each other.

**Why it happens:**
Developers familiar with plain JS GSAP reach for `useEffect()` and manually call `gsap.to()`. They only test in production mode, where StrictMode's double-invoke is suppressed, so the bug is invisible during development. The real leak appears when the loading screen or step component unmounts and remounts as the user navigates back.

**How to avoid:**
- Install `@gsap/react` and use `useGSAP()` exclusively — it wraps `gsap.context()` and auto-reverts all tweens, timelines, and ScrollTriggers on unmount.
- For animations triggered after the hook executes (click handlers, `setTimeout`, promise callbacks), wrap them with the `contextSafe()` helper returned by `useGSAP()`.
- Set `revertOnUpdate: true` on any `useGSAP()` that has a dependency array if the animation must fully restart on dependency change.
- Never call `gsap.to()` / `gsap.from()` outside a `useGSAP()` or `gsap.context()` boundary.

**Warning signs:**
- Number ticker animation runs twice as fast after navigating back to a step.
- Chrome DevTools Memory tab shows growing detached DOM nodes after repeated step transitions.
- Console warnings about "animation overwrite" on the same target element.
- React StrictMode causes confetti or loading bar to fire twice on first render.

**Phase to address:** Phase 1 — Infrastructure setup. Establish `useGSAP()` as the sole animation entry point before any feature animation is written.

---

### Pitfall 2: LocalStorage Access Throws in Private/Incognito Mode (Safari)

**What goes wrong:**
Safari in Private Browsing mode throws a `SecurityError` (quota exceeded / access denied) when any code calls `localStorage.setItem()`. The app crashes on first interaction for a non-trivial share of iOS users. The four use cases that depend on persistence (s전예약 완료 재방문, 이탈 후 재방문, 금액 복원) silently break.

**Why it happens:**
`localStorage` is accessed directly without a guard. Chrome Incognito still allows localStorage (data is cleared on tab close), but Safari Private blocks it entirely at the API level. The PROJECT.md explicitly calls out "시크릿 모드 폴백 포함" but this is easy to forget to implement correctly.

**How to avoid:**
Wrap all localStorage access in a single storage service module with a try/catch that falls back to an in-memory Map for the session:

```typescript
// services/storage.ts
const memoryStore = new Map<string, string>();

export const storage = {
  get: (key: string): string | null => {
    try { return localStorage.getItem(key); }
    catch { return memoryStore.get(key) ?? null; }
  },
  set: (key: string, value: string): void => {
    try { localStorage.setItem(key, value); }
    catch { memoryStore.set(key, value); }
  },
  remove: (key: string): void => {
    try { localStorage.removeItem(key); }
    catch { memoryStore.delete(key); }
  },
};
```

Never call `localStorage` directly anywhere else in the codebase. All hooks and components import from this module.

**Warning signs:**
- Testing on an iOS device in Private Browsing crashes immediately on load.
- "QuotaExceededError" or "SecurityError" in the console on iOS Safari.
- Returning user flows (완료 화면, 금액 복원) always show new-user state despite having interacted before.

**Phase to address:** Phase 1 — Infrastructure. The storage service must exist before any persistence feature is implemented.

---

### Pitfall 3: Lenis Scroll Not Destroyed on Component Unmount / Re-initialization

**What goes wrong:**
A new `Lenis` instance is created on mount but `lenis.destroy()` is never called in the `useEffect` cleanup. On React StrictMode's double-invoke, two Lenis instances are simultaneously controlling the scroll container. The result is jittery, stuttering scroll that fights itself. On navigation between steps that remount the scroll wrapper, the old instance's event listeners keep firing on a detached element.

**Why it happens:**
Developers instantiate Lenis, call `lenis.raf()` via `requestAnimationFrame`, and wire up the GSAP ticker — but forget the return cleanup function. The `autoRaf: true` option (which manages its own rAF loop) makes this especially silent: no manual rAF call to cancel, so the leak is invisible until multiple instances accumulate.

**How to avoid:**
- Always return `lenis.destroy()` from the `useEffect` cleanup.
- Use a single top-level Lenis instance at the app root, not inside individual step components.
- Connect to GSAP ticker once: `gsap.ticker.add((time) => { lenis.raf(time * 1000) })` with a corresponding `gsap.ticker.remove(rafCallback)` in cleanup.
- Use `gsap.ticker.lagSmoothing(0)` to prevent GSAP compensating for lag caused by Lenis's own smoothing.

**Warning signs:**
- Scroll feels "doubled" or jittery after returning to a step.
- `console.log` inside the Lenis `scroll` event fires twice per scroll event.
- Chrome Performance tab shows two parallel rAF loops at 60fps each.

**Phase to address:** Phase 1 — Infrastructure. Lenis initialization belongs in the root layout hook, established before any scroll-dependent animation.

---

### Pitfall 4: Lenis Conflicts with iOS Webview Native Momentum Scroll / `syncTouch`

**What goes wrong:**
On iOS webview (the primary delivery environment for this app), enabling `syncTouch: true` to fix FPS drops causes scroll to stop the moment the finger lifts — eliminating native iOS momentum entirely. Disabling it causes FPS jank on low-power mode (Safari caps smooth scroll at 30fps in low power mode). Both outcomes feel broken on the device class most users will be on.

**Why it happens:**
Lenis intercepts touch events to apply its easing. Inside a native app's webview (WKWebView on iOS), the webview already has its own scroll physics. These two systems fight for control. Touch events in webview contexts may also be `cancelable: false`, which triggers console warnings when Lenis tries to `preventDefault()`.

**How to avoid:**
- Test on a real iOS device inside the actual webview host app as early as possible — not just in mobile Safari.
- Use `syncTouch: false` (Lenis default) and accept the webview's native inertia rather than fighting it.
- If smoothing is still needed, target only non-touch pointer events: detect touch capability and instantiate Lenis only for pointer/wheel events.
- Set `overscroll: false` on the Lenis instance to prevent scroll-chaining conflicts with the webview's own overscroll behavior.
- On iOS < 16, avoid `syncTouch` entirely (officially documented as behaving unexpectedly).

**Warning signs:**
- Scroll feels fine in desktop Chrome but abrupt/broken on an iOS device inside the app.
- Scroll stops dead on finger-lift (instead of coasting).
- `[Intervention] Unable to preventDefault inside passive event listener` warnings in the iOS webview console.

**Phase to address:** Phase 2 — Scroll & animation integration. Requires testing on real device before wiring up scroll-dependent animations.

---

### Pitfall 5: Tailwind Dynamic Class Names Purged in Production Build

**What goes wrong:**
Classes constructed at runtime via string interpolation (`bg-${color}-500`, `translate-y-${amount}`) are absent from the production CSS bundle because Tailwind's content scanner performs static analysis — it does not execute JavaScript. The animation, card, or UI element renders with no styling in production while looking correct in development.

**Why it happens:**
Vite's dev server includes all CSS. Tailwind's production build strips any class not found as a complete literal string in scanned source files. This is especially dangerous for this project's dynamic financial UI (point amounts driving color/size variants, animation state classes toggled via JS).

**How to avoid:**
- Never construct Tailwind class names via string interpolation. Use lookup objects instead:
  ```typescript
  const colorMap = { positive: 'text-green-500', negative: 'text-red-500' };
  // Use: colorMap[state]  — NOT: `text-${state === 'positive' ? 'green' : 'red'}-500`
  ```
- Add any unavoidable dynamic patterns to `safelist` in `tailwind.config.ts`.
- Run `npm run build` and inspect the output CSS early in development (not just at end) to catch missing classes.
- Keep animation state classes (e.g., `opacity-0`, `translate-y-4`, `scale-95`) as full literals in `cn()` / `clsx()` calls.

**Warning signs:**
- A UI element looks correct in `vite dev` but appears unstyled or wrongly sized in the built preview (`vite preview`).
- Classes involving colors, sizes, or spacing appear in JSX only inside template literals.
- `npm run build` output CSS is suspiciously small.

**Phase to address:** Phase 1 — Project setup. Configure Tailwind `content` globs and establish the no-interpolation convention before any component is written.

---

### Pitfall 6: Step-Based Navigation Has No Back-Navigation Guard

**What goes wrong:**
The app uses step state (`currentStep: number | string`) with conditional rendering instead of a router. When the user presses the device's native Back button (Android hardware back, or iOS swipe-back gesture in webview), the webview navigates the entire page back in browser history — not just one step — potentially ejecting the user out of the mini-app entirely.

**Why it happens:**
Step state is pure React state; it has no URL counterpart. The browser's `history.back()` has nothing to intercept. This is invisible during desktop development. Inside a native app webview, the back gesture is mapped to `history.go(-1)` and there is nothing to catch.

**How to avoid:**
- Push a dummy history entry on each step advance: `window.history.pushState({ step }, '', window.location.href)` — this gives the back button something to pop.
- Listen for `popstate` and map it to the step-back action instead of the default navigation.
- If the host native app provides a JS bridge for back-button interception, use it.
- As a minimum, on the first step, prevent back navigation from ejecting the user with a `beforeunload` guard.

**Warning signs:**
- Android Back button during testing exits the app instead of going to previous step.
- iOS swipe-from-left gesture reloads the page from scratch.
- No `window.history.pushState` calls anywhere in the codebase.

**Phase to address:** Phase 2 — Step flow implementation. Must be built alongside the first step transition, not retrofitted later.

---

### Pitfall 7: canvas-confetti Causes Frame Drops on Mid-Range Android Webview

**What goes wrong:**
The 폭죽 (confetti) animation on 사전예약 완료 fires canvas-confetti at default particle counts. On mid-range Android devices inside a webview (where WebView implementations vary in GPU compositing capability), this drops to 15-20fps, causing visible jank precisely at the most emotionally impactful moment of the conversion funnel.

**Why it happens:**
canvas-confetti defaults to high particle count (`particleCount: 100`) with physics simulation on every `requestAnimationFrame`. Webview's canvas rendering is not hardware-accelerated as reliably as a native browser tab. The confetti is a blocking canvas repaint on the main thread.

**How to avoid:**
- Reduce `particleCount` to 60-80 and test on the lowest-spec target device.
- Use `disableForReducedMotion: true` for accessibility.
- Fire two smaller bursts (`origin: {x: 0.3}` and `{x: 0.7}`) instead of one large central burst — perceptually richer, computationally cheaper.
- Set a `ticks` limit (e.g., `ticks: 200`) to cap how long particles remain on screen.
- Position the canvas element with `position: fixed` and `pointer-events: none` to avoid layout recalculation.

**Warning signs:**
- Confetti looks smooth on iPhone/desktop but drops frames noticeably on mid-range Android.
- Chrome DevTools "Rendering > Frame Rendering Stats" shows dropped frames during confetti.
- Users report the completion screen feeling "laggy."

**Phase to address:** Phase 3 — Animation polish. Test on real device immediately after implementing confetti, tune parameters before release.

---

### Pitfall 8: iOS Safari `100vh` Covers Content Behind Browser Chrome

**What goes wrong:**
Full-screen step layouts using `height: 100vh` or `min-h-screen` (which compiles to `min-height: 100vh`) have their bottom portion hidden behind Safari's bottom navigation bar and iOS's home indicator. The 사전예약 바텀시트's CTA button, or the 완료 화면's bottom content, is unreachable without scrolling on first load.

**Why it happens:**
iOS Safari calculates `100vh` as the full viewport height including the retracted toolbar state — but the toolbar is visible on page load, physically covering the bottom 50-90px of "100vh" content. This is intentional Apple behavior (not a bug) to avoid layout thrashing during scroll. It also affects WKWebView in mini-app environments.

**How to avoid:**
- Replace `100vh` with `100dvh` (dynamic viewport height) where supported; it adjusts as toolbars appear/disappear.
- Use `min-height: 100svh` (small viewport height) for elements that must always be fully visible — this is the viewport size with toolbars fully expanded.
- Add safe area insets for bottom-fixed elements: `padding-bottom: env(safe-area-inset-bottom)`.
- In Tailwind, create a custom utility or use `h-[100dvh]` where needed; add `dvh` to the safelist.
- Test full-screen layouts on a real iOS device, not just in Chrome DevTools mobile simulation.

**Warning signs:**
- CTAs or buttons at the bottom of a full-screen step are cut off on iPhone (especially SE / mini form factor).
- `vh` units appear in full-screen layout classes.
- Design looks correct in Chrome DevTools responsive mode but broken on device.

**Phase to address:** Phase 2 — Layout foundation. Establish viewport unit conventions before building full-screen steps.

---

### Pitfall 9: Fake Door Disclosure Destroys Trust If Poorly Timed

**What goes wrong:**
The 사전예약 flow reveals it is a Fake Door — users cannot actually receive their points today. If this disclosure arrives too late (after the user has gone through multiple committed steps expecting a real outcome), users feel deceived. The reaction is abandonment and negative word-of-mouth, which is especially damaging in a financial context where trust is the primary currency.

**Why it happens:**
Conversion pressure pushes toward delaying the disclosure as long as possible ("show the hook first"). But in fintech contexts, users are acutely sensitive to feeling misled about money. Over-compensating with "Safe & Secure" badges paradoxically makes it worse by signaling defensiveness.

**How to avoid:**
- Set expectations at the entry point: the onboarding hook should frame the experience as "discover what you *could* do" rather than "we are about to retrieve your actual points."
- The 사전예약 바텀시트 must clearly communicate "알림 받기" / "사전예약" framing — not "지금 투자하기."
- Immediately after sign-up, provide something tangible: a personalized summary screen or confirmation that validates the user's interest was recorded.
- Avoid loading animations that mimic real API calls in a way that implies live data is being fetched — use language like "포인트 시뮬레이션 중" not "카드사 조회 중."
- Copy on the fake scraping loader must imply simulation, not real-time data retrieval.

**Warning signs:**
- User interviews or feedback mentioning "속았다" (felt deceived).
- Drop-off spike at the disclosure / 바텀시트 step specifically (not at earlier steps).
- CTA copy says "조회하기" or "연결하기" without any simulation framing.

**Phase to address:** Phase 2 — Core flow UX copy and microcopy review. Copy must be audited before user testing.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Direct `localStorage` calls scattered across components | Saves time wrapping | Any storage change requires hunting down all call sites; breaks in Safari Private with no fallback | Never — create the storage service in Phase 1 |
| `useEffect` for GSAP instead of `useGSAP` | Familiar pattern | Memory leaks, StrictMode duplicates, ScrollTrigger ghosts | Never for this project |
| Hardcoded `100vh` in full-screen layouts | Works on desktop/Android | Bottom content cut off on iOS Safari / webview in production | Never for mobile-first webview |
| Dynamic Tailwind class interpolation | Feels natural in JSX | Classes silently absent in production build | Never — use lookup objects |
| Single-level step state (`step: number`) without history entries | Simple implementation | Android back button ejects user from app | Acceptable only if host app guarantees back-button interception |
| High particle count confetti (default 100) | Looks impressive in dev | Frame drops on mid-range Android webview at the exact conversion moment | Acceptable only during development/testing; must be tuned before release |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| GSAP + Lenis | Forget to call `gsap.ticker.lagSmoothing(0)` | Always disable lag smoothing when Lenis drives the rAF loop; otherwise GSAP compensates for Lenis-induced timing gaps and animations drift |
| GSAP + React StrictMode | Using bare `useEffect` assumes single invocation | Use `useGSAP()` from `@gsap/react`; it handles double-invocation cleanup automatically |
| Lenis + iOS webview | Enable `syncTouch: true` to fix perceived jank | Leave `syncTouch: false`; let native WKWebView handle inertia; add `overscroll: false` to prevent chaining |
| canvas-confetti + React | Calling `confetti()` directly in event handler | Wrap in a ref-tracked call; call `confetti.reset()` and `confetti.create(canvas).reset()` on component unmount to clear canvas |
| Tailwind + Vite production | Relying on dev server to show all classes | Run `npm run build && npm run preview` early and regularly; inspect output CSS bundle for missing utilities |
| LocalStorage + iOS Private | Assuming `localStorage` is always available | Wrap in try/catch with in-memory Map fallback; test in iOS Safari Private Browsing before declaring persistence complete |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| GSAP ticker + Lenis both running their own rAF loops | Scroll animations run at 2x speed or stutter | Feed Lenis via `gsap.ticker.add()` — one rAF loop total | Immediately on any device when both are initialized independently |
| Multiple Lenis instances (StrictMode double-mount) | Jittery scroll that seems to fight itself | Destroy on unmount; initialize Lenis at root level only | Any React StrictMode dev environment |
| canvas-confetti default particle count in webview | Frame drops at 사전예약 완료 — worst possible moment | Reduce to 60-80 particles; set `ticks: 200` | Mid-range Android devices inside webview |
| GSAP Number Ticker animating `textContent` on every frame | Layout thrash if parent is in a reflow-heavy context | Ensure the ticker element has `will-change: contents` and is isolated from layout-affecting siblings | Becomes visible when multiple tickers run simultaneously |
| Tailwind `cn()` / `clsx()` with computed strings | Styles missing in production | Use static string lookup maps | Every production build |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Storing PII in LocalStorage (name, phone number from 사전예약 form) | Data exposed to any JS running on the page; persists indefinitely | Store only anonymous identifiers and step state; never store names/phone numbers in localStorage even for MVP |
| Fake scraping loader implies real card data retrieval | Regulatory risk if users believe actual card API was called | All copy must use "시뮬레이션" framing; no language implying real financial data access |
| Random point amount seeded from `Math.random()` without user-session anchoring | User refreshes and gets a different amount — breaks 재방문 amount restoration | Seed the random amount once, persist the value to storage immediately, never regenerate if key exists |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| "Safe & Secure" badges and lock icons everywhere | Paradoxically reduces perceived trustworthiness; signals defensiveness | Build trust through calm, consistent design; clear confirmation states; no defensive security theater |
| Fake loading screen too short (under 2.5s) | Users don't believe the simulation; feels like a button that just shows a number | The loading animation needs enough time (2.5–4s) to create the "discovery" feeling — this is the core dopamine moment |
| Fake loading screen too long (over 6s) | Users abandon before seeing the result | Cap at 4-5s maximum; use progressive reveals ("카드사 1 조회 중...", "카드사 2 조회 중...") to make time feel shorter |
| Investment card selection with no visual feedback | Users are unsure if their selection registered | Animate card selection immediately (scale + border highlight); disable other cards while one is selected |
| 바텀시트 CTA text "투자하기" instead of "알림 받기" | Users expect to be taken to an actual investment flow; convert then disappoint | CTA must set correct expectation: "출시 알림 받기", "사전 신청하기" |
| No haptic or micro-feedback on number reveal | Flat reveal feels underwhelming; misses the dopamine spike opportunity | Use GSAP spring animation on the number + canvas-confetti micro-burst at reveal; this IS the product's core moment |

---

## "Looks Done But Isn't" Checklist

- [ ] **LocalStorage persistence:** Implemented with `localStorage` direct calls — verify the storage service wraps all calls with try/catch and in-memory fallback is tested in iOS Safari Private mode.
- [ ] **GSAP cleanup:** Animations use `useEffect` — verify every animation hook is `useGSAP()` from `@gsap/react`; check for any `gsap.to()` calls outside a context boundary.
- [ ] **Lenis teardown:** Lenis initialized somewhere — verify `lenis.destroy()` is called in `useEffect` cleanup; verify only one instance exists at a time.
- [ ] **Step back navigation:** Step state advances on interaction — verify Android back button does not eject the user; test `popstate` interception.
- [ ] **Confetti on real device:** Confetti looks great in Chrome — verify on mid-range Android inside webview with frame rate monitoring.
- [ ] **Viewport height on iOS:** Full-screen steps look correct in DevTools — verify on real iPhone that bottom CTAs are not hidden behind Safari chrome; check for `100vh` → `100dvh`/`100svh` replacements.
- [ ] **Tailwind in production:** Classes present in dev — run `npm run build && npm run preview` and verify all dynamic-state classes appear correctly.
- [ ] **재방문 유저 분기:** Returning user logic written — test with: (a) 사전예약 완료 user, (b) 이탈 후 재방문 user, (c) Safari Private user (all three must resolve correctly without crashing).
- [ ] **Random amount stability:** Point amount generated on first visit — refresh the page; amount must be the same (not regenerated) on subsequent visits.

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| GSAP memory leaks discovered late | MEDIUM | Audit all `useEffect` / `useLayoutEffect` containing GSAP; replace with `useGSAP()`; wrap delayed callbacks with `contextSafe()`; test StrictMode double-invoke |
| LocalStorage crash in Safari Private (discovered in QA) | LOW | Extract all `localStorage` calls into storage service with try/catch; 1-2 hour refactor if well-structured |
| Lenis double-instance (discovered via jitter reports) | LOW | Move Lenis initialization to single root hook; add `destroy()` to cleanup; 30-minute fix if Lenis is already isolated |
| Tailwind classes missing in production | LOW-MEDIUM | Identify all interpolated class names; convert to lookup objects; add remaining edge cases to `safelist`; rebuild and verify |
| iOS `100vh` cutting off CTAs | LOW | Replace `h-screen` / `min-h-screen` with `h-[100dvh]` / `min-h-[100svh]`; add `pb-[env(safe-area-inset-bottom)]` to bottom-fixed elements |
| Back button ejects user (discovered in native app QA) | MEDIUM | Implement `history.pushState` on step advance + `popstate` listener; test across Android and iOS webview; requires coordination with native app team if bridge needed |
| Trust/disclosure backlash from user testing | HIGH | Requires copy revision + potentially restructuring the onboarding hook screen; cannot be patched — must be addressed in UX design phase |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| GSAP memory leak on unmount | Phase 1 — Infrastructure | Run in React StrictMode; confirm no duplicate animation warnings; DevTools Memory heap stable after step transitions |
| LocalStorage Safari Private crash | Phase 1 — Infrastructure | Test storage service in iOS Safari Private; assert all four use cases (신규, 완료재방문, 이탈재방문, 시크릿) resolve without error |
| Lenis instance not destroyed | Phase 1 — Infrastructure | Add `console.log('lenis destroyed')` in cleanup; confirm single log per mount cycle in StrictMode |
| Lenis iOS webview touch conflict | Phase 2 — Scroll integration | Test scrolling on real iOS device inside host webview; confirm momentum and no `preventDefault` warnings |
| Tailwind dynamic classes purged | Phase 1 — Project setup | `npm run build && npm run preview` gate; all UI states visually verified in built preview |
| Step back-button ejects user | Phase 2 — Step flow | Android back button test in webview; confirm step regression not full-page navigation |
| canvas-confetti frame drops | Phase 3 — Animation polish | Record confetti screen on mid-range Android with Chrome remote debugging; confirm stable 60fps |
| iOS `100vh` CTA hidden | Phase 2 — Layout foundation | Screenshot comparison: iPhone SE (smallest viewport) must show full bottom CTA without scroll |
| Fake Door trust / disclosure | Phase 2 — Core flow copy | User testing session; zero "속았다" feedback; drop-off rate at 바텀시트 step within acceptable range |
| Random amount not stable on revisit | Phase 2 — Persistence logic | Clear storage, load app, record amount, reload, confirm same amount displayed |

---

## Sources

- [GSAP React Official Docs — useGSAP cleanup, contextSafe, StrictMode](https://gsap.com/resources/React/)
- [GSAP + Lenis ScrollTrigger integration (GSAP community forum, 2025)](https://gsap.com/community/forums/topic/40426-patterns-for-synchronizing-scrolltrigger-and-lenis-in-reactnext/)
- [Lenis GitHub — destroy() API, syncTouch iOS < 16 warning](https://github.com/darkroomengineering/lenis)
- [Lenis mobile performance discussion — syncTouch FPS issues](https://github.com/darkroomengineering/lenis/discussions/322)
- [Lenis iOS scroll-to-top issue](https://github.com/darkroomengineering/lenis/issues/288)
- [canvas-confetti mobile issue tracker](https://github.com/catdad/canvas-confetti/issues/230)
- [GSAP iOS Safari inconsistent animation performance](https://gsap.com/community/forums/topic/43790-inconsistent-performance-of-gsap-animations-in-safari-for-ios/)
- [Tailwind CSS dynamic class purging — official troubleshooting](https://github.com/tailwindlabs/tailwindcss/discussions/7568)
- [Tailwind CSS safelist for dynamic patterns (Perficient, 2025)](https://blogs.perficient.com/2025/08/19/understanding-tailwind-css-safelist-keep-your-dynamic-classes-safe/)
- [LocalStorage in Safari Private Browsing — MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [iOS Safari 100vh viewport bug — community fixes](https://dev.to/maciejtrzcinski/100vh-problem-with-ios-safari-3ge9)
- [CSS fix for 100vh mobile — dvh/svh units](https://www.frontend.fyi/tutorials/finally-a-fix-for-100vh-on-mobile)
- [Fake Door MVP ethics and trust — Chameleon guide](https://www.chameleon.io/blog/fake-door-testing)
- [Fintech UX trust mistakes — EngineerBabu](https://engineerbabu.com/blog/ux-mistakes-in-fintech/)
- [Fintech UX credibility patterns — Phenomenon Studio](https://phenomenonstudio.com/article/fintech-ux-design-patterns-that-build-trust-and-credibility/)

---
*Pitfalls research for: Frontend-only Fake Door MVP — 숨은 카드포인트 찾기 (Vite + React + GSAP + Lenis + Tailwind + canvas-confetti + LocalStorage, webview)*
*Researched: 2026-04-03*
