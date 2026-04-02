# Summary: Project scaffold + service layer

## One-liner
Vite 8 + React 19 + Tailwind v4 + GSAP + Lenis 프로젝트 스캐폴드 및 서비스 레이어 완료

## What was done
- Vite + React + TypeScript 프로젝트 초기화
- Tailwind CSS v4 (@tailwindcss/vite) 설정, Pretendard 폰트 연동
- GSAP 3.14 + @gsap/react 2.1 등록, useGSAP 전용 사용
- Lenis 1.3 ReactLenis root 단일 인스턴스 설정
- StorageService (LocalStorage + 인메모리 Map 폴백)
- PointService (랜덤 포인트 생성, 재방문 시 기존 값 복원)
- ReservationService (사전예약 상태 관리)
- useAppFlow 커스텀 훅 (step 오케스트레이터)
- App.tsx step-based 조건부 렌더링
- 타입 정의 (AppStep, Stock)

## Outcome
pnpm dev / pnpm build 정상 동작, 프로덕션 빌드 ~700ms
