import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

type NumberTickerProps = {
  value: number;
  suffix?: string;
  className?: string;
  style?: React.CSSProperties;
};

export function NumberTicker({
  value,
  suffix = '',
  className = '',
  style,
}: NumberTickerProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (!numberRef.current) return;

      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      const target = { val: 0 };

      gsap.to(target, {
        val: value,
        duration: prefersReduced ? 0.1 : 1.5,
        ease: 'power2.out',
        onUpdate: () => {
          if (numberRef.current) {
            numberRef.current.textContent =
              Math.round(target.val).toLocaleString('ko-KR') + suffix;
          }
        },
      });
    },
    { scope: containerRef, dependencies: [value, suffix] }
  );

  return (
    <span ref={containerRef} className={className} style={style}>
      <span ref={numberRef} className="tabular-nums">
        0{suffix}
      </span>
    </span>
  );
}
