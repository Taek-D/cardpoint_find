# Hooks (State Orchestration)

- useAppFlow가 유일한 상태 오케스트레이터
- Service 모듈을 호출하고 View에 state+handlers를 전달
- resolveInitialStep(): 앱 마운트 시 StorageService 검사 → 4개 유스케이스 분기
- step 전환은 goTo() 함수로만 — 직접 setState 금지
