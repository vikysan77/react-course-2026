import type { SearchWeatherResult, Status } from '../../types/weather';
import { formatTemperature, getWeatherDescription } from '../../utils/weatherFormat';

interface WeatherCardProps {
  status: Status;
  result: SearchWeatherResult | null;
  error: string | null;
  onSave: (result: SearchWeatherResult) => void;
  isSaved: boolean;
}

export function WeatherCard({ status, result, error, onSave, isSaved }: WeatherCardProps) {
  if (status === 'loading') {
    return <output aria-live="polite">Loading weather...</output>;
  }

  if (status === 'error' && error) {
    return <div role="alert">{error}</div>;
  }

  if (status === 'success' && result) {
    const temperature = formatTemperature(result.weather.tempC, result.units);
    const description = getWeatherDescription(result.weather.code);
    const updatedAt = new Date(result.weather.fetchedAt).toLocaleTimeString();

    return (
      <article>
        <h3>{result.name}</h3>
        <p>{temperature}</p>
        <p>{description}</p>
        <p>Updated at: {updatedAt}</p>
        <button type="button" onClick={() => onSave(result)}>
          {isSaved ? 'Update saved location' : 'Save location'}
        </button>
      </article>
    );
  }

  return <p>Search for a city to see its current weather.</p>;
}
