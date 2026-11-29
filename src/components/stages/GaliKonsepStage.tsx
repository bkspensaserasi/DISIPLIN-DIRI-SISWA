import { useEffect, useState } from 'react';
import { ArrowRight, Play, Pause, RotateCcw, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ResilientImage } from '../ResilientImage';
import scienceBrainImg from '../../assets/images/science_brain_discipline_1795917584037.jpg';
import engineeringBlueprintImg from '../../assets/images/engineering_habit_blueprint_1795917584641.jpg';

interface GaliKonsepStageProps {
  onComplete: () => void;
  onNext: () => void;
  onRecordActivity?: (action: string, detail: string) => void;
}

type StemTab = 'science' | 'technology' | 'engineering' | 'mathematics';

export function GaliKonsepStage({ onComplete, onNext, onRecordActivity }: GaliKonsepStageProps) {
  const [activeTab, setActiveTab] = useState<StemTab>('science');
  const [visitedTabs, setVisitedTabs] = useState<Record<StemTab, boolean>>({
    science: true,
    technology: false,
    engineering: false,
    mathematics: false,
  });

  // Science state: Brain Executive Control vs Limbic Impulse
  const [sleepHours, setSleepHours] = useState<number>(8.0);
  const [screenMinutesBeforeBed, setScreenMinutesBeforeBed] = useState<number>(15);

  // Technology state: Context-switching & Pomodoro
  const [notifPerHour, setNotifPerHour] = useState<number>(12);
  const [studySessionMin, setStudySessionMin] = useState<number>(60);
  const [pomoSeconds, setPomoSeconds] = useState<number>(25 * 60);
  const [pomoRunning, setPomoRunning] = useState<boolean>(false);

  // Engineering state: Habit Loop tester
  const [habitMode, setHabitMode] = useState<'lama' | 'rekayasa'>('rekayasa');

  // Mathematics state: Compounding 1.01^365 vs 0.99^365
  const [dailyRatePct, setDailyRatePct] = useState<number>(1.0);
  const [skipDaysPerMonth, setSkipDaysPerMonth] = useState<number>(2);

  useEffect(() => {
    if (!pomoRunning) return;
    const timer = window.setInterval(() => {
      setPomoSeconds((prev) => {
        if (prev <= 1) {
          setPomoRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pomoRunning]);

  const selectTab = (tab: StemTab) => {
    setActiveTab(tab);
    onRecordActivity?.('Eksplorasi Pilar STEM', `Membuka materi ${tab.toUpperCase()}`);
    const updated = { ...visitedTabs, [tab]: true };
    setVisitedTabs(updated);
    if (Object.values(updated).every(Boolean)) {
      onComplete();
    }
  };

  // Science calculations
  const sleepFactor = Math.min(100, Math.max(20, ((sleepHours - 4.5) / 4.5) * 85 + 15));
  const melatoninPenalty = (screenMinutesBeforeBed / 120) * 32;
  const pfcControl = Math.round(Math.max(15, Math.min(98, sleepFactor - melatoninPenalty)));
  const limbicPull = 100 - pfcControl;
  const scienceOptimal = pfcControl >= 65;

  // Technology calculations
  const distractionsInSession = Math.round((notifPerHour / 60) * studySessionMin);
  const lostMinutes = Math.min(studySessionMin, Math.round(distractionsInSession * 3.5));
  const effectiveFocusMinutes = Math.max(0, studySessionMin - lostMinutes);
  const focusEfficiency = Math.round((effectiveFocusMinutes / Math.max(1, studySessionMin)) * 100);

  const pomoMins = String(Math.floor(pomoSeconds / 60)).padStart(2, '0');
  const pomoSecs = String(pomoSeconds % 60).padStart(2, '0');

  // Mathematics calculations: Effective compounding over 365 days
  const rate = dailyRatePct / 100;
  const activeRatio = Math.max(0.5, (30 - skipDaysPerMonth) / 30);
  const effectiveDailyMultiplier = 1 + rate * activeRatio - 0.005 * (1 - activeRatio);
  const val30 = Math.pow(effectiveDailyMultiplier, 30);
  const val90 = Math.pow(effectiveDailyMultiplier, 90);
  const val180 = Math.pow(effectiveDailyMultiplier, 180);
  const val365 = Math.pow(effectiveDailyMultiplier, 365);
  const decline365 = Math.pow(0.99, 365);

  // Build SVG path points for Math chart (0..365 days)
  const svgW = 540;
  const svgH = 220;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxY = Math.max(4, Math.min(45, val365 * 1.1));

  const toX = (day: number) => padL + (day / 365) * plotW;
  const toY = (val: number) => padT + plotH - (Math.min(val, maxY) / maxY) * plotH;

  const sampleDays = Array.from({ length: 37 }, (_, i) => i * 10);
  const growthPath = sampleDays
    .map((d, idx) => {
      const yVal = Math.pow(effectiveDailyMultiplier, d);
      return `${idx === 0 ? 'M' : 'L'} ${toX(d).toFixed(1)} ${toY(yVal).toFixed(1)}`;
    })
    .join(' ');

  const decayPath = sampleDays
    .map((d, idx) => {
      const yVal = Math.pow(0.99, d);
      return `${idx === 0 ? 'M' : 'L'} ${toX(d).toFixed(1)} ${toY(yVal).toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-sky-700 mb-1">
            Tahap 03 · Gali Konsep
          </p>
          <h2 className="text-2xl font-semibold text-slate-900">
            Membedah Disiplin Diri Melalui 4 Pilar STEM
          </h2>
        </div>

        {/* Interactive 4-Pillar STEM Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(
            [
              { id: 'science', label: 'S · Science' },
              { id: 'technology', label: 'T · Technology' },
              { id: 'engineering', label: 'E · Engineering' },
              { id: 'mathematics', label: 'M · Mathematics' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTab(t.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === t.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* SCIENCE TAB */}
      {activeTab === 'science' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
              <ResilientImage
                src={scienceBrainImg}
                alt="Diagram ilmiah korteks prefrontal dan sistem limbik otak manusia"
                className="w-full h-72 object-cover"
                fallbackLabel="Diagram Korteks Prefrontal vs Sistem Limbik"
              />
              <div className="p-4 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
                <span>Biru: Korteks Prefrontal (Perencanaan & Kendali Diri)</span>
                <span aria-hidden="true">·</span>
                <span>Kuning: Sistem Limbik (Emosi & Impuls Sesaat)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="text-xs font-medium text-sky-700 mb-1">Biologi Remaja Kelas 7</p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Pada usia 12–13 tahun, sistem limbik bekerja sangat cepat sementara korteks prefrontal masih bertumbuh. Itu sebabnya rasa malas atau godaan gim terasa kuat jika tidur kurang dari 8 jam.
                </p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="text-xs font-medium text-sky-700 mb-1">Ritme Sirkadian & Cahaya Biru</p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Layar ponsel memancarkan cahaya biru (450–480 nm) yang menghambat hormon melatonin hingga 50%, menunda rasa kantuk dan melemahkan daya kendali diri esok paginya.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Simulator Kendali Saraf Otak
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Geser parameter tidur dan paparan layar untuk melihat keseimbangan kendali otakmu.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <label htmlFor="sleep-slider" className="font-medium text-slate-800">
                    Durasi Tidur Malam
                  </label>
                  <span className="font-mono font-semibold text-sky-700 tabular-nums">
                    {sleepHours.toFixed(1)} jam
                  </span>
                </div>
                <input
                  id="sleep-slider"
                  type="range"
                  min={5}
                  max={9.5}
                  step={0.5}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(parseFloat(e.target.value))}
                  className="w-full accent-sky-600"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1 tabular-nums">
                  <span>5.0 jam</span>
                  <span>Target SMP: 8.0 jam</span>
                  <span>9.5 jam</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <label htmlFor="screen-bed-slider" className="font-medium text-slate-800">
                    Layar Sebelum Tidur
                  </label>
                  <span className="font-mono font-semibold text-amber-700 tabular-nums">
                    {screenMinutesBeforeBed} menit
                  </span>
                </div>
                <input
                  id="screen-bed-slider"
                  type="range"
                  min={0}
                  max={120}
                  step={15}
                  value={screenMinutesBeforeBed}
                  onChange={(e) => setScreenMinutesBeforeBed(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-600"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1 tabular-nums">
                  <span>0 menit</span>
                  <span>60 menit</span>
                  <span>120 menit</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-sky-700 tabular-nums">
                  Prefrontal Cortex: {pfcControl}%
                </span>
                <span className="text-amber-700 tabular-nums">
                  Impuls Limbik: {limbicPull}%
                </span>
              </div>
              <div className="w-full h-3.5 bg-amber-100 rounded-full overflow-hidden flex">
                <div
                  className="bg-sky-600 h-full transition-all duration-200"
                  style={{ width: `${pfcControl}%` }}
                />
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold pt-1">
                {scienceOptimal ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    ● OPTIMAL: Siap mengambil keputusan disiplin di pagi hari
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-amber-700">
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                    ▲ RENTAN IMPULS: Otak mudah terdistraksi & menunda tugas
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TECHNOLOGY TAB */}
      {activeTab === 'technology' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Simulator Biaya Pindah Tugas (Context-Switching Latency)
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Teknologi ponsel dirancang untuk menarik perhatian. Uji seberapa banyak waktu belajarmu terbuang oleh gangguan notifikasi.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <label htmlFor="notif-slider" className="font-medium text-slate-800">
                    Notifikasi per Jam
                  </label>
                  <span className="font-mono font-semibold text-amber-700 tabular-nums">
                    {notifPerHour} notif/jam
                  </span>
                </div>
                <input
                  id="notif-slider"
                  type="range"
                  min={0}
                  max={30}
                  step={2}
                  value={notifPerHour}
                  onChange={(e) => setNotifPerHour(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <label htmlFor="session-slider" className="font-medium text-slate-800">
                    Rencana Durasi Belajar
                  </label>
                  <span className="font-mono font-semibold text-sky-700 tabular-nums">
                    {studySessionMin} menit
                  </span>
                </div>
                <input
                  id="session-slider"
                  type="range"
                  min={30}
                  max={120}
                  step={15}
                  value={studySessionMin}
                  onChange={(e) => setStudySessionMin(parseInt(e.target.value, 10))}
                  className="w-full accent-sky-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-2">
              <div className="p-4 bg-white border border-slate-200 rounded-xl">
                <p className="text-xs text-slate-500">Total Gangguan</p>
                <p className="text-2xl font-mono font-semibold text-slate-900 mt-1 tabular-nums">
                  {distractionsInSession}x
                </p>
              </div>
              <div className="p-4 bg-white border border-slate-200 rounded-xl">
                <p className="text-xs text-slate-500">Waktu Fokus Efektif</p>
                <p className="text-2xl font-mono font-semibold text-sky-700 mt-1 tabular-nums">
                  {effectiveFocusMinutes} mnt
                </p>
              </div>
              <div className="p-4 bg-white border border-slate-200 rounded-xl">
                <p className="text-xs text-slate-500">Efisiensi Belajar</p>
                <p
                  className={`text-2xl font-mono font-semibold mt-1 tabular-nums ${
                    focusEfficiency >= 75 ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {focusEfficiency}%
                </p>
              </div>
            </div>

            <div className="p-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 leading-relaxed">
              <strong className="text-slate-900">Solusi Teknologi Positif: </strong>
              Aktifkan <em>Mode Fokus / Jangan Ganggu</em> di gawai selama belajar agar{' '}
              <span className="font-mono font-medium">notif/jam = 0</span>. Dengan begitu efisiensi belajarmu naik menjadi{' '}
              <span className="font-mono font-semibold text-emerald-700">100%</span> tanpa harus menambah jam duduk!
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Alat Bantu: Timer Pomodoro 25 Menit
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Teknik membagi fokus menjadi interval pendek agar otak tidak jenuh.
              </p>
            </div>

            <div className="py-8 bg-slate-50 border border-slate-200 rounded-xl text-center">
              <p className="text-xs font-medium text-slate-500 mb-2">
                {pomoRunning ? '● SESI FOKUS AKTIF' : 'SIAP MULAI FOKUS'}
              </p>
              <div className="text-5xl font-mono font-semibold text-slate-900 tabular-nums tracking-tight">
                {pomoMins}:{pomoSecs}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPomoRunning((r) => !r)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
              >
                {pomoRunning ? (
                  <>
                    <Pause className="w-4 h-4" aria-hidden="true" />
                    Jeda
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    Mulai Timer
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPomoRunning(false);
                  setPomoSeconds(25 * 60);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ENGINEERING TAB */}
      {activeTab === 'engineering' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
            <ResilientImage
              src={engineeringBlueprintImg}
              alt="Ilustrasi teknis roda gigi lingkar kebiasaan dan instrumen rekayasa"
              className="w-full h-72 object-cover"
              fallbackLabel="Cetak Biru Lingkar Kebiasaan Rekayasa"
            />
            <div className="p-5 bg-white border-t border-slate-200 space-y-2">
              <h3 className="text-base font-semibold text-slate-900">
                Prinsip Rekayasa Lingkungan (Friction Engineering)
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Insinyur tidak mengandalkan keberuntungan; mereka merancang sistem yang mudah dijalankan. Untuk membangun disiplin, buat <strong>kebiasaan baik berjarak 10 detik</strong> (mudah dijangkau) dan <strong>pengganggu berjarak 3 meter</strong> (butuh usaha ekstra).
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-lg font-semibold text-slate-900">
                Bandingkan Desain Lingkar Kebiasaan
              </h3>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setHabitMode('lama')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    habitMode === 'lama' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Kebiasaan Lama
                </button>
                <button
                  type="button"
                  onClick={() => setHabitMode('rekayasa')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    habitMode === 'rekayasa' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Hasil Rekayasa
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {[
                {
                  step: '01. Pemicu (Cue)',
                  lama: 'Pulang sekolah melempar tas lalu langsung berbaring di kasur sambil memegang ponsel.',
                  rekayasa: 'Pulang sekolah langsung letakkan tas di meja belajar dan taruh ponsel di ruang tamu.',
                },
                {
                  step: '02. Rutinitas (Routine)',
                  lama: 'Membuka video pendek atau gim selama 2 jam hingga malam dan menunda PR.',
                  rekayasa: 'Mengerjakan 1 tugas prioritas dengan timer 25 menit sebelum menyentuh hiburan.',
                },
                {
                  step: '03. Imbalan & Hasil (Reward)',
                  lama: 'Rasa lega sementara, tetapi berakhir panik dan begadang pukul 22.30 WIB.',
                  rekayasa: 'Tugas tuntas lebih awal, bebas bermain terukur 45 menit, dan tidur nyenyak pukul 21.00 WIB.',
                },
              ].map((row) => (
                <div
                  key={row.step}
                  className={`p-4 rounded-xl border transition-colors ${
                    habitMode === 'rekayasa'
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : 'bg-amber-50/60 border-amber-200'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-700 mb-1">{row.step}</p>
                  <p className="text-sm text-slate-900 leading-relaxed">
                    {habitMode === 'rekayasa' ? row.rekayasa : row.lama}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MATHEMATICS TAB */}
      {activeTab === 'mathematics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Kurva Bunga Majemuk Kebiasaan (1 Tahun = 365 Hari)
                </h3>
                <p className="text-xs font-mono text-slate-600 mt-0.5">
                  Model: Y(t) = (1 + r)ᵗ vs Penurunan (0.99)ᵗ
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="font-medium text-sky-700">― Konsisten (+{dailyRatePct.toFixed(1)}%/hari)</span>
                <span className="font-medium text-amber-700">― Menunda (-1%/hari)</span>
              </div>
            </div>

            {/* Clean SVG Coordinate Chart */}
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto"
                role="img"
                aria-label="Grafik pertumbuhan eksponensial disiplin diri selama 365 hari"
              >
                {/* Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const y = padT + plotH * (1 - frac);
                  const valLabel = (maxY * frac).toFixed(0);
                  return (
                    <g key={frac}>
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
                        {valLabel}x
                      </text>
                    </g>
                  );
                })}

                {/* Axes */}
                <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#94a3b8" strokeWidth="1.2" />
                <line
                  x1={padL}
                  y1={padT + plotH}
                  x2={svgW - padR}
                  y2={padT + plotH}
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />

                {/* X-axis day markers */}
                {[0, 90, 180, 270, 365].map((day) => (
                  <text
                    key={day}
                    x={toX(day)}
                    y={svgH - 8}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    H-{day}
                  </text>
                ))}

                {/* Decay curve */}
                <path d={decayPath} fill="none" stroke="#d97706" strokeWidth="2.5" strokeDasharray="5 4" />

                {/* Growth curve */}
                <path d={growthPath} fill="none" stroke="#0284c7" strokeWidth="3" />

                {/* Endpoint markers */}
                <circle cx={toX(365)} cy={toY(val365)} r="4.5" fill="#0284c7" />
                <circle cx={toX(365)} cy={toY(decline365)} r="4" fill="#d97706" />
              </svg>
            </div>

            {/* Tabular Numerals Comparison Table */}
            <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Rentang Waktu</th>
                    <th className="py-2.5 px-4 font-medium">Konsisten (Rancanganmu)</th>
                    <th className="py-2.5 px-4 font-medium">Menunda (-1%/hari)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                  <tr>
                    <td className="py-2.5 px-4 font-sans text-slate-700">30 Hari (1 Bulan)</td>
                    <td className="py-2.5 px-4 text-sky-700 font-semibold">{val30.toFixed(2)}x</td>
                    <td className="py-2.5 px-4 text-amber-700">{Math.pow(0.99, 30).toFixed(2)}x</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-sans text-slate-700">90 Hari (1 Triwulan)</td>
                    <td className="py-2.5 px-4 text-sky-700 font-semibold">{val90.toFixed(2)}x</td>
                    <td className="py-2.5 px-4 text-amber-700">{Math.pow(0.99, 90).toFixed(2)}x</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-sans text-slate-700">180 Hari (1 Semester)</td>
                    <td className="py-2.5 px-4 text-sky-700 font-semibold">{val180.toFixed(2)}x</td>
                    <td className="py-2.5 px-4 text-amber-700">{Math.pow(0.99, 180).toFixed(2)}x</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-sans text-slate-900 font-semibold">365 Hari (1 Tahun)</td>
                    <td className="py-2.5 px-4 text-sky-700 font-bold">{val365.toFixed(2)}x</td>
                    <td className="py-2.5 px-4 text-amber-700 font-semibold">{decline365.toFixed(2)}x</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Uji Parameter Matematis
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Perhatikan betapa besar perubahan kecil 1% jika diulang konsisten selama satu tahun ajaran.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <label htmlFor="rate-slider" className="font-medium text-slate-800">
                    Peningkatan Harian (r)
                  </label>
                  <span className="font-mono font-semibold text-sky-700 tabular-nums">
                    +{dailyRatePct.toFixed(1)}% / hari
                  </span>
                </div>
                <input
                  id="rate-slider"
                  type="range"
                  min={0.3}
                  max={1.5}
                  step={0.1}
                  value={dailyRatePct}
                  onChange={(e) => setDailyRatePct(parseFloat(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <label htmlFor="skip-slider" className="font-medium text-slate-800">
                    Hari Terlewat / Bolos Kebiasaan
                  </label>
                  <span className="font-mono font-semibold text-amber-700 tabular-nums">
                    {skipDaysPerMonth} hari / bulan
                  </span>
                </div>
                <input
                  id="skip-slider"
                  type="range"
                  min={0}
                  max={15}
                  step={1}
                  value={skipDaysPerMonth}
                  onChange={(e) => setSkipDaysPerMonth(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <p className="text-xs font-medium text-slate-500">Proyeksi Akhir Tahun Kelas 7</p>
              <p className="text-3xl font-mono font-semibold text-sky-700 tabular-nums">
                {val365.toFixed(2)}x lipat
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Kunci matematika disiplin: bukan melakukan perubahan raksasa 100% dalam sehari lalu menyerah, melainkan menjaga konsistensi kecil agar kurva eksponensial tetap menanjak.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stage Footer Navigation */}
      <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs text-slate-500">
          Pilar dijelajahi: {Object.values(visitedTabs).filter(Boolean).length}/4 (Science, Technology, Engineering, Mathematics)
        </div>
        <button
          type="button"
          onClick={() => {
            onRecordActivity?.(
              'Selesai Tahap Gali Konsep',
              `Kendali otak: ${pfcControl}%, Efisiensi fokus: ${focusEfficiency}%, Proyeksi 365 hari: ${val365.toFixed(2)}x`
            );
            onComplete();
            onNext();
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
        >
          Lanjut ke Rumusan Masalah
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
