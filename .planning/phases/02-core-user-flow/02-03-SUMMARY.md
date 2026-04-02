# Summary: BottomSheet + CompletionScreen + return-visit routing

## One-liner
사전예약 바텀시트, 완료 화면, 재방문 유저 라우팅 완성

## What was done
- BottomSheet: GSAP slide-up 애니메이션, 종목/포인트 요약, 알림 받기 CTA, 포커스 트랩
- CompletionScreen: 체크마크, 예약 정보 카드, 사전예약 카운터, canvas-confetti
- useAppFlow resolveInitialStep: 예약 완료 유저 → completion 직행, 이탈 후 재방문 → result 복원

## Outcome
전체 유저 플로우 완성: 온보딩→스크래핑→결과→종목선택→바텀시트→완료, 4개 유스케이스 라우팅 정상
