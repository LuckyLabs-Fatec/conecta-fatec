export const COLOR_VISION_MODES = [
  'none',
  'protanopia',
  'deuteranopia',
  'tritanopia',
] as const;

export type ColorVisionMode = (typeof COLOR_VISION_MODES)[number];

export interface AccessibilityPreferences {
  largeFont: boolean;
  highContrast: boolean;
  colorVisionMode: ColorVisionMode;
}

export const DEFAULT_ACCESSIBILITY_PREFERENCES: Readonly<AccessibilityPreferences> = Object.freeze({
  largeFont: false,
  highContrast: false,
  colorVisionMode: 'none',
});

const LARGE_FONT_STORAGE_KEY = 'a11y-large-font';
const HIGH_CONTRAST_STORAGE_KEY = 'a11y-high-contrast';
const COLOR_VISION_STORAGE_KEY = 'a11y-color-vision';

const LARGE_FONT_CLASS = 'a11y-large-font';
const HIGH_CONTRAST_CLASS = 'a11y-high-contrast';
const COLOR_VISION_CLASS_PREFIX = 'a11y-color-vision-';

function isColorVisionMode(value: string | null): value is ColorVisionMode {
  return COLOR_VISION_MODES.some((mode) => mode === value);
}

export function readAccessibilityPreferences(): AccessibilityPreferences {
  try {
    const colorVisionMode = localStorage.getItem(COLOR_VISION_STORAGE_KEY);

    return {
      largeFont: localStorage.getItem(LARGE_FONT_STORAGE_KEY) === '1',
      highContrast: localStorage.getItem(HIGH_CONTRAST_STORAGE_KEY) === '1',
      colorVisionMode: isColorVisionMode(colorVisionMode) ? colorVisionMode : 'none',
    };
  } catch {
    return { ...DEFAULT_ACCESSIBILITY_PREFERENCES };
  }
}

function persistBooleanPreference(key: string, enabled: boolean) {
  try {
    if (enabled) {
      localStorage.setItem(key, '1');
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // Preferences still apply to the current page when storage is unavailable.
  }
}

function persistColorVisionMode(mode: ColorVisionMode) {
  try {
    if (mode === 'none') {
      localStorage.removeItem(COLOR_VISION_STORAGE_KEY);
    } else {
      localStorage.setItem(COLOR_VISION_STORAGE_KEY, mode);
    }
  } catch {
    // Preferences still apply to the current page when storage is unavailable.
  }
}

export function applyAccessibilityPreferences(preferences: Readonly<AccessibilityPreferences>) {
  document.body.classList.toggle(LARGE_FONT_CLASS, preferences.largeFont);
  document.body.classList.toggle(HIGH_CONTRAST_CLASS, preferences.highContrast);

  for (const className of Array.from(document.body.classList)) {
    if (className.startsWith(COLOR_VISION_CLASS_PREFIX)) {
      document.body.classList.remove(className);
    }
  }

  if (preferences.colorVisionMode !== 'none') {
    document.body.classList.add(`${COLOR_VISION_CLASS_PREFIX}${preferences.colorVisionMode}`);
  }

  persistBooleanPreference(LARGE_FONT_STORAGE_KEY, preferences.largeFont);
  persistBooleanPreference(HIGH_CONTRAST_STORAGE_KEY, preferences.highContrast);
  persistColorVisionMode(preferences.colorVisionMode);
}

export function restoreDefaultAccessibilityPreferences() {
  applyAccessibilityPreferences(DEFAULT_ACCESSIBILITY_PREFERENCES);
}
