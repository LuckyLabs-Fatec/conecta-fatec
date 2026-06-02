// @vitest-environment jsdom

import { act, Component, StrictMode, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VLibrasWidget } from './VLibrasWidget';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

const { thirdPartyMount } = vi.hoisted(() => ({
  thirdPartyMount: vi.fn(),
}));

vi.mock('@moreiraste/react-vlibras', () => ({
  default: class MockVLibras extends Component<{ forceOnload?: boolean }> {
    componentDidMount() {
      thirdPartyMount();

      const script = document.createElement('script');
      script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
      document.head.append(script);
    }

    render(): ReactNode {
      return <div data-testid="third-party-vlibras" />;
    }
  },
}));

describe('VLibrasWidget in the browser', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    thirdPartyMount.mockClear();
    document
      .querySelectorAll('script[src="https://vlibras.gov.br/app/vlibras-plugin.js"]')
      .forEach((script) => script.remove());
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  });

  it('initializes the third-party plugin only once across multiple widget mounts', () => {
    act(() => {
      root.render(
        <>
          <VLibrasWidget forceOnload />
          <VLibrasWidget forceOnload />
        </>,
      );
    });

    expect(thirdPartyMount).toHaveBeenCalledTimes(1);
    expect(
      document.querySelectorAll('script[src="https://vlibras.gov.br/app/vlibras-plugin.js"]'),
    ).toHaveLength(1);
  });

  it('initializes the third-party plugin only once during a Strict Mode remount', () => {
    act(() => {
      root.render(
        <StrictMode>
          <VLibrasWidget forceOnload />
        </StrictMode>,
      );
    });

    expect(thirdPartyMount).toHaveBeenCalledTimes(1);
    expect(
      document.querySelectorAll('script[src="https://vlibras.gov.br/app/vlibras-plugin.js"]'),
    ).toHaveLength(1);
  });
});
