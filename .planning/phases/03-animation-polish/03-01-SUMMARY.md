# Summary: NumberTicker, GSAP micro-interactions, spring animations

## One-liner
GSAP NumberTicker 컴포넌트, 4개 화면 마이크로 인터랙션, BottomSheet spring 전환

## What was done
- NumberTicker: GSAP 카운트업 애니메이션 컴포넌트 (ResultScreen 금액, CompletionScreen 카운터)
- OnboardingScreen: 플로팅 카드 부유, CTA 펄스 글로우, hero glow 호흡
- ScrapingScreen: 회전 글로우 링, 펄스 배경, SVG goldGradient, stagger 진입
- ResultScreen: spring stagger 카드 진입, 금액 glow, divider 그라디언트
- CompletionScreen: 체크마크 펄스 링, glassmorphism 리프랙션
- BottomSheet: CSS keyframes → GSAP fromTo 전환

## Outcome
모든 화면에 목적 있는 마이크로 인터랙션 적용, prefers-reduced-motion 가드 전체 적용
