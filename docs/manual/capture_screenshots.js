/**
 * docs/manual/capture_screenshots.js
 * Mengambil tangkapan layar 2x Retina dari seluruh layar & modal utama Nakhoda
 * menggunakan mock RPC yang sudah terverifikasi di tests/verify_playwright.js.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let pw;
for (const p of ['/usr/lib/node_modules/omniroute/node_modules/playwright', '/tmp/patra-pw/node_modules/playwright', '/home/pinefeast/node_modules/playwright', 'playwright']) {
  try { pw = require(p); break; } catch (_) {}
}
if (!pw) throw new Error('Playwright tidak ditemukan di /tmp/patra-pw atau node_modules.');

const PORT = 4391;
const ROOT_DIR = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(__dirname, 'screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

function buildStandaloneHtml() {
  const vpSrc = fs.readFileSync(path.join(ROOT_DIR, 'tests/verify_playwright.js'), 'utf8');
  const bStart = vpSrc.indexOf('function buildHtml()');
  const bEnd = vpSrc.indexOf('function startServer()');
  if (bStart === -1 || bEnd === -1) {
    throw new Error('Tidak dapat membaca buildHtml() dari tests/verify_playwright.js');
  }
  const sb = { fs, path, ROOT_DIR, console };
  const code = vpSrc.slice(bStart, bEnd) + '\nbuildHtml();';
  return vm.runInNewContext(code, sb);
}

async function captureModal(page, modalSelector, outFile) {
  const box = page.locator(modalSelector + ' .modal-box');
  if (await box.count()) {
    await box.first().screenshot({ path: path.join(OUT_DIR, outFile) });
  } else {
    await page.screenshot({ path: path.join(OUT_DIR, outFile) });
  }
}

async function main() {
  const html = buildStandaloneHtml();
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  });
  await new Promise((resolve) => server.listen(PORT, resolve));

  const browser = await pw.chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2
  });
  const page = await context.newPage();

  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  const save = async (name, opts = {}) => {
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT_DIR, name), ...opts });
    console.log('  [OK]', name);
  };

  try {
    // ── 1 & 2. Layar Login & Registrasi (sebelum masuk) ──
    await page.goto(`http://localhost:${PORT}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    await save('01_login.png');

    await page.evaluate(() => {
      if (typeof AuthApp !== 'undefined' && AuthApp.showRegisterStep1) {
        AuthApp.showRegisterStep1();
      }
    });
    await page.waitForTimeout(300);
    await save('02_register.png');

    // ── Login sebagai Admin untuk seluruh modul ──
    await page.evaluate(() => {
      localStorage.setItem('nakhoda_token', 'mock-superadmin-token-12345');
      localStorage.setItem('nakhoda_user', JSON.stringify({
        userId: 'USR-SUPERADMIN',
        nama: 'Budi Santoso',
        nip: '198501012010011001',
        email: 'budi.santoso@kkp.go.id',
        role: 'SUPERADMIN',
        divisiId: 'DIV-AWAK',
        status: 'APPROVED'
      }));
    });
    await page.goto(`http://localhost:${PORT}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(700);

    // Pastikan onboarding tour tidak menutupi layar
    await page.evaluate(() => {
      localStorage.setItem('nakhoda_tour_done', '1');
      const tour = document.getElementById('nakhoda-tour-overlay');
      if (tour) tour.remove();
    });

    // ── 3. Dasbor Ringkasan ──
    await page.click('button[data-route="ringkasan"]');
    await page.waitForTimeout(600);
    await save('03_ringkasan.png');

    // ── 4 & 5. Komposisi AKN ──
    await page.click('button[data-route="komposisi"]');
    await page.waitForTimeout(700);
    await save('04_komposisi_utama.png');

    await page.evaluate(() => {
      const main = document.getElementById('app-main') || window;
      if (main.scrollTo) main.scrollTo(0, 560);
      window.scrollTo(0, 560);
    });
    await page.waitForTimeout(350);
    await save('05_komposisi_jabatan_tren.png');
    await page.evaluate(() => {
      const main = document.getElementById('app-main');
      if (main) main.scrollTo(0, 0);
      window.scrollTo(0, 0);
    });

    // ── 6, 7, 8, 9. Direktori Awak ──
    await page.click('button[data-route="direktori"]');
    await page.waitForTimeout(700);
    await save('06_direktori_utama.png');

    await page.click('#btn-tambah-awak');
    await page.waitForTimeout(350);
    await captureModal(page, '#modal-dir-awak', '07_direktori_modal_tambah.png');
    console.log('  [OK] 07_direktori_modal_tambah.png');
    await page.evaluate(() => { if (typeof Modal !== 'undefined') Modal.close('modal-dir-awak'); });
    await page.waitForTimeout(200);

    // Detail Awak (klik baris pertama)
    const firstRowBtn = page.locator('#dir-list-tbody tr').first();
    if (await firstRowBtn.count()) {
      await firstRowBtn.click();
      await page.waitForTimeout(500);
      await save('08_direktori_detail.png');
      await page.evaluate(() => {
        if (typeof Sheet !== 'undefined') Sheet.close('sheet-dir-panel', 'sheet-dir-overlay');
      });
      await page.waitForTimeout(200);
    }

    // Ubah Kategori Massal (centang 2 baris lalu klik tombol batch)
    const checkboxes = page.locator('#dir-list-tbody input[type="checkbox"]');
    if (await checkboxes.count() >= 2) {
      await checkboxes.nth(0).check();
      await checkboxes.nth(1).check();
      await page.waitForTimeout(200);
      await page.click('#btn-batch-assign');
      await page.waitForTimeout(300);
      await captureModal(page, '#modal-dir-batch', '09_direktori_batch.png');
      console.log('  [OK] 09_direktori_batch.png');
      await page.evaluate(() => { if (typeof Modal !== 'undefined') Modal.close('modal-dir-batch'); });
      await checkboxes.nth(0).uncheck();
      await checkboxes.nth(1).uncheck();
    }

    // ── 10, 11, 12. Kompetensi & BST ──
    await page.click('button[data-route="kompetensi"]');
    await page.waitForTimeout(700);
    await save('10_kompetensi_antrean.png');

    await page.click('#tab-kom-matriks');
    await page.waitForTimeout(500);
    await save('11_kompetensi_matriks.png');

    await page.click('#btn-kom-open-catat-new');
    await page.waitForTimeout(400);
    await captureModal(page, '#modal-kom-save', '12_kompetensi_modal_catat.png');
    console.log('  [OK] 12_kompetensi_modal_catat.png');
    await page.evaluate(() => { if (typeof Modal !== 'undefined') Modal.close('modal-kom-save'); });
    await page.waitForTimeout(200);

    // ── 13, 14, 15. Papan Sijil Kapal ──
    await page.click('button[data-route="sijil"]');
    await page.waitForTimeout(700);
    await save('13_sijil_matriks.png');

    // Klik baris KP. Orca 01 untuk membuka Detail Kapal
    const kapalRow = page.locator('#sijil-2d-matrix-tbody tr').first();
    if (await kapalRow.count()) {
      await kapalRow.click();
      await page.waitForTimeout(550);
      await save('14_sijil_detail_kapal.png');
      await page.evaluate(() => {
        if (typeof Sheet !== 'undefined') Sheet.close('sheet-sijil-panel', 'sheet-sijil-overlay');
      });
      await page.waitForTimeout(250);
    }

    await page.click('#btn-sijil-quick-assign');
    await page.waitForTimeout(400);
    await captureModal(page, '#modal-sijil-assign', '15_sijil_modal_assign.png');
    console.log('  [OK] 15_sijil_modal_assign.png');
    await page.evaluate(() => { if (typeof SijilView !== 'undefined') SijilView.closeAssignModal(); });

    // ── 16 & 17. Log Kegiatan ──
    await page.click('button[data-route="kegiatan"]');
    await page.waitForTimeout(700);
    await save('16_kegiatan_daftar.png');

    await page.click('#btn-tambah-kegiatan');
    await page.waitForTimeout(350);
    await captureModal(page, '#modal-keg-form', '17_kegiatan_modal_tambah.png');
    console.log('  [OK] 17_kegiatan_modal_tambah.png');
    await page.evaluate(() => { if (typeof Modal !== 'undefined') Modal.close('modal-keg-form'); });

    // ── 18, 19, 20. Laporan Pimpinan & Ekspor ──
    await page.click('button[data-route="laporan"]');
    await page.waitForTimeout(800);
    await save('18_laporan_preview_nodin.png');

    await page.click('#btn-lap-settings');
    await page.waitForTimeout(350);
    await captureModal(page, '#modal-nd-print', '19_laporan_modal_pengaturan.png');
    console.log('  [OK] 19_laporan_modal_pengaturan.png');

    // Ubah ke Nota Dinas + Lampiran A-D lalu simpan & tangkap halaman Lampiran
    await page.selectOption('#nd-f-type', 'laporan');
    await page.click('#btn-nd-save-only');
    await page.waitForTimeout(500);

    const lampiranEl = page.locator('#lembar-cetak-dinas .nd-page-break').first();
    if (await lampiranEl.count()) {
      await lampiranEl.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await save('20_laporan_lampiran.png');
    } else {
      await save('20_laporan_lampiran.png');
    }

    // ── 21 & 22. Pengelolaan Sistem (Pengguna & Audit Log) ──
    await page.click('button[data-route="admin-users"]');
    await page.waitForTimeout(700);
    await save('21_admin_users.png');

    await page.click('#tab-admin-audit');
    await page.waitForTimeout(550);
    await save('22_admin_audit.png');

  } finally {
    await browser.close();
    server.close();
  }

  console.log('PAGE_ERRORS:', pageErrors.length ? pageErrors : 'NONE');
  if (pageErrors.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
