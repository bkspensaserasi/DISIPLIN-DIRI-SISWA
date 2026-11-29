import { useState } from 'react';
import { ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { ProblemStatement } from '../../types/stem';

interface RumusanMasalahStageProps {
  problemStatement: ProblemStatement;
  onChange: (next: ProblemStatement) => void;
  onComplete: () => void;
  onNext: () => void;
  onRecordActivity?: (action: string, detail: string) => void;
}

const VARIABEL_BEBAS_OPTIONS = [
  'menaruh gawai di luar jangkauan meja belajar & menyiapkan tas pukul 20.00 WIB',
  'menerapkan timer fokus 25 menit dengan mode senyap ponsel saat belajar malam',
  'tidur teratur pukul 21.00 WIB dan berangkat 25 menit sebelum bel masuk sekolah',
];

const VARIABEL_TERIKAT_OPTIONS = [
  'ketepatan waktu tiba di gerbang SMPN 1 Ambulu sebelum 06.35 WIB serta penyelesaian tugas harian',
  'peningkatan waktu fokus efektif belajar mandiri tanpa gangguan notifikasi',
  'kesiapan buku, seragam, dan kebugaran fisik pada jam pelajaran pertama hingga terakhir',
];

const TARGET_ANGKA_OPTIONS = [
  'minimal 90% hari sekolah efektif',
  '100% tugas terkumpul tepat waktu',
  'skor fokus efektif ≥ 85% setiap sesi belajar',
];

interface QualityExample {
  id: string;
  kalimat: string;
  valid: boolean;
  alasan: string;
}

const EXAMPLES: QualityExample[] = [
  {
    id: 'vague',
    kalimat: '"Bagaimana cara supaya saya tidak malas lagi mulai besok?"',
    valid: false,
    alasan: 'Terlalu umum: tidak menyebut rekayasa perilaku (variabel bebas) dan tidak memiliki ukuran angka keberhasilan.',
  },
  {
    id: 'stem-good',
    kalimat:
      '"Bagaimana pengaruh penempatan ponsel di ruang tamu selama 25 menit belajar malam terhadap ketuntasan PR Matematika siswa kelas 7 selama 14 hari?"',
    valid: true,
    alasan: 'Memenuhi kaidah STEM: memiliki variabel bebas (jarak ponsel + timer 25 mnt), variabel terikat (ketuntasan PR), dan rentang uji 14 hari.',
  },
];

export function RumusanMasalahStage({
  problemStatement,
  onChange,
  onComplete,
  onNext,
  onRecordActivity,
}: RumusanMasalahStageProps) {
  const [checkedExample, setCheckedExample] = useState<string | null>(null);

  const generatedQuestion = `Bagaimana pengaruh ${problemStatement.variabelBebas} terhadap ${problemStatement.variabelTerikat} hingga mencapai ${problemStatement.targetAngka} selama ${problemStatement.durasiHari} hari belajar di SMPN 1 Ambulu?`;

  const hypothesis = `Jika saya secara konsisten ${problemStatement.variabelBebas}, maka ${problemStatement.variabelTerikat} akan meningkat dan mencapai ${problemStatement.targetAngka} dalam waktu ${problemStatement.durasiHari} hari.`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Interactive Builder */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
        <div className="pb-5 border-b border-slate-200">
          <p className="text-xs font-medium text-sky-700 mb-1">
            Tahap 04 · Rumusan Masalah
          </p>
          <h2 className="text-2xl font-semibold text-slate-900">
            Susun Pertanyaan & Hipotesis Rekayasa STEM
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Ubah keluhan umum menjadi rumusan masalah ilmiah yang punya variabel terukur agar bisa dirancang dan diuji.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="var-bebas"
              className="block text-sm font-semibold text-slate-900 mb-1.5"
            >
              1. Variabel Bebas (Intervensi Rekayasa yang Kamu Lakukan)
            </label>
            <select
              id="var-bebas"
              value={problemStatement.variabelBebas}
              onChange={(e) =>
                onChange({ ...problemStatement, variabelBebas: e.target.value })
              }
              className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {VARIABEL_BEBAS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="var-terikat"
              className="block text-sm font-semibold text-slate-900 mb-1.5"
            >
              2. Variabel Terikat (Dampak yang Ingin Diukur)
            </label>
            <select
              id="var-terikat"
              value={problemStatement.variabelTerikat}
              onChange={(e) =>
                onChange({ ...problemStatement, variabelTerikat: e.target.value })
              }
              className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {VARIABEL_TERIKAT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="target-angka"
                className="block text-sm font-semibold text-slate-900 mb-1.5"
              >
                3. Kriteria Keberhasilan
              </label>
              <select
                id="target-angka"
                value={problemStatement.targetAngka}
                onChange={(e) =>
                  onChange({ ...problemStatement, targetAngka: e.target.value })
                }
                className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {TARGET_ANGKA_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label htmlFor="durasi-uji" className="font-semibold text-slate-900">
                  4. Durasi Uji Coba
                </label>
                <span className="font-mono font-semibold text-sky-700 tabular-nums">
                  {problemStatement.durasiHari} hari
                </span>
              </div>
              <input
                id="durasi-uji"
                type="range"
                min={7}
                max={30}
                step={7}
                value={problemStatement.durasiHari}
                onChange={(e) =>
                  onChange({
                    ...problemStatement,
                    durasiHari: parseInt(e.target.value, 10),
                  })
                }
                className="w-full accent-sky-600 mt-2"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1 tabular-nums">
                <span>7 hari</span>
                <span>14 hari</span>
                <span>21 hari</span>
                <span>28 hari</span>
              </div>
            </div>
          </div>
        </div>

        {/* Output Preview */}
        <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
          <div>
            <p className="text-xs font-semibold text-sky-700 mb-1">
              Rumusan Masalah Pilihanmu
            </p>
            <p className="text-base font-medium text-slate-900 leading-relaxed">
              “{generatedQuestion}”
            </p>
          </div>
          <div className="pt-3 border-t border-slate-200">
            <p className="text-xs font-semibold text-emerald-700 mb-1">
              Hipotesis Kerja (Dugaan Ilmiah Awal)
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">{hypothesis}</p>
          </div>
        </div>
      </div>

      {/* Right Calibration & Validator */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Uji Ketajaman Rumusan Masalah
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Klik dua contoh berikut untuk membandingkan rumusan masalah yang lemah dan rumusan STEM yang terukur.
            </p>
          </div>

          <div className="space-y-3">
            {EXAMPLES.map((ex) => {
              const opened = checkedExample === ex.id;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setCheckedExample(ex.id);
                    onRecordActivity?.(
                      'Uji Ketajaman Rumusan Masalah',
                      `Memeriksa contoh: ${ex.valid ? 'Memenuhi Standar STEM' : 'Terlalu Abstrak'}`
                    );
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    opened
                      ? ex.valid
                        ? 'bg-emerald-50 border-emerald-300'
                        : 'bg-amber-50 border-amber-300'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <p className="text-sm font-medium text-slate-900">{ex.kalimat}</p>
                  {opened && (
                    <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-1">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          ex.valid ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {ex.valid ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            ● TERUKUR (MEMENUHI STANDAR STEM)
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                            ▲ TERLALU ABSTRAK (BELUM TERUKUR)
                          </>
                        )}
                      </span>
                      <p className="text-xs text-slate-700 leading-relaxed">{ex.alasan}</p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                onRecordActivity?.(
                  'Menyusun Rumusan Masalah STEM',
                  `Uji ${problemStatement.durasiHari} hari (${problemStatement.targetAngka}): ${problemStatement.variabelBebas}`
                );
                onComplete();
                onNext();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
            >
              Lanjut ke Tahap Rancang
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
