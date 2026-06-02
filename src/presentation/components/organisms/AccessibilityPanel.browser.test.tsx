// @vitest-environment jsdom

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COLOR_VISION_MODES } from '@/presentation/lib/accessibility';
import { AccessibilityProvider } from '@/presentation/providers/AccessibilityProvider';
import { AccessibilityPanel } from './AccessibilityPanel';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

vi.mock('@/presentation/components/atoms/VLibrasWidget', () => ({
  VLibrasWidget: () => <div data-testid="mock-vlibras-widget" />,
}));

describe('AccessibilityPanel in the browser', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    document.documentElement.className = '';
    localStorage.clear();
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  });

  function render(children: React.ReactNode) {
    act(() => {
      root.render(<AccessibilityProvider>{children}</AccessibilityProvider>);
    });
  }

  function findLabel(text: string) {
    return Array.from(container.querySelectorAll('label')).find((label) =>
      label.textContent?.includes(text),
    );
  }

  function findButton(text: string) {
    return Array.from(container.querySelectorAll<HTMLButtonElement>('button')).find(
      (button) => button.textContent === text,
    );
  }

  it('uses a distinct labeled select id for each rendered panel', () => {
    render(
      <>
        <AccessibilityPanel />
        <AccessibilityPanel />
      </>,
    );

    const selects = container.querySelectorAll<HTMLSelectElement>('select');
    const labels = container.querySelectorAll<HTMLLabelElement>('label[for]');

    expect(selects).toHaveLength(2);
    expect(labels).toHaveLength(2);
    expect(selects[0].id).not.toBe(selects[1].id);
    expect(labels[0].htmlFor).toBe(selects[0].id);
    expect(labels[1].htmlFor).toBe(selects[1].id);
  });

  it('renders exactly the shared color vision modes', () => {
    render(<AccessibilityPanel />);

    const optionValues = Array.from(
      container.querySelectorAll<HTMLOptionElement>('select option'),
      (option) => option.value,
    );

    expect(optionValues).toEqual([...COLOR_VISION_MODES]);
  });

  it('synchronizes preference changes and emits concise notifications', () => {
    const onPreferenceChange = vi.fn();
    render(<AccessibilityPanel onPreferenceChange={onPreferenceChange} />);

    const largeFont = findLabel('Fonte grande')?.querySelector<HTMLInputElement>('input');
    const highContrast = findLabel('Alto contraste')?.querySelector<HTMLInputElement>('input');
    const colorVisionMode = findLabel('Modo de daltonismo')?.querySelector<HTMLSelectElement>(
      'select',
    );

    act(() => largeFont?.click());
    act(() => highContrast?.click());
    act(() => {
      if (colorVisionMode) {
        colorVisionMode.value = 'tritanopia';
        colorVisionMode.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    expect(document.documentElement.classList.contains('a11y-large-font')).toBe(true);
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(true);
    expect(document.documentElement.classList.contains('a11y-color-vision-tritanopia')).toBe(true);
    expect(localStorage.getItem('a11y-large-font')).toBe('1');
    expect(localStorage.getItem('a11y-high-contrast')).toBe('1');
    expect(localStorage.getItem('a11y-color-vision')).toBe('tritanopia');
    expect(onPreferenceChange.mock.calls).toEqual([
      ['Fonte grande ativada.'],
      ['Alto contraste ativado.'],
      ['Modo de daltonismo: Tritanopia.'],
    ]);
  });

  it('restores default preferences and emits a notification', () => {
    const onPreferenceChange = vi.fn();
    localStorage.setItem('a11y-large-font', '1');
    localStorage.setItem('a11y-high-contrast', '1');
    localStorage.setItem('a11y-color-vision', 'tritanopia');
    render(<AccessibilityPanel onPreferenceChange={onPreferenceChange} />);

    act(() => findButton('Restaurar padrão')?.click());

    expect(document.documentElement.classList.contains('a11y-large-font')).toBe(false);
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(false);
    expect(document.documentElement.classList.contains('a11y-color-vision-tritanopia')).toBe(false);
    expect(localStorage.getItem('a11y-large-font')).toBeNull();
    expect(localStorage.getItem('a11y-high-contrast')).toBeNull();
    expect(localStorage.getItem('a11y-color-vision')).toBeNull();
    expect(onPreferenceChange).toHaveBeenCalledWith('Preferências restauradas.');
  });
});
