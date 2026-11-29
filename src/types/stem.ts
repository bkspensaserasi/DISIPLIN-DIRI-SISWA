export type StageId =
  | 'pemanasan'
  | 'pahami-masalah'
  | 'gali-konsep'
  | 'rumusan-masalah'
  | 'rancang'
  | 'analisis'
  | 'simpulan-wujudkan';

export interface StageMeta {
  id: StageId;
  number: string;
  shortLabel: string;
  title: string;
  stemFocus: string;
}

export const STAGES: StageMeta[] = [
  {
    id: 'pemanasan',
    number: '01',
    shortLabel: 'Pemanasan',
    title: 'Pemanasan: Cek Refleks & Kebiasaan Pagi',
    stemFocus: 'Observasi Awal',
  },
  {
    id: 'pahami-masalah',
    number: '02',
    shortLabel: 'Pahami Masalah',
    title: 'Pahami Masalah: Studi Kasus Kelas 7 SMPN 1 Ambulu',
    stemFocus: 'Identifikasi Sistem',
  },
  {
    id: 'gali-konsep',
    number: '03',
    shortLabel: 'Gali Konsep',
    title: 'Gali Konsep: Disiplin Diri dalam 4 Lensa STEM',
    stemFocus: 'Science · Tech · Engineering · Math',
  },
  {
    id: 'rumusan-masalah',
    number: '04',
    shortLabel: 'Rumusan Masalah',
    title: 'Rumusan Masalah: Menyusun Pertanyaan Rekayasa Terukur',
    stemFocus: 'Variabel & Hipotesis',
  },
  {
    id: 'rancang',
    number: '05',
    shortLabel: 'Rancang',
    title: 'Rancang: Prototipe Jadwal 24 Jam & Lingkar Kebiasaan',
    stemFocus: 'Desain Solusi',
  },
  {
    id: 'analisis',
    number: '06',
    shortLabel: 'Analisis',
    title: 'Analisis: Uji Tekanan & Simulasi 30 Hari',
    stemFocus: 'Evaluasi Data',
  },
  {
    id: 'simpulan-wujudkan',
    number: '07',
    shortLabel: 'Simpulan & Wujudkan',
    title: 'Simpulan & Wujudkan: Pakta Disiplin & Aksi 7 Hari',
    stemFocus: 'Implementasi Nyata',
  },
];

export interface TimeBudget {
  sekolah: number;
  tidur: number;
  belajar: number;
  ibadahHarian: number;
  olahragaHobi: number;
  layarHiburan: number;
}

export interface HabitBlueprint {
  pemicu: string;
  friksi: string;
  rutinitas: string;
  imbalan: string;
  pomodoroMenit: number;
}

export interface ProblemStatement {
  variabelBebas: string;
  variabelTerikat: string;
  durasiHari: number;
  targetAngka: string;
}

export interface StudentCharter {
  nama: string;
  absen: string;
  kelas: string;
  targetUtama: string;
  hariSelesai: boolean[];
}

export const DEFAULT_TIME_BUDGET: TimeBudget = {
  sekolah: 7.5,
  tidur: 8.0,
  belajar: 2.0,
  ibadahHarian: 2.5,
  olahragaHobi: 2.5,
  layarHiburan: 1.5,
};

export const DEFAULT_HABIT_BLUEPRINT: HabitBlueprint = {
  pemicu: 'Pukul 19.00 WIB tepat setelah makan malam dan salat Isya',
  friksi: 'Menaruh ponsel di ruang tamu dalam mode senyap sejauh 3 meter',
  rutinitas: 'Mengerjakan PR atau merangkum materi selama 25 menit fokus penuh',
  imbalan: 'Istirahat 5 menit dan memberi tanda centang pada pelacak harian',
  pomodoroMenit: 25,
};

export const DEFAULT_PROBLEM_STATEMENT: ProblemStatement = {
  variabelBebas: 'menaruh gawai di luar jangkauan meja belajar & menyiapkan tas pukul 20.00 WIB',
  variabelTerikat: 'ketepatan waktu tiba di gerbang SMPN 1 Ambulu sebelum 06.35 WIB serta penyelesaian tugas harian',
  durasiHari: 14,
  targetAngka: 'minimal 90% hari sekolah efektif',
};

export const KELAS_OPTIONS = [
  '7A',
  '7B',
  '7C',
  '7D',
  '7E',
  '7F',
  '7G',
  '7H',
  '7I',
  '7J',
  '7K',
] as const;

export const DEFAULT_CHARTER: StudentCharter = {
  nama: '',
  absen: '',
  kelas: '7A',
  targetUtama: 'Tiba di SMPN 1 Ambulu sebelum pukul 06.35 WIB dan menuntaskan belajar fokus 25 menit setiap malam.',
  hariSelesai: [false, false, false, false, false, false, false],
};

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  stageId: StageId;
  stageLabel: string;
  action: string;
  detail: string;
  synced: boolean;
}

export interface SheetConnection {
  spreadsheetId: string;
  spreadsheetTitle: string;
  activitySheetTitle: string;
  charterSheetTitle: string;
  spreadsheetUrl: string;
}

