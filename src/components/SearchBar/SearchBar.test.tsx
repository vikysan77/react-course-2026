import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { SearchBar } from './SearchBar';

test('disables Search button when input is empty or whitespace', () => {
  render(<SearchBar isLoading={false} onSearch={vi.fn()} />);

  const button = screen.getByRole('button', { name: 'Search' });
  expect(button).toBeDisabled();

  fireEvent.change(screen.getByLabelText('City'), {
    target: { value: '   ' },
  });
  expect(button).toBeDisabled();
});

test('submits trimmed city name and selected units', () => {
  const onSearch = vi.fn();
  render(<SearchBar isLoading={false} onSearch={onSearch} />);

  fireEvent.change(screen.getByLabelText('City'), {
    target: { value: '  Berlin  ' },
  });
  fireEvent.change(screen.getByLabelText('Units'), {
    target: { value: 'imperial' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));

  expect(onSearch).toHaveBeenCalledTimes(1);
  expect(onSearch).toHaveBeenCalledWith('Berlin', 'imperial');
});

test('shows loading label and disables submit while loading', () => {
  render(<SearchBar isLoading={true} onSearch={vi.fn()} />);

  const button = screen.getByRole('button', { name: 'Searching...' });
  expect(button).toBeDisabled();
});
