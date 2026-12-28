import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, Home, LogIn } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { APP_VERSION } from '@/domain/referentials';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function NotFoundPage(): React.ReactElement {
  const { profile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const targetPath = profile ? '/tableau-de-bord' : '/connexion';
  const targetLabel = profile
    ? 'Retourner au Tableau de Bord'
    : 'Aller à la page de connexion';

  return (
    <div className="flex min-h-screen flex-col items-center justify-between bg-slate-50 p-4 text-slate-900 sm:p-6">
      <div />

      <Card className="w-full max-w-lg border-slate-200 bg-white shadow-lg">
        <CardHeader className="items-center space-y-3 text-center">
          <img
            src="/logo-lifras.jpg"
            alt="Logo Officiel LIFRAS"
            className="h-16 w-16 rounded-full border-2 border-sky-400 bg-white object-cover shadow"
          />
          <Badge
            variant="outline"
            className="border-amber-300 bg-amber-50 font-mono text-xs font-bold text-amber-800"
          >
            Erreur 404
          </Badge>
          <div className="flex items-center gap-2 text-slate-900">
            <Compass className="h-5 w-5 text-sky-700" />
            <CardTitle className="text-xl font-extrabold">
              Page introuvable
            </CardTitle>
          </div>
          <CardDescription className="text-sm text-slate-600">
            L’adresse demandée n’existe pas ou a été déplacée dans le Carnet de
            Bord Digital CMN.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center font-mono text-xs text-slate-600 break-all">
            {location.pathname}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Button
              asChild
              className="flex-1 bg-sky-700 text-white hover:bg-sky-800"
            >
              <Link to={targetPath}>
                {profile ? (
                  <Home className="h-4 w-4" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                <span>{targetLabel}</span>
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(-1)}
              className="sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Page précédente</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <footer className="py-2 text-center text-xs text-slate-500">
        Commission de l’Enseignement LIFRAS — Carnet de Bord Digital CMN •{' '}
        <span className="font-mono">{APP_VERSION}</span>
      </footer>
    </div>
  );
}
