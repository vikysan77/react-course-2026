import { expect, test } from 'vitest';
import { celsiusToFahrenheit, formatTemperature, getWeatherDescription } from './weatherFormat';

test('converts Celsius to Fahrenheit accurately', () => {
  expect(celsiusToFahrenheit(0)).toBe(32);
  expect(celsiusToFahrenheit(20)).toBe(68);
  expect(celsiusToFahrenheit(-10)).toBe(14);
});

test('formats temperature in metric units with rounding', () => {
  expect(formatTemperature(18.4, 'metric')).toBe('18°C');
  expect(formatTemperature(18.6, 'metric')).toBe('19°C');
});

test('formats temperature in imperial units with rounding', () => {
  expect(formatTemperature(0, 'imperial')).toBe('32°F');
  expect(formatTemperature(20, 'imperial')).toBe('68°F');
});

test('returns human-readable description for known WMO codes', () => {
  expect(getWeatherDescription(0)).toBe('Clear sky');
  expect(getWeatherDescription(61)).toBe('Slight rain');
  expect(getWeatherDescription(95)).toBe('Thunderstorm');
});

test('returns fallback text for unknown WMO weather codes', () => {
  expect(getWeatherDescription(999)).toBe('Unknown weather');
});
