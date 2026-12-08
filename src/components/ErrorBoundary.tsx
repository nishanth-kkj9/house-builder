import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isPermissionOrQuota =
      /Missing or insufficient permissions|Quota exceeded|permission-denied/i.test(
        this.state.message,
      );

    return (
      <div className="fixed inset-0 z-50 bg-[#0d1117] text-[#f8f6f0] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#161c24] border border-white/14 rounded-2xl p-6 shadow-2xl space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#f87171]">
            {isPermissionOrQuota ? 'Cloud Storage Error' : 'Application Recovery'}
          </div>
          <h1 className="font-display text-xl font-bold">Something went wrong</h1>
          <p className="text-sm text-[#cbd5e1] leading-relaxed">
            {isPermissionOrQuota
              ? 'Cloud storage could not complete the request. Your local draft remains safe.'
              : 'The studio encountered an unexpected error. Reload to restore your workspace.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full py-2.5 px-4 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] text-[#14181f] font-semibold text-sm cursor-pointer"
          >
            Reload Studio
          </button>
        </div>
      </div>
    );
  }
}
