import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled app error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-[16px] bg-[#EAF2ED] p-8 text-center">
            <AlertTriangle
              className="w-9 h-9 text-[#194D2E] mx-auto mb-3"
              aria-hidden="true"
            />
            <h1 className="text-xl font-bold text-[#194D2E]">
              Terjadi kendala saat memuat halaman
            </h1>
            <p className="mt-2 text-sm text-[#526058]">
              Silakan muat ulang halaman untuk mencoba kembali.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#194D2E] hover:bg-[#123922] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Muat ulang</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
