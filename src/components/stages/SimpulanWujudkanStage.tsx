import { CheckCircle2, FileSpreadsheet, Printer, RotateCcw } from 'lucide-react';
import {
  KELAS_OPTIONS,
  type HabitBlueprint,
  type ProblemStatement,
  type StudentCharter,
  type TimeBudget,
} from '../../types/stem';

interface SimpulanWujudkanStageProps {
  budget: TimeBudget;
  blueprint: HabitBlueprint;
  problemStatement: ProblemStatement;
  charter: StudentCharter;
  onCharterChange: (next: StudentCharter) => void;
  onComplete: () => void;
  onRecordActivity?: (action: string, detail: string) => void;
  onSendCharterToSheets?: () => void;
  canSyncToSheets?: boolean;
}

const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const STEM_CONCLUSIONS = [
  {
    pilar: 'Science (Sains)',
    inti: 'Tidur cukup 8 jam dan menjauhkan layar 30 menit sebelum tidur menjaga kendali korteks prefrontal atas impuls sesaat.',
  },
  {
    pilar: 'Technology (Teknologi)',
    inti: 'Mode senyap dan timer fokus 25 menit memangkas biaya pindah tugas akibat notifikasi hingga 100% efisiensi.',
  },
  {
    pilar: 'Engineering (Rekayasa)',
    inti: 'Menata tas malam hari dan menaruh ponsel 3 meter dari meja menciptakan sistem pemicu-rutinitas-imbalan yang stabil.',
  },
  {
    pilar: 'Mathematics (Matematika)',
    inti: 'Konsistensi kecil +1% per hari bertumbuh majemuk menjadi 37,78 kali lipat dalam 365 hari kalender belajar.',
  },
];

export function SimpulanWujudkanStage({
  budget,
  blueprint,
  problemStatement,
  charter,
  onCharterChange,
  onComplete,
  onRecordActivity,
  onSendCharterToSheets,
  canSyncToSheets = false,
}: SimpulanWujudkanStageProps) {
  const completedDays = charter.hariSelesai.filter(Boolean).length;
  const pctDays = Math.round((completedDays / 7) * 100);

  const toggleDay = (idx: number) => {
    const nextDays = [...charter.hariSelesai];
    const nextDone = !nextDays[idx];
    nextDays[idx] = nextDone;
    onCharterChange({ ...charter, hariSelesai: nextDays });
    onRecordActivity?.(
      `Pelacak Hari ${DAYS_OF_WEEK[idx]}`,
      `${nextDone ? 'Tercapai' : 'Dibatalkan'} (${nextDays.filter(Boolean).length}/7 hari)`
    );
    onComplete();
  };

  return (
    <div className="space-y-8">
      {/* Section A: Simpulan Terpadu 4 Pilar STEM */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-5">
        <div className="pb-4 border-b border-slate-200">
          <p className="text-xs font-medium text-sky-700 mb-1">
            Tahap 07 · Simpulan & Wujudkan
          </p>
          <h2 className="text-2xl font-semibold text-slate-900">
            Simpulan Konsep & Pakta Aksi Siswa Kelas 7 SMPN 1 Ambulu
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEM_CONCLUSIONS.map((item) => (
            <div
              key={item.pilar}
              className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5"
            >
              <p className="text-xs font-semibold text-sky-700">{item.pilar}</p>
              <p className="text-sm text-slate-700 leading-relaxed">{item.inti}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Section B: Wujudkan — Printable Pakta & 7-Day Real Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Personalization Form + 7-Day Action Tracker */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5 no-print">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Wujudkan: Isi Identitas & Pelacak 7 Hari
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Lengkapi namamu untuk mencetak Lembar Komitmen (LKPD) dan pantau pelaksanaan nyata selama seminggu.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label htmlFor="student-name" className="block text-xs font-semibold text-slate-800 mb-1">
                Nama Lengkap Siswa
              </label>
              <input
                id="student-name"
                type="text"
                placeholder="Contoh: Ahmad Pratama"
                value={charter.nama ?? ''}
                onChange={(e) => {
                  onCharterChange({ ...charter, nama: e.target.value });
                  onComplete();
                }}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="student-class" className="block text-xs font-semibold text-slate-800 mb-1">
                Kelas
              </label>
              <select
                id="student-class"
                value={charter.kelas ?? '7A'}
                onChange={(e) =>
                  onCharterChange({ ...charter, kelas: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {KELAS_OPTIONS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="student-absen" className="block text-xs font-semibold text-slate-800 mb-1">
                No. Absen
              </label>
              <input
                id="student-absen"
                type="text"
                inputMode="numeric"
                placeholder="01"
                value={charter.absen ?? ''}
                onChange={(e) => {
                  onCharterChange({ ...charter, absen: e.target.value });
                  onComplete();
                }}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="student-target" className="block text-xs font-semibold text-slate-800 mb-1">
              Target Utama Minggu Ini
            </label>
            <textarea
              id="student-target"
              rows={2}
              value={charter.targetUtama}
              onChange={(e) =>
                onCharterChange({ ...charter, targetUtama: e.target.value })
              }
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="pt-2 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900">
                Pelacak Eksekusi 7 Hari Pertama
              </span>
              <span className="font-mono font-semibold text-sky-700 tabular-nums">
                {completedDays}/7 hari ({pctDays}%)
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {DAYS_OF_WEEK.map((day, idx) => {
                const done = charter.hariSelesai[idx];
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    aria-pressed={done}
                    className={`py-2.5 px-1 rounded-lg border text-center transition-colors ${
                      done
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="block text-[11px] font-medium">{day.slice(0, 3)}</span>
                    <span className="block text-xs font-mono mt-0.5">{done ? '✓' : '·'}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                Cetak / PDF Pakta
              </button>
              {onSendCharterToSheets && (
                <button
                  type="button"
                  onClick={onSendCharterToSheets}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    canSyncToSheets
                      ? 'text-white bg-emerald-600 hover:bg-emerald-700'
                      : 'text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                  Kirim ke Google Sheets
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  onCharterChange({
                    ...charter,
                    hariSelesai: [false, false, false, false, false, false, false],
                  })
                }
                aria-label="Reset pelacak 7 hari"
                className="p-2.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Printable Official LKPD Charter */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 md:p-8 print-container space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-slate-500">
                SMP Negeri 1 Ambulu · Bimbingan & Konseling Berbasis STEM
              </p>
              <h3 className="text-xl font-semibold text-slate-900 mt-1">
                Pakta & Protokol Disiplin Diri Siswa Kelas 7
              </h3>
            </div>
            <div className="text-right text-xs font-mono text-slate-600 tabular-nums">
              <p>Nama: {(charter.nama ?? '').trim() || '_________________________'}</p>
              <p className="mt-0.5">
                Absen: {(charter.absen ?? '').trim() || '___'} · Kelas: {charter.kelas ?? '7A'}
              </p>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
              <p className="text-xs font-semibold text-sky-700">Target Komitmen Utama</p>
              <p className="text-slate-900 font-medium">{charter.targetUtama}</p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
              <p className="text-xs font-semibold text-slate-600">Rumusan Masalah Pribadi</p>
              <p className="text-slate-800 leading-relaxed">
                Menguji pengaruh {problemStatement.variabelBebas} terhadap {problemStatement.variabelTerikat} selama{' '}
                <span className="font-mono font-medium">{problemStatement.durasiHari} hari</span> ({problemStatement.targetAngka}).
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs tabular-nums">
              <div className="p-3 border border-slate-200 rounded-lg">
                <span className="text-slate-500 block">Tidur Malam</span>
                <span className="font-mono font-semibold text-slate-900 text-sm">
                  {budget.tidur.toFixed(1)} jam/hari
                </span>
              </div>
              <div className="p-3 border border-slate-200 rounded-lg">
                <span className="text-slate-500 block">Belajar Fokus</span>
                <span className="font-mono font-semibold text-slate-900 text-sm">
                  {budget.belajar.toFixed(1)} jam/hari
                </span>
              </div>
              <div className="p-3 border border-slate-200 rounded-lg">
                <span className="text-slate-500 block">Batas Layar Hiburan</span>
                <span className="font-mono font-semibold text-slate-900 text-sm">
                  {budget.layarHiburan.toFixed(1)} jam/hari
                </span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-4 space-y-2 text-xs">
              <p className="font-semibold text-slate-900">Protokol Lingkar Kebiasaan</p>
              <p className="text-slate-700">
                <strong>Pemicu:</strong> {blueprint.pemicu}
              </p>
              <p className="text-slate-700">
                <strong>Aturan Lingkungan:</strong> {blueprint.friksi}
              </p>
              <p className="text-slate-700">
                <strong>Rutinitas ({blueprint.pomodoroMenit} menit):</strong> {blueprint.rutinitas}
              </p>
              <p className="text-slate-700">
                <strong>Imbalan:</strong> {blueprint.imbalan}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Progres 7 Hari: {completedDays}/7 hari terlaksana
              </span>
              <span>Guru BK / Wali Kelas · Orang Tua · Siswa</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
