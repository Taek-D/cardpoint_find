import storageService, { STORAGE_KEYS } from './storageService';

const CARD_COMPANIES = [
  '신한카드',
  'KB국민카드',
  '삼성카드',
  '현대카드',
  '롯데카드',
  'BC카드',
  '하나카드',
  '우리카드',
];

function generateRandomPoints(): number {
  return Math.floor(Math.random() * (50000 - 10000 + 1)) + 10000;
}

const pointService = {
  generatePoints(): number {
    const stored = storageService.get(STORAGE_KEYS.POINTS);
    if (stored !== null) {
      const parsed = parseInt(stored, 10);
      if (!isNaN(parsed)) return parsed;
    }
    const points = generateRandomPoints();
    storageService.set(STORAGE_KEYS.POINTS, String(points));
    return points;
  },

  async simulateScraping(
    onProgress: (progress: number, cardCompany: string) => void
  ): Promise<number> {
    const totalDuration = 3000;
    const steps = CARD_COMPANIES.length;
    const stepDuration = totalDuration / steps;

    for (let i = 0; i < steps; i++) {
      const company = CARD_COMPANIES[i] ?? '';
      const progress = Math.round(((i + 1) / steps) * 100);
      onProgress(progress, company);
      await new Promise<void>((resolve) => setTimeout(resolve, stepDuration));
    }

    return this.generatePoints();
  },

  getCardCompanies(): string[] {
    return CARD_COMPANIES;
  },
};

export default pointService;
