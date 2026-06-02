// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_ACCESSIBILITY_PREFERENCES,
  applyAccessibilityPreferences,
  readAccessibilityPreferences,
  restoreDefaultAccessibilityPreferences,
} from './accessibility';

describe('accessibility preferences in the browser', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('restores stored accessibility preferences', () => {
    localStorage.setItem('a11y-large-font', '1');
    localStorage.setItem('a11y-high-contrast', '1');
    localStorage.setItem('a11y-color-vision', 'deuteranopia');

    expect(readAccessibilityPreferences()).toEqual({
      largeFont: true,
      highContrast: true,
      colorVisionMode: 'deuteranopia',
    });
  });

  it('falls back to no color vision mode for an invalid stored value', () => {
    localStorage.setItem('a11y-color-vision', 'invalid');

    expect(readAccessibilityPreferences().colorVisionMode).toBe('none');
  });

  it('returns fresh default preferences when storage reads fail', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage unavailable');
    });

    const preferences = readAccessibilityPreferences();

    expect(preferences).toEqual(DEFAULT_ACCESSIBILITY_PREFERENCES);
    expect(preferences).not.toBe(DEFAULT_ACCESSIBILITY_PREFERENCES);

    preferences.largeFont = true;

    expect(DEFAULT_ACCESSIBILITY_PREFERENCES.largeFont).toBe(false);
  });

  it('synchronizes root classes and stored preferences', () => {
    document.documentElement.classList.add('a11y-color-vision-protanopia');

    applyAccessibilityPreferences({
      largeFont: true,
      highContrast: false,
      colorVisionMode: 'tritanopia',
    });

    expect(document.documentElement.classList.contains('a11y-large-font')).toBe(true);
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(false);
    expect(document.documentElement.classList.contains('a11y-color-vision-protanopia')).toBe(false);
    expect(document.documentElement.classList.contains('a11y-color-vision-tritanopia')).toBe(true);
    expect(localStorage.getItem('a11y-large-font')).toBe('1');
    expect(localStorage.getItem('a11y-color-vision')).toBe('tritanopia');
  });

  it('synchronizes root classes when storage writes fail', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage unavailable');
    });

    applyAccessibilityPreferences({
      largeFont: true,
      highContrast: true,
      colorVisionMode: 'tritanopia',
    });

    expect(document.documentElement.classList.contains('a11y-large-font')).toBe(true);
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(true);
    expect(document.documentElement.classList.contains('a11y-color-vision-tritanopia')).toBe(true);
  });

  it('restores defaults by removing accessibility classes and stored values', () => {
    applyAccessibilityPreferences({
      largeFont: true,
      highContrast: true,
      colorVisionMode: 'deuteranopia',
    });

    restoreDefaultAccessibilityPreferences();

    expect(document.documentElement.classList.contains('a11y-large-font')).toBe(false);
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(false);
    expect(document.documentElement.classList.contains('a11y-color-vision-deuteranopia')).toBe(false);
    expect(localStorage.getItem('a11y-large-font')).toBeNull();
    expect(localStorage.getItem('a11y-high-contrast')).toBeNull();
    expect(localStorage.getItem('a11y-color-vision')).toBeNull();
  });

  it('synchronizes root classes when storage removals fail', () => {
    document.documentElement.className = [
      'a11y-large-font',
      'a11y-high-contrast',
      'a11y-color-vision-protanopia',
    ].join(' ');
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('storage unavailable');
    });

    restoreDefaultAccessibilityPreferences();

    expect(document.documentElement.classList.contains('a11y-large-font')).toBe(false);
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(false);
    expect(document.documentElement.classList.contains('a11y-color-vision-protanopia')).toBe(false);
  });
});
