import { SearchBar } from './components/SearchBar/SearchBar';

export function App() {
  return (
    <main>
      <h1>Weather Dashboard</h1>

      <section aria-labelledby="search-heading">
        <h2 id="search-heading">Search for a city</h2>
        <SearchBar
          isLoading={false}
          onSearch={(city, units) => {
            console.log('Search requested:', { city, units });
          }}
        />
      </section>

      <section aria-labelledby="results-heading">
        <h2 id="results-heading">Weather</h2>
        <p>Search for a city to see its current weather.</p>
      </section>
    </main>
  );
}
