import type { Stock } from '../types';

export const STOCKS: Stock[] = [
  {
    name: '애플',
    ticker: 'AAPL',
    change: '+1.24%',
    positive: true,
  },
  {
    name: '삼성전자',
    ticker: '005930',
    change: '-0.87%',
    positive: false,
  },
  {
    name: '테슬라',
    ticker: 'TSLA',
    change: '+3.52%',
    positive: true,
  },
  {
    name: '엔비디아',
    ticker: 'NVDA',
    change: '+2.18%',
    positive: true,
  },
  {
    name: '마이크로소프트',
    ticker: 'MSFT',
    change: '-0.43%',
    positive: false,
  },
];
