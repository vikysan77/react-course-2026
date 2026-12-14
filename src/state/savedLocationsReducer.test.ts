import { expect, test } from 'vitest';
import type { SavedLocation, SearchWeatherResult, WeatherData } from '../types/weather';
import { savedLocationsReducer } from './savedLocationsReducer';

const sampleSearchResult: SearchWeatherResult = {
  id: '2643743',
  name: 'London, United Kingdom',
  latitude: 51.5085,
  longitude: -0.1257,
  units: 'metric',
  weather: { tempC: 15, code: 3, fetchedAt: 1000 },
};

const sampleSavedLocation: SavedLocation = {
  ...sampleSearchResult,
  status: 'success',
};

test('ADD adds a new location to the beginning of the list', () => {
  const next = savedLocationsReducer([], {
    type: 'ADD',
    payload: sampleSearchResult,
  });

  expect(next).toHaveLength(1);
  expect(next[0]).toEqual(sampleSavedLocation);
});

test('ADD updates an existing location without creating a duplicate', () => {
  const updatedPayload: SearchWeatherResult = {
    ...sampleSearchResult,
    units: 'imperial',
    weather: { tempC: 20, code: 0, fetchedAt: 2000 },
  };

  const next = savedLocationsReducer([sampleSavedLocation], {
    type: 'ADD',
    payload: updatedPayload,
  });

  expect(next).toHaveLength(1);
  expect(next[0].units).toBe('imperial');
  expect(next[0].weather?.tempC).toBe(20);
  expect(next[0].status).toBe('success');
});

test('REMOVE deletes a location by id', () => {
  const next = savedLocationsReducer([sampleSavedLocation], {
    type: 'REMOVE',
    payload: { id: '2643743' },
  });

  expect(next).toEqual([]);
});

test('REFETCH_START sets target location to loading and clears error', () => {
  const withError: SavedLocation = {
    ...sampleSavedLocation,
    status: 'error',
    error: 'Network error',
  };

  const next = savedLocationsReducer([withError], {
    type: 'REFETCH_START',
    payload: { id: '2643743' },
  });

  expect(next[0].status).toBe('loading');
  expect(next[0].error).toBeUndefined();
});

test('REFETCH_SUCCESS updates weather and sets status to success', () => {
  const loadingItem: SavedLocation = {
    ...sampleSavedLocation,
    status: 'loading',
  };
  const newWeather: WeatherData = { tempC: 22, code: 1, fetchedAt: 3000 };

  const next = savedLocationsReducer([loadingItem], {
    type: 'REFETCH_SUCCESS',
    payload: { id: '2643743', weather: newWeather },
  });

  expect(next[0].status).toBe('success');
  expect(next[0].weather).toEqual(newWeather);
  expect(next[0].error).toBeUndefined();
});

test('REFETCH_ERROR sets error status and preserves cached weather', () => {
  const next = savedLocationsReducer([sampleSavedLocation], {
    type: 'REFETCH_ERROR',
    payload: { id: '2643743', error: 'Service unavailable' },
  });

  expect(next[0].status).toBe('error');
  expect(next[0].error).toBe('Service unavailable');
  expect(next[0].weather).toEqual(sampleSavedLocation.weather);
});
