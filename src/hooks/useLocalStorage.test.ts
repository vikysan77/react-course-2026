import { act, renderHook } from '@testing-library/react';
import { beforeEach, expect, test } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

beforeEach(() => {
  window.localStorage.clear();
});

test('returns initialValue when storage key is empty', () => {
  const { result } = renderHook(() => useLocalStorage('test-key', ['a']));

  expect(result.current[0]).toEqual(['a']);
});

test('reads existing value from localStorage on mount', () => {
  window.localStorage.setItem('test-key', JSON.stringify(['London']));

  const { result } = renderHook(() => useLocalStorage<string[]>('test-key', []));

  expect(result.current[0]).toEqual(['London']);
});

test('updates state and persists new value to localStorage', () => {
  const { result } = renderHook(() => useLocalStorage('counter', 0));

  act(() => {
    result.current[1](42);
  });

  expect(result.current[0]).toBe(42);
  expect(window.localStorage.getItem('counter')).toBe('42');
});

test('falls back to initialValue when stored JSON is corrupted', () => {
  window.localStorage.setItem('broken-key', '{invalid-json');

  const { result } = renderHook(() => useLocalStorage('broken-key', 'fallback'));

  expect(result.current[0]).toBe('fallback');
});
