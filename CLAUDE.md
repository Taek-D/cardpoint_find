# 숨은 카드포인트 찾기 — Fake Door MVP

## 프로젝트 개요

카드 포인트 조회를 시뮬레이션하는 Fake Door MVP. 실제 백엔드 없이 프론트엔드만으로 유저의 니즈를 검증한다.
핵심 플로우: 온보딩 → 가짜 스크래핑 로딩 → 결과(포인트 금액) → 주식 선택 → 사전예약 바텀시트.

## 패키지 관리

- **항상 `pnpm` 사용**

## 개발 순서

1. 변경 사항 작성
2. 타입체크: `pnpm tsc --noEmit`
3. 빌드: `pnpm build`
4. 개발 서버: `pnpm dev`

## 기술 스택

- **빌드**: Vite 8 + `@vitejs/plugin-react` v6 (Oxc, Babel 없음)
- **UI**: React 19 + TypeScript
- **스타일링**: Tailwind CSS v4 + `@tailwindcss/vite` (PostCSS 플러그인 아님, tailwind.config.js 없음)
- **애니메이션**: GSAP 3.14 + `@gsap/react` 2.1 (Number Ticker, Text Reveal, Bottom Sheet spring, 폭죽)
- **스크롤**: Lenis 1.3 (`lenis` 패키지, `@studio-freight/lenis` 아님 — deprecated)
- **폭죽 효과**: canvas-confetti (React wrapper 없이 직접 호출)
- **데이터 영속성**: LocalStorage (storageService로 추상화)

## 폴더 구조

```
src/
├── services/          # 비즈니스 로직 & 데이터 접근 (순수 TS, React import 없음)
│   ├── storageService.ts  # LocalStorage 추상화 (에러 핸들링 + 메모리 폴백)
│   ├── pointService.ts    # 가상 API (랜덤 포인트 생성, 지연 로직)
│   └── reservationService.ts  # 사전예약 상태 관리
├── hooks/             # 상태 관리 & 오케스트레이션
│   └── useAppFlow.ts      # step/points/isPreOrdered 상태, Service↔View 연결
├── views/             # 화면 단위 컴포넌트
│   ├── OnboardingScreen.tsx
│   ├── ScrapingScreen.tsx
│   ├── ResultScreen.tsx
│   └── CompletionScreen.tsx
├── components/        # 재사용 UI
│   ├── ui/
│   │   ├── StockCard.tsx          # 투자 종목 카드
│   │   ├── BottomSheet.tsx        # 사전예약 바텀시트 모달
│   │   ├── NumberTicker.tsx       # 숫자 롤링 애니메이션
│   │   ├── TextReveal.tsx         # 텍스트 타이핑 효과
│   │   └── ProgressBar.tsx        # 진행률 표시
│   └── layout/
└── types/             # 타입 정의
    └── index.ts
```

## 아키텍처 원칙

- **Presentation / Business Logic 완전 분리**: View는 화면 렌더링만, 상태와 데이터는 Hook+Service가 담당
- **단방향 의존성**: View → usePointFlow → Service → LocalStorage. 역방향 금지
- **Step 기반 라우팅**: App.jsx 최상단에서 step 상태로 조건부 렌더링 (switch문)

## 코딩 컨벤션

- 컴포넌트: `.tsx` 확장자, PascalCase 파일명
- 서비스/훅: `.ts` 확장자, camelCase 파일명
- `type` 선호, `interface` 자제. `enum` 금지 → 문자열 리터럴 유니온 사용
- GSAP은 반드시 `useGSAP({ scope: containerRef })` 사용 — `useEffect`에서 GSAP 호출 금지
- Lenis는 `main.tsx`에서 `<ReactLenis root>` 한 번만 — 개별 화면에 넣지 않음
- storageService는 try-catch + 메모리 폴백 맵 필수 (시크릿 모드 대응)
- 재방문 유저: 저장된 금액이 있으면 새 난수 생성하지 않고 기존 값 반환
- 뷰포트: `100dvh` 사용 — `100vh` 금지 (iOS Safari/웹뷰에서 깨짐)

## 절대 하지 말 것

- **Redux, Zustand 등 전역 상태 관리 라이브러리 사용 금지** — usePointFlow 커스텀 훅으로 충분
- **React Router 사용 금지** — step 상태 기반 조건부 렌더링으로 처리
- **불필요한 추상화/유틸리티 생성 금지** — YAGNI 원칙 엄수
- **View 컴포넌트에서 LocalStorage 직접 접근 금지** — 반드시 storageService 경유
- **pointService ↔ storageService 양방향 의존 금지** — pointService → storageService 단방향만 허용
- **`useEffect`에서 GSAP 직접 호출 금지** — 반드시 `useGSAP` 훅 사용 (메모리 누수 방지)
- **`@studio-freight/lenis` 사용 금지** — deprecated, `lenis` 패키지만 사용
- **Framer Motion 사용 금지** — GSAP과 충돌, 단일 애니메이션 런타임 유지
- **`100vh` 사용 금지** — iOS 웹뷰에서 깨짐, `100dvh` 또는 `100svh` 사용
- **Tailwind PostCSS 플러그인 사용 금지** — Vite 프로젝트는 `@tailwindcss/vite` 사용
