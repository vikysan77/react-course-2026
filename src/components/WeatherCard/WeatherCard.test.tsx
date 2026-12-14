import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import type { SearchWeatherResult } from '../../types/weather';
import { WeatherCard } from './WeatherCard';

const mockResult: SearchWeatherResult = {
  id: '1',
  name: 'London, United Kingdom',
  latitude: 51.5,
  longitude: -0.12,
  units: 'metric',
  weather: { tempC: 18, code: 0, fetchedAt: Date.now() },
};

test('renders prompt text in idle state', () => {
  render(<WeatherCard status="idle" result={null} error={null} onSave={vi.fn()} isSaved={false} />);

  expect(screen.getByText('Search for a city to see its current weather.')).toBeInTheDocument();
});

test('renders loading indicator in loading state', () => {
  render(
    <WeatherCard status="loading" result={null} error={null} onSave={vi.fn()} isSaved={false} />,
  );

  expect(screen.getByRole('status')).toHaveTextContent('Loading weather...');
});

test('renders error alert in error state', () => {
  render(
    <WeatherCard
      status="error"
      result={null}
      error='City "Nowhere" was not found.'
      onSave={vi.fn()}
      isSaved={false}
    />,
  );

  expect(screen.getByRole('alert')).toHaveTextContent('City "Nowhere" was not found.');
});

test('renders weather details and calls onSave on click', () => {
  const onSave = vi.fn();
  render(
    <WeatherCard
      status="success"
      result={mockResult}
      error={null}
      onSave={onSave}
      isSaved={false}
    />,
  );

  expect(screen.getByText('London, United Kingdom')).toBeInTheDocument();
  expect(screen.getByText('18°C')).toBeInTheDocument();
  expect(screen.getByText('Clear sky')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Save location' }));
  expect(onSave).toHaveBeenCalledWith(mockResult);
});

test('shows update button label when location is already saved', () => {
  render(
    <WeatherCard
      status="success"
      result={mockResult}
      error={null}
      onSave={vi.fn()}
      isSaved={true}
    />,
  );

  expect(screen.getByRole('button', { name: 'Update saved location' })).toBeInTheDocument();
});
