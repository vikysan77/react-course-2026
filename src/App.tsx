import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import { WeatherDashboard } from './components/WeatherDashboard/WeatherDashboard';

export function App() {
  return (
    <ErrorBoundary>
      <WeatherDashboard />
    </ErrorBoundary>
  );
}
