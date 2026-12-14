import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import type { SavedLocation } from '../../types/weather';
import { SavedLocations } from './SavedLocations';

const sampleLocations: SavedLocation[] = [
  {
    id: '1',
    name: 'London, United Kingdom',
    latitude: 51.5,
    longitude: -0.12,
    units: 'metric',
    weather: { tempC: 15, code: 3, fetchedAt: Date.now() },
    status: 'success',
  },
  {
    id: '2',
    name: 'New York, United States',
    latitude: 40.71,
    longitude: -74.0,
    units: 'imperial',
    weather: { tempC: 20, code: 0, fetchedAt: Date.now() },
    status: 'error',
    error: 'Failed to load weather data.',
  },
];

test('renders empty message when there are no saved locations', () => {
  render(<SavedLocations locations={[]} onRefetch={vi.fn()} onRemove={vi.fn()} />);

  expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
});

test('renders each location in its own units and handles refetch/remove', () => {
  const onRefetch = vi.fn();
  const onRemove = vi.fn();

  render(<SavedLocations locations={sampleLocations} onRefetch={onRefetch} onRemove={onRemove} />);

  expect(screen.getByText('15°C')).toBeInTheDocument();
  expect(screen.getByText('68°F')).toBeInTheDocument();
  expect(screen.getByRole('alert')).toHaveTextContent('Failed to load weather data.');

  fireEvent.click(screen.getAllByRole('button', { name: 'Refetch' })[0]);
  expect(onRefetch).toHaveBeenCalledWith('1');

  fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[1]);
  expect(onRemove).toHaveBeenCalledWith('2');
});

test('shows loading indicator and disables refetch button when item is loading', () => {
  const loadingItem: SavedLocation = {
    ...sampleLocations[0],
    status: 'loading',
  };

  render(<SavedLocations locations={[loadingItem]} onRefetch={vi.fn()} onRemove={vi.fn()} />);

  expect(screen.getByRole('status')).toHaveTextContent('Updating weather...');
  expect(screen.getByRole('button', { name: 'Refreshing...' })).toBeDisabled();
});
