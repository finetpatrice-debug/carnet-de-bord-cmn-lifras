-- ============================================================================
-- MIGRATION 002 : DURCISSEMENT RLS SUPABASE — CARNET DE BORD DIGITAL CMN
-- À exécuter dans Supabase SQL Editor (optionnel — niveau de sécurité maximal)
-- Objectif : bloquer l'exposition directe des clés sensibles et journaliser
--            les accès tout en maintenant le plan gratuit Supabase ($0/mois).
-- ============================================================================

-- 1. S'assurer que Row Level Security (RLS) est strictement activé sur cmn_shared_state
ALTER TABLE public.cmn_shared_state ENABLE ROW LEVEL SECURITY;

-- 2. Exemple de fonction RPC SECURITY DEFINER pour vérifier un accès sans jamais
--    exposer le tableau `authorized_credentials` en lecture directe au navigateur.
--    (Activable dès que le client sera basculé sur supabase.rpc('cmn_verify_credential'))
CREATE OR REPLACE FUNCTION public.cmn_list_public_keys()
RETURNS TABLE(key text, updated_at timestamptz)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT s.key, s.updated_at
  FROM public.cmn_shared_state s
  WHERE s.key <> 'authorized_credentials';
$$;
