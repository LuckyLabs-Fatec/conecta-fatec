// @vitest-environment jsdom

import { act, Component, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyAccessibilityPreferences,
  type ColorVisionMode,
} from '@/presentation/lib/accessibility';
import {
  AccessibilityProvider,
  useAccessibility,
} from './AccessibilityProvider';
import { VLibrasErrorBoundary } from '@/presentation/components/atoms/VLibrasWidget';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

vi.mock('@moreiraste/react-vlibras', () => ({
  default: class MockVLibras extends Component {
    render() {
      return null;
    }
  },
}));

vi.mock('@/presentation/lib/accessibility', async (importOriginal) => {
  const accessibility =
    await importOriginal<typeof import('@/presentation/lib/accessibility')>();

  return {
    ...accessibility,
    applyAccessibilityPreferences: vi.fn(accessibility.applyAccessibilityPreferences),
  };
});

vi.mock('@/presentation/components/atoms/VLibrasWidget', async (importOriginal) => {
  const widget =
    await importOriginal<typeof import('@/presentation/components/atoms/VLibrasWidget')>();

  return {
    ...widget,
    VLibrasWidget: () => <div data-testid="mock-vlibras-widget" />,
  };
});

function Controls() {
  const {
    restoreDefaults,
    setColorVisionMode,
    setHighContrast,
    setLargeFont,
  } = useAccessibility();

  const setPreferences = (
    largeFont: boolean,
    highContrast: boolean,
    colorVisionMode: ColorVisionMode,
  ) => {
    setLargeFont(largeFont);
    setHighContrast(highContrast);
    setColorVisionMode(colorVisionMode);
  };

  return (
    <>
      <button type="button" onClick={() => setPreferences(true, true, 'tritanopia')}>
        Enable preferences
      </button>
      <button type="button" onClick={restoreDefaults}>
        Restore defaults
      </button>
    </>
  );
}

describe('AccessibilityProvider in the browser', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    document.documentElement.className = '';
    localStorage.clear();
    vi.mocked(applyAccessibilityPreferences).mockClear();
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  });

  function render(children?: ReactNode) {
    act(() => {
      root.render(<AccessibilityProvider>{children}</AccessibilityProvider>);
    });
  }

  it('reads and applies stored preferences once during hydration', () => {
    localStorage.setItem('a11y-large-font', '1');
    localStorage.setItem('a11y-high-contrast', '1');
    localStorage.setItem('a11y-color-vision', 'deuteranopia');

    render();

    expect(document.documentElement.classList.contains('a11y-large-font')).toBe(true);
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(true);
    expect(document.documentElement.classList.contains('a11y-color-vision-deuteranopia')).toBe(true);
    expect(applyAccessibilityPreferences).toHaveBeenCalledTimes(1);
  });

  it('synchronizes preference changes after hydration', () => {
    render(<Controls />);

    act(() => {
      container.querySelector<HTMLButtonElement>('button')?.click();
    });

    expect(document.documentElement.classList.contains('a11y-large-font')).toBe(true);
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(true);
    expect(document.documentElement.classList.contains('a11y-color-vision-tritanopia')).toBe(true);
    expect(localStorage.getItem('a11y-large-font')).toBe('1');
    expect(localStorage.getItem('a11y-high-contrast')).toBe('1');
    expect(localStorage.getItem('a11y-color-vision')).toBe('tritanopia');
  });

  it('restores default preferences', () => {
    localStorage.setItem('a11y-large-font', '1');
    localStorage.setItem('a11y-high-contrast', '1');
    localStorage.setItem('a11y-color-vision', 'protanopia');
    render(<Controls />);

    act(() => {
      container.querySelectorAll<HTMLButtonElement>('button')[1]?.click();
    });

    expect(document.documentElement.classList.contains('a11y-large-font')).toBe(false);
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(false);
    expect(document.documentElement.classList.contains('a11y-color-vision-protanopia')).toBe(false);
    expect(localStorage.getItem('a11y-large-font')).toBeNull();
    expect(localStorage.getItem('a11y-high-contrast')).toBeNull();
    expect(localStorage.getItem('a11y-color-vision')).toBeNull();
  });
});

describe('VLibrasErrorBoundary in the browser', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    vi.restoreAllMocks();
  });

  it('keeps sibling app content rendered when the widget subtree throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    function ThrowingChild(): never {
      throw new Error('widget render failed');
    }

    act(() => {
      root.render(
        <>
          <main>App content</main>
          <VLibrasErrorBoundary>
            <div data-testid="widget-subtree">
              <ThrowingChild />
            </div>
          </VLibrasErrorBoundary>
        </>,
      );
    });

    expect(container.querySelector('main')?.textContent).toBe('App content');
    expect(container.querySelector('[data-testid="widget-subtree"]')).toBeNull();
  });
});
