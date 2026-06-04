export const COLOR_VISION_FILTER_MODES = [
  'acromatomia',
  'acromatopsia',
  'deuteranomalia',
  'protanopia',
  'protanomalia',
  'deuteranopia',
  'tritanomalia',
  'tritanopia',
] as const;

export const COLOR_VISION_MODES = ['none', ...COLOR_VISION_FILTER_MODES] as const;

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

export const ACCESSIBILITY_STORAGE_KEYS = Object.freeze({
  largeFont: 'a11y-large-font',
  highContrast: 'a11y-high-contrast',
  colorVision: 'a11y-color-vision',
});

export const ACCESSIBILITY_CLASSES = Object.freeze({
  largeFont: 'a11y-large-font',
  highContrast: 'a11y-high-contrast',
  colorVisionPrefix: 'a11y-color-vision-',
});

function isColorVisionMode(value: string | null): value is ColorVisionMode {
  return COLOR_VISION_MODES.some((mode) => mode === value);
}

export function readAccessibilityPreferences(): AccessibilityPreferences {
  try {
    const colorVisionMode = localStorage.getItem(ACCESSIBILITY_STORAGE_KEYS.colorVision);

    return {
      largeFont: localStorage.getItem(ACCESSIBILITY_STORAGE_KEYS.largeFont) === '1',
      highContrast: localStorage.getItem(ACCESSIBILITY_STORAGE_KEYS.highContrast) === '1',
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
      localStorage.removeItem(ACCESSIBILITY_STORAGE_KEYS.colorVision);
    } else {
      localStorage.setItem(ACCESSIBILITY_STORAGE_KEYS.colorVision, mode);
    }
  } catch {
    // Preferences still apply to the current page when storage is unavailable.
  }
}

export function applyAccessibilityPreferences(preferences: Readonly<AccessibilityPreferences>) {
  const root = document.documentElement;

  root.classList.toggle(ACCESSIBILITY_CLASSES.largeFont, preferences.largeFont);
  root.classList.toggle(ACCESSIBILITY_CLASSES.highContrast, preferences.highContrast);

  for (const className of Array.from(root.classList)) {
    if (className.startsWith(ACCESSIBILITY_CLASSES.colorVisionPrefix)) {
      root.classList.remove(className);
    }
  }

  if (preferences.colorVisionMode !== 'none') {
    root.classList.add(`${ACCESSIBILITY_CLASSES.colorVisionPrefix}${preferences.colorVisionMode}`);
  }

  persistBooleanPreference(ACCESSIBILITY_STORAGE_KEYS.largeFont, preferences.largeFont);
  persistBooleanPreference(ACCESSIBILITY_STORAGE_KEYS.highContrast, preferences.highContrast);
  persistColorVisionMode(preferences.colorVisionMode);
}

export function restoreDefaultAccessibilityPreferences() {
  applyAccessibilityPreferences(DEFAULT_ACCESSIBILITY_PREFERENCES);
}
