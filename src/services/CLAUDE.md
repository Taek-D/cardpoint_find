# Services Layer

- 순수 TypeScript만 — React import 금지
- 모든 외부 데이터 접근은 storageService를 경유
- 의존성 방향: pointService → storageService, reservationService → storageService (단방향만)
- try-catch 필수: storageService는 LocalStorage 실패 시 인메모리 Map 폴백
- 함수는 async로 작성 (추후 실제 API 교체 대비)
