/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, Check, Printer } from 'lucide-react';
import type { User } from 'firebase/auth';
import { ResilientImage } from './components/ResilientImage';
import {
  SheetsRecorderPanel,
  type PendingSheetAction,
} from './components/SheetsRecorderPanel';
import heroSmpImg from './assets/images/hero_smp_ambulu_stem_1795917584357.jpg';
import { PemanasanStage } from './components/stages/PemanasanStage';
import {
  clearCachedToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from './services/googleAuth';
import {
  appendActivityRows,
  appendCharterSnapshot,
  createActivitySpreadsheet,
  extractSpreadsheetId,
  fetchSpreadsheetMetadata,
} from './services/googleSheets';
import {
  DEFAULT_CHARTER,
  DEFAULT_HABIT_BLUEPRINT,
  DEFAULT_PROBLEM_STATEMENT,
  DEFAULT_TIME_BUDGET,
  STAGES,
  type ActivityLogEntry,
  type HabitBlueprint,
  type ProblemStatement,
  type SheetConnection,
  type StageId,
  type StudentCharter,
  type TimeBudget,
} from './types/stem';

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

const STORAGE_KEY = 'smpn1ambulu_stem_disiplin_v2';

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
      activityLog?: ActivityLogEntry[];
      connection?: SheetConnection | null;
    };
  } catch {
    return null;
  }
}

export default function App() {
  const saved = loadSavedState();
  const [activeStage, setActiveStage] = useState<StageId>('pemanasan');
  const [completedStages, setCompletedStages] = useState<StageId[]>(
    Array.isArray(saved?.completedStages) ? saved.completedStages : []
  );
  const [budget, setBudget] = useState<TimeBudget>({
    ...DEFAULT_TIME_BUDGET,
    ...(saved?.budget ?? {}),
  });
  const [blueprint, setBlueprint] = useState<HabitBlueprint>({
    ...DEFAULT_HABIT_BLUEPRINT,
    ...(saved?.blueprint ?? {}),
  });
  const [problemStatement, setProblemStatement] = useState<ProblemStatement>({
    ...DEFAULT_PROBLEM_STATEMENT,
    ...(saved?.problemStatement ?? {}),
  });
  const [charter, setCharter] = useState<StudentCharter>({
    ...DEFAULT_CHARTER,
    ...(saved?.charter ?? {}),
    hariSelesai:
      Array.isArray(saved?.charter?.hariSelesai) &&
      saved.charter.hariSelesai.length === 7
        ? saved.charter.hariSelesai
        : DEFAULT_CHARTER.hariSelesai,
  });
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(
    Array.isArray(saved?.activityLog) ? saved.activityLog : []
  );
  const [connection, setConnection] = useState<SheetConnection | null>(
    saved?.connection ?? null
  );

  // Google Sheets OAuth & Sync State
  const [user, setUser] = useState<User | null>(null);
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [autoSyncAuthorized, setAutoSyncAuthorized] = useState<boolean>(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [sheetStatus, setSheetStatus] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingSheetAction | null>(
    null
  );

  const workspaceRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const unsub = initAuth(
      (authedUser) => {
        setUser(authedUser);
        setNeedsAuth(false);
      },
      () => {
        setNeedsAuth(true);
        setAutoSyncAuthorized(false);
      }
    );
    return () => unsub();
  }, []);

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
          activityLog: activityLog.slice(-100),
          connection,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    budget,
    blueprint,
    problemStatement,
    charter,
    completedStages,
    activityLog,
    connection,
  ]);

  const handleAuthError = (err: unknown): boolean => {
    if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
      clearCachedToken();
      setNeedsAuth(true);
      setAutoSyncAuthorized(false);
      setSheetError('Sesi Google berakhir. Silakan klik "Sign in with Google" kembali.');
      return true;
    }
    return false;
  };

  const recordActivity = useCallback(
    (stageId: StageId, action: string, detail: string) => {
      const stageMeta = STAGES.find((s) => s.id === stageId);
      const entry: ActivityLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toLocaleString('id-ID', {
          dateStyle: 'short',
          timeStyle: 'medium',
        }),
        stageId,
        stageLabel: stageMeta
          ? `${stageMeta.number}. ${stageMeta.shortLabel}`
          : stageId,
        action,
        detail,
        synced: false,
      };

      setActivityLog((prev) => [...prev, entry]);

      if (autoSyncAuthorized && connection && user) {
        void (async () => {
          const token = await getAccessToken();
          if (!token) {
            setNeedsAuth(true);
            setAutoSyncAuthorized(false);
            return;
          }
          try {
            await appendActivityRows(
              token,
              connection,
              [entry],
              charter.nama,
              charter.absen,
              charter.kelas,
              user.email ?? '-'
            );
            setActivityLog((prev) =>
              prev.map((item) =>
                item.id === entry.id ? { ...item, synced: true } : item
              )
            );
          } catch (err) {
            if (!handleAuthError(err)) {
              setSheetError(
                err instanceof Error
                  ? err.message
                  : 'Gagal merekam otomatis ke Google Sheets.'
              );
            }
          }
        })();
      }
    },
    [autoSyncAuthorized, connection, user, charter.nama, charter.absen, charter.kelas]
  );

  const handleSignIn = async () => {
    setIsLoggingIn(true);
    setSheetError(null);
    setSheetStatus(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setNeedsAuth(false);
      setSheetStatus(`Berhasil masuk sebagai ${result.user.email}.`);
    } catch (err) {
      setSheetError(
        err instanceof Error
          ? `Gagal masuk dengan Google: ${err.message}`
          : 'Gagal masuk dengan Google.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setAutoSyncAuthorized(false);
    setSheetStatus(null);
    setSheetError(null);
  };

  const handleConnectExisting = async (input: string) => {
    setSheetError(null);
    setSheetStatus(null);
    const id = extractSpreadsheetId(input);
    if (!id) {
      setSheetError(
        'Link atau ID Google Spreadsheet tidak valid. Pastikan menyalin URL lengkap Google Sheets.'
      );
      return;
    }

    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      setSheetError('Silakan masuk dengan Google terlebih dahulu.');
      return;
    }

    setIsSyncing(true);
    try {
      const meta = await fetchSpreadsheetMetadata(token, id);
      setConnection(meta);
      setSheetStatus(
        `Terhubung ke "${meta.spreadsheetTitle}" (Tab: ${meta.activitySheetTitle}).`
      );
    } catch (err) {
      if (!handleAuthError(err)) {
        setSheetError(
          err instanceof Error
            ? err.message
            : 'Gagal menghubungkan Google Spreadsheet.'
        );
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleConfirmSheetAction = async () => {
    if (!pendingAction) return;
    setSheetError(null);
    setSheetStatus(null);

    const token = await getAccessToken();
    if (!token || !user) {
      setNeedsAuth(true);
      setPendingAction(null);
      setSheetError('Silakan masuk dengan Google terlebih dahulu.');
      return;
    }

    setIsSyncing(true);
    try {
      if (pendingAction.type === 'create') {
        const created = await createActivitySpreadsheet(token);
        setConnection(created);
        setAutoSyncAuthorized(true);
        setSheetStatus(
          `Spreadsheet "${created.spreadsheetTitle}" berhasil dibuat dan rekam otomatis diaktifkan.`
        );
      } else if (pendingAction.type === 'enable-autosync') {
        setAutoSyncAuthorized(true);
        setSheetStatus('Rekam aktivitas otomatis ke Google Sheets diaktifkan.');
      } else if (pendingAction.type === 'sync-activities' && connection) {
        const pendingRows = activityLog.filter((item) => !item.synced);
        if (pendingRows.length > 0) {
          await appendActivityRows(
            token,
            connection,
            pendingRows,
            charter.nama,
            charter.absen,
            charter.kelas,
            user.email ?? '-'
          );
          const syncedIds = new Set(pendingRows.map((p) => p.id));
          setActivityLog((prev) =>
            prev.map((item) =>
              syncedIds.has(item.id) ? { ...item, synced: true } : item
            )
          );
          setSheetStatus(
            `${pendingRows.length} aktivitas berhasil disimpan ke tab "${connection.activitySheetTitle}".`
          );
        }
      } else if (pendingAction.type === 'sync-charter' && connection) {
        await appendCharterSnapshot(
          token,
          connection,
          charter,
          problemStatement,
          budget,
          blueprint
        );
        setSheetStatus(
          `Rekap Pakta Disiplin atas nama ${charter.nama.trim() || 'Siswa Kelas 7'} (${charter.kelas}) berhasil dikirim ke Google Sheets.`
        );
      }
    } catch (err) {
      if (!handleAuthError(err)) {
        setSheetError(
          err instanceof Error
            ? err.message
            : 'Terjadi kendala saat menulis ke Google Sheets.'
        );
      }
    } finally {
      setIsSyncing(false);
      setPendingAction(null);
    }
  };

  const handleRequestCharterSyncFromStage7 = () => {
    if (needsAuth || !user) {
      setSheetError(
        'Silakan klik "Sign in with Google" pada panel Perekam Aktivitas di atas untuk mengirim rekap ke Google Sheets.'
      );
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (!connection) {
      setSheetError(
        'Buat atau hubungkan Google Spreadsheet pada panel di atas sebelum mengirim rekap pakta.'
      );
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setPendingAction({ type: 'sync-charter' });
  };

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
    setActivityLog([]);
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
          {/* Google Sheets Activity Recorder Panel */}
          <SheetsRecorderPanel
            user={user}
            needsAuth={needsAuth}
            isLoggingIn={isLoggingIn}
            isSyncing={isSyncing}
            errorMsg={sheetError}
            statusMsg={sheetStatus}
            connection={connection}
            autoSyncAuthorized={autoSyncAuthorized}
            activityLog={activityLog}
            charter={charter}
            onCharterChange={setCharter}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onConnectExisting={handleConnectExisting}
            onDisconnectSheet={() => {
              setConnection(null);
              setAutoSyncAuthorized(false);
              setSheetStatus(null);
            }}
            onDisableAutoSync={() => setAutoSyncAuthorized(false)}
            pendingAction={pendingAction}
            onRequestAction={setPendingAction}
            onConfirmAction={handleConfirmSheetAction}
            onCancelAction={() => setPendingAction(null)}
          />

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
                charter={charter}
                onCharterChange={setCharter}
                onComplete={() => markComplete('pemanasan')}
                onNext={() => navigateToStage('pahami-masalah')}
                onRecordActivity={(action, detail) =>
                  recordActivity('pemanasan', action, detail)
                }
              />
            )}

            {activeStage === 'pahami-masalah' && (
              <PahamiMasalahStage
                onComplete={() => markComplete('pahami-masalah')}
                onNext={() => navigateToStage('gali-konsep')}
                onRecordActivity={(action, detail) =>
                  recordActivity('pahami-masalah', action, detail)
                }
              />
            )}

            {activeStage === 'gali-konsep' && (
              <GaliKonsepStage
                onComplete={() => markComplete('gali-konsep')}
                onNext={() => navigateToStage('rumusan-masalah')}
                onRecordActivity={(action, detail) =>
                  recordActivity('gali-konsep', action, detail)
                }
              />
            )}

            {activeStage === 'rumusan-masalah' && (
              <RumusanMasalahStage
                problemStatement={problemStatement}
                onChange={setProblemStatement}
                onComplete={() => markComplete('rumusan-masalah')}
                onNext={() => navigateToStage('rancang')}
                onRecordActivity={(action, detail) =>
                  recordActivity('rumusan-masalah', action, detail)
                }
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
                onRecordActivity={(action, detail) =>
                  recordActivity('rancang', action, detail)
                }
              />
            )}

            {activeStage === 'analisis' && (
              <AnalisisStage
                budget={budget}
                blueprint={blueprint}
                onComplete={() => markComplete('analisis')}
                onNext={() => navigateToStage('simpulan-wujudkan')}
                onBackToDesign={() => navigateToStage('rancang')}
                onRecordActivity={(action, detail) =>
                  recordActivity('analisis', action, detail)
                }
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
                onRecordActivity={(action, detail) =>
                  recordActivity('simpulan-wujudkan', action, detail)
                }
                onSendCharterToSheets={handleRequestCharterSyncFromStage7}
                canSyncToSheets={Boolean(user && !needsAuth && connection)}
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
