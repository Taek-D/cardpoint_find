import storageService, { STORAGE_KEYS } from './storageService';

export type Reservation = {
  stockName: string;
  points: number;
  date: string;
};

const reservationService = {
  saveReservation(stockName: string, points: number): void {
    storageService.set(STORAGE_KEYS.PRE_ORDERED, 'true');
    storageService.set(STORAGE_KEYS.SELECTED_STOCK, stockName);
    storageService.set(STORAGE_KEYS.RESERVATION_DATE, new Date().toISOString());
    storageService.set(STORAGE_KEYS.POINTS, String(points));
  },

  isReserved(): boolean {
    return storageService.get(STORAGE_KEYS.PRE_ORDERED) === 'true';
  },

  getReservation(): Reservation | null {
    const stockName = storageService.get(STORAGE_KEYS.SELECTED_STOCK);
    const pointsStr = storageService.get(STORAGE_KEYS.POINTS);
    const date = storageService.get(STORAGE_KEYS.RESERVATION_DATE);

    if (!stockName || !pointsStr || !date) return null;

    const points = parseInt(pointsStr, 10);
    if (isNaN(points)) return null;

    return { stockName, points, date };
  },
};

export default reservationService;
