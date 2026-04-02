const memoryFallback = new Map<string, string>();

export const STORAGE_KEYS = {
  POINTS: 'cardpoint_points',
  PRE_ORDERED: 'cardpoint_preordered',
  SELECTED_STOCK: 'cardpoint_selected_stock',
  RESERVATION_DATE: 'cardpoint_reservation_date',
} as const;

function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__storage_test__';
    localStorage.setItem(testKey, '1');
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

const useLocalStorage = isLocalStorageAvailable();

const storageService = {
  get(key: string): string | null {
    try {
      if (useLocalStorage) {
        return localStorage.getItem(key);
      }
      return memoryFallback.get(key) ?? null;
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  },

  set(key: string, value: string): void {
    try {
      if (useLocalStorage) {
        localStorage.setItem(key, value);
      } else {
        memoryFallback.set(key, value);
      }
    } catch {
      memoryFallback.set(key, value);
    }
  },

  remove(key: string): void {
    try {
      if (useLocalStorage) {
        localStorage.removeItem(key);
      }
      memoryFallback.delete(key);
    } catch {
      memoryFallback.delete(key);
    }
  },
};

export default storageService;
