import { AlertTriangle, FileJson, RotateCcw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { LocalStorageResumeRepository } from '../../repositories';
import { FileService } from '../../services';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * Production React Error Boundary providing safe local backup export and reset recovery.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private readonly repository = new LocalStorageResumeRepository();

  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error:', error, info);
  }

  private handleBackup = (): void => {
    const saved = this.repository.load();
    if (saved) {
      FileService.exportResumeAsJson(saved);
    }
  };

  private handleResetAndReload = (): void => {
    this.repository.clear();
    window.location.reload();
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-xl shadow-slate-900/5">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Something went wrong</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Your resume stays safely in your browser. You can export a backup before resetting.
          </p>
          {this.state.message ? (
            <p className="mt-3 rounded-xl bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600">
              {this.state.message}
            </p>
          ) : null}
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={this.handleBackup}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileJson className="h-4 w-4 text-indigo-600" />
              Export Backup
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              Reset &amp; Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
