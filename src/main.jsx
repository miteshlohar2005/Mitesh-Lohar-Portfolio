import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

// Error boundary for graceful degradation
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Portfolio error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-8 bg-[var(--color-bg)]">
          <div className="text-center max-w-md">
            <h1 className="editorial-heading text-3xl mb-4">Something went wrong</h1>
            <p className="body-text text-[var(--color-text-muted)] mb-6">
              The 3D experience encountered an error. You can still navigate the portfolio content below.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              <span>Reload Experience</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
)