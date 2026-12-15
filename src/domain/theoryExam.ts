import type { ExamCode } from './types';

export type TheorySubjectCode =
  | 'MEDECINE'
  | 'GENERALITE'
  | 'MER_COURANTS'
  | 'MEDITERRANEE'
  | 'GESTION_DEBAT';

export interface TheorySubjectDefinition {
  code: TheorySubjectCode;
  label: string;
}

export const THEORY_EXAM_SUBJECTS: TheorySubjectDefinition[] = [
  { code: 'MEDECINE', label: 'MÉDECINE' },
  { code: 'GENERALITE', label: 'GÉNÉRALITÉ' },
  { code: 'MER_COURANTS', label: 'MER À COURANTS' },
  { code: 'MEDITERRANEE', label: 'MÉDITERRANÉE' },
  { code: 'GESTION_DEBAT', label: 'GESTION DE DÉBAT' },
];

export const THEORY_SUBJECTS_BY_EXAM: Partial<
  Record<ExamCode, TheorySubjectDefinition[]>
> = {
  EXAMEN_THEORIQUE: [
    { code: 'MEDECINE', label: 'MÉDECINE' },
    { code: 'GENERALITE', label: 'GÉNÉRALITÉ' },
    { code: 'MER_COURANTS', label: 'MER À COURANTS' },
  ],
  GESTION_DEBAT: [{ code: 'GESTION_DEBAT', label: 'GESTION DE DÉBAT' }],
  ORGA_MER: [{ code: 'MEDITERRANEE', label: 'MÉDITERRANÉE' }],
};

export interface TheorySubjectEntry {
  points: number | null;
  dispense: 'OUI' | 'NON' | null;
  president_name: string;
  updated_at?: string;
}

export type CandidateTheoryExamSheet = Partial<
  Record<TheorySubjectCode, TheorySubjectEntry>
>;

export type TheoryExamGradesByCandidate = Record<
  string,
  CandidateTheoryExamSheet
>;

export const THEORY_DISPENSE_THRESHOLD = 14;

export const THEORY_DISPENSE_NOTE =
  'Les dispenses sont accordées pour les matières ayant obtenu 14/20';
