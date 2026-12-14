import type { SavedLocation, SearchWeatherResult, WeatherData } from '../types/weather';

export type SavedLocationsAction =
  | { type: 'ADD'; payload: SearchWeatherResult }
  | { type: 'REMOVE'; payload: { id: string } }
  | { type: 'REFETCH_START'; payload: { id: string } }
  | { type: 'REFETCH_SUCCESS'; payload: { id: string; weather: WeatherData } }
  | { type: 'REFETCH_ERROR'; payload: { id: string; error: string } };

function addOrUpdateLocation(state: SavedLocation[], item: SearchWeatherResult): SavedLocation[] {
  const savedItem: SavedLocation = {
    id: item.id,
    name: item.name,
    latitude: item.latitude,
    longitude: item.longitude,
    units: item.units,
    weather: item.weather,
    status: 'success',
  };

  const exists = state.some((location) => location.id === item.id);

  if (exists) {
    return state.map((location) => (location.id === item.id ? savedItem : location));
  }

  return [savedItem, ...state];
}

function updateLocationById(
  state: SavedLocation[],
  id: string,
  updater: (location: SavedLocation) => SavedLocation,
): SavedLocation[] {
  return state.map((location) => (location.id === id ? updater(location) : location));
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'ADD':
      return addOrUpdateLocation(state, action.payload);

    case 'REMOVE':
      return state.filter((location) => location.id !== action.payload.id);

    case 'REFETCH_START':
      return updateLocationById(state, action.payload.id, (location) => ({
        ...location,
        status: 'loading',
        error: undefined,
      }));

    case 'REFETCH_SUCCESS':
      return updateLocationById(state, action.payload.id, (location) => ({
        ...location,
        weather: action.payload.weather,
        status: 'success',
        error: undefined,
      }));

    case 'REFETCH_ERROR':
      return updateLocationById(state, action.payload.id, (location) => ({
        ...location,
        status: 'error',
        error: action.payload.error,
      }));
  }
}
