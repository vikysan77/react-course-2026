import type {
  CityCoordinates,
  ForecastResponse,
  GeocodingResponse,
  SearchWeatherResult,
  Units,
  WeatherData,
} from '../types/weather';

const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_API_URL = 'https://api.open-meteo.com/v1/forecast';

export async function fetchCityCoordinates(
  city: string,
  signal?: AbortSignal,
): Promise<CityCoordinates> {
  const trimmedCity = city.trim();

  if (!trimmedCity) {
    throw new Error('Please enter a city name.');
  }

  const params = new URLSearchParams({
    name: trimmedCity,
    count: '1',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_API_URL}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to find city (status ${response.status}).`);
  }

  const data = (await response.json()) as GeocodingResponse;
  const firstMatch = data.results?.[0];

  if (!firstMatch) {
    throw new Error(`City "${trimmedCity}" was not found.`);
  }

  const displayName = firstMatch.country
    ? `${firstMatch.name}, ${firstMatch.country}`
    : firstMatch.name;

  return {
    id: String(firstMatch.id),
    name: displayName,
    latitude: firstMatch.latitude,
    longitude: firstMatch.longitude,
  };
}

export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
  });

  const response = await fetch(`${FORECAST_API_URL}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load weather data (status ${response.status}).`);
  }

  const data = (await response.json()) as ForecastResponse;

  if (!data.current) {
    throw new Error('Weather data is unavailable for this location.');
  }

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}

export async function fetchWeatherByCity(
  city: string,
  units: Units,
  signal?: AbortSignal,
): Promise<SearchWeatherResult> {
  const location = await fetchCityCoordinates(city, signal);
  const weather = await fetchCurrentWeather(location.latitude, location.longitude, signal);

  return {
    ...location,
    units,
    weather,
  };
}
