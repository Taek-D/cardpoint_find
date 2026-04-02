# Architecture Research

**Domain:** Frontend-only Fake Door MVP (React SPA, step-based, webview)
**Researched:** 2026-04-03
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      Presentation Layer                      │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Onboarding│  │ Scraping │  │  Result  │  │ Reservation│  │
│  │  Screen  │  │  Screen  │  │  Screen  │  │  Screen  │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘   │
│       │             │             │              │          │
│  ┌────┴─────────────┴─────────────┴──────────────┴──────┐  │
│  │              Animation Layer (GSAP + Lenis)           │  │
│  │   useGSAP hooks, timelines, contextSafe handlers      │  │
│  └───────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                    Orchestration Layer                        │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                   useAppFlow (hook)                    │  │
│  │   currentStep, goTo(step), userData, derived flags    │  │
│  └───────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                     Service Layer                            │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ StorageService│  │  PointService│  │ ReservationService│  │
│  │ (LS + memory │  │ (random point│  │ (fake door gate) │  │
│  │  fallback)   │  │  generation) │  │                  │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                     Persistence Layer                        │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  LocalStorage  (primary)  │  Memory Map  (fallback)  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Communicates With |
|-----------|----------------|-------------------|
| `App.tsx` | Renders active step via conditional; mounts Lenis + GSAP ticker sync | `useAppFlow` |
| `OnboardingScreen` | Entry hook UI, CTA to trigger scraping | `useAppFlow.goTo` |
| `ScrapingScreen` | Fake loading animation (GSAP timeline, progress bar) | `useAppFlow`, `PointService` |
| `ResultScreen` | Display generated point amount, stock card selection | `useAppFlow`, local state |
| `ReservationSheet` | Bottom sheet Fake Door CTA, triggers confetti on confirm | `useAppFlow`, `ReservationService` |
| `CompletionScreen` | Shown to returning reserved users immediately | `useAppFlow` |
| `useAppFlow` | Step state machine, user data, return-visit routing logic | `StorageService` |
| `StorageService` | Read/write/clear with LS-then-memory fallback | LocalStorage / Map |
| `PointService` | Deterministic random point generation seeded per user session | `StorageService` |
| `ReservationService` | Write reservation flag, read on re-entry | `StorageService` |

---

## Recommended Project Structure

```
src/
├── screens/                  # One folder per step/screen
│   ├── OnboardingScreen.tsx
│   ├── ScrapingScreen.tsx
│   ├── ResultScreen.tsx
│   ├── ReservationSheet.tsx
│   └── CompletionScreen.tsx
├── components/               # Shared UI primitives (no business logic)
│   ├── NumberTicker.tsx      # GSAP number count-up
│   ├── TextReveal.tsx        # GSAP text stagger reveal
│   ├── BottomSheet.tsx       # Generic sheet frame
│   ├── ProgressBar.tsx       # Animated scraping progress
│   └── StockCard.tsx         # Selectable investment card
├── hooks/                    # State orchestration
│   ├── useAppFlow.ts         # Step state machine + user data
│   ├── useGSAPTimeline.ts    # Reusable GSAP timeline factory
│   └── useConfetti.ts        # canvas-confetti trigger helper
├── services/                 # Business logic, no React deps
│   ├── StorageService.ts     # LocalStorage + memory fallback
│   ├── PointService.ts       # Point generation logic
│   └── ReservationService.ts # Reservation read/write
├── constants/
│   ├── steps.ts              # STEP enum / union type
│   └── stocks.ts             # Static stock card data
├── types/
│   └── index.ts              # UserData, AppStep, StockItem types
├── styles/
│   └── globals.css           # Tailwind base + custom properties
├── App.tsx                   # Root: Lenis provider + step switch
└── main.tsx                  # ReactDOM.createRoot, Lenis root wrap
```

### Structure Rationale

- **screens/:** Each screen maps 1:1 to an app step. Deletion/addition of a step never touches other screens.
- **components/:** Pure presentational. Accept props only; contain GSAP animations scoped to their own container ref via `useGSAP({ scope })`.
- **hooks/:** All React-flavored logic. `useAppFlow` is the single source of truth for step and user data. Other hooks wrap third-party animation libs.
- **services/:** Plain TypeScript — no React imports. Independently testable. Replacing `StorageService` to use a real API requires zero changes to screens or hooks.
- **constants/:** Static data (step names, stock list) extracted so services and screens never embed magic strings.

---

## Architectural Patterns

### Pattern 1: Step State Machine in a Single Hook

**What:** `useAppFlow` holds `currentStep: AppStep` and all derived state. Screens receive `goTo(step)` as a prop or read from context. `App.tsx` switches on `currentStep` to render the correct screen.

**When to use:** Linear flows (≤8 steps) with no deep nesting or back-stack. Avoids React Router entirely per project constraint.

**Trade-offs:** Simple and zero-dependency, but does not provide URL-based deep linking or browser back-button history. Acceptable for a webview mini-app where the host app controls navigation.

**Example:**
```typescript
// hooks/useAppFlow.ts
type AppStep = 'onboarding' | 'scraping' | 'result' | 'reservation' | 'completion';

export function useAppFlow() {
  const stored = StorageService.read();
  const initial = resolveInitialStep(stored); // return-visit routing
  const [step, setStep] = useState<AppStep>(initial);
  const [userData, setUserData] = useState<UserData>(stored ?? {});

  const goTo = (next: AppStep) => setStep(next);
  const saveUserData = (patch: Partial<UserData>) => {
    const next = { ...userData, ...patch };
    setUserData(next);
    StorageService.write(next);
  };

  return { step, goTo, userData, saveUserData };
}

// App.tsx
const { step, goTo, userData, saveUserData } = useAppFlow();
return (
  <ReactLenis root>
    {step === 'onboarding'   && <OnboardingScreen onStart={() => goTo('scraping')} />}
    {step === 'scraping'     && <ScrapingScreen userData={userData} onComplete={(pts) => { saveUserData({ points: pts }); goTo('result'); }} />}
    {step === 'result'       && <ResultScreen userData={userData} onReserve={() => goTo('reservation')} />}
    {step === 'reservation'  && <ReservationSheet onConfirm={() => { saveUserData({ reserved: true }); goTo('completion'); }} />}
    {step === 'completion'   && <CompletionScreen userData={userData} />}
  </ReactLenis>
);
```

---

### Pattern 2: Service Layer with LocalStorage + Memory Fallback

**What:** `StorageService` exposes `read()`, `write()`, `clear()`. Internally it tries `localStorage`; if that throws (private/incognito restriction), it falls back to an in-memory `Map` so the session still works.

**When to use:** Any frontend-only app that needs persistence across page refreshes but must also survive private browsing mode.

**Trade-offs:** Memory fallback is session-scoped — data lost on tab close in private mode. Acceptable for an MVP; document this explicitly in code comments.

**Example:**
```typescript
// services/StorageService.ts
const KEY = 'apintos_card_point_v1';
const memoryStore = new Map<string, string>();

function isLSAvailable(): boolean {
  try { localStorage.setItem('__test__', '1'); localStorage.removeItem('__test__'); return true; }
  catch { return false; }
}

export const StorageService = {
  read(): UserData | null {
    const raw = isLSAvailable()
      ? localStorage.getItem(KEY)
      : memoryStore.get(KEY) ?? null;
    return raw ? JSON.parse(raw) : null;
  },
  write(data: UserData): void {
    const raw = JSON.stringify(data);
    isLSAvailable() ? localStorage.setItem(KEY, raw) : memoryStore.set(KEY, raw);
  },
  clear(): void {
    isLSAvailable() ? localStorage.removeItem(KEY) : memoryStore.delete(KEY);
  },
};
```

---

### Pattern 3: GSAP Animations Scoped to Component Containers

**What:** Every animated component holds a `containerRef` and passes it as `scope` to `useGSAP`. Selectors inside the hook resolve only within that subtree. Timelines are stored in a `useRef` to survive re-renders.

**When to use:** All GSAP usage in this project — prevents selector collisions when multiple animated components exist in the tree simultaneously.

**Trade-offs:** Requires wrapping every animated component in a container element (usually already there). The trade-off is minimal.

**Example:**
```typescript
// components/NumberTicker.tsx
export function NumberTicker({ target }: { target: number }) {
  const container = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline>();

  useGSAP(() => {
    tl.current = gsap.timeline()
      .from('.ticker-value', { textContent: 0, duration: 1.5, ease: 'power2.out',
        snap: { textContent: 1 }, stagger: 0.05 });
  }, { scope: container, dependencies: [target] });

  return (
    <div ref={container}>
      <span className="ticker-value">{target.toLocaleString()}</span>
    </div>
  );
}
```

---

### Pattern 4: Lenis + GSAP Ticker Synchronization

**What:** Wrap `App` with `<ReactLenis root>`. When GSAP animations need to co-exist with Lenis scroll, disable Lenis's own `requestAnimationFrame` and drive it via GSAP's ticker to keep both libraries on the same animation frame.

**When to use:** When scroll-triggered GSAP animations are used (e.g., reveal-on-scroll). For this MVP's linear step flow, the simpler `<ReactLenis root>` wrapper without ticker sync is sufficient unless `ScrollTrigger` is introduced.

**Example:**
```typescript
// main.tsx — simple case (no ScrollTrigger)
import { ReactLenis } from 'lenis/react';

createRoot(document.getElementById('root')!).render(
  <ReactLenis root>
    <App />
  </ReactLenis>
);

// If ScrollTrigger is added later:
// Set autoRaf: false on Lenis options, then:
// gsap.ticker.add((time) => lenisRef.current?.raf(time * 1000));
```

---

## Data Flow

### Step Transition Flow

```
User taps CTA (e.g., "조회하기")
    ↓
Screen calls goTo('scraping')      [prop from useAppFlow]
    ↓
useAppFlow: setStep('scraping')    [useState update]
    ↓
App.tsx re-renders                 [conditional switch]
    ↓
ScrapingScreen mounts              [new component tree]
    ↓
ScrapingScreen calls PointService.generate()
    ↓
GSAP timeline animates progress bar (2–3s fake scraping)
    ↓
onComplete(points) called
    ↓
useAppFlow.saveUserData({ points }) → StorageService.write()
    ↓
goTo('result')
```

### Return-Visit Routing Flow

```
User reopens mini-app
    ↓
useAppFlow initializes
    ↓
StorageService.read() → UserData | null
    ↓
resolveInitialStep(data):
  data.reserved === true  → 'completion'   (예약 완료 화면)
  data.points !== null    → 'result'       (결과 복원)
  otherwise               → 'onboarding'  (신규 유저)
    ↓
useState initializes with resolved step
    ↓
App.tsx renders correct screen immediately (no flash)
```

### Animation Trigger Flow

```
Screen mounts
    ↓
useGSAP fires (after paint)
    ↓
GSAP context created, scoped to containerRef
    ↓
Timeline runs (entrance animation, number ticker, text reveal)
    ↓
User interaction (e.g., confirm reservation)
    ↓
contextSafe handler fires confetti / exit animation
    ↓
onComplete callback → useAppFlow.goTo(next)
    ↓
Screen unmounts → GSAP context auto-reverts (cleanup)
```

### State Ownership Map

```
useAppFlow (single source of truth)
├── currentStep          → drives conditional rendering in App.tsx
├── userData.points      → passed as prop to ResultScreen
├── userData.reserved    → determines return-visit routing
└── saveUserData()       → writes through to StorageService

StorageService (persistence)
├── write()              ← called by useAppFlow.saveUserData
├── read()               ← called at useAppFlow initialization
└── clear()              ← called on dev reset / test

PointService (pure, stateless)
└── generate(seed?)      → number   (no storage, no React deps)

ReservationService (thin wrapper)
└── confirm()            → delegates to StorageService.write({ reserved: true })
```

---

## Suggested Build Order

Dependencies drive this order — each layer depends only on what is built before it.

| Order | What to Build | Why First |
|-------|---------------|-----------|
| 1 | `types/index.ts` + `constants/steps.ts` | All other files import these; zero dependencies |
| 2 | `StorageService` | No React deps; required by `useAppFlow` and services |
| 3 | `PointService` + `ReservationService` | Pure TS; depend only on `StorageService` and types |
| 4 | `useAppFlow` hook | Depends on services and types; drives entire app |
| 5 | `App.tsx` skeleton (step switch, no screens) | Validates hook wiring before any UI exists |
| 6 | Shared components (`NumberTicker`, `BottomSheet`, etc.) | Presentational atoms; screens compose from these |
| 7 | Screens in flow order: Onboarding → Scraping → Result → Reservation → Completion | Each screen can be built/tested in isolation by forcing `initialStep` |
| 8 | GSAP entrance animations per screen | Add after layout is confirmed; avoids reworking animations on layout changes |
| 9 | Lenis integration + ticker sync | Last because it wraps the finished app; easy to add without touching internals |
| 10 | Return-visit routing logic in `resolveInitialStep` | Implement after all screens exist so routing targets are real |

**Rationale for this order:**
- Services before hooks prevents test-blocking circular deps.
- `App.tsx` skeleton before screens lets you verify state machine logic with `console.log` before any UI.
- Animations after layout prevents GSAP coordinate invalidation from CSS changes.
- Lenis last because it is a pure wrapper with zero coupling to app logic.

---

## Anti-Patterns

### Anti-Pattern 1: Storing Step State Inside Individual Screens

**What people do:** Each screen manages its own `isVisible` or step progression state locally.

**Why it's wrong:** Causes split-brain — multiple screens disagree on who is "current." Return-visit routing becomes impossible without prop drilling or a global store.

**Do this instead:** All step transitions go through `useAppFlow.goTo()`. Screens are stateless about their own visibility; they only render when mounted by `App.tsx`.

---

### Anti-Pattern 2: Calling GSAP Outside `useGSAP`

**What people do:** `useEffect(() => { gsap.to(ref.current, { x: 100 }); }, [])` — calling GSAP directly in a React effect.

**Why it's wrong:** GSAP animations created outside `gsap.context()` are not automatically reverted on unmount, causing memory leaks and stale tweens fighting live ones when components remount (e.g., after a step transition).

**Do this instead:** Always use `useGSAP(() => { ... }, { scope: containerRef })`. Cleanup is automatic.

---

### Anti-Pattern 3: Accessing LocalStorage Directly in Components

**What people do:** `const pts = localStorage.getItem('points')` inside a screen component.

**Why it's wrong:** Breaks private-mode fallback. Makes storage logic untestable. Scatters the storage key string across multiple files.

**Do this instead:** All storage access goes through `StorageService`. The key string is defined once in `constants/`.

---

### Anti-Pattern 4: Initializing Lenis Multiple Times

**What people do:** Creating a `new Lenis()` instance inside a screen or component `useEffect`.

**Why it's wrong:** Multiple Lenis instances conflict and produce jittery scroll. Each instance hooks into `requestAnimationFrame` independently.

**Do this instead:** One `<ReactLenis root>` at the top of the React tree in `main.tsx`. Access the instance in child components via `useLenis()`.

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| LocalStorage | `StorageService` wrapper (try/catch + memory fallback) | Webviews in Korean finance apps sometimes restrict LS; fallback is mandatory |
| GSAP (`@gsap/react`) | `useGSAP({ scope: containerRef })` per component | Register plugins at app entry (`gsap.registerPlugin(...)`) before any component mounts |
| Lenis (`lenis/react`) | `<ReactLenis root>` in `main.tsx` | Use `useLenis(callback)` for scroll event subscriptions in child components |
| canvas-confetti | `useConfetti` hook wrapping imperative API | Trigger once on reservation confirm; clean up canvas element on unmount |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `useAppFlow` ↔ `StorageService` | Direct function calls (no events) | `useAppFlow` is the only caller of `StorageService` from the React layer |
| `Screen` ↔ `useAppFlow` | Props (callbacks + data) passed from `App.tsx` | Screens never import `useAppFlow` directly — keeps them testable as pure components |
| `Screen` ↔ `SharedComponents` | Props only | `NumberTicker`, `BottomSheet` etc. have no knowledge of step context |
| `PointService` ↔ `StorageService` | Optional: PointService may read a stored seed | Keeps point amount stable on page refresh before reservation |

---

## Scaling Considerations

This is a Fake Door MVP. Scaling the frontend architecture is not the concern — the exit path is replacing the service layer with real API calls.

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Current MVP | All services are frontend stubs. StorageService is the only persistence. |
| Real API integration | Replace `PointService.generate()` with an API call. `StorageService` becomes a cache layer. `useAppFlow` stays unchanged. |
| Multi-page / deep linking | Introduce React Router. `currentStep` maps to URL path. `useAppFlow` becomes a URL-driven hook. |

---

## Sources

- [GSAP React Patterns — Official Docs](https://gsap.com/resources/react-basics/) — HIGH confidence
- [Lenis React README — darkroomengineering/lenis](https://github.com/darkroomengineering/lenis/blob/main/packages/react/README.md) — HIGH confidence
- [@gsap/react on npm](https://www.npmjs.com/package/@gsap/react) — HIGH confidence
- [lenis on npm](https://www.npmjs.com/package/lenis) — HIGH confidence
- [React step wizard patterns — Profy.dev business logic separation](https://profy.dev/article/react-architecture-business-logic-and-dependency-injection) — MEDIUM confidence
- [Modularizing React Applications — Martin Fowler](https://martinfowler.com/articles/modularizing-react-apps.html) — MEDIUM confidence
- [usehooks-ts useLocalStorage](https://usehooks-ts.com/react-hook/use-local-storage) — MEDIUM confidence
- [react-canvas-confetti](https://github.com/ulitcos/react-canvas-confetti) — MEDIUM confidence

---
*Architecture research for: 숨은 카드포인트 찾기 — Frontend-only Fake Door MVP*
*Researched: 2026-04-03*
