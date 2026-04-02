import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { STOCKS } from '../constants/stocks';
import { StockCard } from '../components/ui/StockCard';
import { BottomSheet } from '../components/ui/BottomSheet';
import { NumberTicker } from '../components/ui/NumberTicker';
import type { Stock } from '../types';

type Props = {
  points: number;
  onReserve: (stockName: string) => void;
};

export default function ResultScreen({ points, onReserve }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);

  useGSAP(
    () => {
      const tl = gsap.timeline();

      // Label entrance
      tl.from('.result-label', {
        y: 20,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
      });

      // Amount container entrance (NumberTicker handles its own counting)
      tl.from(
        '.result-amount',
        {
          y: 30,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
        },
        '-=0.3'
      );

      // Gold glow shimmer behind the amount
      tl.from(
        '.result-glow',
        {
          opacity: 0,
          scale: 0.5,
          duration: 0.8,
          ease: 'power2.out',
        },
        '-=0.5'
      );

      // Divider sweep from left
      tl.from(
        '.result-divider',
        {
          scaleX: 0,
          duration: 0.5,
          ease: 'power3.out',
        },
        '-=0.3'
      );

      // Section title
      tl.from(
        '.result-section-title',
        {
          y: 20,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.out',
        },
        '-=0.2'
      );

      // Stock cards stagger — spring feel
      tl.from('.stock-card-item', {
        y: 40,
        opacity: 0,
        scale: 0.95,
        duration: 0.5,
        stagger: 0.08,
        ease: 'back.out(1.4)',
      });

      // Bottom hint fade in
      tl.from(
        '.result-bottom-hint',
        {
          y: 20,
          opacity: 0,
          duration: 0.4,
          ease: 'power2.out',
        },
        '-=0.2'
      );
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="min-h-dvh px-5 pt-12 pb-28"
      style={{ background: '#0F172A' }}
    >
      {/* Points display */}
      <p className="result-label text-sm text-slate-400 mb-2">찾은 포인트</p>
      <div className="result-amount relative mb-2">
        {/* Glow behind amount */}
        <div
          className="result-glow absolute -inset-x-8 -inset-y-4 rounded-2xl pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(245,158,11,0.12) 0%, transparent 70%)',
          }}
        />
        <NumberTicker
          value={points}
          suffix="원"
          className="relative text-4xl font-bold"
          style={{
            background:
              'linear-gradient(135deg, #F59E0B 0%, #FBBF24 50%, #F97316 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 24px rgba(245, 158, 11, 0.3))',
          }}
        />
      </div>

      {/* Divider */}
      <div
        className="result-divider h-px my-8 origin-left"
        style={{
          background:
            'linear-gradient(90deg, #F59E0B 0%, #334155 40%, #334155 100%)',
        }}
      />

      {/* Investment section */}
      <h2 className="result-section-title text-xl font-bold text-slate-50 mb-5">
        이 포인트로 투자하기
      </h2>

      <div className="grid grid-cols-2 gap-3">
        {STOCKS.map((stock, index) => (
          <div
            key={stock.ticker}
            className={`stock-card-item ${
              STOCKS.length % 2 !== 0 && index === STOCKS.length - 1
                ? 'col-span-2'
                : ''
            }`}
          >
            <StockCard stock={stock} onClick={setSelectedStock} />
          </div>
        ))}
      </div>

      {/* Bottom hint */}
      <div
        className="result-bottom-hint fixed bottom-0 left-0 right-0 py-4 text-center text-sm text-slate-500 border-t"
        style={{
          background: 'rgba(15, 23, 42, 0.9)',
          backdropFilter: 'blur(8px)',
          borderColor: '#334155',
          paddingBottom: 'calc(16px + env(safe-area-inset-bottom))',
        }}
      >
        종목을 선택하면 사전예약할 수 있어요
      </div>

      {/* Bottom Sheet */}
      <BottomSheet
        stock={selectedStock}
        points={points}
        onConfirm={onReserve}
        onClose={() => setSelectedStock(null)}
      />
    </div>
  );
}
