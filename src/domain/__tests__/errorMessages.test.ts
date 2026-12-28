import { describe, expect, it } from 'vitest';
import { formatFriendlyError, isChunkLoadError } from '../errorMessages';

describe('errorMessages', () => {
  it('traduit une erreur réseau Failed to fetch en message français clair', () => {
    expect(formatFriendlyError(new Error('Failed to fetch'))).toBe(
      'Connexion au serveur impossible. Vérifiez votre accès Internet et réessayez.'
    );
  });

  it('détecte et traduit une erreur de chargement de module (ChunkLoadError)', () => {
    const err = new Error(
      'Failed to fetch dynamically imported module: https://carnet-de-bord-cmn.web.app/assets/DashboardPage.js'
    );
    expect(isChunkLoadError(err)).toBe(true);
    expect(formatFriendlyError(err)).toBe(
      'Une nouvelle version de l’application est disponible. Veuillez recharger la page.'
    );
  });

  it('traduit une erreur RLS / permission denied en message français clair', () => {
    expect(
      formatFriendlyError({ message: 'permission denied for table cmn_shared_state' })
    ).toBe('Accès refusé ou session expirée. Veuillez vous reconnecter.');
  });

  it('préserve un message métier déjà rédigé en français', () => {
    const msg = 'Impossible de reclasser cette évaluation vers le même examen.';
    expect(formatFriendlyError(new Error(msg))).toBe(msg);
  });

  it('masque une TypeError technique brute derrière le message de repli', () => {
    const err = new TypeError("Cannot read properties of undefined (reading 'id')");
    expect(formatFriendlyError(err, 'Opération impossible pour le moment.')).toBe(
      'Opération impossible pour le moment.'
    );
  });
});
