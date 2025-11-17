import { Component } from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center px-4"
          style={{ backgroundColor: 'var(--bg-primary)' }}
        >
          <div className="max-w-md w-full text-center">
            <div
              className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-6"
              style={{ backgroundColor: 'var(--urgent-light)' }}
            >
              <AlertCircle size={48} style={{ color: 'var(--urgent)' }} />
            </div>

            <h1
              className="text-3xl font-bold mb-4"
              style={{ color: 'var(--text-primary)' }}
            >
              Oops! Something went wrong
            </h1>

            <p
              className="text-lg mb-8"
              style={{ color: 'var(--text-secondary)' }}
            >
              We're sorry, but something unexpected happened. Don't worry, your prayers are safe.
            </p>

            <div className="space-y-3">
              <button
                onClick={this.handleReset}
                className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Home size={20} />
                Go to Home
              </button>

              <button
                onClick={this.handleReload}
                className="w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border)'
                }}
              >
                <RefreshCw size={20} />
                Reload Page
              </button>
            </div>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details
                className="mt-8 text-left p-4 rounded-lg"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border)'
                }}
              >
                <summary
                  className="cursor-pointer font-semibold mb-2"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Error Details (Dev Only)
                </summary>
                <pre
                  className="text-xs overflow-auto"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {this.state.error.toString()}
                  {'\n\n'}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
