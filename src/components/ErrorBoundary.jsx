import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 bg-rose-50 border border-rose-200 rounded-3xl m-8 max-w-2xl shadow-xl">
          <h2 className="text-xl font-black text-rose-700 mb-2">Something went wrong in this component.</h2>
          <p className="text-sm text-rose-600 mb-4 font-semibold">{this.state.error && this.state.error.toString()}</p>
          <pre className="text-xs bg-slate-900 text-slate-100 p-4 rounded-xl overflow-auto max-h-60 font-mono">
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </pre>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl transition-all"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
