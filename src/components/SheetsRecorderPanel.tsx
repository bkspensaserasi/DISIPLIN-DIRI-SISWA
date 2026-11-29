import { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  FileSpreadsheet,
  RefreshCw,
  LogOut,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  KELAS_OPTIONS,
  type ActivityLogEntry,
  type SheetConnection,
  type StudentCharter,
} from '../types/stem';
import { GoogleSignInButton } from './GoogleSignInButton';

export type PendingSheetAction =
  | { type: 'create' }
  | { type: 'sync-activities'; count: number }
  | { type: 'sync-charter' }
  | { type: 'enable-autosync' };

interface SheetsRecorderPanelProps {
  user: User | null;
  needsAuth: boolean;
  isLoggingIn: boolean;
  isSyncing: boolean;
  errorMsg: string | null;
  statusMsg: string | null;
  connection: SheetConnection | null;
  autoSyncAuthorized: boolean;
  activityLog: ActivityLogEntry[];
  charter: StudentCharter;
  onCharterChange: (next: StudentCharter) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onConnectExisting: (input: string) => Promise<void>;
  onDisconnectSheet: () => void;
  onDisableAutoSync: () => void;
  pendingAction: PendingSheetAction | null;
  onRequestAction: (action: PendingSheetAction) => void;
  onConfirmAction: () => Promise<void>;
  onCancelAction: () => void;
}

export function SheetsRecorderPanel({
  user,
  needsAuth,
  isLoggingIn,
  isSyncing,
  errorMsg,
  statusMsg,
  connection,
  autoSyncAuthorized,
  activityLog,
  charter,
  onCharterChange,
  onSignIn,
  onSignOut,
  onConnectExisting,
  onDisconnectSheet,
  onDisableAutoSync,
  pendingAction,
  onRequestAction,
  onConfirmAction,
  onCancelAction,
}: SheetsRecorderPanelProps) {
  const [sheetInput, setSheetInput] = useState('');
  const [showLog, setShowLog] = useState(false);

  const unsyncedCount = activityLog.filter((e) => !e.synced).length;

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetInput.trim()) return;
    await onConnectExisting(sheetInput);
    setSheetInput('');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 md:p-6 space-y-4 no-print">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 shrink-0">
            <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                Perekam Aktivitas ke Google Sheets
              </h2>
              <span className="text-xs text-slate-500">·</span>
              <span className="text-xs font-mono text-slate-600 tabular-nums">
                {activityLog.length} aktivitas tercatat ({unsyncedCount} menunggu sinkronisasi)
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Hubungkan akun Google guru atau siswa agar seluruh langkah inkuiri, rancangan waktu 24 jam, dan pakta disiplin terekam otomatis di Google Spreadsheet.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {needsAuth || !user ? (
            <GoogleSignInButton
              onClick={onSignIn}
              disabled={isLoggingIn}
              label={isLoggingIn ? 'Menghubungkan...' : 'Sign in with Google'}
            />
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-slate-700">
                Terhubung: <strong className="font-medium text-slate-900">{user.email}</strong>
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Keluar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Student Identity Strip (Nama, Kelas 7A-7K, No. Absen) */}
      <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-6">
          <label
            htmlFor="top-student-name"
            className="block text-xs font-semibold text-slate-800 mb-1"
          >
            Nama Siswa
          </label>
          <input
            id="top-student-name"
            type="text"
            placeholder="Isi nama lengkapmu sebelum mulai..."
            value={charter.nama ?? ''}
            onChange={(e) =>
              onCharterChange({ ...charter, nama: e.target.value })
            }
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
        <div className="sm:col-span-3">
          <label
            htmlFor="top-student-class"
            className="block text-xs font-semibold text-slate-800 mb-1"
          >
            Kelas
          </label>
          <select
            id="top-student-class"
            value={charter.kelas ?? '7A'}
            onChange={(e) =>
              onCharterChange({ ...charter, kelas: e.target.value })
            }
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            {KELAS_OPTIONS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <label
            htmlFor="top-student-absen"
            className="block text-xs font-semibold text-slate-800 mb-1"
          >
            No. Absen
          </label>
          <input
            id="top-student-absen"
            type="text"
            inputMode="numeric"
            placeholder="Contoh: 01"
            value={charter.absen ?? ''}
            onChange={(e) =>
              onCharterChange({ ...charter, absen: e.target.value })
            }
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
      </div>

      {/* Connected Google Account Controls */}
      {!needsAuth && user && (
        <div className="pt-4 border-t border-slate-200 space-y-4">
          {!connection ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-5">
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => onRequestAction({ type: 'create' })}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                  Buat Spreadsheet Baru Otomatis
                </button>
              </div>

              <form
                onSubmit={handleLinkSubmit}
                className="lg:col-span-7 flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={sheetInput}
                  onChange={(e) => setSheetInput(e.target.value)}
                  placeholder="Atau tempel link / ID Google Spreadsheet yang sudah ada..."
                  aria-label="Link atau ID Google Spreadsheet"
                  className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <button
                  type="submit"
                  disabled={isSyncing || !sheetInput.trim()}
                  className="px-4 py-2 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  Hubungkan Link
                </button>
              </form>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ● SPREADSHEET TERHUBUNG
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="font-medium text-slate-900">{connection.spreadsheetTitle}</span>
                </div>
                <p className="text-xs text-slate-600">
                  Tab Log: <span className="font-mono text-slate-800">{connection.activitySheetTitle}</span>
                  {' · '}
                  Tab Pakta: <span className="font-mono text-slate-800">{connection.charterSheetTitle}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {autoSyncAuthorized ? (
                  <button
                    type="button"
                    onClick={onDisableAutoSync}
                    className="px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    ● Rekam Otomatis Aktif (Matikan)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRequestAction({ type: 'enable-autosync' })}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Aktifkan Rekam Otomatis
                  </button>
                )}

                <button
                  type="button"
                  disabled={isSyncing || unsyncedCount === 0}
                  onClick={() =>
                    onRequestAction({ type: 'sync-activities', count: unsyncedCount })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  Sinkronkan ({unsyncedCount})
                </button>

                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => onRequestAction({ type: 'sync-charter' })}
                  className="px-3.5 py-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  Kirim Rekap Pakta
                </button>

                <a
                  href={connection.spreadsheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-sky-700 bg-white border border-slate-200 hover:bg-sky-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  Buka Sheet
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onDisconnectSheet}
                  className="px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-900 underline underline-offset-2 whitespace-nowrap"
                >
                  Ganti Sheet
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Feedback Banner */}
      {(errorMsg || statusMsg) && (
        <div
          className={`flex items-start gap-2 p-3 rounded-lg border text-xs ${
            errorMsg
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          {errorMsg ? (
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{errorMsg ?? statusMsg}</span>
        </div>
      )}

      {/* Expandable Local Activity Log Preview */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setShowLog((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900"
        >
          {showLog ? (
            <>
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
              Sembunyikan Riwayat Aktivitas
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
              Lihat Riwayat Aktivitas ({activityLog.length})
            </>
          )}
        </button>
        <span className="text-xs text-slate-500">
          Setiap langkah siswa otomatis dicatat dalam riwayat ini
        </span>
      </div>

      {showLog && (
        <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-60 overflow-y-auto">
          {activityLog.length === 0 ? (
            <p className="p-4 text-xs text-slate-500">
              Belum ada aktivitas tercatat. Mulailah berinteraksi dengan tahap Pemanasan di bawah.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0">
                <tr>
                  <th className="py-2 px-3 font-medium">Waktu</th>
                  <th className="py-2 px-3 font-medium">Tahap</th>
                  <th className="py-2 px-3 font-medium">Aktivitas</th>
                  <th className="py-2 px-3 font-medium">Ringkasan Data</th>
                  <th className="py-2 px-3 font-medium">Status Sheet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {activityLog.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 px-3 font-mono text-slate-500 whitespace-nowrap tabular-nums">
                      {item.timestamp}
                    </td>
                    <td className="py-2 px-3 font-medium text-slate-800 whitespace-nowrap">
                      {item.stageLabel}
                    </td>
                    <td className="py-2 px-3 text-slate-900">{item.action}</td>
                    <td className="py-2 px-3 text-slate-600">{item.detail}</td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      {item.synced ? (
                        <span className="text-emerald-700 font-medium">● Tersimpan</span>
                      ) : (
                        <span className="text-amber-700 font-medium">▲ Antrean</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Mandatory User Confirmation Dialog for Spreadsheet Writes */}
      {pendingAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-sheet-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-lg">
            <h3 id="confirm-sheet-title" className="text-lg font-semibold text-slate-900">
              Konfirmasi Perubahan Google Spreadsheet
            </h3>

            <p className="text-sm text-slate-600 leading-relaxed">
              {pendingAction.type === 'create' &&
                'Aplikasi akan membuat file Google Spreadsheet baru bernama "Rekam Aktivitas Disiplin Diri STEM — Kelas 7 SMPN 1 Ambulu" beserta header tabel di akun Google Anda.'}
              {pendingAction.type === 'sync-activities' &&
                `Aplikasi akan menambahkan ${pendingAction.count} baris aktivitas untuk ${(charter.nama ?? '').trim() || 'Siswa Kelas 7'} (Absen: ${(charter.absen ?? '').trim() || '-'}, Kelas: ${charter.kelas ?? '7A'}) ke tab "${connection?.activitySheetTitle ?? 'Log Aktivitas'}" pada spreadsheet "${connection?.spreadsheetTitle ?? ''}".`}
              {pendingAction.type === 'sync-charter' &&
                `Aplikasi akan menambahkan 1 baris rekap lengkap atas nama ${(charter.nama ?? '').trim() || 'Siswa Kelas 7'} (Absen: ${(charter.absen ?? '').trim() || '-'}, Kelas: ${charter.kelas ?? '7A'}) ke tab "${connection?.charterSheetTitle ?? 'Rekap Pakta Siswa'}" pada spreadsheet "${connection?.spreadsheetTitle ?? ''}".`}
              {pendingAction.type === 'enable-autosync' &&
                `Aktifkan perekaman otomatis? Setiap aktivitas siswa berikutnya akan langsung dikirim ke tab "${connection?.activitySheetTitle ?? 'Log Aktivitas'}" di spreadsheet "${connection?.spreadsheetTitle ?? ''}".`}
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onCancelAction}
                disabled={isSyncing}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={onConfirmAction}
                disabled={isSyncing}
                className="px-4 py-2 text-xs font-medium text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-60 rounded-lg transition-colors"
              >
                {isSyncing ? 'Memproses...' : 'Konfirmasi & Lanjutkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
