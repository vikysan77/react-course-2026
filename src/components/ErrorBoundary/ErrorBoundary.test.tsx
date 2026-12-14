import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { ErrorTrigger } from '../ErrorTrigger/ErrorTrigger';
import { ErrorBoundary } from './ErrorBoundary';

afterEach(() => {
  vi.restoreAllMocks();
});

test('renders children normally when no error occurs', () => {
  render(
    <ErrorBoundary>
      <p>Dashboard content</p>
    </ErrorBoundary>,
  );

  expect(screen.getByText('Dashboard content')).toBeInTheDocument();
});

test('catches render errors from ErrorTrigger, logs them, and recovers on reset', () => {
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  render(
    <ErrorBoundary>
      <ErrorTrigger />
    </ErrorBoundary>,
  );

  fireEvent.click(screen.getByRole('button', { name: 'Trigger Error' }));

  expect(screen.getByRole('alert')).toBeInTheDocument();
  expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  expect(screen.getByText('Test error triggered to verify Error Boundary.')).toBeInTheDocument();
  expect(consoleSpy).toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

  expect(screen.getByRole('button', { name: 'Trigger Error' })).toBeInTheDocument();
});
