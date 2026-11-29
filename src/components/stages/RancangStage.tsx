import { ArrowRight, CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';
import {
  DEFAULT_TIME_BUDGET,
  type HabitBlueprint,
  type TimeBudget,
} from '../../types/stem';

interface RancangStageProps {
  budget: TimeBudget;
  blueprint: HabitBlueprint;
  onBudgetChange: (next: TimeBudget) => void;
  onBlueprintChange: (next: HabitBlueprint) => void;
  onComplete: () => void;
  onNext: () => void;
  onRecordActivity?: (action: string, detail: string) => void;
}

const TIME_SLOTS: {
  key: keyof TimeBudget;
  label: string;
  min: number;
  max: number;
  colorClass: string;
  rekomendasi: string;
}[] = [
  {
    key: 'sekolah',
    label: 'Sekolah & Perjalanan (SMPN 1 Ambulu)',
    min: 6.0,
    max: 9.0,
    colorClass: 'bg-sky-600',
    rekomendasi: 'Standar 7.0–8.0 jam termasuk berangkat & pulang',
  },
  {
    key: 'tidur',
    label: 'Tidur Malam Berkualitas',
    min: 5.0,
    max: 10.0,
    colorClass: 'bg-indigo-600',
    rekomendasi: 'Ideal usia 12–13 tahun: 8.0–8.5 jam',
  },
  {
    key: 'belajar',
    label: 'Belajar Mandiri & Tugas',
    min: 0.5,
    max: 4.0,
    colorClass: 'bg-emerald-600',
    rekomendasi: 'Fokus efektif 1.5–2.5 jam dengan jeda teratur',
  },
  {
    key: 'ibadahHarian',
    label: 'Ibadah, Makan & Kebersihan Diri',
    min: 1.5,
    max: 4.0,
    colorClass: 'bg-teal-600',
    rekomendasi: 'Rata-rata 2.0–3.0 jam per hari',
  },
  {
    key: 'olahragaHobi',
    label: 'Olahraga, Ekstrakurikuler & Bantu Orang Tua',
    min: 0.5,
    max: 4.0,
    colorClass: 'bg-slate-600',
    rekomendasi: 'Menjaga kebugaran & peran di rumah',
  },
  {
    key: 'layarHiburan',
    label: 'Gawai, Gim & Hiburan Layar',
    min: 0.0,
    max: 5.0,
    colorClass: 'bg-amber-500',
    rekomendasi: 'Batas aman pelajar: maksimal 1.5–2.0 jam',
  },
];

export function RancangStage({
  budget,
  blueprint,
  onBudgetChange,
  onBlueprintChange,
  onComplete,
  onNext,
  onRecordActivity,
}: RancangStageProps) {
  const totalHours = Number(
    (
      budget.sekolah +
      budget.tidur +
      budget.belajar +
      budget.ibadahHarian +
      budget.olahragaHobi +
      budget.layarHiburan
    ).toFixed(1)
  );

  const delta = Number((24 - totalHours).toFixed(1));
  const isBalanced = Math.abs(delta) < 0.05;

  const autoBalance = () => {
    if (isBalanced) return;
    // Adjust layarHiburan first, then olahragaHobi to keep equation = 24.0
    const nextLayar = Math.max(0, Math.min(5, Number((budget.layarHiburan + delta).toFixed(1))));
    const remainingAfterLayar = Number((24 - (totalHours - budget.layarHiburan + nextLayar)).toFixed(1));
    const nextOlahraga = Math.max(
      0.5,
      Math.min(4, Number((budget.olahragaHobi + remainingAfterLayar).toFixed(1)))
    );
    onBudgetChange({
      ...budget,
      layarHiburan: nextLayar,
      olahragaHobi: nextOlahraga,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: 24-Hour Time Conservation Engineer */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-sky-700 mb-1">
              Tahap 05 · Rancang Sistem
            </p>
            <h2 className="text-2xl font-semibold text-slate-900">
              Alokasi Anggaran Waktu 24 Jam
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onBudgetChange(DEFAULT_TIME_BUDGET)}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Standar Rekomendasi
          </button>
        </div>

        {/* Stacked Bar Visualization */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-slate-600">
              Persamaan Konservasi: ∑ Tᵢ = 24.0 jam
            </span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                isBalanced ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              Total: {totalHours.toFixed(1)} / 24.0 jam
            </span>
          </div>

          <div className="w-full h-5 bg-slate-100 rounded-lg overflow-hidden flex border border-slate-200">
            {TIME_SLOTS.map((slot) => {
              const pct = (budget[slot.key] / Math.max(24, totalHours)) * 100;
              return (
                <div
                  key={slot.key}
                  className={`${slot.colorClass} h-full transition-all duration-200`}
                  style={{ width: `${pct}%` }}
                  title={`${slot.label}: ${budget[slot.key].toFixed(1)} jam`}
                />
              );
            })}
          </div>

          {!isBalanced ? (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <AlertTriangle className="w-4 h-4 text-amber-700" aria-hidden="true" />
                {delta > 0
                  ? `▲ Masih ada ${delta.toFixed(1)} jam yang belum dialokasikan.`
                  : `▲ Alokasi kelebihan ${Math.abs(delta).toFixed(1)} jam dari batas 24 jam.`}
              </span>
              <button
                type="button"
                onClick={autoBalance}
                className="px-3 py-1 bg-white border border-amber-300 rounded-md font-medium text-amber-900 hover:bg-amber-100 transition-colors whitespace-nowrap"
              >
                Seimbangkan Otomatis
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-medium text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              ● SEIMBANG: Total anggaran waktumu tepat 24.0 jam dan siap diuji pada tahap Analisis.
            </div>
          )}
        </div>

        {/* Individual Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 pt-2">
          {TIME_SLOTS.map((slot) => (
            <div key={slot.key} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-start justify-between gap-2">
                <label
                  htmlFor={`slider-${slot.key}`}
                  className="text-xs font-semibold text-slate-900 leading-snug"
                >
                  {slot.label}
                </label>
                <span className="font-mono text-xs font-semibold text-sky-700 tabular-nums whitespace-nowrap">
                  {budget[slot.key].toFixed(1)} jam
                </span>
              </div>
              <input
                id={`slider-${slot.key}`}
                type="range"
                min={slot.min}
                max={slot.max}
                step={0.5}
                value={budget[slot.key]}
                onChange={(e) =>
                  onBudgetChange({
                    ...budget,
                    [slot.key]: parseFloat(e.target.value),
                  })
                }
                className="w-full accent-sky-600"
              />
              <p className="text-[11px] text-slate-500">{slot.rekomendasi}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Habit Loop Blueprint Designer */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Cetak Biru Lingkar Kebiasaan Harian
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Rancang aturan pemicu dan batas teknologi agar jadwal 24 jam di samping benar-benar berjalan di rumah.
          </p>
        </div>

        <div className="space-y-3.5">
          <div>
            <label htmlFor="bp-pemicu" className="block text-xs font-semibold text-slate-800 mb-1">
              01. Pemicu Tetap (Cue)
            </label>
            <input
              id="bp-pemicu"
              type="text"
              value={blueprint.pemicu}
              onChange={(e) => onBlueprintChange({ ...blueprint, pemicu: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label htmlFor="bp-friksi" className="block text-xs font-semibold text-slate-800 mb-1">
              02. Rekayasa Lingkungan / Hambatan Pengganggu
            </label>
            <input
              id="bp-friksi"
              type="text"
              value={blueprint.friksi}
              onChange={(e) => onBlueprintChange({ ...blueprint, friksi: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label htmlFor="bp-rutinitas" className="block text-xs font-semibold text-slate-800 mb-1">
              03. Rutinitas Inti Belajar
            </label>
            <input
              id="bp-rutinitas"
              type="text"
              value={blueprint.rutinitas}
              onChange={(e) => onBlueprintChange({ ...blueprint, rutinitas: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label htmlFor="bp-imbalan" className="block text-xs font-semibold text-slate-800 mb-1">
              04. Imbalan Sehat (Reward)
            </label>
            <input
              id="bp-imbalan"
              type="text"
              value={blueprint.imbalan}
              onChange={(e) => onBlueprintChange({ ...blueprint, imbalan: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="bp-pomo" className="font-semibold text-slate-800">
                Durasi Interval Fokus (Pomodoro)
              </label>
              <span className="font-mono font-semibold text-sky-700 tabular-nums">
                {blueprint.pomodoroMenit} menit
              </span>
            </div>
            <input
              id="bp-pomo"
              type="range"
              min={15}
              max={45}
              step={5}
              value={blueprint.pomodoroMenit}
              onChange={(e) =>
                onBlueprintChange({
                  ...blueprint,
                  pomodoroMenit: parseInt(e.target.value, 10),
                })
              }
              className="w-full accent-sky-600"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onRecordActivity?.(
              'Menyimpan Rancangan 24 Jam & Kebiasaan',
              `Tidur ${budget.tidur.toFixed(1)}j · Belajar ${budget.belajar.toFixed(1)}j · Layar ${budget.layarHiburan.toFixed(1)}j · Pomodoro ${blueprint.pomodoroMenit}m`
            );
            onComplete();
            onNext();
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
        >
          Uji Rancangan di Tahap Analisis
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
