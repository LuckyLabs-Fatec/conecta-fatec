// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccessibilityBootstrapScript } from './AccessibilityBootstrapScript';

function getBootstrapPayload() {
  const script = AccessibilityBootstrapScript();

  return script.props.dangerouslySetInnerHTML.__html as string;
}

describe('AccessibilityBootstrapScript in the browser', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    localStorage.clear();
  });

  afterEach(() => {
    if (!document.body) {
      document.documentElement.append(document.createElement('body'));
    }

    vi.restoreAllMocks();
  });

  it('applies persisted preferences synchronously before the body exists', () => {
    localStorage.setItem('a11y-large-font', '1');
    localStorage.setItem('a11y-high-contrast', '1');
    localStorage.setItem('a11y-color-vision', 'deuteranopia');
    const body = document.body;
    const addEventListener = vi.spyOn(document, 'addEventListener');

    body.remove();
    window.eval(getBootstrapPayload());

    expect(document.documentElement.classList.contains('a11y-large-font')).toBe(true);
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(true);
    expect(document.documentElement.classList.contains('a11y-color-vision-deuteranopia')).toBe(true);
    expect(addEventListener).not.toHaveBeenCalledWith(
      'DOMContentLoaded',
      expect.any(Function),
      expect.anything(),
    );

    document.documentElement.append(body);
  });

  it('ignores invalid stored color vision modes', () => {
    localStorage.setItem('a11y-color-vision', 'invalid');

    window.eval(getBootstrapPayload());

    expect(document.documentElement.className).not.toContain('a11y-color-vision-');
  });

  it('does not throw when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage unavailable');
    });

    expect(() => window.eval(getBootstrapPayload())).not.toThrow();
  });
});
