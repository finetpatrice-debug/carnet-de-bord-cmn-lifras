import React, { useEffect, useState } from 'react';
import {
  THEORY_DISPENSE_NOTE,
  THEORY_DISPENSE_THRESHOLD,
  THEORY_EXAM_SUBJECTS,
  type CandidateTheoryExamSheet,
  type TheorySubjectCode,
  type TheorySubjectEntry,
} from '@/domain/theoryExam';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CheckCircle2, Save } from 'lucide-react';

interface TheoryExamScoringCardProps {
  candidateId: string;
  candidateName: string;
  defaultPresidentName: string;
  savedSheet: CandidateTheoryExamSheet;
  onSaveSheet: (partialSheet: CandidateTheoryExamSheet) => void;
  onDraftChange?: (draftSheet: CandidateTheoryExamSheet, dirtyCodes: TheorySubjectCode[]) => void;
}

const WHEEL_OPTIONS: number[] = [];
for (let v = 20; v >= 0; v -= 0.5) {
  WHEEL_OPTIONS.push(v);
}

function clampPoints(raw: string | number | null): number | null {
  if (raw === '' || raw === null || raw === undefined) return null;
  const parsed = typeof raw === 'number' ? raw : Number(String(raw).replace(',', '.'));
  if (!Number.isFinite(parsed)) return null;
  const clamped = Math.max(0, Math.min(20, Math.round(parsed * 2) / 2));
  return clamped;
}

export function TheoryExamScoringCard({
  candidateId,
  candidateName,
  defaultPresidentName,
  savedSheet,
  onSaveSheet,
  onDraftChange,
}: TheoryExamScoringCardProps): React.ReactElement {
  const [draft, setDraft] = useState<CandidateTheoryExamSheet>({});
  const [dirtySubjects, setDirtySubjects] = useState<Set<TheorySubjectCode>>(
    () => new Set()
  );
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // Recharge proprement la fiche existante quand on change de candidat ou qu'une synchro Supabase arrive
  useEffect(() => {
    setDraft(savedSheet ?? {});
    setDirtySubjects(new Set());
    setSavedToast(null);
  }, [candidateId, savedSheet]);

  const updateSubject = (
    code: TheorySubjectCode,
    updater: (prev: TheorySubjectEntry) => TheorySubjectEntry
  ): void => {
    setSavedToast(null);
    setDraft((prev) => {
      const current: TheorySubjectEntry = prev[code] ?? {
        points: null,
        dispense: null,
        president_name: '',
      };
      const updated = updater(current);
      const nextDraft: CandidateTheoryExamSheet = {
        ...prev,
        [code]: {
          ...updated,
          president_name:
            updated.president_name.trim().length > 0
              ? updated.president_name
              : updated.points !== null || updated.dispense !== null
                ? defaultPresidentName
                : '',
          updated_at: new Date().toISOString(),
        },
      };
      const nextDirty = new Set(dirtySubjects);
      nextDirty.add(code);
      setDirtySubjects(nextDirty);
      onDraftChange?.(nextDraft, Array.from(nextDirty));
      return nextDraft;
    });
  };

  const handlePointsChange = (
    code: TheorySubjectCode,
    raw: string | number | null
  ): void => {
    const pts = clampPoints(raw);
    updateSubject(code, (prev) => ({
      ...prev,
      points: pts,
      dispense:
        pts === null
          ? prev.dispense
          : pts >= THEORY_DISPENSE_THRESHOLD
            ? 'OUI'
            : 'NON',
    }));
  };

  const handleStepPoints = (code: TheorySubjectCode, delta: number): void => {
    const existing = draft[code]?.points;
    const base = existing !== null && existing !== undefined ? existing : 10;
    handlePointsChange(code, base + delta);
  };

  const handleDispenseToggle = (
    code: TheorySubjectCode,
    choice: 'OUI' | 'NON'
  ): void => {
    updateSubject(code, (prev) => ({
      ...prev,
      dispense: prev.dispense === choice ? null : choice,
    }));
  };

  const handlePresidentNameChange = (
    code: TheorySubjectCode,
    name: string
  ): void => {
    setSavedToast(null);
    setDraft((prev) => {
      const current: TheorySubjectEntry = prev[code] ?? {
        points: null,
        dispense: null,
        president_name: '',
      };
      const nextDraft: CandidateTheoryExamSheet = {
        ...prev,
        [code]: {
          ...current,
          president_name: name,
          updated_at: new Date().toISOString(),
        },
      };
      const nextDirty = new Set(dirtySubjects);
      nextDirty.add(code);
      setDirtySubjects(nextDirty);
      onDraftChange?.(nextDraft, Array.from(nextDirty));
      return nextDraft;
    });
  };

  const handleSaveOnlyTheory = (): void => {
    const partial: CandidateTheoryExamSheet = {};
    const codesToSave =
      dirtySubjects.size > 0
        ? Array.from(dirtySubjects)
        : (Object.keys(draft) as TheorySubjectCode[]);
    for (const code of codesToSave) {
      if (draft[code]) {
        partial[code] = draft[code];
      }
    }
    if (Object.keys(partial).length === 0) return;
    onSaveSheet(partial);
    setDirtySubjects(new Set());
    onDraftChange?.(draft, []);
    setSavedToast(
      `Cotations théoriques enregistrées sur Supabase pour ${candidateName}.`
    );
  };

  const filledCount = THEORY_EXAM_SUBJECTS.filter(
    (s) => draft[s.code]?.points !== null && draft[s.code]?.points !== undefined
  ).length;
  const dispensesCount = THEORY_EXAM_SUBJECTS.filter(
    (s) => draft[s.code]?.dispense === 'OUI'
  ).length;

  return (
    <Card className="overflow-hidden border-slate-200">
      <CardHeader className="border-b bg-slate-900 py-3 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge className="bg-sky-500 text-white">THÉORIE</Badge>
            <CardTitle className="text-sm font-bold text-white">
              COTATIONS DE L’EXAMEN THÉORIQUE
            </CardTitle>
          </div>
          <span className="text-xs text-slate-300">
            {filledCount} / {THEORY_EXAM_SUBJECTS.length} cotées
            {dispensesCount > 0 ? ` • ${dispensesCount} dispense(s)` : ''}
          </span>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th className="px-3.5 py-2.5 whitespace-nowrap">Matières</th>
                <th className="px-3 py-2.5 text-center whitespace-nowrap">
                  Points (/20)
                </th>
                <th className="px-3 py-2.5 text-center whitespace-nowrap">
                  Dispenses
                </th>
                <th className="px-3 py-2.5 whitespace-nowrap">
                  Président (Nom)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {THEORY_EXAM_SUBJECTS.map((subj) => {
                const entry = draft[subj.code];
                const pts = entry?.points ?? null;
                const disp = entry?.dispense ?? null;
                const presName = entry?.president_name ?? '';
                const isDirty = dirtySubjects.has(subj.code);

                return (
                  <tr
                    key={subj.code}
                    className={`transition-colors hover:bg-slate-50/70 ${
                      isDirty ? 'bg-sky-50/40' : ''
                    }`}
                  >
                    <td className="px-3.5 py-2.5 font-bold text-slate-900 whitespace-nowrap">
                      {subj.label}
                    </td>

                    <td className="px-3 py-2 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Diminuer les points de ${subj.label}`}
                          onClick={() => handleStepPoints(subj.code, -0.5)}
                          className="h-8 w-7 rounded-md border border-slate-300 bg-slate-50 font-bold text-slate-800 transition hover:border-sky-400 hover:bg-sky-50"
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min={0}
                          max={20}
                          step={0.5}
                          placeholder="—"
                          aria-label={`Points sur 20 pour ${subj.label}`}
                          value={pts === null ? '' : String(pts)}
                          onChange={(e) =>
                            handlePointsChange(subj.code, e.target.value)
                          }
                          className="h-8 w-14 rounded-md border border-slate-300 bg-white px-1.5 text-center font-mono text-xs font-bold text-slate-900 focus:border-sky-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          aria-label={`Augmenter les points de ${subj.label}`}
                          onClick={() => handleStepPoints(subj.code, 0.5)}
                          className="h-8 w-7 rounded-md border border-slate-300 bg-slate-50 font-bold text-slate-800 transition hover:border-sky-400 hover:bg-sky-50"
                        >
                          +
                        </button>
                        <span className="font-mono font-bold text-slate-500 pl-0.5">
                          /20
                        </span>
                        <select
                          aria-label={`Roulette de points pour ${subj.label}`}
                          title="Choisir à la roulette (0 à 20)"
                          value={pts === null ? '' : String(pts)}
                          onChange={(e) =>
                            handlePointsChange(subj.code, e.target.value)
                          }
                          className="ml-1 h-8 rounded-md border border-slate-300 bg-white px-1 font-mono text-[11px] font-semibold text-slate-700 focus:border-sky-500 focus:outline-none"
                        >
                          <option value="">▾</option>
                          {WHEEL_OPTIONS.map((val) => (
                            <option key={val} value={String(val)}>
                              {String(val).replace('.', ',')} / 20
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="px-3 py-2 text-center whitespace-nowrap">
                      <div className="inline-flex overflow-hidden rounded-md border border-slate-300">
                        <button
                          type="button"
                          onClick={() => handleDispenseToggle(subj.code, 'OUI')}
                          className={`px-3 py-1.5 text-[11px] font-extrabold transition ${
                            disp === 'OUI'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
                          }`}
                        >
                          OUI
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDispenseToggle(subj.code, 'NON')}
                          className={`border-l border-slate-300 px-3 py-1.5 text-[11px] font-extrabold transition ${
                            disp === 'NON'
                              ? 'bg-rose-600 text-white'
                              : 'bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-800'
                          }`}
                        >
                          NON
                        </button>
                      </div>
                    </td>

                    <td className="px-3 py-2 min-w-[155px]">
                      <input
                        type="text"
                        placeholder="Nom du président..."
                        aria-label={`Président de la matière ${subj.label}`}
                        value={presName}
                        onChange={(e) =>
                          handlePresidentNameChange(subj.code, e.target.value)
                        }
                        className="h-8 w-full rounded-md border border-slate-300 bg-white px-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Texte annexé + sauvegarde dédiée par président de matière */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-slate-800">
              {THEORY_DISPENSE_NOTE}
            </p>
            <p className="text-[11px] text-slate-500">
              Chaque président peut encoder sa matière indépendamment sans écraser les autres résultats.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={handleSaveOnlyTheory}
            disabled={dirtySubjects.size === 0 && filledCount === 0}
            className="bg-sky-600 text-white hover:bg-sky-700"
          >
            <Save className="h-3.5 w-3.5" />
            Enregistrer les cotations théoriques
          </Button>
        </div>

        {savedToast && (
          <div className="flex items-center gap-2 border-t border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{savedToast}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
