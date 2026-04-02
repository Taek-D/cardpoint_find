# **숨은 카드포인트 찾기 MVP (Fake Door) 구현 설계서**

## **1\. 개요: 시스템 아키텍처 및 핵심 원칙**

본 설계서는 타겟 유저의 니즈를 가장 빠르고 가볍게 검증하기 위한 '페이크 도어(Fake Door)' MVP의 프론트엔드 아키텍처를 정의합니다. 철저한 관심사 분리(Separation of Concerns)를 통해 향후 실제 백엔드 API 연동 시 UI 코드의 수정 없이 서비스 레이어만 교체할 수 있도록 설계되었습니다.

### **핵심 설계 원칙**

1. **Presentation / Business Logic 완전 분리:** UI 컴포넌트는 오직 화면 렌더링과 애니메이션(GSAP)만 담당하며, 상태 관리와 데이터 영속성은 Custom Hook과 Service Layer로 위임합니다.  
2. **YAGNI (You Aren't Gonna Need It):** 복잡한 전역 상태 관리 라이브러리(Redux, Zustand)나 라우터(React Router)를 배제하고, 최상단 컴포넌트의 step 상태 기반 조건부 렌더링으로 오버 엔지니어링을 방지합니다.  
3. **High-End UX:** 미니앱 환경의 한계를 극복하기 위해 Lennis를 통한 스무스 스크롤링과 GSAP을 활용한 정교한 마이크로 인터랙션을 적용하여 실제 금융 앱 수준의 신뢰도를 제공합니다.

## **2\. 주요 모듈 및 위치 (Directory Structure)**

비즈니스 로직과 UI 컴포넌트를 논리적인 그룹으로 묶어 모듈화합니다.

* **src/services/ (Business Logic & Data Access)**  
  * pointService.js: 가상 API 레이어. 랜덤 포인트 생성 및 지연(Delay) 로직 (추후 실제 서버 연동 코드로 교체될 영역)  
  * storageService.js: LocalStorage 접근을 추상화한 모듈. 에러 핸들링(시크릿 모드 대응) 포함  
* **src/hooks/ (State Management & Orchestration)**  
  * usePointFlow.js: 앱의 전체 상태(step, points, isPreOrdered)를 관리하고 Service 모듈과 View 컴포넌트를 연결하는 오케스트레이터  
* **src/views/ (Presentation \- Screens)**  
  * OnboardingView.jsx: 진입 및 후킹 화면  
  * ScrapingLoadingView.jsx: 도파민 유발 가짜 스크래핑 애니메이션 화면  
  * ResultView.jsx: 결과 금액 노출 및 주식 선택 화면  
  * PreOrderSuccessView.jsx: 재방문 시 노출되는 사전예약 완료 화면  
* **src/components/ (Presentation \- Reusable UI)**  
  * layout/SmoothScroll.jsx: Lennis 라이브러리 래퍼 컴포넌트  
  * ui/StockCard.jsx: 개별 투자 종목 카드 (호버/클릭 인터랙션 포함)  
  * ui/FakeDoorBottomSheet.jsx: 사전예약 유도 바텀시트 모달 (GSAP 연동)

## **3\. 세부 유스케이스 (Use Cases)**

1. **신규 유저 유입 및 조회 (The Discovery)**  
   * 유저가 앱 진입 시 OnboardingView 노출.  
   * '내 포인트 찾기' 클릭 시 ScrapingLoadingView로 전환.  
   * pointService가 3초간 대기하며 UI에 진행 상태 이벤트 전달.  
   * 완료 후 난수 금액(예: 18,450원)을 storageService에 저장 후 ResultView로 전환.  
2. **투자 선택 및 페이크 도어 조우 (The Hook & Catch)**  
   * 유저가 ResultView에서 특정 주식(예: 애플) 카드를 클릭.  
   * FakeDoorBottomSheet가 하단에서 올라오며 서비스 준비 중임을 안내.  
   * '알림 받기' 클릭 시 storageService에 예약 상태(isPreOrdered: true) 저장 후 폭죽 애니메이션(GSAP) 실행.  
3. **사전예약 완료 유저의 재방문 (The Returner)**  
   * 앱 초기 로드 시 usePointFlow가 storageService를 검사.  
   * 예약 완료 기록이 있으면 중간 과정을 모두 생략하고 즉시 PreOrderSuccessView 렌더링.  
4. **조회 중/후 이탈 유저의 재방문 (State Recovery)**  
   * 앱 초기 로드 시 예약 기록은 없으나 저장된 금액(savedPoint)이 있는 경우.  
   * OnboardingView에서 조회를 다시 시작할 때, 새로운 난수를 생성하지 않고 기존 저장된 금액을 반환하여 데이터의 일관성(신뢰도) 유지.

## **4\. 모듈 간 관계 다이어그램 (Architecture)**

graph TD  
    %% Presentation Layer  
    subgraph Presentation Layer \[View & UI Components\]  
        APP\[App.jsx\]  
        Layout\[SmoothScroll Layout \<br/\> Lennis\]  
        V1\[OnboardingView\]  
        V2\[ScrapingLoadingView \<br/\> GSAP Ticker\]  
        V3\[ResultView\]  
        V4\[PreOrderSuccessView\]  
        BS\[FakeDoorBottomSheet\]  
        SC\[StockCard\]  
    end

    %% State Orchestration  
    subgraph Hooks \[State & Flow Control\]  
        UPF((usePointFlow))  
    end

    %% Business Logic Layer  
    subgraph Business Logic Layer \[Services\]  
        PS\[pointService\]  
        SS\[storageService\]  
    end

    %% Storage  
    subgraph Data  
        LS\[(Browser LocalStorage)\]  
    end

    %% Relationships  
    APP \--\> Layout  
    APP \--\> UPF  
    UPF \-. State & Handlers .-\> V1 & V2 & V3 & V4  
    V3 \--\> SC  
    V3 \--\> BS  
      
    UPF \--\> PS  
    UPF \--\> SS  
    PS \--\> SS  
    SS \--\> LS  
      
    style Presentation Layer fill:\#f9f9f9,stroke:\#333,stroke-width:2px  
    style Business Logic Layer fill:\#e1f5fe,stroke:\#0288d1,stroke-width:2px  
    style Hooks fill:\#fff3e0,stroke:\#f57c00,stroke-width:2px

**▶ 1차 실행 점검 및 반성 (Reflection-in-Action)**

* **점검:** 비즈니스 로직과 UI가 완벽히 분리되었는가?  
* **리뷰:** UI(View)는 상태를 변화시키는 구체적인 방법(Storage 접근 방식 등)을 모른 채, usePointFlow가 제공하는 함수(예: handleNextStep, submitPreOrder)만 호출하도록 설계됨. 의존성 방향이 단방향으로 깔끔하게 유지됨.  
* **잠재적 이슈:** 로컬스토리지 용량 제한이나 시크릿 모드 접근 불가 시 앱 크래시 우려.  
* **보완 조치:** storageService 내부에 try-catch 및 메모리 폴백(Memory Fallback) 맵을 구현하여, 스토리지가 막혀도 당장의 세션에서는 앱이 정상 작동하도록 예외 처리를 명시함.

## **5\. UX/UI 및 인터랙션 설계 상세 (Design Principles)**

단순한 모형(Mockup)이 아닌, 웹 개발의 정수를 보여주는 **계층(Hierarchy), 대비(Contrast), 균형(Balance), 움직임(Movement)** 원칙을 적용합니다.

1. **Lennis 기반 Smooth Scrolling (움직임/균형)**  
   * 웹뷰 특유의 뻣뻣한 스크롤을 방지하고, 네이티브 앱과 유사한 부드러운 관성 스크롤을 제공하기 위해 최상단에 Lennis 래퍼를 구성.  
2. **도파민 스크래핑 뷰 (계층/움직임 \- GSAP 적극 활용)**  
   * **Number Ticker:** GSAP의 ScrollTrigger와 textContent 애니메이션을 조합하여, 0원에서 목표 금액까지 숫자가 롤링하며 올라가는 역동적인 인터랙션 구현 (ease: "power2.out" 사용).  
   * **Text Reveal:** 하단의 "조회 중..." 텍스트는 GSAP stagger를 활용해 글자가 하나씩 타이핑되듯 나타나는 효과 적용.  
3. **마이크로 인터랙션 및 호버/트랜지션 (대비/디테일)**  
   * **Stock Card:** 카드 컴포넌트는 미세한 그림자(box-shadow)와 스케일 변화(transform: scale(1.02))를 CSS Transition으로 처리. 터치(클릭) 시 파문(Ripple) 효과를 주어 터치 피드백을 극대화.  
   * **Fake Door Bottom Sheet:** 렌더링 시 단순히 화면에 나타나는 것이 아니라, GSAP을 이용해 하단에서부터 탄력 있게 튕겨 올라오는 spring 애니메이션 적용. 배경 딤(Dim) 처리는 backdrop-filter: blur(4px)를 사용하여 깊이감(Depth) 부여.

## **6\. 구체적인 구현 계획 (Implementation Plan)**

* **Phase 1: 인프라 셋업 및 공통 모듈 (Day 1\)**  
  1. Vite \+ React 프로젝트 초기화 및 Tailwind CSS 설정.  
  2. storageService.js 구현 (에러 핸들링 및 Fallback 포함).  
  3. pointService.js 구현 (타이머 및 난수 생성, Storage 연동 로직).  
  4. Lennis 라이브러리 연동 및 SmoothScroll 레이아웃 컴포넌트 세팅.  
* **Phase 2: 비즈니스 로직 및 상태 관리 (Day 1\)**  
  1. usePointFlow.js 커스텀 훅 작성 (Step 상태 관리 로직).  
  2. App.js에서 switch 문을 활용한 Step별 View 라우팅 뼈대 작성.  
* **Phase 3: 코어 UI 및 인터랙션 구현 (Day 2\)**  
  1. OnboardingView 마크업 및 스타일링.  
  2. ScrapingLoadingView 구현 및 GSAP Number Ticker 애니메이션 적용.  
  3. ResultView 구현, StockCard 컴포넌트의 CSS 트랜지션 디테일(호버/클릭) 작업.  
* **Phase 4: 페이크 도어 및 엣지 케이스 처리 (Day 2\)**  
  1. FakeDoorBottomSheet 컴포넌트 분리 및 마운트/언마운트 시 GSAP 애니메이션 적용.  
  2. Canvas-confetti를 활용한 알림 신청 완료 시 폭죽 효과 추가.  
  3. 이미 신청한 유저 접속 시 PreOrderSuccessView 렌더링 검증.

**▶ 최종 점검 및 반성 (Final Reflection)**

* **요청사항 검증:**  
  * 비즈니스 로직 그룹화 및 단위 모듈화 (O \- services, hooks, views 구조화 완료)  
  * Over Engineering 회피 (O \- 라우터/상태관리 라이브러리 제외, 순수 React Hook 활용)  
  * Presentation / Business Logic 엄격 분리 (O \- Service 레이어 완벽 분리)  
  * 개요, 세부 유스케이스, 주요 모듈 역할 (O \- 문서화 완료)  
  * 구체적인 코드 배제 및 마크다운 작성 (O \- 코드 블록 없이 아키텍처/로직만 마크다운으로 서술)  
  * Mermaid 다이어그램 (O \- Layered Architecture 구조 시각화 반영)  
  * GSAP, LENNIS, 마이크로 인터랙션, 디자인 원칙 반영 (O \- 섹션 5에 상세한 디자인/인터랙션 명세 작성 완료)  
* **비판적 시각에서의 미흡점 점검:**  
  1. 모듈 의존성 순환(Circular Dependency) 가능성? pointService가 storageService를 의존하고 있는데 양방향이 되지 않도록 유의해야 함. (설계상 단방향이므로 문제없음).  
  2. 애니메이션 메모리 누수(Memory Leak) 방지: 컴포넌트가 언마운트될 때 GSAP 타이머나 ScrollTrigger 인스턴스를 해제(kill)하는 클린업(Cleanup) 로직이 UI 설계단에 반드시 포함되어야 함을 추가로 인지함. (구현 시 훅의 return 부분에 반영 필요).

*결과적으로 모든 제약사항을 완벽하게 충족하며, MVP의 가벼움과 하이엔드 퀄리티를 동시에 잡을 수 있는 설계 문서가 완성되었습니다. 개발 환경 셋팅 단계로 넘어갈 준비가 완료되었습니다.*