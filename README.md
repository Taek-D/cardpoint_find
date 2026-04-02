# 숨은 카드포인트 찾기

카드사에 숨어 있는 포인트를 조회하고 투자로 연결하는 Fake Door MVP.
실제 백엔드 없이 프론트엔드만으로 유저 니즈를 검증합니다.

**Live:** https://hidden-card-point.vercel.app

## 핵심 플로우

```
온보딩 → 가짜 스크래핑 로딩 → 포인트 결과 → 종목 선택 → 사전예약
```

- 신규 유저: 온보딩 화면에서 시작
- 스크래핑 이탈 후 재방문: 기존 포인트 금액 복원
- 예약 완료 후 재방문: 완료 화면 즉시 노출

## 기술 스택

| 역할 | 기술 |
|---|---|
| 빌드 | Vite 8 + React 19 + TypeScript |
| 스타일링 | Tailwind CSS v4 (`@tailwindcss/vite`) |
| 애니메이션 | GSAP 3.14 + `@gsap/react` (useGSAP only) |
| 스크롤 | Lenis 1.3 |
| 폭죽 효과 | canvas-confetti |
| 데이터 | LocalStorage (시크릿 모드 메모리 폴백) |

## 실행

```bash
pnpm install
pnpm dev        # 개발 서버
pnpm build      # 프로덕션 빌드
pnpm preview    # 빌드 결과 미리보기
```

## 폴더 구조

```
src/
├── services/       # 비즈니스 로직 (순수 TS, React import 없음)
├── hooks/          # useAppFlow — 단일 상태 오케스트레이터
├── views/          # 화면 단위 컴포넌트 (4개 Screen)
├── components/ui/  # 재사용 UI (StockCard, BottomSheet, NumberTicker, ProgressBar)
├── constants/      # 주식 종목 상수
└── types/          # 타입 정의
```

## 아키텍처

```
View → useAppFlow → Service → LocalStorage
```

- **단방향 의존성**: 역방향 금지
- **Step 기반 라우팅**: App.tsx에서 step 상태로 조건부 렌더링
- **Service 레이어 분리**: 추후 실제 API 교체 시 Service만 교체

## 접근성

- WCAG 2.2 AA 준수
- `prefers-reduced-motion` 전체 적용
- 포커스 트랩 (BottomSheet 모달)
- `aria-live`, `aria-hidden`, `focus-visible`
- `color-scheme: dark` 네이티브 다크 모드 지원
