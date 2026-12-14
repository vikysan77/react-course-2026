import { useEffect, useState } from 'react';
import { fetchWeatherByCity } from '../api/weather';
import type { SearchWeatherResult, Status, Units } from '../types/weather';

interface SearchQuery {
  city: string;
  units: Units;
  requestId: number;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Something went wrong while loading weather data.';
}

export function useWeatherSearch() {
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<SearchWeatherResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function search(city: string, units: Units) {
    setStatus('loading');
    setError(null);
    setQuery((prev) => ({
      city,
      units,
      requestId: (prev?.requestId ?? 0) + 1,
    }));
  }

  useEffect(() => {
    if (!query) {
      return;
    }

    const controller = new AbortController();
    let isActive = true;

    void fetchWeatherByCity(query.city, query.units, controller.signal)
      .then((data) => {
        if (!isActive) return;
        setResult(data);
        setStatus('success');
      })
      .catch((err: unknown) => {
        if (!isActive || controller.signal.aborted) return;
        setResult(null);
        setError(getErrorMessage(err));
        setStatus('error');
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [query]);

  return { status, result, error, search };
}
