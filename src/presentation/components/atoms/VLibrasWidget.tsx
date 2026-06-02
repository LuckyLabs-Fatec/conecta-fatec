'use client';

import VLibras from '@moreiraste/react-vlibras';
import { Component, type ComponentProps, type ReactNode } from 'react';

const VLIBRAS_SCRIPT_SRC = 'https://vlibras.gov.br/app/vlibras-plugin.js';

interface VLibrasErrorBoundaryProps {
  children: ReactNode;
}

interface VLibrasErrorBoundaryState {
  hasError: boolean;
}

export class VLibrasErrorBoundary extends Component<
  VLibrasErrorBoundaryProps,
  VLibrasErrorBoundaryState
> {
  state = { hasError: false };

  static getDerivedStateFromError(): VLibrasErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }

    return this.props.children;
  }
}

class SingletonVLibras extends VLibras {
  componentDidMount() {
    if (document.querySelector(`script[src="${VLIBRAS_SCRIPT_SRC}"]`)) {
      return;
    }

    super.componentDidMount();
  }
}

export function VLibrasWidget(props: ComponentProps<typeof VLibras>) {
  return (
    <VLibrasErrorBoundary>
      <SingletonVLibras {...props} />
    </VLibrasErrorBoundary>
  );
}
