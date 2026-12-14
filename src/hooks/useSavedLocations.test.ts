import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { SavedLocation } from '../types/weather';
import { useSavedLocations } from './useSavedLocations';

const STORAGE_KEY = 'weather-dashboard-saved-locations';

const baseLocation: SavedLocation = {
  id: '1',
  name: 'London, United Kingdom',
  latitude: 51.5,
  longitude: -0.12,
  units: 'metric',
  weather: { tempC: 15, code: 3, fetchedAt: 1000 },
  status: 'success',
};

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('normalizes stale loading status from localStorage on mount', () => {
  const stored: SavedLocation[] = [
    { ...baseLocation, id: '1', status: 'loading' },
    { ...baseLocation, id: '2', weather: undefined, status: 'loading' },
  ];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

  const { result } = renderHook(() => useSavedLocations());

  expect(result.current.locations[0].status).toBe('success');
  expect(result.current.locations[1].status).toBe('idle');
});

test('sets error state when refetch fails', async () => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([baseLocation]));
  vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network down'));

  const { result } = renderHook(() => useSavedLocations());

  act(() => {
    result.current.refetchLocation('1');
  });

  await waitFor(() => {
    expect(result.current.locations[0].status).toBe('error');
  });
  expect(result.current.locations[0].error).toBe('Network down');
});

test('aborts in-flight refetch request when location is removed', () => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([baseLocation]));

  let capturedSignal: AbortSignal | undefined;
  vi.spyOn(globalThis, 'fetch').mockImplementationOnce((_input, init) => {
    capturedSignal = init?.signal ?? undefined;
    return new Promise(() => {});
  });

  const { result } = renderHook(() => useSavedLocations());

  act(() => {
    result.current.refetchLocation('1');
  });
  expect(capturedSignal?.aborted).toBe(false);

  act(() => {
    result.current.removeLocation('1');
  });
  expect(capturedSignal?.aborted).toBe(true);
  expect(result.current.locations).toEqual([]);
});
