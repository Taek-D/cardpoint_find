import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

type Props = {
  onStart: () => void;
};

export default function OnboardingScreen({ onStart }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      // Hero content entrance
      const tl = gsap.timeline();
      tl.from('.hero-title', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.out',
      });
      tl.from(
        '.hero-subtitle',
        { y: 20, opacity: 0, duration: 0.6, ease: 'power2.out' },
        '-=0.4'
      );
      tl.from(
        '.hero-cta',
        { y: 20, opacity: 0, duration: 0.6, ease: 'power2.out' },
        '-=0.3'
      );

      if (prefersReduced) return;

      // Floating card gentle hover animations
      gsap.to('.float-card-1', {
        y: -8,
        rotation: -14,
        duration: 2.5,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
      gsap.to('.float-card-2', {
        y: 10,
        rotation: 10,
        duration: 3,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 0.5,
      });
      gsap.to('.float-card-3', {
        y: -6,
        rotation: 18,
        duration: 2.8,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 1,
      });

      // Gold glow breathing effect
      gsap.to('.hero-glow', {
        opacity: 0.3,
        scale: 1.1,
        duration: 3,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });

      // CTA button subtle pulse glow
      gsap.to('.hero-cta', {
        boxShadow: '0 4px 32px rgba(139,92,246,0.6)',
        duration: 1.5,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 1,
      });
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="min-h-dvh flex flex-col justify-between px-5 pb-safe relative overflow-hidden"
      style={{ background: '#0F172A' }}
    >
      {/* Gold glow background effect */}
      <div
        className="hero-glow absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, #F59E0B 0%, #FBBF24 40%, transparent 70%)',
        }}
      />

      {/* Floating card decorations */}
      <div className="flex-1 flex items-center justify-center relative" aria-hidden="true">
        <div
          className="float-card-1 absolute top-16 left-8 w-16 h-10 rounded-lg rotate-[-12deg] opacity-30"
          style={{
            background: 'linear-gradient(135deg, #F59E0B, #FBBF24)',
            boxShadow: '0 4px 24px rgba(245,158,11,0.3)',
          }}
        />
        <div
          className="float-card-2 absolute top-24 right-10 w-20 h-12 rounded-lg rotate-[8deg] opacity-20"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6, #A78BFA)',
            boxShadow: '0 4px 24px rgba(139,92,246,0.3)',
          }}
        />
        <div
          className="float-card-3 absolute bottom-32 left-12 w-14 h-9 rounded-lg rotate-[15deg] opacity-25"
          style={{
            background: 'linear-gradient(135deg, #FBBF24, #F97316)',
            boxShadow: '0 4px 24px rgba(251,191,36,0.3)',
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 pb-12">
        <h1 className="hero-title text-3xl font-bold leading-tight text-slate-50 mb-4">
          숨어 있는 내 카드 포인트,
          <br />
          지금 찾아보세요
        </h1>
        <p className="hero-subtitle text-base text-slate-400 mb-10 leading-relaxed">
          흩어져 있는 카드 포인트를 한번에 조회하고
          <br />
          바로 투자까지
        </p>
        <button
          onClick={onStart}
          className="hero-cta w-full h-14 rounded-xl text-lg font-bold text-white transition-transform active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
          style={{
            background: '#8B5CF6',
            boxShadow: '0 4px 24px rgba(139,92,246,0.4)',
          }}
        >
          내 포인트 찾기 →
        </button>
      </div>
    </div>
  );
}
