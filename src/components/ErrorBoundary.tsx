import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let errorMessage = 'An unexpected error occurred.';
      let details = '';

      try {
        if (this.state.error) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error) {
            errorMessage = `Firestore Error: ${parsed.error}`;
            details = `Operation: ${parsed.operationType} on ${parsed.path}`;
          }
        }
      } catch (e) {
        errorMessage = this.state.error?.message || errorMessage;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F5F5] p-4">
          <div className="max-w-md w-full bg-white rounded-3xl p-12 shadow-2xl border border-black/5 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-8">
              <span className="text-primary text-3xl font-black italic font-serif">!</span>
            </div>
            <h2 className="text-2xl font-black tracking-tighter uppercase mb-4">Something went wrong</h2>
            <p className="text-black/60 text-sm mb-8 leading-relaxed">
              {errorMessage}
              {details && <span className="block mt-2 font-mono text-[10px] opacity-40">{details}</span>}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-black text-white py-4 rounded-xl font-bold text-xs tracking-widest uppercase hover:bg-primary transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
