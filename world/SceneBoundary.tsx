// An error boundary around the 3D layer, so a 3D failure leaves the text page intact.
import { Component, type ErrorInfo, type ReactNode } from 'react';

/**
 * Catches anything the 3D layer throws (the lazy chunk, the WebGL context, a model
 * fetch, a missing mesh) and renders nothing instead, so the text page stays up
 * over the plain background.
 */
export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    if (process.env.NODE_ENV !== 'production')
      console.warn('3D scene failed; showing the page without it.', error, info.componentStack);
  }

  override render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}
