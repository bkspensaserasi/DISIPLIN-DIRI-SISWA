import type {
  ActivityLogEntry,
  HabitBlueprint,
  ProblemStatement,
  SheetConnection,
  StudentCharter,
  TimeBudget,
} from '../types/stem';

const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1];
  }

  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

interface SpreadsheetMetadataResponse {
  spreadsheetId: string;
  spreadsheetUrl?: string;
  properties?: { title?: string };
  sheets?: Array<{
    properties?: { sheetId?: number; title?: string };
  }>;
}

export async function fetchSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SheetConnection> {
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    if (res.status === 401) {
      throw new Error('AUTH_EXPIRED');
    }
    throw new Error(`Gagal membaca spreadsheet (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as SpreadsheetMetadataResponse;
  const sheetTitles = (data.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));

  if (sheetTitles.length === 0) {
    throw new Error('Spreadsheet tidak memiliki tab lembar kerja.');
  }

  const activitySheetTitle =
    sheetTitles.find((t) => t.toLowerCase().includes('aktivitas')) ?? sheetTitles[0];
  const charterSheetTitle =
    sheetTitles.find((t) => t.toLowerCase().includes('pakta')) ?? sheetTitles[0];

  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetTitle: data.properties?.title ?? 'Google Spreadsheet',
    activitySheetTitle,
    charterSheetTitle,
    spreadsheetUrl:
      data.spreadsheetUrl ??
      `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
  };
}

export async function createActivitySpreadsheet(
  accessToken: string,
  title = 'Rekam Aktivitas Disiplin Diri STEM — Kelas 7 SMPN 1 Ambulu'
): Promise<SheetConnection> {
  const createRes = await fetch(SHEETS_API_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        { properties: { title: 'Log Aktivitas' } },
        { properties: { title: 'Rekap Pakta Siswa' } },
      ],
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    if (createRes.status === 401) {
      throw new Error('AUTH_EXPIRED');
    }
    throw new Error(`Gagal membuat spreadsheet (${createRes.status}): ${errText}`);
  }

  const created = (await createRes.json()) as SpreadsheetMetadataResponse;
  const spreadsheetId = created.spreadsheetId;

  // Write headers to both tabs
  const headerRes = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          {
            range: "'Log Aktivitas'!A1:H1",
            values: [
              [
                'Waktu (WIB)',
                'Nama Siswa',
                'No. Absen',
                'Kelas',
                'Tahap Pembelajaran',
                'Aktivitas',
                'Ringkasan Data / Hasil',
                'Akun Pencatat',
              ],
            ],
          },
          {
            range: "'Rekap Pakta Siswa'!A1:N1",
            values: [
              [
                'Waktu Simpan',
                'Nama Siswa',
                'No. Absen',
                'Kelas',
                'Target Utama',
                'Rumusan Masalah STEM',
                'Tidur (Jam)',
                'Belajar (Jam)',
                'Layar (Jam)',
                'Pemicu (Cue)',
                'Rekayasa Lingkungan',
                'Rutinitas Inti',
                'Imbalan Sehat',
                'Aksi 7 Hari Selesai',
              ],
            ],
          },
        ],
      }),
    }
  );

  if (!headerRes.ok) {
    const errText = await headerRes.text();
    throw new Error(`Spreadsheet terbuat, tetapi gagal menulis header: ${errText}`);
  }

  return {
    spreadsheetId,
    spreadsheetTitle: created.properties?.title ?? title,
    activitySheetTitle: 'Log Aktivitas',
    charterSheetTitle: 'Rekap Pakta Siswa',
    spreadsheetUrl:
      created.spreadsheetUrl ??
      `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
  };
}

export async function appendActivityRows(
  accessToken: string,
  connection: SheetConnection,
  entries: ActivityLogEntry[],
  studentName: string,
  studentAbsen: string,
  studentClass: string,
  accountEmail: string
): Promise<void> {
  if (entries.length === 0) return;

  const rows = entries.map((entry) => [
    entry.timestamp,
    (studentName ?? '').trim() || 'Siswa Kelas 7',
    (studentAbsen ?? '').trim() || '-',
    studentClass ?? '7A',
    entry.stageLabel,
    entry.action,
    entry.detail,
    accountEmail,
  ]);

  const encodedRange = encodeURIComponent(`'${connection.activitySheetTitle}'!A1`);
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(connection.spreadsheetId)}/values/${encodedRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rows }),
    }
  );

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('AUTH_EXPIRED');
    }
    const errText = await res.text();
    throw new Error(`Gagal mengirim log aktivitas (${res.status}): ${errText}`);
  }
}

export async function appendCharterSnapshot(
  accessToken: string,
  connection: SheetConnection,
  charter: StudentCharter,
  problemStatement: ProblemStatement,
  budget: TimeBudget,
  blueprint: HabitBlueprint
): Promise<void> {
  const completedDays = charter.hariSelesai.filter(Boolean).length;
  const nowStr = new Date().toLocaleString('id-ID', {
    dateStyle: 'short',
    timeStyle: 'medium',
  });

  const row = [
    nowStr,
    (charter.nama ?? '').trim() || 'Siswa Kelas 7',
    (charter.absen ?? '').trim() || '-',
    charter.kelas ?? '7A',
    charter.targetUtama,
    `Pengaruh ${problemStatement.variabelBebas} terhadap ${problemStatement.variabelTerikat} (${problemStatement.durasiHari} hari, ${problemStatement.targetAngka})`,
    budget.tidur.toFixed(1),
    budget.belajar.toFixed(1),
    budget.layarHiburan.toFixed(1),
    blueprint.pemicu,
    blueprint.friksi,
    `${blueprint.rutinitas} (${blueprint.pomodoroMenit} mnt)`,
    blueprint.imbalan,
    `${completedDays}/7 hari`,
  ];

  const encodedRange = encodeURIComponent(`'${connection.charterSheetTitle}'!A1`);
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(connection.spreadsheetId)}/values/${encodedRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [row] }),
    }
  );

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('AUTH_EXPIRED');
    }
    const errText = await res.text();
    throw new Error(`Gagal mengirim rekap pakta (${res.status}): ${errText}`);
  }
}
