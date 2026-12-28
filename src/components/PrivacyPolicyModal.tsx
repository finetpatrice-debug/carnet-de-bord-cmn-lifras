import React, { useEffect } from 'react';
import { Shield, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({
  open,
  onClose,
}: PrivacyPolicyModalProps): React.ReactElement | null {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-3 sm:p-6 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-policy-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* En-tête */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-slate-900 px-4 py-3.5 text-white sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
              <Shield className="h-4 w-4" />
            </div>
            <h2
              id="privacy-policy-title"
              className="truncate text-sm font-extrabold sm:text-base"
            >
              Politique de confidentialité (RGPD — UE 2016/679)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la politique de confidentialité"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Corps scrollable */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 text-xs leading-relaxed text-slate-700 sm:px-6 sm:text-sm">
          <p>
            La présente politique explique comment vos données personnelles sont
            collectées, utilisées et protégées sur le Carnet de Bord Digital
            CMN, conformément au Règlement Général sur la Protection des Données
            (RGPD — Règlement UE 2016/679) et à la législation belge applicable.
          </p>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">
              1. Responsable du traitement
            </h3>
            <p>
              Responsable du traitement : Diving Technical Framework (Carnet de
              Bord Digital CMN).
            </p>
            <p>
              Pour toute question relative à la protection de vos données
              personnelles ou pour exercer vos droits RGPD, vous pouvez nous
              contacter à l’adresse suivante :{' '}
              <a
                href="mailto:enseignement@lifras.be"
                className="font-semibold text-sky-700 underline hover:text-sky-900"
              >
                enseignement@lifras.be
              </a>
              .
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">
              2. Données collectées
            </h3>
            <p>
              Les données personnelles traitées sur la plateforme sont
              strictement limitées aux informations nécessaires à
              l’organisation, au suivi des évaluations des Cursus Candidats
              Moniteurs Nationaux.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">
              3. Finalités, base légale et conservation (RGPD — art. 6)
            </h3>
            <p>
              Vos données sont traitées exclusivement pour l’organisation et le
              suivi des évaluations des Cursus Candidats Moniteurs Nationaux et
              à la transmission des évaluations aux personnes habilitées.
            </p>
            <p>
              Ces traitements reposent sur l’exécution des missions
              d’enseignement et de suivi fédéral (article 6.1.b du RGPD), ainsi
              que sur l’intérêt légitime lié à l’intégrité des évaluations
              (article 6.1.f du RGPD).
            </p>
            <p>
              Les données sont conservées uniquement pour la durée nécessaire au
              suivi fédéral et ne font l’objet d’aucune exploitation
              commerciale.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">4. Sécurité</h3>
            <p>
              L&apos;application met en œuvre des mesures techniques et
              organisationnelles adaptées afin de protéger vos données
              personnelles contre tout accès non autorisé, perte ou altération
              (chiffrement intégral des connexions en HTTPS, accès restreint et
              blocage de l’indexation par les moteurs de recherche).
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">
              5. Vos droits RGPD (Belgique / UE)
            </h3>
            <p>
              Conformément au RGPD, vous disposez des droits suivants sur vos
              données personnelles : droit d’accès, de rectification,
              d’effacement (sous réserve des obligations de traçabilité
              fédérale), de limitation du traitement et d’opposition.
            </p>
            <p>
              Pour exercer vos droits, envoyez un e-mail à{' '}
              <a
                href="mailto:enseignement@lifras.be"
                className="font-semibold text-sky-700 underline hover:text-sky-900"
              >
                enseignement@lifras.be
              </a>
              .
            </p>
            <p>
              Vous disposez également du droit d’introduire une réclamation
              auprès de l’Autorité de Protection des Données (APD — Belgique) :{' '}
              <a
                href="https://www.autoriteprotectiondonnees.be"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-700 underline hover:text-sky-900"
              >
                www.autoriteprotectiondonnees.be
              </a>
              .
            </p>
          </section>
        </div>

        {/* Pied fixe */}
        <div className="flex shrink-0 items-center justify-end border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
          <Button
            type="button"
            onClick={onClose}
            className="bg-slate-900 text-white hover:bg-slate-800"
          >
            Fermer
          </Button>
        </div>
      </div>
    </div>
  );
}
