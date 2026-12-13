import { useState, type SyntheticEvent } from 'react';
import type { Units } from '../../types/weather';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
  isLoading: boolean;
}

export function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedCity = city.trim();

    if (!trimmedCity || isLoading) {
      return;
    }

    onSearch(trimmedCity, units);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="city">City</label>
      <input
        id="city"
        name="city"
        type="search"
        value={city}
        onChange={(event) => setCity(event.target.value)}
        placeholder="Enter a city name"
        required
      />

      <label htmlFor="units">Units</label>
      <select
        id="units"
        name="units"
        value={units}
        onChange={(event) => setUnits(event.target.value as Units)}
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>

      <button type="submit" disabled={isLoading || !city.trim()}>
        {isLoading ? 'Searching...' : 'Search'}
      </button>
    </form>
  );
}
