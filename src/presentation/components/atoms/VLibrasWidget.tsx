'use client';

import VLibras from '@moreiraste/react-vlibras';
import { Component, type ComponentProps, type ReactNode } from 'react';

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

export function VLibrasWidget(props: ComponentProps<typeof VLibras>) {
  return (
    <VLibrasErrorBoundary>
      <VLibras {...props} />
    </VLibrasErrorBoundary>
  );
}
