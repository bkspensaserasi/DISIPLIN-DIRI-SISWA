import { useState } from 'react';
import { ArrowRight, CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';
import { KELAS_OPTIONS, type StudentCharter } from '../../types/stem';

interface PemanasanStageProps {
  charter: StudentCharter;
  onCharterChange: (next: StudentCharter) => void;
  onComplete: () => void;
  onNext: () => void;
  onRecordActivity?: (action: string, detail: string) => void;
}

interface Scenario {
  id: string;
  waktu: string;
  situasi: string;
  pilihanImpulsif: string;
  pilihanTerkendali: string;
  penjelasanSains: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: 'alarm',
    waktu: '05.00 WIB',
    situasi: 'Alarm berbunyi untuk persiapan berangkat ke SMPN 1 Ambulu, tetapi mata masih terasa berat.',
    pilihanImpulsif: 'Matikan alarm dan tidur 20 menit lagi',
    pilihanTerkendali: 'Duduk tegak dalam 5 detik lalu minum segelas air putih',
    penjelasanSains:
      'Menunda alarm memicu inersia tidur baru (sleep inertia) yang menurunkan fokus di jam pelajaran pertama.',
  },
  {
    id: 'notif',
    waktu: '19.15 WIB',
    situasi: 'Kamu baru membuka buku Matematika, tiba-tiba notifikasi gim atau video pendek berbunyi di ponsel.',
    pilihanImpulsif: 'Buka sebentar saja selama 5 menit',
    pilihanTerkendali: 'Aktifkan mode senyap dan letakkan ponsel di luar meja belajar',
    penjelasanSains:
      'Setiap gangguan layar memicu lonjakan dopamin instan dan butuh rata-rata 15 menit bagi otak untuk kembali fokus penuh.',
  },
  {
    id: 'tas',
    waktu: '20.45 WIB',
    situasi: 'Waktu tidur hampir tiba, namun buku pelajaran dan seragam untuk besok belum disiapkan.',
    pilihanImpulsif: 'Siapkan besok pagi saja sebelum berangkat',
    pilihanTerkendali: 'Tata jadwal buku dan seragam malam ini selama 5 menit',
    penjelasanSains:
      'Menyiapkan perlengkapan malam hari memangkas beban keputusan (decision fatigue) di pagi hari sehingga risiko terlambat turun drastis.',
  },
];

const MORNING_AUDIT = [
  { id: 'bangun', label: 'Bangun tidur sebelum pukul 05.15 WIB' },
  { id: 'tas', label: 'Buku pelajaran ditata sesuai jadwal sejak malam sebelumnya' },
  { id: 'sarapan', label: 'Sarapan bergizi sebelum berangkat ke sekolah' },
  { id: 'berangkat', label: 'Berangkat dari rumah maksimal pukul 06.25 WIB' },
  { id: 'bebas-gim', label: 'Tidak membuka gim atau media sosial di pagi hari' },
];

export function PemanasanStage({
  charter,
  onCharterChange,
  onComplete,
  onNext,
  onRecordActivity,
}: PemanasanStageProps) {
  const [answers, setAnswers] = useState<Record<string, 'impulsif' | 'terkendali'>>({});
  const [auditChecks, setAuditChecks] = useState<Record<string, boolean>>({});

  const answeredCount = Object.keys(answers).length;
  const terkendaliCount = Object.values(answers).filter((v) => v === 'terkendali').length;
  const auditCount = Object.values(auditChecks).filter(Boolean).length;

  const readinessScore = Math.round(((terkendaliCount * 20) + (auditCount * 8)));
  const isOptimal = readinessScore >= 70;

  const handleChoose = (scenarioId: string, choice: 'impulsif' | 'terkendali') => {
    const next = { ...answers, [scenarioId]: choice };
    setAnswers(next);
    const sc = SCENARIOS.find((s) => s.id === scenarioId);
    onRecordActivity?.(
      `Uji Reaksi (${sc?.waktu ?? scenarioId})`,
      `Memilih respon: ${choice === 'terkendali' ? 'Kendali Terukur' : 'Impulsif'}`
    );
    if (Object.keys(next).length === SCENARIOS.length) {
      onComplete();
    }
  };

  const toggleAudit = (id: string) => {
    const nextVal = !auditChecks[id];
    setAuditChecks((prev) => ({ ...prev, [id]: nextVal }));
    const item = MORNING_AUDIT.find((m) => m.id === id);
    onRecordActivity?.(
      'Audit Kebiasaan Pagi',
      `${item?.label ?? id}: ${nextVal ? 'Terpenuhi' : 'Belum terpenuhi'}`
    );
  };

  const resetAll = () => {
    setAnswers({});
    setAuditChecks({});
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Interactive Stage (65%) */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-sky-700 mb-1">
                Tahap 01 · Pemanasan & Observasi Awal
              </p>
              <h2 className="text-2xl font-semibold text-slate-900">
                Uji Reaksi 5 Detik: Impuls vs Kendali Diri
              </h2>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Ulangi Uji
            </button>
          </div>

          <div className="mt-5 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-900">
                Identitas Siswa (Tahap Awal)
              </p>
              <span className="text-xs text-slate-500">
                Tersimpan otomatis untuk Google Sheets &amp; LKPD
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-6">
                <label
                  htmlFor="stage1-student-name"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Nama Siswa
                </label>
                <input
                  id="stage1-student-name"
                  type="text"
                  placeholder="Contoh: Ahmad Pratama"
                  value={charter.nama ?? ''}
                  onChange={(e) =>
                    onCharterChange({ ...charter, nama: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div className="sm:col-span-3">
                <label
                  htmlFor="stage1-student-class"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Kelas
                </label>
                <select
                  id="stage1-student-class"
                  value={charter.kelas ?? '7A'}
                  onChange={(e) =>
                    onCharterChange({ ...charter, kelas: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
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
                  htmlFor="stage1-student-absen"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  No. Absen
                </label>
                <input
                  id="stage1-student-absen"
                  type="text"
                  inputMode="numeric"
                  placeholder="01"
                  value={charter.absen ?? ''}
                  onChange={(e) =>
                    onCharterChange({ ...charter, absen: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-600 leading-relaxed">
            Sebelum membedah disiplin diri secara ilmiah, pilih respons yang paling sering atau seharusnya kamu ambil pada tiga situasi harian siswa kelas 7 berikut.
          </p>

          <div className="mt-6 space-y-5">
            {SCENARIOS.map((item, idx) => {
              const selected = answers[item.id];
              return (
                <div
                  key={item.id}
                  className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-mono font-medium text-slate-500 tabular-nums">
                      Skenario 0{idx + 1} · {item.waktu}
                    </span>
                    {selected && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          selected === 'terkendali' ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {selected === 'terkendali' ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            KENDALI TERUKUR
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                            RESPON IMPULSIF
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <p className="text-base font-medium text-slate-900">{item.situasi}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleChoose(item.id, 'impulsif')}
                      className={`text-left p-3.5 rounded-lg border text-sm transition-colors ${
                        selected === 'impulsif'
                          ? 'bg-amber-50 border-amber-400 text-slate-900 font-medium'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {item.pilihanImpulsif}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChoose(item.id, 'terkendali')}
                      className={`text-left p-3.5 rounded-lg border text-sm transition-colors ${
                        selected === 'terkendali'
                          ? 'bg-sky-50 border-sky-500 text-slate-900 font-medium'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {item.pilihanTerkendali}
                    </button>
                  </div>

                  {selected && (
                    <p className="text-xs text-slate-600 pt-2 border-t border-slate-200 leading-relaxed">
                      <strong className="text-slate-900">Catatan Sains: </strong>
                      {item.penjelasanSains}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Control & Audit Deck (35%) */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Audit Kebiasaan Pagi
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Centang kebiasaan yang rutin kamu lakukan minggu ini.
            </p>
          </div>

          <div className="space-y-2.5">
            {MORNING_AUDIT.map((item) => {
              const checked = !!auditChecks[item.id];
              return (
                <label
                  key={item.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-sky-50 border-sky-300 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAudit(item.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                  <span className="text-sm leading-snug">{item.label}</span>
                </label>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Indeks Kesiapan Awal</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {readinessScore} / 100
              </span>
            </div>

            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  isOptimal ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(readinessScore, 100)}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className={`font-medium ${
                  answeredCount === 0 && auditCount === 0
                    ? 'text-slate-600'
                    : isOptimal
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                }`}
              >
                {answeredCount === 0 && auditCount === 0
                  ? 'Menunggu pengisian skenario & audit'
                  : isOptimal
                    ? '● FONDASI DISIPLIN BAIK'
                    : '▲ PERLU PENGUATAN KEBIASAAN'}
              </span>
              <span className="text-slate-500 tabular-nums shrink-0">
                {answeredCount}/{SCENARIOS.length} skenario
              </span>
            </div>
            {(answeredCount > 0 || auditCount > 0) && !isOptimal && (
              <p className="text-xs text-slate-600 leading-relaxed">
                Lengkapi 3 skenario di sebelah kiri dengan respon kendali terukur dan centang kebiasaan pagi untuk meningkatkan skor fondasi (≥ 70).
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onRecordActivity?.(
                'Selesai Tahap Pemanasan',
                `Skor kesiapan awal: ${readinessScore}/100 (${answeredCount}/${SCENARIOS.length} skenario, ${auditCount}/5 audit pagi)`
              );
              onComplete();
              onNext();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
          >
            Lanjut ke Pahami Masalah
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
