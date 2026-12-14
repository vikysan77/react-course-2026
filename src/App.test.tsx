import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from './App';

function createJsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: () => Promise.resolve(body),
  } as Response;
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('searches a city, saves it, refetches it, and removes it', async () => {
  vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(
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
    )
    .mockResolvedValueOnce(
      createJsonResponse({
        current: { temperature_2m: 15, weather_code: 3 },
      }),
    )
    .mockResolvedValueOnce(
      createJsonResponse({
        current: { temperature_2m: 22, weather_code: 0 },
      }),
    );

  render(<App />);

  fireEvent.change(screen.getByLabelText('City'), {
    target: { value: 'London' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));

  expect(await screen.findByText('15°C')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Save location' }));
  fireEvent.click(screen.getByRole('button', { name: 'Refetch' }));

  await waitFor(() => {
    expect(screen.getByText('22°C')).toBeInTheDocument();
  });

  fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
  expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
});

test('shows an error message when city search fails', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(createJsonResponse({}));

  render(<App />);

  fireEvent.change(screen.getByLabelText('City'), {
    target: { value: 'UnknownCity' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('City "UnknownCity" was not found.');
});
