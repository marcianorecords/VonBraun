import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Erro inesperado ao renderizar o aplicativo.',
    };
  }

  componentDidCatch(): void {
    // Estado de erro já tratado pela interface de recuperação
  }

  handleReset = (): void => {
    try {
      window.localStorage.removeItem('healthtech_rdc509_dataset_v1');
    } catch {
      // Ignore storage access errors on restricted browsers
    }
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 text-slate-900 dark:text-slate-100">
          <div className="max-w-md w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Não foi possível carregar a tela
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Ocorreu uma falha de leitura no navegador. Você pode restaurar os
              dados iniciais do sistema para continuar utilizando o painel.
            </p>
            {this.state.errorMessage && (
              <p className="rounded-lg bg-slate-100 dark:bg-slate-800 p-3 font-mono text-xs text-slate-700 dark:text-slate-300 break-words">
                {this.state.errorMessage}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleReset}
              className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
            >
              Restaurar dados e recarregar
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
