import React from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { translate, type SupportedLanguage } from '@skillbridge/shared';
import { STORAGE_KEYS, readStorage } from '@/services/storage';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected rendering error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[SkillBridge ErrorBoundary]', error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const lang = readStorage<SupportedLanguage>(STORAGE_KEYS.LANGUAGE, 'en');

    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-surface-bg dark:bg-dark-bg text-surface-text dark:text-dark-text">
        <div className="max-w-lg w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-2xl text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {translate(lang, 'errors.unexpectedTitle')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {translate(lang, 'errors.unexpectedDesc')}
            </p>
            {this.state.errorMessage && (
              <p className="text-xs font-mono text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 rounded-xl px-3 py-2 break-words">
                {this.state.errorMessage}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-bold hover:bg-brand-600 transition-colors"
            >
              <RotateCcw className="w-4 h-4" /> {translate(lang, 'errors.tryAgain')}
            </button>
            <button
              type="button"
              onClick={() => {
                this.handleReset();
                window.location.assign('/');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Home className="w-4 h-4" /> {translate(lang, 'errors.goHome')}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
