/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowDown, Check, Printer } from 'lucide-react';
import { ResilientImage } from './components/ResilientImage';
import heroSmpImg from './assets/images/hero_smp_ambulu_stem_1795917584357.jpg';
import { PemanasanStage } from './components/stages/PemanasanStage';

const PahamiMasalahStage = lazy(() =>
  import('./components/stages/PahamiMasalahStage').then((m) => ({
    default: m.PahamiMasalahStage,
  }))
);
const GaliKonsepStage = lazy(() =>
  import('./components/stages/GaliKonsepStage').then((m) => ({
    default: m.GaliKonsepStage,
  }))
);
const RumusanMasalahStage = lazy(() =>
  import('./components/stages/RumusanMasalahStage').then((m) => ({
    default: m.RumusanMasalahStage,
  }))
);
const RancangStage = lazy(() =>
  import('./components/stages/RancangStage').then((m) => ({
    default: m.RancangStage,
  }))
);
const AnalisisStage = lazy(() =>
  import('./components/stages/AnalisisStage').then((m) => ({
    default: m.AnalisisStage,
  }))
);
const SimpulanWujudkanStage = lazy(() =>
  import('./components/stages/SimpulanWujudkanStage').then((m) => ({
    default: m.SimpulanWujudkanStage,
  }))
);
import {
  DEFAULT_CHARTER,
  DEFAULT_HABIT_BLUEPRINT,
  DEFAULT_PROBLEM_STATEMENT,
  DEFAULT_TIME_BUDGET,
  STAGES,
  type HabitBlueprint,
  type ProblemStatement,
  type StageId,
  type StudentCharter,
  type TimeBudget,
} from './types/stem';

const STORAGE_KEY = 'smpn1ambulu_stem_disiplin_v1';

function loadSavedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as {
      budget?: TimeBudget;
      blueprint?: HabitBlueprint;
      problemStatement?: ProblemStatement;
      charter?: StudentCharter;
      completedStages?: StageId[];
    };
  } catch {
    return null;
  }
}

export default function App() {
  const saved = loadSavedState();
  const [activeStage, setActiveStage] = useState<StageId>('pemanasan');
  const [completedStages, setCompletedStages] = useState<StageId[]>(
    saved?.completedStages ?? []
  );
  const [budget, setBudget] = useState<TimeBudget>(
    saved?.budget ?? DEFAULT_TIME_BUDGET
  );
  const [blueprint, setBlueprint] = useState<HabitBlueprint>(
    saved?.blueprint ?? DEFAULT_HABIT_BLUEPRINT
  );
  const [problemStatement, setProblemStatement] = useState<ProblemStatement>(
    saved?.problemStatement ?? DEFAULT_PROBLEM_STATEMENT
  );
  const [charter, setCharter] = useState<StudentCharter>(
    saved?.charter ?? DEFAULT_CHARTER
  );

  const workspaceRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          budget,
          blueprint,
          problemStatement,
          charter,
          completedStages,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [budget, blueprint, problemStatement, charter, completedStages]);

  const markComplete = (id: StageId) => {
    setCompletedStages((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const navigateToStage = (id: StageId, shouldScroll = true) => {
    setActiveStage(id);
    if (shouldScroll && workspaceRef.current) {
      workspaceRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePrintWorksheet = () => {
    if (activeStage !== 'simpulan-wujudkan') {
      setActiveStage('simpulan-wujudkan');
      window.setTimeout(() => {
        window.print();
      }, 150);
    } else {
      window.print();
    }
  };

  const handleResetAllProgress = () => {
    setBudget(DEFAULT_TIME_BUDGET);
    setBlueprint(DEFAULT_HABIT_BLUEPRINT);
    setProblemStatement(DEFAULT_PROBLEM_STATEMENT);
    setCharter(DEFAULT_CHARTER);
    setCompletedStages([]);
    setActiveStage('pemanasan');
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const currentStageMeta =
    STAGES.find((s) => s.id === activeStage) ?? STAGES[0];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            DisiplinLab Ambulu
          </a>

          {/* Zone 2: 5 concise single-line text links */}
          <nav
            aria-label="Navigasi Tahap Pembelajaran"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => navigateToStage('pemanasan')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Pemanasan
            </button>
            <button
              type="button"
              onClick={() => navigateToStage('pahami-masalah')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Masalah
            </button>
            <button
              type="button"
              onClick={() => navigateToStage('gali-konsep')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Konsep STEM
            </button>
            <button
              type="button"
              onClick={() => navigateToStage('rancang')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Rancang
            </button>
            <button
              type="button"
              onClick={() => navigateToStage('simpulan-wujudkan')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Wujudkan
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrintWorksheet}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Cetak LKPD
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split Section */}
        <section className="max-w-7xl mx-auto px-6 py-10 md:py-12 no-print">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5 py-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                <span>SMP Negeri 1 Ambulu</span>
                <span aria-hidden="true">·</span>
                <span>Kelas 7</span>
                <span aria-hidden="true">·</span>
                <span>Bimbingan &amp; Konseling Berbasis STEM</span>
              </div>

              <h1
                className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-slate-900 leading-[1.15] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Merancang Disiplin Diri sebagai Sistem Rekayasa Harian
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                Disiplin bukan sekadar aturan hafalan atau tekad sesaat. Melalui 7 tahap inkuiri STEM—dari Pemanasan hingga Wujudkan—kamu akan memahami cara kerja otak, teknologi fokus, rekayasa kebiasaan, dan perhitungan waktu 24 jam.
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <button
                  type="button"
                  onClick={() => navigateToStage('pemanasan')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Mulai Tahap 01: Pemanasan
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="text-xs font-mono font-medium text-slate-600 tabular-nums">
                  Progres: {completedStages.length}/7 Tahap Selesai
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 min-h-[280px] lg:min-h-[360px]">
              <ResilientImage
                src={heroSmpImg}
                alt="Siswa Kelas 7 SMP Negeri 1 Ambulu berkolaborasi dalam proyek STEM"
                className="w-full h-full lg:h-full object-cover"
                fallbackLabel="Kolaborasi STEM Siswa Kelas 7 SMP Negeri 1 Ambulu"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                <p className="text-sm font-semibold">
                  Laboratorium Kebiasaan Siswa Kelas 7
                </p>
                <p className="text-xs text-slate-200 mt-0.5">
                  Science · Technology · Engineering · Mathematics untuk kemandirian belajar
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 7-Stage STEM Workspace */}
        <section
          ref={workspaceRef}
          aria-label="Alur Pembelajaran 7 Tahap STEM"
          className="max-w-7xl mx-auto px-6 pb-16 space-y-6"
        >
          {/* 7-Stage Stepper Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-2 no-print">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {STAGES.map((stage) => {
                const isActive = activeStage === stage.id;
                const isDone = completedStages.includes(stage.id);
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => navigateToStage(stage.id, false)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-sky-600 text-white'
                        : isDone
                          ? 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className="font-mono tabular-nums">{stage.number}.</span>
                    <span>{stage.shortLabel}</span>
                    {isDone && !isActive && (
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Stage Context Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1 no-print">
            <span>
              Aktif: <strong className="text-slate-800">{currentStageMeta.title}</strong>
            </span>
            <span>Fokus Inkuiri: {currentStageMeta.stemFocus}</span>
          </div>

          {/* Active Stage Interactive Content */}
          <Suspense
            fallback={
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-600">
                Memuat tahap pembelajaran...
              </div>
            }
          >
            {activeStage === 'pemanasan' && (
              <PemanasanStage
                onComplete={() => markComplete('pemanasan')}
                onNext={() => navigateToStage('pahami-masalah')}
              />
            )}

            {activeStage === 'pahami-masalah' && (
              <PahamiMasalahStage
                onComplete={() => markComplete('pahami-masalah')}
                onNext={() => navigateToStage('gali-konsep')}
              />
            )}

            {activeStage === 'gali-konsep' && (
              <GaliKonsepStage
                onComplete={() => markComplete('gali-konsep')}
                onNext={() => navigateToStage('rumusan-masalah')}
              />
            )}

            {activeStage === 'rumusan-masalah' && (
              <RumusanMasalahStage
                problemStatement={problemStatement}
                onChange={setProblemStatement}
                onComplete={() => markComplete('rumusan-masalah')}
                onNext={() => navigateToStage('rancang')}
              />
            )}

            {activeStage === 'rancang' && (
              <RancangStage
                budget={budget}
                blueprint={blueprint}
                onBudgetChange={setBudget}
                onBlueprintChange={setBlueprint}
                onComplete={() => markComplete('rancang')}
                onNext={() => navigateToStage('analisis')}
              />
            )}

            {activeStage === 'analisis' && (
              <AnalisisStage
                budget={budget}
                blueprint={blueprint}
                onComplete={() => markComplete('analisis')}
                onNext={() => navigateToStage('simpulan-wujudkan')}
                onBackToDesign={() => navigateToStage('rancang')}
              />
            )}

            {activeStage === 'simpulan-wujudkan' && (
              <SimpulanWujudkanStage
                budget={budget}
                blueprint={blueprint}
                problemStatement={problemStatement}
                charter={charter}
                onCharterChange={setCharter}
                onComplete={() => markComplete('simpulan-wujudkan')}
              />
            )}
          </Suspense>
        </section>
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 no-print">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <span>SMP Negeri 1 Ambulu</span>
            <span aria-hidden="true">·</span>
            <span>Materi Disiplin Diri Berbasis STEM</span>
            <span aria-hidden="true">·</span>
            <span>Siswa Kelas 7</span>
          </div>
          <button
            type="button"
            onClick={handleResetAllProgress}
            className="text-slate-600 hover:text-slate-900 underline underline-offset-4 transition-colors"
          >
            Atur Ulang Semua Isian
          </button>
        </div>
      </footer>
    </div>
  );
}
