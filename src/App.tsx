import { useReducer } from 'react';
import { SavedLocations } from './components/SavedLocations/SavedLocations';
import { SearchBar } from './components/SearchBar/SearchBar';
import { WeatherCard } from './components/WeatherCard/WeatherCard';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { savedLocationsReducer } from './state/savedLocationsReducer';
import type { SearchWeatherResult } from './types/weather';

export function App() {
  const { status, result, error, search } = useWeatherSearch();
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, []);

  const isCurrentResultSaved = result
    ? savedLocations.some((location) => location.id === result.id)
    : false;

  function handleSave(location: SearchWeatherResult) {
    dispatch({ type: 'ADD', payload: location });
  }

  function handleRemove(id: string) {
    dispatch({ type: 'REMOVE', payload: { id } });
  }

  function handleRefetch(id: string) {
    dispatch({ type: 'REFETCH_START', payload: { id } });
  }

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <section aria-labelledby="search-heading">
        <h2 id="search-heading">Search for a city</h2>
        <SearchBar isLoading={status === 'loading'} onSearch={search} />
      </section>
      <section aria-labelledby="results-heading">
        <h2 id="results-heading">Weather</h2>
        <WeatherCard
          status={status}
          result={result}
          error={error}
          onSave={handleSave}
          isSaved={isCurrentResultSaved}
        />
      </section>
      <section aria-labelledby="saved-heading">
        <h2 id="saved-heading">Saved Locations</h2>
        <SavedLocations
          locations={savedLocations}
          onRefetch={handleRefetch}
          onRemove={handleRemove}
        />
      </section>
    </main>
  );
}
