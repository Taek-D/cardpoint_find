# Summary: Type definitions, services, useAppFlow skeleton

## One-liner
타입 시스템, 3개 서비스 모듈, useAppFlow 상태 오케스트레이터 완성

## What was done
- AppStep 유니온 타입 ('onboarding' | 'scraping' | 'result' | 'completion')
- Stock 타입 정의
- STORAGE_KEYS 상수 정의
- storageService: get/set/remove + 시크릿 모드 메모리 폴백
- pointService: generatePoints (재방문 복원), simulateScraping (카드사 로테이션)
- reservationService: saveReservation, isReserved, getReservation
- useAppFlow: resolveInitialStep (4개 유스케이스 분기), step/points/selectedStock/isReserved 상태

## Outcome
Service → Hook → View 단방향 의존성 확립, 4개 유스케이스 라우팅 정상 동작
