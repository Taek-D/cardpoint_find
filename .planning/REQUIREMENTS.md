# Requirements: 숨은 카드포인트 찾기

**Defined:** 2026-04-03
**Core Value:** 유저가 "숨은 포인트가 있다"는 발견의 즐거움을 느끼고, 그 포인트로 투자하고 싶다는 욕구를 표현(사전예약)하게 만드는 것.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Onboarding

- [ ] **ONB-01**: 유저가 앱 진입 시 가치 제안과 CTA가 포함된 온보딩 화면을 본다
- [ ] **ONB-02**: 유저가 '내 포인트 찾기' CTA를 클릭하여 조회를 시작할 수 있다

### Scraping Simulation

- [ ] **SCRP-01**: 유저가 CTA 클릭 후 카드사명이 로테이션되는 가짜 스크래핑 로딩 화면을 본다
- [ ] **SCRP-02**: 로딩 화면에서 진행 상태 피드백(프로그레스 바 + 텍스트)이 2.5~4초간 표시된다
- [ ] **SCRP-03**: 로딩 중 텍스트가 GSAP stagger로 타이핑되듯 나타나는 Text Reveal 효과가 적용된다

### Result Display

- [ ] **RSLT-01**: 스크래핑 완료 후 랜덤 생성된 포인트 금액이 결과 화면에 노출된다
- [ ] **RSLT-02**: 포인트 금액이 0원에서 목표 금액까지 롤링하는 Number Ticker 애니메이션으로 표시된다
- [ ] **RSLT-03**: 금액은 원화 포맷(₩, 천 단위 구분자)으로 표시된다

### Investment Selection

- [ ] **INVS-01**: 결과 화면에서 3~5개의 투자 종목 카드를 선택할 수 있다
- [ ] **INVS-02**: 카드에 호버/클릭 시 미세한 스케일 변화와 그림자 트랜지션이 적용된다
- [ ] **INVS-03**: 카드 클릭 시 사전예약 바텀시트가 열린다

### Fake Door (Pre-order)

- [ ] **DOOR-01**: 바텀시트가 GSAP spring 애니메이션으로 하단에서 탄력 있게 올라온다
- [ ] **DOOR-02**: 배경에 backdrop-filter blur 딤 처리가 적용된다
- [ ] **DOOR-03**: 바텀시트에 단일 '알림 받기' CTA만 존재한다
- [ ] **DOOR-04**: '알림 받기' 클릭 시 예약 상태가 LocalStorage에 저장된다
- [ ] **DOOR-05**: 예약 완료 시 canvas-confetti 폭죽 애니메이션이 실행된다

### State Persistence

- [ ] **STAT-01**: LocalStorage를 추상화한 storageService가 모든 데이터 접근을 처리한다
- [ ] **STAT-02**: 시크릿 모드/LocalStorage 불가 시 인메모리 Map 폴백이 동작한다
- [ ] **STAT-03**: 사전예약 완료 유저가 재방문 시 중간 과정 생략하고 완료 화면을 즉시 본다
- [ ] **STAT-04**: 조회 후 이탈한 유저가 재방문 시 기존 저장된 금액이 복원된다 (새 난수 미생성)

### Smooth Scroll & Layout

- [ ] **SCRL-01**: Lenis 기반 smooth scrolling이 앱 전체에 적용된다
- [ ] **SCRL-02**: 모바일 웹뷰 환경에 최적화된 터치 UX가 제공된다 (44px 이상 터치 타겟)

### Infrastructure

- [ ] **INFR-01**: Vite + React + TypeScript 프로젝트가 초기화된다
- [ ] **INFR-02**: Tailwind CSS v4가 @tailwindcss/vite 플러그인으로 설정된다
- [ ] **INFR-03**: GSAP + @gsap/react가 설치되고 useGSAP 패턴이 적용된다
- [ ] **INFR-04**: step 상태 기반 조건부 렌더링으로 화면 전환이 처리된다
- [ ] **INFR-05**: 100dvh 뷰포트 단위로 iOS 웹뷰 호환성이 확보된다

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Enhanced UX

- **ENH-01**: 사전예약자 수 실시간 카운터 (FOMO 효과)
- **ENH-02**: 소셜 공유 / 추천인 링크
- **ENH-03**: 다크 모드 지원

### Backend Integration

- **BACK-01**: 실제 카드사 API 연동
- **BACK-02**: 서버 기반 사용자 데이터 저장
- **BACK-03**: 사용자 인증 / 로그인

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| React Router | 4-step 선형 플로우에 라우터 불필요. 웹뷰 뒤로가기 동작 예측 불가 |
| Redux / Zustand | YAGNI — 커스텀 훅 + LocalStorage로 충분 |
| 복수 CTA | 단일 CTA 13.5% vs 5개+ 10.5% 전환율 (Unbounce 데이터) |
| 사용자 인증 | 마찰 최대화 = 전환율 최소화. 익명 LocalStorage 세션으로 충분 |
| 실제 카드사 API | Fake Door MVP — PMF 검증 후 도입 |
| Framer Motion | GSAP과 충돌. 단일 애니메이션 런타임 유지 |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| INFR-01 | Phase 1 | Pending |
| INFR-02 | Phase 1 | Pending |
| INFR-03 | Phase 1 | Pending |
| INFR-04 | Phase 1 | Pending |
| INFR-05 | Phase 1 | Pending |
| STAT-01 | Phase 1 | Pending |
| STAT-02 | Phase 1 | Pending |
| SCRL-01 | Phase 1 | Pending |
| ONB-01 | Phase 2 | Pending |
| ONB-02 | Phase 2 | Pending |
| SCRP-01 | Phase 2 | Pending |
| SCRP-02 | Phase 2 | Pending |
| RSLT-01 | Phase 2 | Pending |
| RSLT-03 | Phase 2 | Pending |
| INVS-01 | Phase 2 | Pending |
| INVS-03 | Phase 2 | Pending |
| DOOR-01 | Phase 2 | Pending |
| DOOR-02 | Phase 2 | Pending |
| DOOR-03 | Phase 2 | Pending |
| DOOR-04 | Phase 2 | Pending |
| STAT-03 | Phase 2 | Pending |
| STAT-04 | Phase 2 | Pending |
| SCRL-02 | Phase 2 | Pending |
| SCRP-03 | Phase 3 | Pending |
| RSLT-02 | Phase 3 | Pending |
| INVS-02 | Phase 3 | Pending |
| DOOR-05 | Phase 3 | Pending |

**Coverage:**
- v1 requirements: 27 total
- Mapped to phases: 27
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-03*
*Last updated: 2026-04-03 after roadmap creation — traceability complete*
