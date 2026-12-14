import { useEffect, useState } from 'react';

function readFromStorage<T>(key: string, initialValue: T): T {
  try {
    const rawValue = window.localStorage.getItem(key);

    if (rawValue === null) {
      return initialValue;
    }

    return JSON.parse(rawValue) as T;
  } catch {
    return initialValue;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => readFromStorage(key, initialValue));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage write errors (e.g. private mode or quota exceeded)
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
