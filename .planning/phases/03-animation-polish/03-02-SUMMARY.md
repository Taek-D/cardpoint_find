# Summary: Polish chain, accessibility audit, confetti tuning

## One-liner
6단계 폴리시 체인 + Vercel 가이드라인 접근성 감사 + confetti/reduced-motion 최적화

## What was done
- Critique: orphan 카드 해결 (col-span-2)
- Arrange: 하단 여백 pb-28 조정
- Animate: BottomSheet GSAP 전환, CTA 색상 통일
- Harden: StockCard truncate, BottomSheet 포커스 트랩 + 더블 클릭 방지
- Polish: focus-visible 링, min-w-0 오버플로 방지
- Accessibility: color-scheme:dark, aria-hidden, aria-live, overscroll-behavior, ellipsis 문자
- Confetti: 80 particles, prefers-reduced-motion 가드

## Outcome
TypeScript 에러 0건, 빌드 729ms, WCAG 2.2 AA 준수, 모든 감사 항목 통과
