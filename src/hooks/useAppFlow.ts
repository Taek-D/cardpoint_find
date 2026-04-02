import { useState, useCallback } from 'react';
import type { AppStep } from '../types';
import reservationService from '../services/reservationService';
import storageService, { STORAGE_KEYS } from '../services/storageService';

function resolveInitialStep(): AppStep {
  // 유스케이스 1: 예약 완료 유저 → completion 직행
  if (reservationService.isReserved()) {
    return 'completion';
  }

  // 유스케이스 2: 이탈 후 재방문 (금액 있음) → result (기존 금액 복원)
  const storedPoints = storageService.get(STORAGE_KEYS.POINTS);
  if (storedPoints !== null) {
    const parsed = parseInt(storedPoints, 10);
    if (!isNaN(parsed) && parsed > 0) {
      return 'result';
    }
  }

  // 유스케이스 3: 신규 유저 → onboarding
  return 'onboarding';
}

export function useAppFlow() {
  const [currentStep, setCurrentStep] = useState<AppStep>(resolveInitialStep);
  const [points, setPoints] = useState<number>(() => {
    const stored = storageService.get(STORAGE_KEYS.POINTS);
    if (stored !== null) {
      const parsed = parseInt(stored, 10);
      if (!isNaN(parsed)) return parsed;
    }
    return 0;
  });
  const [selectedStock, setSelectedStock] = useState<string>(() => {
    return storageService.get(STORAGE_KEYS.SELECTED_STOCK) ?? '';
  });
  const [isReserved, setIsReserved] = useState<boolean>(
    () => reservationService.isReserved()
  );

  const goTo = useCallback((step: AppStep) => {
    setCurrentStep(step);
  }, []);

  const startScraping = useCallback(() => {
    goTo('scraping');
  }, [goTo]);

  const onScrapingComplete = useCallback((discoveredPoints: number) => {
    setPoints(discoveredPoints);
    goTo('result');
  }, [goTo]);

  const selectStock = useCallback((stockName: string) => {
    setSelectedStock(stockName);
  }, []);

  const submitReservation = useCallback(
    (stockName: string) => {
      reservationService.saveReservation(stockName, points);
      setSelectedStock(stockName);
      setIsReserved(true);
      goTo('completion');
    },
    [points, goTo]
  );

  return {
    currentStep,
    points,
    selectedStock,
    isReserved,
    goTo,
    startScraping,
    onScrapingComplete,
    selectStock,
    submitReservation,
  };
}
