import { useRef, useEffect } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import reservationService from '../services/reservationService';
import { NumberTicker } from '../components/ui/NumberTicker';

export default function CompletionScreen() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reservation = reservationService.getReservation();

  const formattedPoints = reservation
    ? reservation.points.toLocaleString('ko-KR')
    : '0';
  const formattedDate = reservation
    ? new Date(reservation.date).toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
    : '';

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      const tl = gsap.timeline();

      // Checkmark entrance with spring
      tl.from('.check-circle', {
        scale: 0,
        opacity: 0,
        duration: 0.7,
        ease: 'back.out(2)',
      });

      tl.from(
        '.complete-title',
        { y: 20, opacity: 0, duration: 0.5, ease: 'power2.out' },
        '-=0.2'
      );
      tl.from(
        '.complete-subtitle',
        { y: 15, opacity: 0, duration: 0.4, ease: 'power2.out' },
        '-=0.2'
      );

      // Info card with glassmorphism entrance
      tl.from(
        '.info-card',
        {
          y: 30,
          opacity: 0,
          scale: 0.97,
          duration: 0.6,
          ease: 'power2.out',
        },
        '-=0.1'
      );

      // Info rows stagger
      tl.from('.info-row', {
        x: -15,
        opacity: 0,
        duration: 0.3,
        stagger: 0.08,
        ease: 'power2.out',
      });

      tl.from(
        '.counter-text',
        { y: 10, opacity: 0, duration: 0.4, ease: 'power2.out' },
        '-=0.1'
      );

      if (prefersReduced) return;

      // Pulse ring around checkmark
      gsap.to('.check-pulse', {
        scale: 1.4,
        opacity: 0,
        duration: 1.8,
        ease: 'power1.out',
        repeat: -1,
        delay: 0.8,
      });
    },
    { scope: containerRef }
  );

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const timer = setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.35 },
        colors: ['#F59E0B', '#FBBF24', '#8B5CF6', '#A78BFA', '#10B981'],
        ticks: 250,
        disableForReducedMotion: true,
      });
    }, 700);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      ref={containerRef}
      className="min-h-dvh flex flex-col items-center justify-center px-5 pb-safe"
      style={{ background: '#0F172A' }}
    >
      {/* Success checkmark with pulse ring */}
      <div className="relative mb-6">
        <div
          className="check-pulse absolute inset-0 w-20 h-20 rounded-full"
          style={{ background: 'rgba(16, 185, 129, 0.3)' }}
        />
        <div
          className="check-circle relative w-20 h-20 rounded-full flex items-center justify-center"
          style={{
            background: '#10B981',
            boxShadow: '0 0 32px rgba(16, 185, 129, 0.4)',
          }}
        >
          <svg
            className="w-10 h-10 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
      </div>

      <h1 className="complete-title text-2xl font-bold text-slate-50 mb-2">
        사전예약 완료!
      </h1>
      <p className="complete-subtitle text-base text-slate-400 text-center mb-8 leading-relaxed">
        서비스가 출시되면
        <br />
        가장 먼저 알려드릴게요
      </p>

      {/* Info card with glassmorphism refraction border */}
      <div
        className="info-card w-full max-w-sm rounded-2xl p-5"
        style={{
          background: 'rgba(30, 41, 59, 0.85)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(248, 250, 252, 0.08)',
          boxShadow:
            '0 4px 24px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        }}
      >
        <div className="info-row flex justify-between items-center py-3">
          <span className="text-sm text-slate-400">예약 종목</span>
          <span className="text-sm font-semibold text-slate-50">
            {reservation?.stockName ?? '-'}
          </span>
        </div>
        <div
          className="h-px"
          style={{ background: 'rgba(51, 65, 85, 0.6)' }}
        />
        <div className="info-row flex justify-between items-center py-3">
          <span className="text-sm text-slate-400">포인트</span>
          <span
            className="text-sm font-bold tabular-nums"
            style={{ color: '#F59E0B' }}
          >
            {formattedPoints}원
          </span>
        </div>
        <div
          className="h-px"
          style={{ background: 'rgba(51, 65, 85, 0.6)' }}
        />
        <div className="info-row flex justify-between items-center py-3">
          <span className="text-sm text-slate-400">예약일</span>
          <span className="text-sm text-slate-50">{formattedDate}</span>
        </div>
      </div>

      {/* Counter with number ticker */}
      <p className="counter-text mt-6 text-sm text-slate-500">
        현재{' '}
        <NumberTicker
          value={1247}
          suffix=""
          className="text-sm font-semibold"
          style={{ color: '#F59E0B' }}
        />
        명이 사전예약했어요
      </p>
    </div>
  );
}
