/**
 * tests/print_formal.test.js
 * Unit & integration tests — Sistem Cetak Naskah Dinas Resmi Nakhoda
 * Standar Permen KP Nomor 13 Tahun 2025 (Selaras PATRA & Radar POA).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function loadNDPrint() {
  const html = fs.readFileSync(path.join(ROOT, 'html/Script_Print.html'), 'utf8');
  const m = html.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i);
  assert.ok(m, 'Script_Print.html harus memiliki blok <script>');
  const sandbox = { console };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(m[1], sandbox, { filename: 'html/Script_Print.html' });
  assert.ok(sandbox.NDPrint && typeof sandbox.NDPrint.buildHtml === 'function', 'NDPrint.buildHtml harus tersedia');
  return sandbox.NDPrint;
}

function splitMainAndAppendices(html) {
  const mainMatch = html.match(/<section class="nd-main-page">([\s\S]*?)<\/section>/);
  assert.ok(mainMatch, 'Harus memiliki <section class="nd-main-page">');
  const appMatches = [...html.matchAll(/<section class="nd-appendix[^"]*">([\s\S]*?)<\/section>/g)];
  return {
    mainPage: mainMatch[1],
    appendices: appMatches.map((m) => ({ full: m[0], inner: m[1] }))
  };
}

const NDPrint = loadNDPrint();

const SAMPLE_PREVIEW = {
  periodeLabel: '2026-W09',
  ringkasan: {
    findingSubtitle: '4 kapal pengawas kurang awak dari standar sijil.',
    kpi: { totalAwak: 396, totalKapal: 28, laikOperasi: 24, kelaikanPersen: 85.7 },
    sijilSummary: { totalKapal: 28, laikOperasi: 24, kurangAwak: 4 },
    narasiTemuan: [
      '4 kapal pengawas kurang awak dari standar sijil minimum.',
      'Terdapat 24 sertifikat awak kapal berstatus kedaluwarsa.'
    ],
    aknTerbaru: {
      AKN_POA: { PNS: { jumlah: 78 }, P3K: { jumlah: 44 }, P3K_PARUH_WAKTU: { jumlah: 8 }, PJLP: { jumlah: 12 } },
      AKN_KESELURUHAN: { PNS: { jumlah: 218 }, P3K: { jumlah: 122 }, P3K_PARUH_WAKTU: { jumlah: 22 }, PJLP: { jumlah: 34 } }
    },
    rekapJabatan: [
      { jabatan: 'Nakhoda', rumpun: 'DEK', eksisting: 26, kebutuhan: 28, selisih: -2 },
      { jabatan: 'Juru Masak', rumpun: 'PENUNJANG', eksisting: 12, kebutuhan: 14, selisih: -2 }
    ]
  },
  armada: [
    { namaKapal: 'KP. Orca 01', kelasKapal: 'KELAS_I', pangkalanId: 'UPT-JKT', kebutuhanMinimum: 18, jumlahAwakBertugas: 16, kekuranganKursi: 2, statusOperasi: 'KRITIS' },
    { namaKapal: 'KP. Hiu 01', kelasKapal: 'KELAS_II', pangkalanId: 'UPT-BTM', kebutuhanMinimum: 14, jumlahAwakBertugas: 14, kekuranganKursi: 0, statusOperasi: 'LAIK_OPERASI' }
  ]
};

test('1. Aturan Kop PATRA & Radar POA: Nota Dinas tanpa logo/alamat; Surat Dinas pakai logo KKP 36mm + alamat', () => {
  const nodinHtml = NDPrint.buildReportHtml(SAMPLE_PREVIEW, {
    docType: 'nota_dinas',
    tanggal: '2026-03-01',
    withLogo: true
  });
  const { mainPage: nodinMain } = splitMainAndAppendices(nodinHtml);
  assert.ok(nodinMain.includes('class="nd-kop-internal"'));
  assert.ok(!nodinMain.includes('class="nd-kop-logo"'));
  assert.ok(!nodinMain.includes('JALAN MEDAN MERDEKA TIMUR'));

  const suratHtml = NDPrint.buildReportHtml(SAMPLE_PREVIEW, {
    docType: 'surat_dinas',
    tanggal: '2026-03-01',
    withLogo: true
  });
  const { mainPage: suratMain } = splitMainAndAppendices(suratHtml);
  assert.ok(suratMain.includes('class="nd-kop is-with-logo"'));
  assert.ok(suratMain.includes('class="nd-kop-logo"'));
  assert.ok(suratMain.includes('JALAN MEDAN MERDEKA TIMUR NOMOR 16'));
  assert.ok(suratMain.includes('www.kkp.go.id'));
});

test('2. Halaman 1 bersih hanya pengantar + TTD; isi laporan & tabel armada berada di Lampiran bertanda tangan', () => {
  const html = NDPrint.buildReportHtml(SAMPLE_PREVIEW, {
    docType: 'nota_dinas',
    tanggal: '2026-03-01',
    ttdJabatan: 'Ketua Tim Kerja Pengawakan',
    ttdNama: 'Ir. Eris Riswandi, M.Si.'
  });
  const { mainPage, appendices } = splitMainAndAppendices(html);

  assert.ok(mainPage.includes('>NOTA DINAS<'));
  assert.ok(mainPage.includes('>Yth.<'));
  assert.ok(mainPage.includes('>Dari<'));
  assert.ok(mainPage.includes('2 (dua) berkas'));
  assert.ok(mainPage.includes('Lampiran I s.d. Lampiran II Nota Dinas ini'));
  assert.ok(mainPage.includes('class="nd-ttd-tbl"'));
  assert.ok(mainPage.includes('>Eris Riswandi<'));
  assert.ok(!mainPage.includes('class="nd-tbl"'), 'Halaman 1 dilarang berisi tabel');
  assert.ok(!mainPage.includes('KP. Orca 01'), 'Data armada tidak boleh di Halaman 1');
  assert.ok(!mainPage.includes('2026-W09'), 'Kode minggu mentah harus terhumanisasi');

  assert.equal(appendices.length, 2);
  assert.ok(appendices[0].inner.includes('Lampiran I Nota Dinas'));
  assert.ok(appendices[0].inner.includes('Status Formasi Safe Manning Armada'));
  assert.ok(appendices[0].inner.includes('Komposisi Awak Kapal Negara (AKN) Terkini'));
  assert.ok(appendices[0].inner.includes('Rekapitulasi Kekuatan Personil per Kelompok Jabatan'));
  assert.ok(appendices[0].inner.includes('class="nd-ttd-tbl"'));

  assert.ok(appendices[1].full.includes('class="nd-appendix is-land"'));
  assert.ok(appendices[1].inner.includes('Lampiran II Nota Dinas'));
  assert.ok(appendices[1].inner.includes('KP. Orca 01'));
  assert.ok(appendices[1].inner.includes('class="nd-ttd-tbl"'));
  assert.ok(!appendices[1].inner.includes('LAIK_OPERASI'));
  assert.ok(!appendices[1].inner.includes('KELAS_I'));
  assert.ok(appendices[1].inner.includes('Laik Operasi'));
  assert.ok(appendices[1].inner.includes('Kelas I'));
});

test('3. Mode Laporan Lengkap (A-D) & kompatibilitas docType lama (laporan_ringkas -> nota_dinas)', () => {
  assert.equal(NDPrint._helpers.normalizeDocType('laporan_ringkas'), 'nota_dinas');

  const lapHtml = NDPrint.buildReportHtml(SAMPLE_PREVIEW, {
    docType: 'laporan_surat',
    nomor: 'B.042/DJPSDKP.3/PW.340/III/2026',
    tanggal: '2026-03-01',
    yth: 'Sekretaris Ditjen PSDKP',
    alamatTujuan: 'Jakarta',
    ttdNama: 'Eris Riswandi'
  });
  const { mainPage, appendices } = splitMainAndAppendices(lapHtml);
  assert.ok(mainPage.includes('class="nd-kop is-with-logo"'));
  assert.ok(mainPage.includes('class="nd-surat-meta-tbl"'));
  assert.ok(mainPage.includes('Yth. Sekretaris Ditjen PSDKP'));
  assert.ok(mainPage.includes('di Jakarta'));
  assert.ok(!mainPage.includes('A. PENDAHULUAN'));

  assert.ok(appendices[0].inner.includes('Lampiran I Surat Dinas'));
  assert.ok(appendices[0].inner.includes('A. PENDAHULUAN'));
  assert.ok(appendices[0].inner.includes('B. MATERI LAPORAN'));
  assert.ok(appendices[0].inner.includes('C. SIMPULAN'));
  assert.ok(appendices[0].inner.includes('D. PENUTUP'));
});

test('4. Kalkulasi JUMLAH akurat tanpa NaN/undefined, TTE SRIKANDI, Tembusan, & delegasi a.n./u.b.', () => {
  const html = NDPrint.buildReportHtml(SAMPLE_PREVIEW, {
    docType: 'nota_dinas',
    nomor: 'B.010/DJPSDKP.3/TU.210/III/2026',
    tanggal: '2026-03-01',
    delegasiMode: 'UB',
    ttdMode: 'tte',
    ttdNip: '198207152006041002',
    tembusan: 'Arsip'
  });
  assert.ok(html.includes('NOMOR B.010/DJPSDKP.3/TU.210/III/2026'));
  assert.ok(!html.includes('NOMOR :'));
  assert.ok(html.includes('${ttd_pengirim}'));
  assert.ok(html.includes('u.b.'));
  assert.ok(html.includes('NIP 198207152006041002'));
  assert.ok(html.includes('<div>Arsip</div>'));
  assert.ok(html.includes('>142<'));
  assert.ok(html.includes('>396<'));
  assert.ok(!html.includes('NaN'));
  assert.ok(!html.includes('undefined'));
});

test('5. Kepatuhan CSS Cetak PATRA & Radar POA (A4 18/20/20/20mm, Logo 36mm, Arial 12pt, 44%/56% TTD & Lampiran)', () => {
  const styleCss = fs.readFileSync(path.join(ROOT, 'html/Style.html'), 'utf8');
  const printBlockIdx = styleCss.indexOf('@media print');
  assert.ok(printBlockIdx !== -1, 'Style.html harus memiliki blok @media print');
  const printCss = styleCss.slice(printBlockIdx);

  assert.ok(/size:\s*210mm\s+297mm/i.test(printCss));
  assert.ok(/margin:\s*14mm\s+14mm\s+20mm\s+14mm/i.test(printCss));
  assert.ok(/padding:\s*4mm\s+6mm\s+0\s+6mm/i.test(printCss));
  assert.ok(/\.nd-kop-logo\s*\{[\s\S]*?height:\s*36mm/i.test(styleCss));
  assert.ok(/\.nd-ttd-spacer\s*\{\s*width:\s*44%/i.test(styleCss));
  assert.ok(/\.nd-ttd-name\s*\{\s*font-weight:\s*400/i.test(styleCss));
  assert.ok(/\.nd-app-spacer\s*\{\s*width:\s*44%/i.test(styleCss));
  assert.ok(/@page\s+nd-f4\s*\{[\s\S]*?size:\s*215mm\s+330mm/i.test(printCss));
  assert.ok(/@page\s+nd-land\s*\{[\s\S]*?size:\s*297mm\s+210mm/i.test(printCss));
  assert.ok(/table-layout:\s*fixed/i.test(styleCss));
});
