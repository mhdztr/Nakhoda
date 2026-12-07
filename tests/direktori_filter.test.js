/**
 * tests/direktori_filter.test.js
 * Unit tests for DirektoriService jabatan filter & edge cases (Nakhoda Fase 1 / N-1).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function createDirektoriSandbox(awakRowsData) {
  const awakHeaders = [
    'PegawaiID', 'NIP', 'Nama', 'KelompokJabatan', 'JabatanLengkap', 'KelasKapal',
    'Rumpun', 'KategoriKepegawaian', 'StatusAktif', 'StatusPenempatan', 'PangkalanID',
    'KapalID', 'TanggalMulaiKerja', 'TanggalSelesaiKontrak', 'NomorSKPenempatan',
    'DokumenPenempatanURL', 'UkuranBaju', 'UkuranSepatu', 'Catatan', 'UpdatedAt', 'UpdatedBy'
  ];

  const sheets = {
    Master_Awak: [awakHeaders].concat(awakRowsData || []),
    Master_SafeManning: [['KelasKapal', 'PosSijil', 'Minimum']],
    Kapal: [['KapalID', 'Nama', 'KelasKapal'], ['KPL-01', 'KP. Orca 01', 'KELAS_I'], ['KPL-02', 'KP. Hiu Macan 01', 'KELAS_II']],
    TX_Penugasan_Kapal: [['PenugasanID', 'PegawaiID', 'KapalID', 'PosSijil', 'TanggalNaik', 'TanggalTurun', 'Status']],
    TX_Pelatihan_Awak: [['RowID', 'PegawaiID', 'JenisPelatihan', 'TanggalTerbit', 'TanggalKadaluarsa', 'Status']]
  };

  function makeSheet(name) {
    const rows = sheets[name] || [['ID']];
    return {
      getName: () => name,
      getLastRow: () => rows.length,
      getLastColumn: () => (rows[0] ? rows[0].length : 0),
      getDataRange: () => ({ getValues: () => rows }),
      getRange: (r, c, nr = 1, nc = 1) => ({
        getValues: () => rows.slice(r - 1, r - 1 + nr).map((row) => row.slice(c - 1, c - 1 + nc)),
        setValues() {},
        setValue() {}
      }),
      appendRow(arr) { rows.push(arr.slice()); }
    };
  }

  function sheetToObjects(sheet) {
    const vals = sheet.getDataRange().getValues();
    if (!vals || vals.length < 2) return [];
    const h = vals[0];
    return vals.slice(1).map((r) => {
      const o = {};
      h.forEach((col, i) => { o[col] = r[i] !== undefined ? r[i] : ''; });
      return o;
    });
  }

  const ctx = {
    console, Date, Math, Array, Object, String, Number, Boolean, RegExp, Error, JSON, parseInt, parseFloat, isNaN,
    Logger: { log() {} },
    Utilities: { formatDate: (d) => new Date(d).toISOString().substring(0, 10) },
    ROLE: { SUPERADMIN: 'SUPERADMIN', DIREKTUR: 'DIREKTUR', KADIV: 'KADIV', STAF: 'STAF' },
    SHEET_AWAK: {
      MASTER_AWAK: 'Master_Awak',
      MASTER_SAFE_MANNING: 'Master_SafeManning',
      PENUGASAN_KAPAL: 'TX_Penugasan_Kapal',
      PELATIHAN_AWAK: 'TX_Pelatihan_Awak'
    },
    SHEET_MASTER: { KAPAL: 'Kapal' },
    _requireSession: () => ({ userId: 'USR-01', role: 'SUPERADMIN', status: 'APPROVED' }),
    openAwakSheet: (name) => makeSheet(name),
    openMasterSheet: (name) => makeSheet(name),
    sheetToObjects,
    resolvePeriodeWindow: () => null,
    _getCurrentSikapAlerts: () => ({ hasAlert: false }),
    _healMasterAwakKelasIfNeeded: () => {},
    dir_ensureSeeded: () => {}
  };

  vm.createContext(ctx);
  ['pure/Kelas.js', 'pure/Sijil.js', 'pure/Carry.js', 'services/DirektoriService.js'].forEach((rel) => {
    vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), ctx, { filename: rel });
  });

  return ctx;
}

test('DirektoriFilter — _matchJabatanFilter does not false-positive match KELASI or blank for JURU_MUDI', () => {
  const ctx = createDirektoriSandbox([]);
  assert.equal(ctx._matchJabatanFilter('NAKHODA', 'Nahkoda', 'Nahkoda'), true);
  assert.equal(ctx._matchJabatanFilter('JURU_MUDI', 'Juru Mudi', 'Juru Mudi'), true);
  assert.equal(ctx._matchJabatanFilter('JURU_MUDI', 'Juru Mudi I', 'Juru Mudi I'), true);
  assert.equal(ctx._matchJabatanFilter('JURU_MUDI', 'Kelasi', 'Kelasi'), false);
  assert.equal(ctx._matchJabatanFilter('JURU_MUDI', '', ''), false);
  assert.equal(ctx._matchJabatanFilter('JURU_MUDI', 'Staf Umum', 'Staf Umum'), false);
  assert.equal(ctx._matchJabatanFilter('KELASI', 'Kelasi', 'Kelasi'), true);
  assert.equal(ctx._matchJabatanFilter('KELASI', 'Juru Mudi', 'Juru Mudi'), false);
});

test('DirektoriFilter — dir_list filters by jabatan + kelasKapal + statusAktif and returns availableJabatan', () => {
  const ctx = createDirektoriSandbox([
    ['AWK-1', '199001012015011001', 'Ahmad Juru Mudi', 'Juru Mudi', 'Juru Mudi Kapal Pengawas Kelas I', 'KELAS_I', 'DEK', 'PNS', 'AKTIF', 'PUSAT_POA', 'POA-PUSAT', 'KPL-01', '2024-01-01', '', '', '', '', '', '', '2026-12-01', 'SYS'],
    ['AWK-2', '199101012015011002', 'Budi Kelasi', 'Kelasi', 'Kelasi Kapal Pengawas Kelas I', 'KELAS_I', 'DEK', 'PNS', 'AKTIF', 'PUSAT_POA', 'POA-PUSAT', 'KPL-01', '2024-01-01', '', '', '', '', '', '', '2026-12-01', 'SYS'],
    ['AWK-3', '199201012015011003', 'Citra Juru Mudi', 'Juru Mudi', 'Juru Mudi Kapal Pengawas Kelas II', 'KELAS_II', 'DEK', 'PNS', 'NONAKTIF', 'PUSAT_POA', 'POA-PUSAT', 'KPL-02', '2024-01-01', '', '', '', '', '', '', '2026-12-01', 'SYS'],
    ['AWK-4', '199301012015011004', 'Dodi KKM', 'KKM', 'Kepala Kamar Mesin Kelas I', 'KELAS_I', 'MESIN', 'PNS', 'AKTIF', 'PUSAT_POA', 'POA-PUSAT', 'KPL-01', '2024-01-01', '', '', '', '', '', '', '2026-12-01', 'SYS']
  ]);

  const resJm = ctx.dir_list({ token: 'TOK', jabatan: 'JURU_MUDI' });
  assert.equal(resJm.success, true);
  assert.equal(resJm.data.total, 2);
  assert.deepEqual(resJm.data.items.map((x) => x.pegawaiId), ['AWK-1', 'AWK-3']);

  const resCombo = ctx.dir_list({ token: 'TOK', jabatan: 'JURU_MUDI', kelasKapal: 'KELAS_II', statusAktif: 'NONAKTIF' });
  assert.equal(resCombo.success, true);
  assert.equal(resCombo.data.total, 1);
  assert.equal(resCombo.data.items[0].pegawaiId, 'AWK-3');

  const resKel = ctx.dir_list({ token: 'TOK', jabatan: 'KELASI' });
  assert.equal(resKel.data.total, 1);
  assert.equal(resKel.data.items[0].pegawaiId, 'AWK-2');

  const avail = resJm.data.availableJabatan;
  assert.ok(Array.isArray(avail) && avail.length >= 14);
  const jmOpt = avail.find((a) => a.value === 'JURU_MUDI');
  assert.equal(jmOpt.count, 2);
});
