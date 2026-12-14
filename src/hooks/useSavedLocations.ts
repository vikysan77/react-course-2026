import { useEffect, useReducer, useRef, type Dispatch } from 'react';
import { fetchCurrentWeather } from '../api/weather';
import { savedLocationsReducer, type SavedLocationsAction } from '../state/savedLocationsReducer';
import type { SavedLocation, SearchWeatherResult } from '../types/weather';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'weather-dashboard-saved-locations';

function normalizeInitialLocations(locations: SavedLocation[]): SavedLocation[] {
  return locations.map((location) =>
    location.status === 'loading'
      ? { ...location, status: location.weather ? 'success' : 'idle' }
      : location,
  );
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Failed to refresh weather data.';
}

function abortRemovedLocations(
  locations: SavedLocation[],
  controllers: Map<string, AbortController>,
) {
  const activeIds = new Set(locations.map((item) => item.id));

  controllers.forEach((controller, id) => {
    if (!activeIds.has(id)) {
      controller.abort();
      controllers.delete(id);
    }
  });
}

function startRefetchRequest(
  location: SavedLocation,
  controllers: Map<string, AbortController>,
  dispatch: Dispatch<SavedLocationsAction>,
) {
  const controller = new AbortController();
  controllers.set(location.id, controller);

  void fetchCurrentWeather(location.latitude, location.longitude, controller.signal)
    .then((weather) => {
      controllers.delete(location.id);
      if (controller.signal.aborted) return;
      dispatch({
        type: 'REFETCH_SUCCESS',
        payload: { id: location.id, weather },
      });
    })
    .catch((error: unknown) => {
      controllers.delete(location.id);
      if (controller.signal.aborted) return;
      dispatch({
        type: 'REFETCH_ERROR',
        payload: { id: location.id, error: getErrorMessage(error) },
      });
    });
}

export function useSavedLocations() {
  const [storedLocations, setStoredLocations] = useLocalStorage<SavedLocation[]>(STORAGE_KEY, []);
  const [locations, dispatch] = useReducer(
    savedLocationsReducer,
    storedLocations,
    normalizeInitialLocations,
  );
  const controllersRef = useRef<Map<string, AbortController>>(new Map());

  useEffect(() => {
    setStoredLocations(locations);
  }, [locations, setStoredLocations]);

  useEffect(() => {
    const controllers = controllersRef.current;
    abortRemovedLocations(locations, controllers);

    for (const location of locations) {
      if (location.status === 'loading' && !controllers.has(location.id)) {
        startRefetchRequest(location, controllers, dispatch);
      }
    }
  }, [locations]);

  useEffect(() => {
    const controllers = controllersRef.current;

    return () => {
      controllers.forEach((controller) => controller.abort());
      controllers.clear();
    };
  }, []);

  const addLocation = (result: SearchWeatherResult) => dispatch({ type: 'ADD', payload: result });
  const removeLocation = (id: string) => dispatch({ type: 'REMOVE', payload: { id } });
  const refetchLocation = (id: string) => dispatch({ type: 'REFETCH_START', payload: { id } });

  return { locations, addLocation, removeLocation, refetchLocation };
}
