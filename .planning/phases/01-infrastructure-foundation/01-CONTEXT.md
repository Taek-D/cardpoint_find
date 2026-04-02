# Phase 1: Infrastructure Foundation - Context

**Gathered:** 2026-04-03
**Status:** Ready for planning

<domain>
## Phase Boundary

Project scaffold, service layer, and app skeleton confirmed working before any feature code. Delivers: Vite+React+TS project, Tailwind v4, GSAP+Lenis integration, StorageService with fallback, PointService/ReservationService stubs, useAppFlow step state machine, and App.tsx conditional rendering skeleton.

</domain>

<decisions>
## Implementation Decisions

### Project Scaffold
- Vite 8 + React 19 + TypeScript (`npm create vite@latest . -- --template react-ts`)
- `@vitejs/plugin-react` v6 (Oxc, no Babel)
- `moduleResolution: "bundler"` in tsconfig for correct Vite resolution
- Strict mode enabled in TypeScript

### Tailwind CSS v4
- `@tailwindcss/vite` plugin — NOT PostCSS plugin
- No `tailwind.config.js` — CSS-native configuration via `@import "tailwindcss"` in CSS
- `tailwindcss@4.x` and `@tailwindcss/vite@4.x` major versions must match

### GSAP Integration
- `gsap` 3.14 + `@gsap/react` 2.1
- `useGSAP({ scope: containerRef })` is the ONLY allowed pattern — `useEffect` wrapping GSAP is a hard anti-pattern
- `gsap.registerPlugin(...)` goes in `main.tsx`
- All GSAP instances auto-cleaned on unmount via useGSAP

### Lenis Smooth Scroll
- Package: `lenis` (plain) — NOT `@studio-freight/lenis` (deprecated)
- React integration: `import { ReactLenis } from 'lenis/react'`
- Single `<ReactLenis root>` at app root in `main.tsx` — never inside step components
- `syncTouch: false` on iOS webview (respect WKWebView's own inertia)

### StorageService
- LocalStorage 추상화 모듈 with try-catch
- 시크릿 모드/LocalStorage 불가 시 in-memory `Map` 폴백
- 모든 스토리지 접근은 StorageService 경유 — `localStorage` 직접 호출 금지
- 키 설계: `cardpoint_points` (저장 금액), `cardpoint_preordered` (예약 상태), `cardpoint_selected_stock` (선택 종목)

### PointService & ReservationService
- 순수 TypeScript (React import 없음) — 독립 테스트 가능, 추후 실제 API 교체 가능
- PointService: 랜덤 포인트 생성 (10,000~50,000 범위), StorageService 경유 저장/조회
- ReservationService: 예약 상태 저장/조회, StorageService 경유

### useAppFlow Hook
- Step state machine: `onboarding` → `scraping` → `result` → `completion`
- `resolveInitialStep()`: 앱 마운트 시 StorageService 검사하여 4개 유스케이스 분기
  - 예약 완료 유저 → `completion` 직행
  - 이탈 후 재방문 (금액 있음) → `result` (기존 금액 복원)
  - 신규 유저 → `onboarding`
- `goTo(step)` 함수를 screens에 props로 전달
- App.tsx는 `currentStep`에 대한 순수 conditional switch

### Viewport & Layout
- `100dvh` 사용 — `100vh` 금지 (iOS Safari/웹뷰에서 깨짐)
- `env(safe-area-inset-bottom)` for 바텀시트 등 하단 고정 요소

### Claude's Discretion
- TypeScript strict 설정의 세부 옵션
- ESLint/Prettier 설정 여부
- 폴더 내 index 파일 barrel export 패턴 사용 여부
- 기본 CSS reset/normalize 접근 방식

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- 없음 (Greenfield 프로젝트)

### Established Patterns
- CLAUDE.md에 정의된 아키텍처: services/ → hooks/ → views/ → components/ 4계층
- 단방향 의존성: View → usePointFlow → Service → LocalStorage

### Integration Points
- main.tsx: ReactLenis root + GSAP registerPlugin
- App.tsx: useAppFlow hook 소비 + step 기반 conditional rendering
- StorageService: 모든 서비스와 훅의 데이터 영속성 기반

</code_context>

<specifics>
## Specific Ideas

- 설계서에 명시된 폴더 구조 준수: src/services/, src/hooks/, src/views/, src/components/layout/, src/components/ui/
- canvas-confetti는 Phase 3에서 사용하지만 Phase 1에서 설치 포함 (의존성 일괄 설치)
- 컴포넌트 파일: JSX 확장자, PascalCase / 서비스·훅 파일: JS(TS) 확장자, camelCase

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope (auto mode, infrastructure phase)

</deferred>

---

*Phase: 01-infrastructure-foundation*
*Context gathered: 2026-04-03*
