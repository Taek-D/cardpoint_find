import { useRef, useState, useEffect } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import pointService from '../services/pointService';
import { ProgressBar } from '../components/ui/ProgressBar';

type Props = {
  onComplete: (points: number) => void;
};

type CardStatus = 'pending' | 'scanning' | 'done';

export default function ScrapingScreen({ onComplete }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [currentCompany, setCurrentCompany] = useState('');
  const [cardStatuses, setCardStatuses] = useState<Map<string, CardStatus>>(
    () => {
      const map = new Map<string, CardStatus>();
      for (const c of pointService.getCardCompanies()) {
        map.set(c, 'pending');
      }
      return map;
    }
  );

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      // Entrance animations
      const tl = gsap.timeline();
      tl.from('.scan-ring', {
        scale: 0.8,
        opacity: 0,
        duration: 0.6,
        ease: 'back.out(1.5)',
      });
      tl.from(
        '.scan-title',
        { y: 20, opacity: 0, duration: 0.5 },
        '-=0.2'
      );
      tl.from(
        '.scan-progress',
        { y: 15, opacity: 0, duration: 0.4 },
        '-=0.2'
      );
      tl.from('.card-status-item', {
        x: -20,
        opacity: 0,
        duration: 0.3,
        stagger: 0.05,
        ease: 'power2.out',
      });

      if (prefersReduced) return;

      // Rotating glow ring around progress circle
      gsap.to('.scan-glow-ring', {
        rotation: 360,
        duration: 3,
        ease: 'none',
        repeat: -1,
      });

      // Subtle pulse on the ring
      gsap.to('.scan-ring-pulse', {
        scale: 1.08,
        opacity: 0.15,
        duration: 1.5,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    },
    { scope: containerRef }
  );

  useEffect(() => {
    let cancelled = false;

    pointService
      .simulateScraping((prog, company) => {
        if (cancelled) return;
        setProgress(prog);
        setCurrentCompany(company);
        setCardStatuses((prev) => {
          const next = new Map(prev);
          for (const [key, val] of next) {
            if (val === 'scanning') next.set(key, 'done');
          }
          next.set(company, 'scanning');
          return next;
        });
      })
      .then((points) => {
        if (cancelled) return;
        setCardStatuses((prev) => {
          const next = new Map(prev);
          for (const [key, val] of next) {
            if (val === 'scanning') next.set(key, 'done');
          }
          return next;
        });
        setTimeout(() => {
          if (!cancelled) onComplete(points);
        }, 500);
      });

    return () => {
      cancelled = true;
    };
  }, [onComplete]);

  const companies = pointService.getCardCompanies();
  const circumference = 2 * Math.PI * 56;

  return (
    <div
      ref={containerRef}
      className="min-h-dvh flex flex-col items-center justify-center px-5"
      style={{ background: '#0F172A' }}
    >
      {/* Circular progress ring */}
      <div className="scan-ring relative w-32 h-32 mb-8">
        {/* Pulse ring behind */}
        <div
          className="scan-ring-pulse absolute inset-[-8px] rounded-full opacity-20"
          style={{
            background:
              'radial-gradient(circle, rgba(245,158,11,0.3) 0%, transparent 70%)',
          }}
        />

        {/* Rotating glow accent */}
        <div
          className="scan-glow-ring absolute inset-[-4px] rounded-full"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0%, #F59E0B 20%, transparent 40%)',
            opacity: 0.3,
            filter: 'blur(4px)',
          }}
        />

        <svg className="w-full h-full -rotate-90 relative z-10" viewBox="0 0 128 128">
          <circle
            cx="64"
            cy="64"
            r="56"
            fill="none"
            stroke="#1E293B"
            strokeWidth="8"
          />
          <circle
            cx="64"
            cy="64"
            r="56"
            fill="none"
            stroke="url(#goldGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={`${circumference * (1 - progress / 100)}`}
            className="transition-[stroke-dashoffset] duration-300"
          />
          <defs>
            <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="50%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
          </defs>
        </svg>
        <span
          className="absolute inset-0 flex items-center justify-center text-3xl font-bold tabular-nums z-10"
          style={{ color: '#F59E0B' }}
        >
          {progress}%
        </span>
      </div>

      {/* Current company */}
      <p className="scan-title text-xl font-semibold text-slate-50 mb-2" aria-live="polite">
        {currentCompany ? `${currentCompany} 조회 중\u2026` : '준비 중\u2026'}
      </p>

      {/* Progress bar */}
      <div className="scan-progress w-full max-w-xs mb-8">
        <ProgressBar progress={progress} />
      </div>

      {/* Card company status list */}
      <div className="w-full max-w-xs space-y-2">
        {companies.map((company) => {
          const status = cardStatuses.get(company) ?? 'pending';
          return (
            <div
              key={company}
              className="card-status-item flex items-center gap-3 text-sm"
            >
              {status === 'done' && (
                <svg
                  className="w-4 h-4 flex-shrink-0"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <circle cx="8" cy="8" r="8" fill="#10B981" fillOpacity="0.15" />
                  <path
                    d="M5 8.5l2 2 4-4"
                    stroke="#10B981"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {status === 'scanning' && (
                <span
                  className="w-4 h-4 flex-shrink-0 flex items-center justify-center"
                >
                  <span
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ background: '#F59E0B', boxShadow: '0 0 8px rgba(245,158,11,0.5)' }}
                  />
                </span>
              )}
              {status === 'pending' && (
                <span className="w-4 h-4 flex-shrink-0 flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-slate-600" />
                </span>
              )}
              <span
                className={`transition-colors duration-200 ${
                  status === 'done'
                    ? 'text-emerald-400'
                    : status === 'scanning'
                      ? 'text-amber-400 font-medium'
                      : 'text-slate-600'
                }`}
              >
                {company}
                {status === 'scanning' && ' 조회 중\u2026'}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-8 text-sm text-slate-500">포인트를 찾고 있어요</p>
    </div>
  );
}
