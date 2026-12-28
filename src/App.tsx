import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider } from '@/features/auth/AuthContext';
import { LoginPage } from '@/features/auth/LoginPage';
import { ProtectedLayout } from '@/features/auth/ProtectedLayout';
import { RoleProtectedRoute } from '@/features/auth/RoleProtectedRoute';
import { AdminStoreProvider } from '@/features/admin/AdminStoreContext';
import { AppErrorBoundary } from '@/components/AppErrorBoundary';
import { NotFoundPage } from '@/components/NotFoundPage';

const DashboardPage = lazy(() =>
  import('@/features/dashboard/DashboardPage').then((m) => ({
    default: m.DashboardPage,
  }))
);
const EvaluationPage = lazy(() =>
  import('@/features/evaluation/EvaluationPage').then((m) => ({
    default: m.EvaluationPage,
  }))
);
const ImportPage = lazy(() =>
  import('@/features/import/ImportPage').then((m) => ({
    default: m.ImportPage,
  }))
);
const AdminPage = lazy(() =>
  import('@/features/admin/AdminPage').then((m) => ({
    default: m.AdminPage,
  }))
);

function RouteLoadingFallback(): React.ReactElement {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-600">
      <Loader2 className="h-7 w-7 animate-spin text-sky-600" />
      <p className="text-sm font-medium">Chargement du module…</p>
    </div>
  );
}

export function App(): React.ReactElement {
  // Passage automatique en plein écran sur smartphone dès la première interaction tactile
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const isMobileViewport =
      window.matchMedia('(max-width: 767px)').matches ||
      window.matchMedia('(pointer: coarse)').matches;
    const isAlreadyStandalone =
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: standalone)').matches;

    if (!isMobileViewport || isAlreadyStandalone) return;
    if (typeof document.documentElement.requestFullscreen !== 'function') return;

    const handleFirstMobileTap = (event: MouseEvent): void => {
      if (sessionStorage.getItem('cmn_fs_dismissed') === '1') return;
      if (document.fullscreenElement) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        ['INPUT', 'TEXTAREA', 'SELECT', 'OPTION'].includes(target.tagName)
      ) {
        return;
      }
      document.documentElement
        .requestFullscreen({ navigationUI: 'hide' })
        .catch(() => {
          // Ignorer si refusé par le navigateur (ex. iOS Safari hors PWA installée)
        });
      window.removeEventListener('click', handleFirstMobileTap, true);
    };

    window.addEventListener('click', handleFirstMobileTap, true);
    return () => {
      window.removeEventListener('click', handleFirstMobileTap, true);
    };
  }, []);

  return (
    <AppErrorBoundary>
      <AuthProvider>
        <AdminStoreProvider>
          <BrowserRouter>
          <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<Navigate to="/tableau-de-bord" replace />} />
            <Route path="/connexion" element={<LoginPage />} />

          <Route element={<ProtectedLayout />}>
            {/* Accessible aux 3 rôles réglementaires */}
            <Route
              element={
                <RoleProtectedRoute
                  allowedRoles={[
                    'ADMIN_DTF',
                    'MN_EVALUATOR',
                    'CMN_CANDIDATE',
                  ]}
                />
              }
            >
              <Route path="/tableau-de-bord" element={<DashboardPage />} />
            </Route>

            {/* Réservé aux évaluateurs MN et administrateurs DTF */}
            <Route
              element={
                <RoleProtectedRoute
                  allowedRoles={['ADMIN_DTF', 'MN_EVALUATOR']}
                />
              }
            >
              <Route path="/evaluations" element={<EvaluationPage />} />
            </Route>

            {/* Réservé exclusivement aux administrateurs DTF */}
            <Route
              element={<RoleProtectedRoute allowedRoles={['ADMIN_DTF']} />}
            >
              <Route path="/import-excel" element={<ImportPage />} />
              <Route path="/administration" element={<AdminPage />} />
            </Route>
          </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </Suspense>
        </BrowserRouter>
        </AdminStoreProvider>
      </AuthProvider>
    </AppErrorBoundary>
  );
}

export default App;
