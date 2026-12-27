import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Flower2, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(err: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: err?.message || 'An unexpected view error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[SUNFLORA ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FBF6F3] p-6 text-[#2A1019]">
          <div className="w-full max-w-md rounded-3xl border border-[#C89D7C]/45 bg-white p-8 text-center shadow-[0_28px_60px_-28px_rgba(42,16,25,0.38)]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F6E9ED] text-[#6E1734]">
              <Flower2 className="h-7 w-7 stroke-[1.6]" />
            </div>
            <h1 className="font-editorial mt-4 text-[30px] leading-tight text-[#2A1019]">
              A quick studio pause.
            </h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#6B4350]">
              Something unexpected interrupted this view. Refresh the page to continue exploring SUNFLORA.
            </p>
            {this.state.message && (
              <p className="mt-3 rounded-xl bg-[#FBF6F3] px-3 py-2 text-[11px] font-mono text-[#8C1D40]">
                {this.state.message.slice(0, 140)}
              </p>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-7 text-[11px] font-semibold tracking-[0.14em] text-white uppercase shadow-md hover:brightness-110"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reload SUNFLORA</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
