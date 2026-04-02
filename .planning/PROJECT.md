# 숨은 카드포인트 찾기

## What This Is

카드사에 숨어 있는 포인트를 조회하는 척 시뮬레이션하는 Fake Door MVP. 실제 백엔드 없이 프론트엔드만으로 유저의 니즈(포인트 조회 → 투자 전환)를 검증한다. 미니앱(웹뷰) 환경에서 동작하며, 네이티브 금융 앱 수준의 UX를 제공한다.

## Core Value

유저가 "숨은 포인트가 있다"는 발견의 즐거움을 느끼고, 그 포인트로 투자하고 싶다는 욕구를 표현(사전예약)하게 만드는 것.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] 신규 유저 온보딩 화면 (진입 후킹)
- [ ] 가짜 스크래핑 로딩 애니메이션 (도파민 유발)
- [ ] 랜덤 포인트 금액 생성 및 결과 노출
- [ ] 투자 종목 카드 선택 UI
- [ ] 사전예약 바텀시트 (Fake Door)
- [ ] 알림 신청 완료 시 폭죽 애니메이션
- [ ] 사전예약 완료 유저 재방문 시 완료 화면 즉시 노출
- [ ] 조회 중/후 이탈 유저 재방문 시 기존 금액 복원
- [ ] LocalStorage 기반 데이터 영속성 (시크릿 모드 폴백 포함)
- [ ] Lenis 기반 Smooth Scrolling
- [ ] GSAP 기반 마이크로 인터랙션 (Number Ticker, Text Reveal, Spring 애니메이션)

### Out of Scope

- 실제 카드사 API 연동 — Fake Door MVP이므로 가상 데이터만 사용
- 서버/백엔드 — 순수 프론트엔드 MVP
- Redux/Zustand 등 전역 상태 관리 — YAGNI 원칙, 커스텀 훅으로 충분
- React Router — step 상태 기반 조건부 렌더링으로 처리
- 사용자 인증/로그인 — MVP 범위 밖

## Context

- 앱인토스 미니앱 생태계 내 웹뷰로 동작
- 타겟 유저: 카드 포인트가 있는지 궁금한 일반 사용자
- 핵심 검증 지표: 사전예약(알림 받기) 전환율
- 설계서에 4개 유스케이스 정의됨: 신규 유저, 투자 선택, 재방문(예약 완료), 재방문(이탈 후)
- Presentation / Business Logic 완전 분리 아키텍처

## Constraints

- **Tech Stack**: Vite + React + Tailwind CSS + GSAP + Lenis + canvas-confetti
- **No Backend**: 순수 프론트엔드, LocalStorage로 데이터 영속성
- **YAGNI**: 오버 엔지니어링 금지 (라우터, 전역 상태 라이브러리 배제)
- **UX Quality**: 네이티브 금융 앱 수준의 신뢰도 필요
- **Timeline**: 2일 구현 목표 (Day 1: 인프라+로직, Day 2: UI+인터랙션)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Step 기반 조건부 렌더링 (라우터 배제) | YAGNI — 단일 페이지 플로우에 라우터 불필요 | — Pending |
| LocalStorage + 메모리 폴백 | 시크릿 모드에서도 세션 내 동작 보장 | — Pending |
| GSAP for animations | 정교한 마이크로 인터랙션 필요 (Number Ticker, Spring 등) | — Pending |
| Lenis for smooth scroll | 웹뷰 특유의 뻣뻣한 스크롤 개선 | — Pending |
| 비즈니스 로직 완전 분리 | 추후 실제 API 연동 시 Service 레이어만 교체 | — Pending |

---
*Last updated: 2026-04-03 after initialization*
