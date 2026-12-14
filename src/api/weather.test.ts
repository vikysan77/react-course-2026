import { afterEach, expect, test, vi } from 'vitest';
import { fetchCityCoordinates, fetchCurrentWeather, fetchWeatherByCity } from './weather';

function createJsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: () => Promise.resolve(body),
  } as Response;
}

afterEach(() => {
  vi.restoreAllMocks();
});

test('fetchCityCoordinates rejects empty city input without calling fetch', async () => {
  const fetchSpy = vi.spyOn(globalThis, 'fetch');

  await expect(fetchCityCoordinates('   ')).rejects.toThrow('Please enter a city name.');
  expect(fetchSpy).not.toHaveBeenCalled();
});

test('fetchCityCoordinates returns normalized coordinates with country', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
    createJsonResponse({
      results: [
        {
          id: 2643743,
          name: 'London',
          country: 'United Kingdom',
          latitude: 51.5,
          longitude: -0.12,
        },
      ],
    }),
  );

  const coords = await fetchCityCoordinates('London');

  expect(coords).toEqual({
    id: '2643743',
    name: 'London, United Kingdom',
    latitude: 51.5,
    longitude: -0.12,
  });
});

test('fetchCityCoordinates throws when city is not found', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(createJsonResponse({}));

  await expect(fetchCityCoordinates('Atlantis')).rejects.toThrow('City "Atlantis" was not found.');
});

test('fetchCityCoordinates throws on non-ok HTTP response', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(createJsonResponse({}, false, 500));

  await expect(fetchCityCoordinates('London')).rejects.toThrow('Failed to find city (status 500).');
});

test('fetchCurrentWeather returns weather data', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
    createJsonResponse({
      current: { temperature_2m: 17.5, weather_code: 2 },
    }),
  );

  const weather = await fetchCurrentWeather(51.5, -0.12);

  expect(weather.tempC).toBe(17.5);
  expect(weather.code).toBe(2);
  expect(typeof weather.fetchedAt).toBe('number');
});

test('fetchCurrentWeather throws when current field is missing', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(createJsonResponse({}));

  await expect(fetchCurrentWeather(51.5, -0.12)).rejects.toThrow(
    'Weather data is unavailable for this location.',
  );
});

test('fetchWeatherByCity combines geocoding and forecast calls', async () => {
  vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(
      createJsonResponse({
        results: [
          {
            id: 2988507,
            name: 'Paris',
            latitude: 48.85,
            longitude: 2.35,
          },
        ],
      }),
    )
    .mockResolvedValueOnce(
      createJsonResponse({
        current: { temperature_2m: 21, weather_code: 0 },
      }),
    );

  const result = await fetchWeatherByCity('Paris', 'imperial');

  expect(result.id).toBe('2988507');
  expect(result.name).toBe('Paris');
  expect(result.units).toBe('imperial');
  expect(result.weather.tempC).toBe(21);
});
