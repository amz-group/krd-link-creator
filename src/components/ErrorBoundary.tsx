import React from 'react';
import { RefreshCw } from 'lucide-react';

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
      message: error?.message || 'هەڵەیەکی چاوەڕواننەکراو ڕوویدا.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 text-center space-y-4">
            <h1 className="text-lg font-bold text-slate-900">
              هەڵەیەک لە بارکردنی پەڕەدا ڕوویدا
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              تکایە پەڕەکە نوێ بکەرەوە. ئەگەر کێشەکە بەردەوام بوو، دڵنیابە لە پەیوەندیی ئینتەرنێت و هەژمارەکەت.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>نوێکردنەوەی پەڕە</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
