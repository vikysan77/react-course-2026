import type { SavedLocation } from '../../types/weather';
import { formatTemperature, getWeatherDescription } from '../../utils/weatherFormat';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocationItem({ location, onRefetch, onRemove }: SavedLocationItemProps) {
  const isLoading = location.status === 'loading';

  return (
    <li>
      <h3>{location.name}</h3>

      {isLoading && <output aria-live="polite">Updating weather...</output>}

      {location.status === 'error' && location.error && <div role="alert">{location.error}</div>}

      {location.weather && (
        <div>
          <p>{formatTemperature(location.weather.tempC, location.units)}</p>
          <p>{getWeatherDescription(location.weather.code)}</p>
          <p>Updated at: {new Date(location.weather.fetchedAt).toLocaleTimeString()}</p>
        </div>
      )}

      <div>
        <button type="button" disabled={isLoading} onClick={() => onRefetch(location.id)}>
          {isLoading ? 'Refreshing...' : 'Refetch'}
        </button>
        <button type="button" onClick={() => onRemove(location.id)}>
          Remove
        </button>
      </div>
    </li>
  );
}
