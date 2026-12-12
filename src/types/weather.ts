export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherData;
  status: Status;
  error?: string;
}

export interface WeatherData {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface CityCoordinates {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface SearchWeatherResult extends CityCoordinates {
  units: Units;
  weather: WeatherData;
}

export interface GeocodingResultItem {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResultItem[];
}

export interface ForecastResponse {
  current?: {
    temperature_2m: number;
    weather_code: number;
  };
}
