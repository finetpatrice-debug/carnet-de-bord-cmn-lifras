import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { isChunkLoadError } from '@/domain/errorMessages';
import { APP_VERSION } from '@/domain/referentials';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      isChunkError: false,
    };
  }

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      isChunkError: isChunkLoadError(error),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[AppErrorBoundary]', error, info.componentStack);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleGoHome = (): void => {
    window.location.assign('/');
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const title = this.state.isChunkError
      ? 'Mise à jour disponible'
      : 'Une erreur inattendue est survenue';
    const description = this.state.isChunkError
      ? 'Une nouvelle version de l’application vient d’être publiée. Rechargez la page pour charger les derniers modules.'
      : 'L’affichage a rencontré un problème temporaire. Vos données enregistrées ne sont pas perdues.';

    return (
      <div className="flex min-h-screen flex-col items-center justify-between bg-slate-50 p-4 text-slate-900 sm:p-6">
        <div />

        <Card className="w-full max-w-lg border-amber-200 bg-white shadow-lg">
          <CardHeader className="items-center space-y-3 text-center">
            <img
              src="/logo-lifras.jpg"
              alt="Logo Officiel LIFRAS"
              className="h-16 w-16 rounded-full border-2 border-sky-400 bg-white object-cover shadow"
            />
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl font-extrabold text-slate-900">
              {title}
            </CardTitle>
            <CardDescription className="text-sm text-slate-600">
              {description}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-2.5 sm:flex-row">
            <Button
              type="button"
              onClick={this.handleReload}
              className="flex-1 bg-sky-700 text-white hover:bg-sky-800"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Recharger l’application</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={this.handleGoHome}
              className="sm:w-auto"
            >
              <Home className="h-4 w-4" />
              <span>Retour à l’accueil</span>
            </Button>
          </CardContent>
        </Card>

        <footer className="py-2 text-center text-xs text-slate-500">
          Commission de l’Enseignement LIFRAS — Carnet de Bord Digital CMN •{' '}
          <span className="font-mono">{APP_VERSION}</span>
        </footer>
      </div>
    );
  }
}
