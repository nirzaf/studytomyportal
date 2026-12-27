import { Component, type ReactNode } from 'react';

interface Props {
  /** Shown in place of the broken part. */
  fallback: ReactNode;
  onError?: () => void;
  children: ReactNode;
}

/** Keeps one broken preview from taking the rest of the page down with it. */
export default class DemoErrorBoundary extends Component<Props, { broken: boolean }> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.broken ? this.props.fallback : this.props.children;
  }
}
