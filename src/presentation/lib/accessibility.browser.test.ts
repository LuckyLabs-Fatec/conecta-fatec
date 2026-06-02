// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyAccessibilityPreferences,
  readAccessibilityPreferences,
  restoreDefaultAccessibilityPreferences,
} from './accessibility';

describe('accessibility preferences in the browser', () => {
  beforeEach(() => {
    document.body.className = '';
    localStorage.clear();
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

  it('synchronizes body classes and stored preferences', () => {
    document.body.classList.add('a11y-color-vision-protanopia');

    applyAccessibilityPreferences({
      largeFont: true,
      highContrast: false,
      colorVisionMode: 'tritanopia',
    });

    expect(document.body.classList.contains('a11y-large-font')).toBe(true);
    expect(document.body.classList.contains('a11y-high-contrast')).toBe(false);
    expect(document.body.classList.contains('a11y-color-vision-protanopia')).toBe(false);
    expect(document.body.classList.contains('a11y-color-vision-tritanopia')).toBe(true);
    expect(localStorage.getItem('a11y-large-font')).toBe('1');
    expect(localStorage.getItem('a11y-color-vision')).toBe('tritanopia');
  });

  it('restores defaults by removing accessibility classes and stored values', () => {
    applyAccessibilityPreferences({
      largeFont: true,
      highContrast: true,
      colorVisionMode: 'deuteranopia',
    });

    restoreDefaultAccessibilityPreferences();

    expect(document.body.classList.contains('a11y-large-font')).toBe(false);
    expect(document.body.classList.contains('a11y-high-contrast')).toBe(false);
    expect(document.body.classList.contains('a11y-color-vision-deuteranopia')).toBe(false);
    expect(localStorage.getItem('a11y-large-font')).toBeNull();
    expect(localStorage.getItem('a11y-high-contrast')).toBeNull();
    expect(localStorage.getItem('a11y-color-vision')).toBeNull();
  });
});
