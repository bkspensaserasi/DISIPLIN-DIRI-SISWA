import { useState } from 'react';
import { ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { HabitBlueprint, TimeBudget } from '../../types/stem';

interface AnalisisStageProps {
  budget: TimeBudget;
  blueprint: HabitBlueprint;
  onComplete: () => void;
  onNext: () => void;
  onBackToDesign: () => void;
  onRecordActivity?: (action: string, detail: string) => void;
}

type StressScenario = 'normal' | 'ulangan' | 'mabar';

const STRESS_CONFIG: Record<
  StressScenario,
  { label: string; loadPenalty: number; distractionPenalty: number; desc: string }
> = {
  normal: {
    label: 'Hari Sekolah Normal',
    loadPenalty: 0,
    distractionPenalty: 0,
    desc: 'Beban tugas standar harian tanpa tekanan ulangan mendadak.',
  },
  ulangan: {
    label: 'Minggu Ulangan & Tugas',
    loadPenalty: 12,
    distractionPenalty: 6,
    desc: 'Terdapat 3 tugas proyek dan persiapan penilaian harian Matematika & IPA.',
  },
  mabar: {
    label: 'Godaan Mabar & Begadang',
    loadPenalty: 8,
    distractionPenalty: 18,
    desc: 'Ajakan bermain gim larut malam dari grup pertemanan pukul 21.30 WIB.',
  },
};

export function AnalisisStage({
  budget,
  blueprint,
  onComplete,
  onNext,
  onBackToDesign,
  onRecordActivity,
}: AnalisisStageProps) {
  const [scenario, setScenario] = useState<StressScenario>('normal');
  const stress = STRESS_CONFIG[scenario];

  // Calculate quantitative metrics from the student's actual design
  const totalAllocated =
    budget.sekolah +
    budget.tidur +
    budget.belajar +
    budget.ibadahHarian +
    budget.olahragaHobi +
    budget.layarHiburan;

  const balancePenalty = Math.abs(24 - totalAllocated) * 8;
  const sleepScore = Math.min(100, Math.max(30, (budget.tidur / 8.0) * 90));
  const screenPenalty = Math.max(0, (budget.layarHiburan - 2.0) * 18);
  const studyAdequacy = Math.min(100, (budget.belajar / 2.0) * 90);
  const frictionBonus = blueprint.friksi.trim().length > 10 ? 8 : 0;

  const rawConsistency =
    0.4 * sleepScore +
    0.35 * studyAdequacy +
    20 +
    frictionBonus -
    screenPenalty -
    balancePenalty -
    stress.loadPenalty -
    stress.distractionPenalty;

  const consistencyPct = Math.round(Math.max(25, Math.min(98, rawConsistency)));
  const energyMorning = Math.round(
    Math.max(30, Math.min(98, sleepScore - screenPenalty * 0.6 - stress.distractionPenalty * 0.7))
  );
  const punctualityProb = Math.round(
    Math.max(35, Math.min(99, energyMorning * 0.6 + consistencyPct * 0.4))
  );

  const baselineTasks30Days = 18;
  const designedTasks30Days = Math.round((consistencyPct / 100) * 30);

  // Build 30-day SVG comparison paths
  const svgW = 540;
  const svgH = 210;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const days = [0, 5, 10, 15, 20, 25, 30];
  const toX = (d: number) => padL + (d / 30) * plotW;
  const toY = (val: number) => padT + plotH - (Math.min(100, Math.max(0, val)) / 100) * plotH;

  const designedPath = days
    .map((d, i) => {
      // Smooth ramp toward consistencyPct
      const yVal = 55 + (consistencyPct - 55) * (1 - Math.exp(-d / 10));
      return `${i === 0 ? 'M' : 'L'} ${toX(d).toFixed(1)} ${toY(yVal).toFixed(1)}`;
    })
    .join(' ');

  const baselinePath = days
    .map((d, i) => {
      const yVal = Math.max(32, 55 - d * 0.55 - stress.distractionPenalty * 0.4);
      return `${i === 0 ? 'M' : 'L'} ${toX(d).toFixed(1)} ${toY(yVal).toFixed(1)}`;
    })
    .join(' ');

  // Engineering diagnosis flags
  const bottlenecks: string[] = [];
  if (budget.tidur < 7.5) {
    bottlenecks.push(
      `Tidur malam ${budget.tidur.toFixed(1)} jam masih di bawah ambang minimal remaja (7.5–8.5 jam), sehingga energi pagi turun.`
    );
  }
  if (budget.layarHiburan > 2.0) {
    bottlenecks.push(
      `Waktu layar ${budget.layarHiburan.toFixed(1)} jam/hari berisiko memicu kelelahan dopamin dan menyita jam belajar.`
    );
  }
  if (Math.abs(24 - totalAllocated) >= 0.1) {
    bottlenecks.push(
      `Total anggaran waktu belum tepat 24.0 jam (saat ini ${totalAllocated.toFixed(1)} jam).`
    );
  }
  if (budget.belajar < 1.0) {
    bottlenecks.push(
      `Alokasi belajar mandiri (${budget.belajar.toFixed(1)} jam) terlalu sempit untuk menuntaskan tugas kelas 7.`
    );
  }
  if (bottlenecks.length === 0 && consistencyPct < 75) {
    bottlenecks.push(
      `Tekanan pada skenario "${stress.label}" menurunkan konsistensi menjadi ${consistencyPct}% (< 75%). Kurangi waktu layar di bawah 1.5 jam atau tambah jam tidur menjadi 8.5 jam agar ketahanan tetap stabil.`
    );
  }

  const isHealthy = bottlenecks.length === 0 && consistencyPct >= 75;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-sky-700 mb-1">
            Tahap 06 · Analisis & Uji Tekanan
          </p>
          <h2 className="text-2xl font-semibold text-slate-900">
            Simulasi Ketahanan Rancangan Selama 30 Hari
          </h2>
        </div>

        {/* Stress Scenario Toggle */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(Object.keys(STRESS_CONFIG) as StressScenario[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setScenario(key);
                onRecordActivity?.(
                  'Uji Skenario Ketahanan',
                  `Menjalankan simulasi: ${STRESS_CONFIG[key].label}`
                );
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                scenario === key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {STRESS_CONFIG[key].label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-slate-600">
        <strong className="text-slate-900">Skenario Uji Aktif: </strong>
        {stress.desc}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Chart & Tabular Metrics */}
        <div className="lg:col-span-7 space-y-5">
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-900">
                Kurva Indeks Disiplin (Hari 0 – Hari 30)
              </span>
              <div className="flex items-center gap-4">
                <span className="font-medium text-sky-700">― Prototipe Rancanganmu</span>
                <span className="font-medium text-amber-700">― Tanpa Sistem (Acak)</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto"
                role="img"
                aria-label="Grafik perbandingan ketahanan disiplin 30 hari"
              >
                {[0, 25, 50, 75, 100].map((v) => {
                  const y = toY(v);
                  return (
                    <g key={v}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={svgW - padR}
                        y2={y}
                        stroke="#e2e8f0"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[10px] font-mono"
                      >
                        {v}%
                      </text>
                    </g>
                  );
                })}
                {days.map((d) => (
                  <text
                    key={d}
                    x={toX(d)}
                    y={svgH - 8}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    H-{d}
                  </text>
                ))}
                <path d={baselinePath} fill="none" stroke="#d97706" strokeWidth="2.5" strokeDasharray="5 4" />
                <path d={designedPath} fill="none" stroke="#0284c7" strokeWidth="3" />
              </svg>
            </div>
          </div>

          <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Indikator Kinerja</th>
                  <th className="py-2.5 px-4 font-medium">Kondisi Tanpa Sistem</th>
                  <th className="py-2.5 px-4 font-medium">Prototipe Rancanganmu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums font-mono">
                <tr>
                  <td className="py-2.5 px-4 font-sans text-slate-700">Konsistensi Harian (30 Hari)</td>
                  <td className="py-2.5 px-4 text-amber-700">42%</td>
                  <td className="py-2.5 px-4 text-sky-700 font-semibold">{consistencyPct}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-sans text-slate-700">Kesiapan Energi Pagi di Kelas</td>
                  <td className="py-2.5 px-4 text-amber-700">51%</td>
                  <td className="py-2.5 px-4 text-sky-700 font-semibold">{energyMorning}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-sans text-slate-700">Peluang Tiba Sebelum 06.35 WIB</td>
                  <td className="py-2.5 px-4 text-amber-700">58%</td>
                  <td className="py-2.5 px-4 text-emerald-700 font-semibold">{punctualityProb}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-sans text-slate-700">Estimasi Tugas Tuntas / Bulan</td>
                  <td className="py-2.5 px-4 text-amber-700">{baselineTasks30Days} tugas</td>
                  <td className="py-2.5 px-4 text-emerald-700 font-semibold">
                    {designedTasks30Days} tugas
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Engineering Diagnosis */}
        <div className="lg:col-span-5 space-y-5">
          <div
            className={`p-5 rounded-xl border space-y-3 ${
              isHealthy
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold">
              {isHealthy ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  ● SISTEM LOLOS UJI KETAHANAN
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-700" aria-hidden="true" />
                  ▲ DITEMUKAN TITIK LEMAH (BOTTLENECK)
                </>
              )}
            </div>

            {bottlenecks.length === 0 ? (
              <p className="text-sm leading-relaxed">
                Alokasi tidur ({budget.tidur.toFixed(1)} jam), belajar ({budget.belajar.toFixed(1)} jam), serta batas layar ({budget.layarHiburan.toFixed(1)} jam) sudah seimbang menghadapi skenario <strong>{stress.label}</strong>.
              </p>
            ) : (
              <ul className="space-y-2 text-sm list-disc pl-4">
                {bottlenecks.map((b, idx) => (
                  <li key={idx}>{b}</li>
                ))}
              </ul>
            )}

            {!isHealthy && (
              <button
                type="button"
                onClick={onBackToDesign}
                className="px-3.5 py-2 text-xs font-medium bg-white border border-amber-300 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors whitespace-nowrap"
              >
                Sesuaikan Jadwal di Tahap Rancang
              </button>
            )}
          </div>

          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <h3 className="text-base font-semibold text-slate-900">
              Ringkasan Protokol yang Diuji
            </h3>
            <dl className="space-y-2 text-xs">
              <div>
                <dt className="text-slate-500">Pemicu Utama</dt>
                <dd className="font-medium text-slate-900 mt-0.5">{blueprint.pemicu}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Rekayasa Lingkungan</dt>
                <dd className="font-medium text-slate-900 mt-0.5">{blueprint.friksi}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Interval Fokus</dt>
                <dd className="font-mono font-medium text-sky-700 mt-0.5 tabular-nums">
                  {blueprint.pomodoroMenit} menit fokus / 5 menit jeda
                </dd>
              </div>
            </dl>
          </div>

          <button
            type="button"
            onClick={() => {
              onRecordActivity?.(
                'Selesai Tahap Analisis',
                `Skenario ${stress.label}: Konsistensi ${consistencyPct}%, Energi pagi ${energyMorning}%, Tuntas ${designedTasks30Days} tugas/bln`
              );
              onComplete();
              onNext();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
          >
            Lanjut ke Simpulan & Wujudkan
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
