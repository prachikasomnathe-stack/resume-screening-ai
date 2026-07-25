import React, { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="glass p-6 rounded-2xl border border-red-500/20 bg-red-950/10 flex flex-col items-center justify-center text-center max-w-lg mx-auto my-12 space-y-4">
          <AlertTriangle className="w-10 h-10 text-red-500" />
          <h3 className="text-white font-bold text-md">Something went wrong</h3>
          <p className="text-gray-400 text-xs leading-relaxed font-mono">
            {this.state.error?.message || 'Unknown render error'}
          </p>
          <button
            onClick={this.handleReset}
            className="px-4 py-2 rounded-xl bg-red-950/40 border border-red-500/20 hover:bg-red-900/40 text-xs font-bold text-red-400 flex items-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reload Workspace
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
