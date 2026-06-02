'use client';

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { VLibrasWidget } from '@/presentation/components/atoms/VLibrasWidget';
import {
  applyAccessibilityPreferences,
  DEFAULT_ACCESSIBILITY_PREFERENCES,
  readAccessibilityPreferences,
  restoreDefaultAccessibilityPreferences,
  type ColorVisionMode,
} from '@/presentation/lib/accessibility';

interface AccessibilityContextValue {
  largeFont: boolean;
  highContrast: boolean;
  colorVisionMode: ColorVisionMode;
  setLargeFont: (enabled: boolean) => void;
  setHighContrast: (enabled: boolean) => void;
  setColorVisionMode: (mode: ColorVisionMode) => void;
  restoreDefaults: () => void;
}

interface AccessibilityProviderProps {
  children: ReactNode;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function useAccessibility() {
  const context = useContext(AccessibilityContext);

  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }

  return context;
}

export function AccessibilityProvider({ children }: AccessibilityProviderProps) {
  const [largeFont, setLargeFont] = useState(DEFAULT_ACCESSIBILITY_PREFERENCES.largeFont);
  const [highContrast, setHighContrast] = useState(DEFAULT_ACCESSIBILITY_PREFERENCES.highContrast);
  const [colorVisionMode, setColorVisionMode] = useState<ColorVisionMode>(
    DEFAULT_ACCESSIBILITY_PREFERENCES.colorVisionMode,
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const preferences = readAccessibilityPreferences();

    // Stored preferences are browser-only, so hydrate them after the initial SSR-safe render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLargeFont(preferences.largeFont);
    setHighContrast(preferences.highContrast);
    setColorVisionMode(preferences.colorVisionMode);
    applyAccessibilityPreferences(preferences);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    applyAccessibilityPreferences({ largeFont, highContrast, colorVisionMode });
  }, [colorVisionMode, hydrated, highContrast, largeFont]);

  const restoreDefaults = useCallback(() => {
    restoreDefaultAccessibilityPreferences();
    setLargeFont(DEFAULT_ACCESSIBILITY_PREFERENCES.largeFont);
    setHighContrast(DEFAULT_ACCESSIBILITY_PREFERENCES.highContrast);
    setColorVisionMode(DEFAULT_ACCESSIBILITY_PREFERENCES.colorVisionMode);
  }, []);

  const value = useMemo(
    () => ({
      largeFont,
      highContrast,
      colorVisionMode,
      setLargeFont,
      setHighContrast,
      setColorVisionMode,
      restoreDefaults,
    }),
    [colorVisionMode, highContrast, largeFont, restoreDefaults],
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
      <svg aria-hidden="true" className="absolute h-0 w-0">
        <defs>
          <filter id="a11y-filter-protanopia">
            <feColorMatrix
              type="matrix"
              values="0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0"
            />
          </filter>
          <filter id="a11y-filter-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0"
            />
          </filter>
          <filter id="a11y-filter-tritanopia">
            <feColorMatrix
              type="matrix"
              values="0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0.475 0.525 0 0 0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>
      <VLibrasWidget forceOnload />
    </AccessibilityContext.Provider>
  );
}
