import { useSavedLocations } from '../../hooks/useSavedLocations';
import { useWeatherSearch } from '../../hooks/useWeatherSearch';
import { ErrorTrigger } from '../ErrorTrigger/ErrorTrigger';
import { SavedLocations } from '../SavedLocations/SavedLocations';
import { SearchBar } from '../SearchBar/SearchBar';
import { WeatherCard } from '../WeatherCard/WeatherCard';

export function WeatherDashboard() {
  const { status, result, error, search } = useWeatherSearch();
  const { locations, addLocation, removeLocation, refetchLocation } = useSavedLocations();

  const isCurrentResultSaved = result
    ? locations.some((location) => location.id === result.id)
    : false;

  return (
    <main>
      <header>
        <h1>Weather Dashboard</h1>
        <ErrorTrigger />
      </header>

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
          onSave={addLocation}
          isSaved={isCurrentResultSaved}
        />
      </section>

      <section aria-labelledby="saved-heading">
        <h2 id="saved-heading">Saved Locations</h2>
        <SavedLocations
          locations={locations}
          onRefetch={refetchLocation}
          onRemove={removeLocation}
        />
      </section>
    </main>
  );
}
