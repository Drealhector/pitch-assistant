"use client";

import { Component, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  fallback?: ReactNode;
};

type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    // TODO: ship to logging once we add it.
    console.error("[ErrorBoundary]", error);
  }

  render() {
    if (this.state.error) {
      return (
        this.props.fallback ?? (
          <div className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800">
            <strong>Something went wrong.</strong>
            <pre className="mt-2 text-xs whitespace-pre-wrap">
              {this.state.error.message}
            </pre>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
