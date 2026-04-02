import { useEffect, useRef, useCallback, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import type { Stock } from '../../types';

type BottomSheetProps = {
  stock: Stock | null;
  points: number;
  onConfirm: (stockName: string) => void;
  onClose: () => void;
};

export function BottomSheet({ stock, points, onConfirm, onClose }: BottomSheetProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useGSAP(
    () => {
      if (!stock || !sheetRef.current || !overlayRef.current) return;

      // Overlay fade in
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: 'power2.out' }
      );

      // Sheet slide up with spring feel
      gsap.fromTo(
        sheetRef.current,
        { y: '100%' },
        {
          y: '0%',
          duration: 0.45,
          ease: 'power3.out',
        }
      );
    },
    { scope: overlayRef, dependencies: [stock] }
  );

  useEffect(() => {
    if (!stock) return;

    setIsSubmitting(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();

      // Focus trap within the sheet
      if (e.key === 'Tab' && sheetRef.current) {
        const focusable = sheetRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    // Auto-focus CTA after entrance animation
    const timer = setTimeout(() => ctaRef.current?.focus(), 500);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [stock, onClose]);

  const handleConfirm = useCallback(() => {
    if (!stock || isSubmitting) return;
    setIsSubmitting(true);
    onConfirm(stock.name);
  }, [stock, isSubmitting, onConfirm]);

  if (!stock) return null;

  const formattedPoints = points.toLocaleString('ko-KR');

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-end"
      style={{ background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', overscrollBehavior: 'contain' }}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="사전예약 확인"
    >
      <div
        ref={sheetRef}
        className="w-full"
        style={{
          background: 'rgba(30, 41, 59, 0.95)',
          backdropFilter: 'blur(16px)',
          borderRadius: '24px 24px 0 0',
          boxShadow: '0 -8px 32px rgba(0, 0, 0, 0.5)',
          paddingBottom: 'calc(24px + env(safe-area-inset-bottom))',
          transform: 'translateY(100%)',
        }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-10 h-1 rounded-full bg-slate-600" />
        </div>

        <div className="px-5 pt-2 pb-2">
          <h2 className="text-slate-50 text-xl font-bold mb-1">
            {stock.name}으로 투자 시작하기
          </h2>
          <p className="text-slate-400 text-sm mb-6">
            서비스 출시 시 가장 먼저 알려드릴게요
          </p>

          {/* Summary card */}
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 mb-6">
            <div className="flex justify-between items-center mb-3">
              <span className="text-slate-400 text-sm">선택 종목</span>
              <span className="text-slate-50 text-sm font-semibold">
                {stock.name} ({stock.ticker})
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">투자 예정 포인트</span>
              <span className="text-amber-400 text-sm font-bold tabular-nums">
                {formattedPoints}P
              </span>
            </div>
          </div>

          {/* CTA */}
          <button
            ref={ctaRef}
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="w-full h-14 rounded-xl text-white font-bold text-base active:scale-[0.98] transition-transform duration-150 disabled:opacity-60"
            style={{
              background: '#8B5CF6',
              boxShadow: '0 4px 24px rgba(139,92,246,0.4)',
              minHeight: '56px',
            }}
          >
            {isSubmitting ? '처리 중\u2026' : '알림 받기'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full mt-3 h-11 text-slate-400 text-sm active:text-slate-300 transition-colors duration-150"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
}
