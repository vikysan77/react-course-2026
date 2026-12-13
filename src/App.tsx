import { SearchBar } from './components/SearchBar/SearchBar';
import { WeatherCard } from './components/WeatherCard/WeatherCard';
import { useWeatherSearch } from './hooks/useWeatherSearch';

export function App() {
  const { status, result, error, search } = useWeatherSearch();

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <section aria-labelledby="search-heading">
        <h2 id="search-heading">Search for a city</h2>
        <SearchBar isLoading={status === 'loading'} onSearch={search} />
      </section>

      <section aria-labelledby="results-heading">
        <h2 id="results-heading">Weather</h2>
        <WeatherCard status={status} result={result} error={error} />
      </section>
    </main>
  );
}
