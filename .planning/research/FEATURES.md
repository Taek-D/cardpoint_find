# Feature Research

**Domain:** Fake Door MVP — Fintech Point Discovery Simulation (Mini App / WebView)
**Researched:** 2026-04-03
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| 진입 훅 화면 (Hero / Onboarding) | 첫 화면 없으면 "뭐하는 앱인지" 모름. 맥락 없이 로딩 시작하면 이탈. | LOW | 가치 제안 1문장 + CTA 1개. 여러 CTA는 전환율 저하. |
| 가짜 스크래핑 로딩 애니메이션 | 금융 앱은 "조회 중" 상태를 시각화하지 않으면 신뢰도 0. 유저는 뭔가 일어나고 있다는 피드백을 기대함. | MEDIUM | Skeleton/Progress bar 조합. 단순 스피너는 2025 기준 낮은 perceived performance. |
| 포인트 금액 결과 노출 | Fake Door의 핵심 payoff. 결과 없으면 유저 여정 단절. | LOW | 랜덤 금액이어도 실제처럼 보여야 신뢰도 유지. |
| 숫자 카운터 애니메이션 (Number Ticker) | 금융 결과를 정적으로 노출하면 임팩트 없음. 유저는 숫자가 올라가는 것을 보며 도파민을 경험. | MEDIUM | GSAP CountTo 또는 NumberFlow 패턴. 소수점 구분자 필수 (₩ 포맷). |
| 단일 Primary CTA (사전예약/알림 받기) | 복수 CTA는 전환율 저하. 유저는 다음 행동이 명확해야 클릭. | LOW | 단일 CTA 페이지 전환율 13.5% vs 5개 이상 10.5% (Unbounce 데이터). |
| 바텀시트 (Bottom Sheet) UI | 모바일 웹뷰 환경에서 모달 대비 자연스러운 Native-like 패턴. 핀테크 앱 표준. | MEDIUM | 슬라이드 업 애니메이션. Safe area inset 처리 필수. |
| 재방문 상태 복원 (LocalStorage) | 유저가 다시 왔을 때 처음부터 시작하면 신뢰도 손상. "내가 조회한 포인트"를 기억해야 함. | LOW | localStorage + 인메모리 폴백 (시크릿 모드 대응). |
| 완료 화면 (예약 완료 유저 재방문) | 이미 예약한 유저에게 동일 플로우를 반복시키면 UX 파탄. 즉시 완료 상태 노출 필요. | LOW | useCase 분기: 예약 완료 유저 → 완료 화면 직행. |
| 모바일 최적화 터치 UX | WebView 특성상 터치 반응이 뻣뻣하면 신뢰도 급락. 핀테크 앱 수준 기대. | MEDIUM | Lenis smooth scroll. 버튼 최소 44px touch target. safe-area-inset 준수. |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| 폭죽 애니메이션 (canvas-confetti) | 사전예약 완료 순간 감정적 보상 극대화. "나 뭔가 했다"는 느낌. 경쟁 Fake Door들은 단순 완료 메시지만 노출. | LOW | canvas-confetti < 10KB. 모바일 50 particles, prefers-reduced-motion 대응 필수. |
| 투자 종목 카드 선택 UI | 포인트 → 투자 연결 고리를 시각화. 단순 예약 버튼보다 "실제로 투자하는 것 같은" 몰입감 제공. 핵심 검증 지표 (어떤 종목에 관심?) 수집 가능. | MEDIUM | 카드 선택 → 바텀시트 순서. 선택지는 3-5개로 제한. |
| 스크래핑 단계별 텍스트 피드백 | "신한카드 조회 중...", "롯데카드 확인 중..." 식 단계 메시지로 실제 API 조회처럼 느끼게 함. | LOW | 5-7개 카드사 이름 로테이션. 타이밍이 핵심 (너무 빠르면 가짜티). |
| Spring 물리 기반 마이크로 인터랙션 | 일반 ease 애니메이션 대비 Native 앱처럼 느껴지는 탄성. 웹뷰 특유의 "플라스틱" 느낌 제거. | MEDIUM | GSAP Spring 파라미터 튜닝 필요. 과도하면 오히려 어색함. |
| 이탈 후 재방문 시 기존 금액 복원 | "아까 내가 조회한 포인트가 그대로 있네" → 서비스 신뢰도 급상승. Fake Door임에도 "진짜 서비스" 같은 느낌. | LOW | localStorage key 설계 + 만료 로직 (예: 24h TTL). |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| 실제 카드사 API 연동 | "더 진짜처럼 보이려면 실제 데이터를" | Fake Door MVP 목적 자체 파괴. 법적 리스크 (금융 API 허가 필요), 백엔드 비용, 개발 기간 폭증. | 카드사 이름 로테이션 + 랜덤 포인트로 충분한 현실감. |
| React Router 도입 | "URL로 step 관리하면 더 깔끔하지 않나" | 4 step 단일 플로우에 라우터는 오버엔지니어링. 미니앱 WebView에서 뒤로가기 동작 예측 불가. | step 상태 기반 조건부 렌더링으로 충분. |
| Redux / Zustand 전역 상태 | "상태 관리 라이브러리가 있어야 확장성이" | 단일 플로우 MVP에 전역 상태 라이브러리는 YAGNI. 번들 크기 증가. | 커스텀 훅 + LocalStorage로 충분. |
| 소셜 공유 기능 | "바이럴을 위해 공유 버튼을" | Fake Door 단계에서 바이럴 최적화는 시기상조. 완료 경험 희석. 미니앱 내부 완결성이 우선. | 예약 완료 후 단계에서 검토. |
| 복수 CTA 버튼 | "더 많은 옵션을 주면 전환율이 높아지지 않나" | 연구: CTA 1개 13.5% vs 5개+ 10.5% (Unbounce). 선택지가 많으면 결정 장애 → 이탈. | 단일 Primary CTA. 보조 액션은 텍스트 링크로. |
| 사용자 인증 / 로그인 | "개인화를 위해 로그인이 필요" | 마찰 최대화 = 전환율 최소화. Fake Door는 마찰 제거가 핵심. | 익명 LocalStorage 세션으로 충분한 개인화. |
| 과도한 소셜 프루프 섹션 | "후기, 별점, 사용자 수를 넣어야 신뢰도가" | 미니앱 내 WebView는 스크롤 깊이가 짧음. 소셜 프루프보다 애니메이션 품질이 핀테크 신뢰도에 더 기여. | 숫자 1개: "현재 X명 사전예약 중" 인라인 표시로 충분. |
| 다크 모드 지원 | "시스템 다크 모드에 맞춰야 하지 않나" | MVP 범위에서 2배 스타일 유지 비용 발생. 미니앱 호스트 앱 테마와 충돌 가능성. | 명시적 라이트 모드 고정. v2에서 검토. |

## Feature Dependencies

```
[진입 훅 화면]
    └──시작 CTA──> [가짜 스크래핑 로딩 애니메이션]
                       └──완료──> [포인트 금액 결과 노출]
                                      └──숫자 카운터 애니메이션──> [투자 종목 카드 선택 UI]
                                                                       └──카드 선택──> [사전예약 바텀시트]
                                                                                          └──예약 완료──> [폭죽 애니메이션]
                                                                                                             └──상태 저장──> [LocalStorage 영속성]

[LocalStorage 영속성]
    ├──재방문 (예약 완료)──> [완료 화면 즉시 노출]
    └──재방문 (이탈 후)──> [기존 금액 복원 + 결과 화면]

[스크래핑 단계별 텍스트 피드백] ──enhances──> [가짜 스크래핑 로딩 애니메이션]
[Spring 마이크로 인터랙션] ──enhances──> [투자 종목 카드 선택 UI] + [사전예약 바텀시트]
[Lenis Smooth Scroll] ──enhances──> [전체 플로우]
```

### Dependency Notes

- **진입 훅 화면 requires 로딩 애니메이션:** CTA 클릭이 로딩의 트리거. 로딩 없이 즉시 결과 노출은 "가짜티" 극대화.
- **포인트 결과 requires 로딩 완료:** 로딩 → 결과 순서가 도파민 루프의 핵심. 순서 역전 시 경험 파괴.
- **투자 카드 선택 requires 포인트 결과:** "이 포인트로 뭘 투자할까"의 맥락이 선행되어야 카드 선택이 자연스러움.
- **폭죽 애니메이션 requires 바텀시트 완료:** 사전예약 완료 직후 즉시 실행. 바텀시트 닫힌 후 타이밍 조정 필요.
- **LocalStorage requires 전체 플로우 완성 후 설계:** step별 저장 키를 미리 설계해야 재방문 분기 정확히 동작.
- **재방문 분기 conflicts with 신규 유저 플로우:** LocalStorage 체크가 앱 시작 첫 번째 동작이어야 함. 이후 분기 처리.

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed to validate the concept.

- [x] 진입 훅 화면 — 유저가 "내 포인트 얼마야?" 욕구를 가지고 다음 단계로 넘어가야 Fake Door 작동
- [x] 가짜 스크래핑 로딩 애니메이션 (카드사명 로테이션 포함) — 기다림을 기대감으로 전환하는 도파민 설계의 핵심
- [x] 포인트 금액 결과 노출 + 숫자 카운터 애니메이션 — Payoff 없으면 유저 여정 단절
- [x] 투자 종목 카드 선택 UI — 핵심 검증 지표 (투자 의향 종목) 수집 + 사전예약으로의 자연스러운 연결
- [x] 사전예약 바텀시트 (Fake Door CTA) — 전환율 측정 대상. MVP의 목적 자체.
- [x] 폭죽 애니메이션 — 완료 감정 보상. 없으면 완료가 허무하게 느껴짐.
- [x] LocalStorage 영속성 + 재방문 분기 처리 — 4 useCase 완전 대응 필수

### Add After Validation (v1.x)

Features to add once core is working.

- [ ] 소셜 공유 / 추천인 링크 — 전환율 검증 후 바이럴 루프 추가 검토
- [ ] 사전예약자 수 실시간 카운터 표시 — FOMO 활용. 백엔드 없이 로컬 카운터 + 임의 초기값으로 시뮬레이션 가능
- [ ] 알림 수신 설정 세분화 — 예약 완료 후 "어떤 알림을 원하나요?" 추가 정보 수집

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] 실제 카드사 연동 — PMF 확인 후 정식 서비스로 전환 시 고려
- [ ] 다크 모드 — 미니앱 생태계 테마 통합 시 함께 검토
- [ ] 다국어 지원 — 한국 시장 검증 완료 후

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| 진입 훅 화면 | HIGH | LOW | P1 |
| 가짜 스크래핑 로딩 애니메이션 | HIGH | MEDIUM | P1 |
| 포인트 금액 결과 노출 | HIGH | LOW | P1 |
| 숫자 카운터 애니메이션 | HIGH | MEDIUM | P1 |
| 사전예약 바텀시트 | HIGH | MEDIUM | P1 |
| 폭죽 애니메이션 | HIGH | LOW | P1 |
| LocalStorage 영속성 + 재방문 분기 | HIGH | LOW | P1 |
| 투자 종목 카드 선택 UI | HIGH | MEDIUM | P1 |
| 스크래핑 단계별 텍스트 피드백 | MEDIUM | LOW | P1 |
| Spring 마이크로 인터랙션 | MEDIUM | MEDIUM | P2 |
| Lenis Smooth Scroll | MEDIUM | LOW | P2 |
| 사전예약자 수 카운터 | LOW | LOW | P3 |
| 소셜 공유 | LOW | MEDIUM | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | 일반 Fake Door 랜딩 | 카드사 공식 포인트 조회 앱 | 이 제품의 접근 |
|---------|---------------------|--------------------------|--------------|
| 로딩 경험 | 정적 "준비 중" 텍스트 | 실제 API 대기 (1-5초) | 카드사명 로테이션 가짜 스크래핑 + 진행률 바 |
| 결과 노출 | 없음 (바로 예약 폼) | 정적 숫자 테이블 | 숫자 카운터 애니메이션으로 임팩트 극대화 |
| CTA | "이메일 입력" 폼 | 없음 | 바텀시트 슬라이드 업 + 종목 선택 연결 |
| 완료 경험 | "등록 완료" 텍스트 | 없음 | 폭죽 애니메이션 + 감정적 보상 |
| 재방문 | 처음부터 다시 | 로그인 필요 | LocalStorage로 상태 복원 / 완료 화면 즉시 노출 |
| 모바일 UX | 기본 웹 스크롤 | 네이티브 앱 | Lenis + GSAP Spring으로 네이티브 수준 구현 |

## Key UX Psychology Insights

### 도파민 루프 설계 (핵심)
가짜 스크래핑은 단순 딜레이가 아니라 도파민 루프의 핵심 장치다. 연구에 따르면 소규모 성공의 인정이 뇌의 보상 시스템을 활성화한다. 로딩 단계를 분할하고 (카드사별 진행), 각 단계에 텍스트 피드백을 주면 기다림 자체가 보상이 된다.

### Perceived Performance
Skeleton screen + Progress indicator 조합이 단순 스피너 대비 체감 속도를 높인다. 유저의 주의를 "얼마나 기다렸나"에서 "무엇이 나올까"로 전환하는 것이 핵심.

### 단일 CTA 원칙
Unbounce 데이터: CTA 1개 → 13.5% 전환율, 5개+ → 10.5%. 바텀시트 내 CTA는 "알림 받기" 하나만. 취소 옵션은 시각적으로 약하게.

### 완료 감정 보상
폭죽 애니메이션은 감정적 완결을 제공한다. 예약 완료라는 추상적 행위를 "진짜로 뭔가를 이뤘다"는 구체적 경험으로 만든다. 단, prefers-reduced-motion 대응으로 접근성 보장.

## Sources

- [Fake Door MVP: what it is and should you use it | RST Software](https://www.rst.software/blog/fake-door-mvp-what-it-is-and-should-you-use-it)
- [Fintech design guide with patterns that build trust [2026] | Eleken](https://www.eleken.co/blog-posts/modern-fintech-design-guide)
- [10 Best Fintech UX Practices for Mobile Apps in 2025 | ProCreator](https://procreator.design/blog/best-fintech-ux-practices-for-mobile-apps/)
- [Skeleton Screens 101 | Nielsen Norman Group](https://www.nngroup.com/articles/skeleton-screens/)
- [The Psychology of Waiting: A Guide to Loaders in UX | Medium/Bootcamp](https://medium.com/design-bootcamp/the-psychology-of-waiting-in-ux-0f0b24cdeb8f)
- [Landing Page Conversion Rates — 40 Statistics | GenesysGrowth](https://genesysgrowth.com/blog/landing-page-conversion-stats-for-marketing-leaders)
- [When and how to add confetti to your product UI | UX Collective](https://uxdesign.cc/when-and-how-to-add-confetti-to-your-product-ui-3c87ea541e8a)
- [How Social Proof Shapes User Trust in Online Banking | UXmatters](https://www.uxmatters.com/mt/archives/2025/02/how-social-proof-shapes-user-trust-in-online-banking-across-cultures.php)
- [Fintech App Launch Marketing: How to Build a Waitlist | Prefinery](https://www.prefinery.com/blog/fintech-app-launch-marketing-how-to-build-a-waitlist-that-converts/)
- [Maximizing Waitlist Conversion Rates: Data-Driven Strategies | Medium](https://medium.com/@soyzamudio/maximizing-waitlist-conversion-rates-data-driven-strategies-6856cb91f83b)
- [Using localStorage in Modern Applications | RxDB](https://rxdb.info/articles/localstorage.html)
- [NumberFlow for React — An animated number component](https://number-flow.barvian.me/)

---
*Feature research for: Fake Door MVP — 숨은 카드포인트 찾기*
*Researched: 2026-04-03*
