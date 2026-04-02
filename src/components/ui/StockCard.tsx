import type { Stock } from '../../types';

type StockCardProps = {
  stock: Stock;
  onClick: (stock: Stock) => void;
};

export function StockCard({ stock, onClick }: StockCardProps) {
  return (
    <button
      type="button"
      onClick={() => onClick(stock)}
      className="w-full text-left bg-slate-800 border border-slate-700 rounded-2xl p-4 flex flex-col gap-2 active:scale-95 transition-transform duration-150 min-h-[88px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 min-w-0"
      style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.3)' }}
      aria-label={`${stock.name} ${stock.ticker} ${stock.change} 선택`}
    >
      <div className="flex items-center justify-between">
        <span className="text-slate-50 font-semibold text-sm leading-tight truncate">
          {stock.name}
        </span>
        <span
          className={`text-xs font-semibold tabular-nums ${
            stock.positive ? 'text-emerald-400' : 'text-red-400'
          }`}
        >
          {stock.change}
        </span>
      </div>
      <span className="text-slate-400 text-xs">{stock.ticker}</span>
    </button>
  );
}
