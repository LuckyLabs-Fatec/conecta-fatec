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
  COLOR_VISION_MODES,
  DEFAULT_ACCESSIBILITY_PREFERENCES,
  readAccessibilityPreferences,
  restoreDefaultAccessibilityPreferences,
  type ColorVisionMode,
} from '@/presentation/lib/accessibility';
import { Accessibility, ChevronDown } from 'lucide-react';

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

const COLOR_VISION_LABELS: Record<ColorVisionMode, string> = {
  none: 'Desativado',
  acromatomia: 'Acromatomia',
  acromatopsia: 'Acromatopsia',
  deuteranomalia: 'Deuteranomalia',
  protanopia: 'Protanopia',
  protanomalia: 'Protanomalia',
  deuteranopia: 'Deuteranopia',
  tritanomalia: 'Tritanomalia',
  tritanopia: 'Tritanopia',
};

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
      <GlobalAccessibilityMenu />
      <svg aria-hidden="true" className="absolute h-0 w-0">
        <defs>
          <filter id="a11y-filter-acromatomia">
            <feColorMatrix
              type="matrix"
              values="0.618 0.320 0.062 0 0 0.163 0.775 0.062 0 0 0.163 0.320 0.516 0 0 0 0 0 1 0"
            />
          </filter>
          <filter id="a11y-filter-acromatopsia">
            <feColorMatrix
              type="matrix"
              values="0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0 0 0 1 0"
            />
          </filter>
          <filter id="a11y-filter-deuteranomalia">
            <feColorMatrix
              type="matrix"
              values="0.8 0.2 0 0 0 0.258 0.742 0 0 0 0 0.142 0.858 0 0 0 0 0 1 0"
            />
          </filter>
          <filter id="a11y-filter-protanopia">
            <feColorMatrix
              type="matrix"
              values="0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0"
            />
          </filter>
          <filter id="a11y-filter-protanomalia">
            <feColorMatrix
              type="matrix"
              values="0.817 0.183 0 0 0 0.333 0.667 0 0 0 0 0.125 0.875 0 0 0 0 0 1 0"
            />
          </filter>
          <filter id="a11y-filter-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0"
            />
          </filter>
          {/* Tritan: Machado, Oliveira & Fernandes (2009), severidade 0.6 e 1.0 (espaço RGB linear). */}
          <filter id="a11y-filter-tritanomalia">
            <feColorMatrix
              type="matrix"
              values="1.104996 -0.046633 -0.058363 0 0 -0.032137 0.971635 0.060503 0 0 0.001336 0.317922 0.680742 0 0 0 0 0 1 0"
            />
          </filter>
          <filter id="a11y-filter-tritanopia">
            <feColorMatrix
              type="matrix"
              values="1.255528 -0.076749 -0.178779 0 0 -0.078411 0.930809 0.147602 0 0 0.004733 0.691367 0.303900 0 0 0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>
      <VLibrasWidget forceOnload />
    </AccessibilityContext.Provider>
  );
}

function GlobalAccessibilityMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const {
    colorVisionMode,
    highContrast,
    largeFont,
    restoreDefaults,
    setColorVisionMode,
    setHighContrast,
    setLargeFont,
  } = useAccessibility();

  return (
    <div className="fixed bottom-4 left-4 z-[60]">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center gap-2 rounded-lg border border-white bg-[var(--cps-red-base)] px-3 py-2 text-sm font-semibold text-white shadow-[var(--cps-shadow-2)] hover:bg-[var(--cps-red-dark-10)]"
        aria-expanded={isOpen}
        aria-controls="global-accessibility-menu"
        aria-label="Abrir menu global de acessibilidade"
      >
        <Accessibility size={18} aria-hidden="true" />
        <span>Acessibilidade</span>
        <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          id="global-accessibility-menu"
          className="mt-2 w-72 rounded-lg border border-[var(--cps-gray-light)] bg-white p-4 text-[var(--cps-gray-text)] shadow-[var(--cps-shadow-2)]"
        >
          <p className="mb-3 font-medium text-[var(--cps-blue-base)]">Acessibilidade CPS</p>

          <div className="flex flex-col gap-3">
            <label className="flex items-center justify-between gap-3">
              <span>Fonte grande</span>
              <input
                type="checkbox"
                checked={largeFont}
                onChange={(event) => setLargeFont(event.target.checked)}
              />
            </label>

            <label className="flex items-center justify-between gap-3">
              <span>Alto contraste</span>
              <input
                type="checkbox"
                checked={highContrast}
                onChange={(event) => setHighContrast(event.target.checked)}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span>Modo de daltonismo</span>
              <select
                value={colorVisionMode}
                onChange={(event) => setColorVisionMode(event.target.value as ColorVisionMode)}
                className="rounded border border-[var(--cps-gray-light)] bg-white px-3 py-2"
              >
                {COLOR_VISION_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {COLOR_VISION_LABELS[mode]}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={restoreDefaults}
              className="rounded border border-[var(--cps-gray-light)] px-3 py-2 text-left text-[var(--cps-red-base)] hover:bg-[var(--cps-silver-base)]"
            >
              Restaurar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
