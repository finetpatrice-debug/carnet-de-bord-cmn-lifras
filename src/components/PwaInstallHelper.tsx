import React, { useEffect, useState } from 'react';
import {
  Download,
  ExternalLink,
  Menu,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __cmnDeferredInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

const DISMISS_SESSION_KEY = 'cmn_pwa_install_banner_dismissed';

function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    nav.standalone === true
  );
}

function detectIosDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === 'MacIntel' &&
      window.navigator.maxTouchPoints > 1)
  );
}

function detectEdgeAndroid(): boolean {
  if (typeof window === 'undefined') return false;
  return /EdgA\/|Edge\//i.test(window.navigator.userAgent);
}

/**
 * Bandeau discret réservé à l'écran d'accueil GSM :
 * - Récupère le prompt natif capturé dès la milliseconde 0 dans index.html
 * - Android : déclenche directement la popup native « Installer / Ajouter à l'écran d'accueil »
 * - iPhone / iPad (et repli Edge/Chrome) : affiche un guide visuel rapide en 2 étapes
 * - Automatiquement masqué sur PC (md+) et lorsque l'application est déjà installée
 */
export function PwaInstallHelper(): React.ReactElement | null {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(() =>
      typeof window !== 'undefined'
        ? (window.__cmnDeferredInstallPrompt ?? null)
        : null
    );
  const [isInstalled, setIsInstalled] = useState<boolean>(() =>
    isRunningStandalone()
  );
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DISMISS_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);
  const [isIos] = useState<boolean>(() => detectIosDevice());
  const [isEdgeAndroid] = useState<boolean>(() => detectEdgeAndroid());

  const chromeIntentUrl =
    typeof window !== 'undefined'
      ? `intent://${window.location.host}${window.location.pathname}${window.location.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(
          window.location.href
        )};end`
      : '#';

  useEffect(() => {
    const syncGlobalPrompt = (): void => {
      if (window.__cmnDeferredInstallPrompt) {
        setDeferredPrompt(window.__cmnDeferredInstallPrompt);
      }
    };

    const handleBeforeInstall = (e: Event): void => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__cmnDeferredInstallPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
    };

    const handleAppInstalled = (): void => {
      window.__cmnDeferredInstallPrompt = null;
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuideModal(false);
    };

    syncGlobalPrompt();
    window.addEventListener('cmn-pwa-prompt-ready', syncGlobalPrompt);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('cmn-pwa-prompt-ready', syncGlobalPrompt);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (isInstalled || dismissed) {
    return null;
  }

  const handleDismiss = (): void => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_SESSION_KEY, '1');
    } catch {
      // Ignorer
    }
  };

  const handleInstallClick = async (): Promise<void> => {
    const promptToUse =
      deferredPrompt ?? window.__cmnDeferredInstallPrompt ?? null;
    if (promptToUse) {
      try {
        await promptToUse.prompt();
        const choice = await promptToUse.userChoice;
        if (choice.outcome === 'accepted') {
          setIsInstalled(true);
        }
        window.__cmnDeferredInstallPrompt = null;
        setDeferredPrompt(null);
        return;
      } catch {
        // Repli sur le guide rapide
      }
    }
    setShowGuideModal(true);
  };

  return (
    <>
      {/* Bandeau discret uniquement visible sur GSM (< md) */}
      <div className="flex md:hidden items-center justify-between gap-2 rounded-xl border border-sky-400/40 bg-slate-900/90 px-3 py-2 text-white shadow-lg backdrop-blur-md">
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          className="flex flex-1 items-center gap-2 text-left text-xs font-semibold text-sky-100 hover:text-white"
        >
          <span className="text-base leading-none" aria-hidden="true">
            📲
          </span>
          <span className="leading-snug">
            Installer <strong>LIFRAS</strong> sur votre GSM
          </span>
        </button>
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          className="shrink-0 rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm transition hover:bg-sky-500"
        >
          Installer
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Masquer le bandeau d'installation"
          className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Guide rapide d'installation (iPhone Safari & repli Edge / Chrome Android) */}
      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm md:hidden"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-sky-200 bg-white p-4 text-slate-900 shadow-2xl space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/icon-192.png"
                  alt="Icône LIFRAS CMN"
                  className="h-10 w-10 rounded-xl border border-sky-300 shadow-sm"
                />
                <div>
                  <h2
                    id="pwa-guide-title"
                    className="text-sm font-extrabold text-slate-900"
                  >
                    Installer LIFRAS sur votre GSM
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Accès direct en plein écran depuis l’écran d’accueil
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Fermer le guide d'installation"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIos ? (
              <ol className="space-y-2.5 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-xs text-slate-800">
                <li className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white">
                    1
                  </span>
                  <span>
                    Dans <strong>Safari</strong>, appuyez sur le bouton{' '}
                    <strong className="inline-flex items-center gap-1 text-sky-800">
                      Partager <Share className="h-3.5 w-3.5" />
                    </strong>{' '}
                    en bas de l’écran.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white">
                    2
                  </span>
                  <span>
                    Faites défiler et touchez{' '}
                    <strong className="inline-flex items-center gap-1 text-sky-800">
                      <PlusSquare className="h-3.5 w-3.5" /> Sur l’écran d’accueil
                    </strong>
                    , puis validez sur <strong>Ajouter</strong>.
                  </span>
                </li>
              </ol>
            ) : isEdgeAndroid ? (
              <div className="space-y-3">
                <a
                  href={chromeIntentUrl}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  <span>Ouvrir dans Google Chrome (installation 1 clic)</span>
                </a>

                <div className="relative flex items-center justify-center">
                  <span className="h-px flex-1 bg-slate-200" />
                  <span className="px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    ou rester dans Edge
                  </span>
                  <span className="h-px flex-1 bg-slate-200" />
                </div>

                <ol className="space-y-2.5 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-xs text-slate-800">
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white">
                      1
                    </span>
                    <span>
                      Dans <strong>Microsoft Edge</strong>, appuyez sur le menu{' '}
                      <strong className="inline-flex items-center gap-1 text-sky-800">
                        <Menu className="h-3.5 w-3.5" /> (≡)
                      </strong>{' '}
                      en bas à droite de l’écran.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white">
                      2
                    </span>
                    <span>
                      Appuyez sur{' '}
                      <strong className="inline-flex items-center gap-1 text-sky-800">
                        <Download className="h-3.5 w-3.5" /> Ajouter au téléphone
                      </strong>{' '}
                      (ou <em>Installer</em>).
                    </span>
                  </li>
                </ol>
              </div>
            ) : (
              <div className="space-y-3">
                <a
                  href={chromeIntentUrl}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  <span>Ouvrir dans Google Chrome (installation 1 clic)</span>
                </a>

                <ol className="space-y-2.5 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-xs text-slate-800">
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white">
                      1
                    </span>
                    <span>
                      Ouvrez le menu <strong>⋮</strong> en haut à droite (Chrome /
                      Samsung) ou <strong>≡</strong> en bas à droite (Edge).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white">
                      2
                    </span>
                    <span>
                      Appuyez sur{' '}
                      <strong className="inline-flex items-center gap-1 text-sky-800">
                        <Download className="h-3.5 w-3.5" /> Installer l’application
                      </strong>{' '}
                      (ou <em>Ajouter à l’écran d’accueil</em>).
                    </span>
                  </li>
                </ol>
              </div>
            )}

            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <Smartphone className="h-3.5 w-3.5 shrink-0 text-sky-600" />
              <span>
                L’icône LIFRAS apparaîtra sur votre écran d’accueil et s’ouvrira
                en plein écran.
              </span>
            </div>

            <Button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full bg-sky-600 text-white hover:bg-sky-700"
            >
              Compris
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
