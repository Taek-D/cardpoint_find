# Roadmap: 숨은 카드포인트 찾기

## Overview

A 3-phase build that goes strictly bottom-up: non-negotiable infrastructure first, then the complete user flow on top of that foundation, then animation polish and device hardening once layout is confirmed. Every phase delivers a verifiable, runnable state — nothing waits until "done" to be testable.

## Phases

- [ ] **Phase 1: Infrastructure Foundation** - Project scaffold, service layer, and app skeleton confirmed working before any feature code
- [ ] **Phase 2: Core User Flow** - All 5 screens built end-to-end with full return-visit routing and state persistence
- [ ] **Phase 3: Animation Polish** - Number Ticker, Text Reveal, Spring microinteractions, confetti tuned for Android

## Phase Details

### Phase 1: Infrastructure Foundation
**Goal**: A running app with correct configurations where every load-bearing pitfall is pre-empted before feature code is written
**Depends on**: Nothing (first phase)
**Requirements**: INFR-01, INFR-02, INFR-03, INFR-04, INFR-05, STAT-01, STAT-02, SCRL-01
**Success Criteria** (what must be TRUE):
  1. `npm run dev` starts without errors and `npm run build && npm run preview` produces a working production build with no missing Tailwind classes
  2. StorageService reads and writes correctly in normal mode, and silently falls back to in-memory Map when localStorage throws (simulated Safari Private mode)
  3. `useGSAP()` hook is the only GSAP entry point in the codebase — no `useEffect` wrapping GSAP calls exists anywhere
  4. A single `<ReactLenis root>` at app root provides smooth scroll with no duplicate instances on React StrictMode double-mount
  5. App.tsx renders a different placeholder for each step value, confirming the step-state machine and conditional rendering are wired correctly
**Plans**: TBD

Plans:
- [ ] 01-01: Project scaffold, Tailwind v4, GSAP, Lenis setup with production build verification
- [ ] 01-02: Type definitions, constants, StorageService (with fallback), PointService, ReservationService, useAppFlow skeleton

### Phase 2: Core User Flow
**Goal**: Every user use-case is completable end-to-end — new user, post-reservation revisit, post-scrape revisit, and private-mode session all route correctly
**Depends on**: Phase 1
**Requirements**: ONB-01, ONB-02, SCRP-01, SCRP-02, RSLT-01, RSLT-03, INVS-01, INVS-03, DOOR-01, DOOR-02, DOOR-03, DOOR-04, STAT-03, STAT-04, SCRL-02
**Success Criteria** (what must be TRUE):
  1. A new user can see the onboarding screen, tap the CTA, watch the scraping loader run for 2.5–4 seconds, and land on the result screen showing a formatted point amount
  2. A user on the result screen can tap a stock card and complete the pre-order flow via the bottom sheet, with their reservation saved to storage
  3. A user who completed reservation and returns to the app skips all intermediate screens and sees the completion screen immediately
  4. A user who left after scraping and returns sees their previously generated point amount (not a new random number)
  5. All interactive touch targets are 44px or larger and the layout never clips behind iOS Safari chrome
**Plans**: TBD

Plans:
- [ ] 02-01: OnboardingScreen, ScrapingScreen (fake loading + card name rotation), shared ProgressBar component
- [ ] 02-02: ResultScreen (point display), StockCard selection UI, constants/stocks.ts content
- [ ] 02-03: ReservationSheet (bottom sheet + single CTA), CompletionScreen, STAT-03/04 return-visit routing

### Phase 3: Animation Polish
**Goal**: The product feels like a native financial app — every animated moment (scraping text, number reveal, card tap, bottom sheet spring, confetti) runs at smooth FPS on both iOS and mid-range Android
**Depends on**: Phase 2
**Requirements**: SCRP-03, RSLT-02, INVS-02, DOOR-05
**Success Criteria** (what must be TRUE):
  1. Scraping screen shows card company names appearing with GSAP stagger text-reveal, typed character-by-character
  2. Point amount counts up from 0 to the final value with a NumberTicker rolling animation using GSAP
  3. Stock card tap produces a subtle scale + shadow spring microinteraction with no jank
  4. Confetti fires on reservation completion with no visible frame drops on a mid-range Android device (60–80 particles, ticks: 200)
**Plans**: TBD

Plans:
- [ ] 03-01: TextReveal (GSAP stagger), NumberTicker (GSAP), Spring microinteractions on StockCard and BottomSheet
- [ ] 03-02: canvas-confetti tuning, prefers-reduced-motion support, Lenis lerp calibration, real-device verification checklist

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Infrastructure Foundation | 0/2 | Not started | - |
| 2. Core User Flow | 0/3 | Not started | - |
| 3. Animation Polish | 0/2 | Not started | - |
