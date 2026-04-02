export type AppStep = 'onboarding' | 'scraping' | 'result' | 'completion';

export type Stock = {
  name: string;
  ticker: string;
  change: string;
  positive: boolean;
};
