import { useAppFlow } from './hooks/useAppFlow';
import OnboardingScreen from './views/OnboardingScreen';
import ScrapingScreen from './views/ScrapingScreen';
import ResultScreen from './views/ResultScreen';
import CompletionScreen from './views/CompletionScreen';

export default function App() {
  const flow = useAppFlow();

  switch (flow.currentStep) {
    case 'onboarding':
      return <OnboardingScreen onStart={flow.startScraping} />;
    case 'scraping':
      return <ScrapingScreen onComplete={flow.onScrapingComplete} />;
    case 'result':
      return (
        <ResultScreen
          points={flow.points}
          onReserve={flow.submitReservation}
        />
      );
    case 'completion':
      return <CompletionScreen />;
  }
}
