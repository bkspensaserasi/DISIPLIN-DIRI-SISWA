import { useState } from 'react';
import { ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';

interface PahamiMasalahStageProps {
  onComplete: () => void;
  onNext: () => void;
  onRecordActivity?: (action: string, detail: string) => void;
}

interface CaseStudy {
  id: string;
  kode: string;
  judul: string;
  tokoh: string;
  gejalaTerlihat: string;
  dataPengamatan: string[];
  akarMasalah: { id: string; faktor: string; kategori: string; dampak: string }[];
  kesimpulanKasus: string;
}

const CASES: CaseStudy[] = [
  {
    id: 'kasus-pagi',
    kode: 'Kasus A',
    judul: 'Terlambat di Gerbang Sekolah Pukul 06.45 WIB',
    tokoh: 'Raka · Kelas 7C SMPN 1 Ambulu',
    gejalaTerlihat:
      'Dalam 2 minggu terakhir, Raka tercatat 4 kali tiba di gerbang sekolah melewati bel masuk pukul 06.45 WIB dengan wajah mengantuk dan dasi belum terpasang.',
    dataPengamatan: [
      'Rata-rata tidur pukul 23.15 WIB karena bermain gim daring',
      'Baru mencari kaus kaki dan buku IPA pukul 06.05 WIB',
      'Jarak rumah ke SMPN 1 Ambulu membutuhkan 18 menit bersepeda',
    ],
    akarMasalah: [
      {
        id: 'sleep-debt',
        faktor: 'Utang tidur 2 jam per malam',
        kategori: 'Science (Biologi)',
        dampak: 'Kortisol pagi terganggu sehingga tubuh gagal bangun saat alarm pertama berbunyi.',
      },
      {
        id: 'no-prep',
        faktor: 'Peralatan sekolah belum disiapkan malam hari',
        kategori: 'Engineering (Alur Kerja)',
        dampak: 'Menambah 15–20 menit waktu pencarian barang pada jam kritis pagi.',
      },
      {
        id: 'buffer-zero',
        faktor: 'Tidak ada cadangan waktu tempuh (margin error 0 menit)',
        kategori: 'Mathematics (Kalkulasi Waktu)',
        dampak: 'Satu hambatan kecil di jalan (lampu merah/ban kempes) langsung membuat terlambat.',
      },
    ],
    kesimpulanKasus:
      'Raka bukan "pemalas", melainkan sistem persiapan malamnya belum direkayasa dan perhitungan waktu tempuhnya tidak memiliki margin cadangan.',
  },
  {
    id: 'kasus-tugas',
    kode: 'Kasus B',
    judul: 'Tugas Menumpuk & Dikerjakan Terburu-buru',
    tokoh: 'Nadia · Kelas 7F SMPN 1 Ambulu',
    gejalaTerlihat:
      'Nadia berniat mengerjakan tugas Bahasa Indonesia sepulang sekolah, namun hingga pukul 21.30 WIB tugas belum tersentuh dan akhirnya dikerjakan asal selesai.',
    dataPengamatan: [
      'Membuka ponsel pukul 15.30 WIB untuk "istirahat sebentar"',
      'Terseret video pendek selama 2 jam 45 menit tanpa sadar',
      'Menerima 38 notifikasi grup kelas dan media sosial selama belajar',
    ],
    akarMasalah: [
      {
        id: 'dopamine-loop',
        faktor: 'Paparan gulir video pendek (short-form scrolling)',
        kategori: 'Technology (Desain Aplikasi)',
        dampak: 'Algoritma umpan tak terbatas mematikan sinyal berhenti alami di otak.',
      },
      {
        id: 'cue-missing',
        faktor: 'Tidak ada pemicu (cue) waktu belajar yang jelas',
        kategori: 'Engineering (Lingkungan)',
        dampak: 'Meja belajar bercampur dengan ponsel sehingga impuls mengalahkan rencana.',
      },
      {
        id: 'switching-cost',
        faktor: 'Belajar sambil membalas pesan setiap 5 menit',
        kategori: 'Science (Kognitif)',
        dampak: 'Otak kehilangan fokus mendalam (deep focus) dan butuh 3x lebih lama menyelesaikan soal.',
      },
    ],
    kesimpulanKasus:
      'Masalah utama Nadia adalah desain lingkungan belajar yang penuh gangguan digital tanpa batas waktu yang terukur.',
  },
  {
    id: 'kasus-fokus',
    kode: 'Kasus C',
    judul: 'Hilang Konsentrasi pada Jam Pelajaran ke-5',
    tokoh: 'Dimas · Kelas 7A SMPN 1 Ambulu',
    gejalaTerlihat:
      'Saat pelajaran IPS dan Matematika siang hari, Dimas sulit mencatat penjelasan guru, sering menguap, dan lupa membawa penggaris.',
    dataPengamatan: [
      'Melewatkan sarapan pagi karena terburu-buru',
      'Minum air putih kurang dari 2 gelas sejak pagi hingga siang',
      'Tidak memiliki daftar periksa (checklist) perlengkapan harian',
    ],
    akarMasalah: [
      {
        id: 'glukosa-air',
        faktor: 'Defisit energi glukosa dan dehidrasi ringan',
        kategori: 'Science (Fisiologi)',
        dampak: 'Otak mengonsumsi 20% energi tubuh; kurang cairan menurunkan daya ingat kerja hingga 15%.',
      },
      {
        id: 'no-checklist',
        faktor: 'Mengandalkan ingatan spontan untuk alat tulis',
        kategori: 'Engineering (Standar Prosedur)',
        dampak: 'Tanpa daftar periksa tertulis, tingkat kelupaan meningkat saat tergesa.',
      },
    ],
    kesimpulanKasus:
      'Konsentrasi belajar di kelas sangat bergantung pada bahan bakar fisik (sarapan & air) serta sistem pengecekan alat sebelum berangkat.',
  },
];

export function PahamiMasalahStage({ onComplete, onNext, onRecordActivity }: PahamiMasalahStageProps) {
  const [activeCaseId, setActiveCaseId] = useState<string>(CASES[0].id);
  const [inspectedFactors, setInspectedFactors] = useState<Record<string, boolean>>({});

  const activeCase = CASES.find((c) => c.id === activeCaseId) ?? CASES[0];
  const inspectedCount = activeCase.akarMasalah.filter((f) => inspectedFactors[f.id]).length;
  const allInspectedInCase = inspectedCount === activeCase.akarMasalah.length;

  const toggleFactor = (factorId: string) => {
    const isOpening = !inspectedFactors[factorId];
    const next = { ...inspectedFactors, [factorId]: isOpening };
    setInspectedFactors(next);
    if (isOpening) {
      const f = activeCase.akarMasalah.find((item) => item.id === factorId);
      onRecordActivity?.(
        `Bedah Akar Masalah (${activeCase.kode})`,
        `Membuka faktor ${f?.kategori ?? ''}: ${f?.faktor ?? factorId}`
      );
    }
    const totalDone = Object.values(next).filter(Boolean).length;
    if (totalDone >= 3) {
      onComplete();
    }
  };

  return (
    <div className="space-y-6">
      {/* Segmented Case Selector */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-sky-700 mb-1">
              Tahap 02 · Pahami Masalah
            </p>
            <h2 className="text-2xl font-semibold text-slate-900">
              Bedah Studi Kasus Nyata Siswa SMPN 1 Ambulu
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {CASES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCaseId(c.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeCaseId === c.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {c.kode}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Case Profile */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <p className="text-xs font-medium text-slate-500">{activeCase.tokoh}</p>
              <h3 className="text-lg font-semibold text-slate-900">{activeCase.judul}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {activeCase.gejalaTerlihat}
              </p>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-sm font-semibold text-slate-900">
                Data Fakta Lapangan
              </h4>
              <ul className="space-y-2">
                {activeCase.dataPengamatan.map((obs, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-slate-700 bg-white border border-slate-200 rounded-lg p-3"
                  >
                    <span className="font-mono text-xs font-semibold text-sky-700 mt-0.5 tabular-nums">
                      0{i + 1}.
                    </span>
                    <span>{obs}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Root Cause Diagnostic */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h4 className="text-base font-semibold text-slate-900">
                  Klik Setiap Faktor untuk Membedah Akar Masalah STEM
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Disiplin bukan soal dimarahi atau niat kosong, melainkan sistem sebab-akibat yang dapat diukur.
                </p>
              </div>
              <span className="text-xs font-mono font-medium text-slate-600 tabular-nums whitespace-nowrap">
                {inspectedCount}/{activeCase.akarMasalah.length} teranalisis
              </span>
            </div>

            <div className="space-y-3">
              {activeCase.akarMasalah.map((item) => {
                const open = !!inspectedFactors[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleFactor(item.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      open
                        ? 'bg-sky-50/70 border-sky-300'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="space-y-0.5">
                        <span className="text-xs font-medium text-sky-700">
                          {item.kategori}
                        </span>
                        <p className="text-sm font-semibold text-slate-900">
                          {item.faktor}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
                        {open ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                            Terbuka
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4 text-amber-600" aria-hidden="true" />
                            Periksa
                          </>
                        )}
                      </span>
                    </div>
                    {open && (
                      <p className="mt-3 pt-3 border-t border-sky-200/80 text-sm text-slate-700 leading-relaxed">
                        <strong className="text-slate-900">Dampak Sistemik: </strong>
                        {item.dampak}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            <div
              className={`p-4 rounded-xl border transition-colors ${
                allInspectedInCase
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <p className="text-xs font-semibold uppercase tracking-wide mb-1">
                {allInspectedInCase
                  ? '● DIAGNOSIS SISTEM LENGKAP'
                  : '▲ BUKA SEMUA FAKTOR DI ATAS UNTUK MELIHAT DIAGNOSIS'}
              </p>
              <p className="text-sm leading-relaxed">
                {allInspectedInCase
                  ? activeCase.kesimpulanKasus
                  : 'Klik setiap kartu akar masalah di atas untuk memahami hubungan biologis, teknis, rekayasa, dan matematis di balik kasus ini.'}
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onRecordActivity?.(
                    'Selesai Tahap Pahami Masalah',
                    `Membedah ${activeCase.kode} (${inspectedCount}/${activeCase.akarMasalah.length} faktor)`
                  );
                  onComplete();
                  onNext();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
              >
                Lanjut ke Gali Konsep STEM
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
