# Views (Screen Components)

- 화면 렌더링만 담당 — 비즈니스 로직/스토리지 직접 접근 금지
- useAppFlow에서 받은 props(goTo, data)만 사용
- GSAP 애니메이션은 반드시 useGSAP({ scope: containerRef }) 사용
- 각 Screen은 자신의 표시 여부를 관리하지 않음 — App.tsx의 step switch가 결정
- 파일명: PascalCase + Screen 접미사 (OnboardingScreen.tsx)
