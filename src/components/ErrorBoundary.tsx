import * as React from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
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

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let errorMessage = "An unexpected error occurred.";
      let isPermissionError = false;

      try {
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error && parsed.error.includes('insufficient permissions')) {
            errorMessage = "You don't have permission to access this resource. Please make sure you are logged in with the correct admin account.";
            isPermissionError = true;
          } else if (parsed.error) {
            errorMessage = parsed.error;
          }
        }
      } catch (e) {
        errorMessage = this.state.error?.message || errorMessage;
      }

      return (
        <div className="min-h-screen bg-paper flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-4xl shadow-xl border border-ink-100 p-8 text-center">
            <div className="bg-danger-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="h-10 w-10 text-danger-700" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-ink-900 mb-4">Something went wrong</h1>
            <p className="text-ink-500 mb-8 leading-relaxed">
              {errorMessage}
            </p>

            <div className="space-y-3">
              <button
                onClick={this.handleReload}
                className="w-full bg-ink-900 text-white px-6 py-3 rounded-full font-bold hover:bg-ink-800 transition-all flex items-center justify-center"
              >
                <RefreshCw className="mr-2 h-5 w-5" />
                Try Again
              </button>
              <button
                onClick={this.handleReset}
                className="w-full bg-white text-ink-600 border border-ink-200 px-6 py-3 rounded-full font-bold hover:bg-ink-50 transition-all flex items-center justify-center"
              >
                <Home className="mr-2 h-5 w-5" />
                Return Home
              </button>
            </div>

            {isPermissionError && (
              <p className="mt-6 text-xs text-ink-400 italic">
                Tip: Try logging out and logging back in with your admin email.
              </p>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
