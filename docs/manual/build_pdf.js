/**
 * docs/manual/build_pdf.js
 * Generator PDF Buku Panduan Pengguna Nakhoda (Versi 1.0, 2026)
 * Pipeline two-pass Chromium + pdftotext untuk penomoran Daftar Isi,
 * Daftar Tabel, dan Daftar Gambar otomatis.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let pw;
for (const p of ['/usr/lib/node_modules/omniroute/node_modules/playwright', '/tmp/patra-pw/node_modules/playwright', '/home/pinefeast/node_modules/playwright', 'playwright']) {
  try { pw = require(p); break; } catch (_) { }
}
if (!pw) throw new Error('Playwright tidak ditemukan.');

const { TOC_ITEMS, TABLE_ITEMS, FIGURE_ITEMS, buildBodyHtml } = require('./content/sections');

const ROOT_DIR = path.resolve(__dirname, '../..');
const MANUAL_DIR = __dirname;
const SCREENSHOT_DIR = path.join(MANUAL_DIR, 'screenshots');
const OUT_PDF = path.join(MANUAL_DIR, 'Panduan_Pengguna_Nakhoda_v1.0_2026.pdf');
const TMP_COVER = path.join(MANUAL_DIR, '.tmp_cover.pdf');
const TMP_FRONT = path.join(MANUAL_DIR, '.tmp_front.pdf');
const TMP_BODY_P1 = path.join(MANUAL_DIR, '.tmp_body_pass1.pdf');
const TMP_BODY_P2 = path.join(MANUAL_DIR, '.tmp_body_final.pdf');

function extractBase64Asset(filePath, regex, label) {
  const src = fs.readFileSync(filePath, 'utf8');
  const m = src.match(regex);
  if (!m) throw new Error(`Aset tidak ditemukan: ${label} di ${filePath}`);
  return m[1];
}

function loadImageDataUri(filename) {
  const full = path.join(SCREENSHOT_DIR, filename);
  if (!fs.existsSync(full)) {
    throw new Error(`Screenshot tidak ditemukan: ${full}`);
  }
  const b64 = fs.readFileSync(full).toString('base64');
  return `data:image/png;base64,${b64}`;
}

function loadAssets() {
  const loginPhotoUri = extractBase64Asset(
    path.join(ROOT_DIR, 'html/Auth.html'),
    /id="auth-vector-img"[^>]*src="(data:image\/[^"]+)"/,
    'Foto Login Nakhoda (#auth-vector-img)'
  );
  const psdkpCrestUri = extractBase64Asset(
    path.join(ROOT_DIR, 'html/Index.html'),
    /src="(data:image\/png;base64,[^"]+)"\s+alt="Logo Ditjen PSDKP"/,
    'Logo Resmi Ditjen PSDKP'
  );
  return {
    loginPhotoUri,
    psdkpCrestUri,
    coverPrimaryUri: loadImageDataUri('13_sijil_matriks.png'),
    coverSecondaryUri: loadImageDataUri('03_ringkasan.png')
  };
}

function renderTocRows(items, pageMap, kind) {
  return items
    .map((item) => {
      const pg = pageMap[item.id] != null ? String(pageMap[item.id]) : '??';
      if (kind === 'toc') {
        const cls = item.level === 1 ? 'toc-lvl-1' : 'toc-lvl-2';
        const codeCls = item.level === 1 ? 'toc-code-ch' : 'toc-code-sub';
        return `
          <div class="toc-row ${cls}">
            <span class="toc-code ${codeCls}">${item.code}</span>
            <span class="toc-label">${item.label}</span>
            <span class="toc-dots"></span>
            <span class="toc-page">${pg}</span>
          </div>`;
      }
      const codeCls = kind === 'tbl' ? 'toc-code-tbl' : 'toc-code-fig';
      return `
        <div class="toc-row toc-ref-row">
          <span class="toc-code ${codeCls}">${item.code}</span>
          <span class="toc-label">${item.label}</span>
          <span class="toc-dots"></span>
          <span class="toc-page">${pg}</span>
        </div>`;
    })
    .join('\n');
}

function buildBaseStyles(isPass1, isFrontMatter) {
  const anchorVisibilityCss = isPass1
    ? '.pdf-anchor { position: absolute; left: 0; top: 0; font-size: 4pt; color: #FEFEFE; line-height: 1; letter-spacing: 0; font-weight: 400; white-space: nowrap; pointer-events: none; }'
    : '.pdf-anchor { display: none; }';

  const pageCounterExpr = isFrontMatter ? 'counter(page, lower-roman)' : 'counter(page)';

  return `
    :root {
      --charcoal: #161B22;
      --charcoal-soft: #1F2630;
      --orange: #D9480F;
      --orange-ink: #B53A06;
      --orange-tint: #FFF1EB;
      --stone: #F6F6F4;
      --ink: #18181B;
      --ink-sec: #3F3F46;
      --ink-muted: #71717A;
      --border: #E4E4E7;
      --border-strong: #CBD5E1;
    }

    * { box-sizing: border-box; }

    @page {
      size: A4 portrait;
      margin: 25mm 21mm 22mm 21mm;
      @top-left {
        content: "Buku Panduan Pengguna Nakhoda";
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 7.8pt;
        font-weight: 600;
        color: #71717A;
        border-bottom: 0.5pt solid #E4E4E7;
        padding-bottom: 2.5mm;
        margin-bottom: 4mm;
      }
      @top-right {
        content: "Edisi 2026, Versi 1.0";
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 7.8pt;
        font-weight: 500;
        color: #71717A;
        border-bottom: 0.5pt solid #E4E4E7;
        padding-bottom: 2.5mm;
        margin-bottom: 4mm;
      }
      @bottom-left {
        content: "Timja Pengawakan Armada Pengawasan, Direktorat Pemantauan dan Operasi Armada";
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 7.5pt;
        font-weight: 500;
        color: #71717A;
        border-top: 0.5pt solid #E4E4E7;
        padding-top: 2.8mm;
      }
      @bottom-right {
        content: ${pageCounterExpr};
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 8.5pt;
        font-weight: 700;
        color: #161B22;
        border-top: 1.8pt solid #D9480F;
        padding-top: 2.4mm;
        min-width: 10mm;
        text-align: right;
      }
    }

    @page cover {
      margin: 0;
      @top-left { content: none; }
      @top-right { content: none; }
      @bottom-left { content: none; }
      @bottom-right { content: none; }
    }

    @page backcover {
      margin: 0;
      @top-left { content: none; }
      @top-right { content: none; }
      @bottom-left { content: none; }
      @bottom-right { content: none; }
    }

    html, body {
      margin: 0;
      padding: 0;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 9.5pt;
      line-height: 1.6;
      color: var(--ink);
      background: #FFFFFF;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    ${anchorVisibilityCss}

    /* ================================================================
       PAGE 1: SAMPUL DEPAN (SATU GAYA DENGAN PATRA, POSISI DIBALIK)
       Zona Atas Terang (Foto Login + Fade + Pratinjau UI)
       Garis Aksen Oranye di Sepertiga Bawah
       Zona Bawah Gelap Warm Charcoal (Judul NAKHODA + Footer Unit)
       ================================================================ */
    .cover-page {
      page: cover;
      width: 210mm;
      height: 297mm;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: #FFFFFF;
      position: relative;
    }

    /* Zona Atas Terang (~200mm) */
    .cover-upper {
      position: relative;
      height: 200mm;
      background: #F6F6F4;
      padding: 13mm 18mm 9mm 18mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      flex-shrink: 0;
    }

    /* Foto Barisan Awak: flat opaque RGB JPEG hasil pre-bake canvas (zero alpha, zero filter, zero soft-mask PDF) */
    .cover-crew-layer {
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      bottom: 0;
      z-index: 0;
      overflow: hidden;
      pointer-events: none;
    }
    .cover-crew-img {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
    }

    /* Baris Identitas Instansi di Puncak Zona Terang */
    .cover-org-row {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4.5mm;
    }
    .cover-org-left {
      display: flex;
      align-items: center;
      gap: 4.5mm;
    }
    .cover-crest {
      width: 13.5mm;
      height: 15.5mm;
      object-fit: contain;
      flex-shrink: 0;
    }
    .cover-org-text {
      display: flex;
      flex-direction: column;
      gap: 0.5mm;
    }
    .cover-org-line1 {
      font-size: 9pt;
      font-weight: 700;
      color: var(--charcoal);
      line-height: 1.25;
    }
    .cover-org-line2 {
      font-size: 8.4pt;
      font-weight: 500;
      color: var(--ink-sec);
      line-height: 1.25;
    }
    .cover-edition-tag {
      border-left: 2pt solid var(--orange);
      padding-left: 3mm;
      text-align: left;
      font-size: 8.2pt;
      line-height: 1.3;
      color: var(--ink-sec);
      flex-shrink: 0;
    }
    .cover-edition-tag strong {
      display: block;
      color: var(--charcoal);
      font-weight: 700;
    }

    /* Pratinjau UI Bertumpuk di Bagian Bawah Zona Terang */
    .cover-stage-stack {
      position: relative;
      z-index: 2;
      width: 100%;
      height: 112mm;
      margin-top: auto;
    }
    .cover-screen-secondary {
      position: absolute;
      top: 0;
      left: 0;
      width: 63%;
      background: #FFFFFF;
      border: 0.75pt solid #D4D4D8;
      border-radius: 6px;
      overflow: hidden;
      box-shadow: 0 12px 28px -10px rgba(22, 27, 34, 0.22);
      z-index: 1;
    }
    .cover-screen-secondary img {
      display: block;
      width: 100%;
      height: 66mm;
      object-fit: cover;
      object-position: top left;
    }
    .cover-screen-primary {
      position: absolute;
      bottom: 0;
      right: 0;
      width: 80%;
      background: #FFFFFF;
      border: 0.85pt solid #CBD5E1;
      border-radius: 6px;
      overflow: hidden;
      box-shadow: 0 20px 42px -12px rgba(22, 27, 34, 0.28), 0 2px 6px rgba(22, 27, 34, 0.08);
      z-index: 2;
    }
    .cover-screen-primary img {
      display: block;
      width: 100%;
      height: auto;
      max-height: 88mm;
      object-fit: cover;
      object-position: top left;
      background: #FFFFFF;
    }

    /* Garis Aksen Oranye di Sepertiga Bawah (Posisi Berbeda dari PATRA) */
    .cover-accent-rule {
      height: 3pt;
      width: 100%;
      background: linear-gradient(90deg, #D9480F 0%, #EA580C 60%, #F97316 100%);
      flex-shrink: 0;
    }

    /* Zona Bawah Gelap Warm Charcoal (~94mm, padat dan seimbang) */
    .cover-lower {
      position: relative;
      flex: 1;
      background: #161B22;
      color: #FFFFFF;
      padding: 10mm 18mm 10mm 18mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
    .cover-lower-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
      background-size: 16mm 16mm;
      z-index: 0;
    }
    .cover-lower-glow {
      position: absolute;
      right: -22mm;
      bottom: -24mm;
      width: 112mm;
      height: 112mm;
      background: radial-gradient(circle, rgba(217, 72, 15, 0.22) 0%, rgba(217, 72, 15, 0.04) 50%, transparent 72%);
      z-index: 0;
    }

    .cover-title-block {
      position: relative;
      z-index: 2;
    }
    .cover-doc-label {
      display: block;
      font-size: 10pt;
      font-weight: 600;
      color: #FB923C;
      margin-bottom: 1.8mm;
    }
    .cover-wordmark {
      font-size: 52pt;
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 0.96;
      margin: 0;
      color: #FFFFFF;
    }
    .cover-subtitle {
      font-size: 10.6pt;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.92);
      line-height: 1.42;
      margin: 2.8mm 0 0 0;
      max-width: 152mm;
    }
    .cover-desc {
      font-size: 8.8pt;
      font-weight: 400;
      color: rgba(212, 212, 216, 0.80);
      line-height: 1.5;
      margin: 2.2mm 0 0 0;
      max-width: 152mm;
    }

    .cover-foot {
      position: relative;
      z-index: 2;
      padding-top: 4.5mm;
      border-top: 0.6pt solid rgba(255, 255, 255, 0.16);
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 8.6pt;
    }
    .cover-foot-unit {
      font-weight: 600;
      color: rgba(255, 255, 255, 0.92);
    }
    .cover-foot-year {
      font-weight: 600;
      color: #FB923C;
      font-variant-numeric: tabular-nums;
    }

    /* ================================================================
       FRONT MATTER (DAFTAR ISI, DAFTAR TABEL, DAFTAR GAMBAR -> i, ii, iii)
       ================================================================ */
    .front-page {
      page-break-before: always;
    }
    .front-page:first-child {
      page-break-before: auto;
    }
    .front-title {
      font-size: 14.5pt;
      font-weight: 800;
      color: var(--charcoal);
      letter-spacing: -0.02em;
      margin: 0 0 4.5mm 0;
      padding-bottom: 2.2mm;
      border-bottom: 1.2pt solid var(--orange);
    }

    .toc-list {
      display: flex;
      flex-direction: column;
      gap: 0.95mm;
    }
    .toc-list-compact {
      gap: 0.95mm;
    }
    .toc-row {
      display: flex;
      align-items: baseline;
      font-size: 8.35pt;
      line-height: 1.32;
    }
    .toc-lvl-1 {
      font-weight: 700;
      color: var(--ink);
      margin-top: 0.75mm;
    }
    .toc-lvl-2 {
      padding-left: 9mm;
      font-weight: 400;
      color: var(--ink-sec);
    }
    .toc-ref-row {
      font-weight: 400;
      color: var(--ink-sec);
    }
    .toc-code {
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
      display: inline-block;
    }
    .toc-code-ch {
      width: 9mm;
      font-weight: 800;
      color: var(--orange-ink);
    }
    .toc-code-sub {
      width: 9mm;
      font-weight: 700;
      color: var(--charcoal);
      font-size: 8.4pt;
    }
    .toc-code-tbl {
      width: 17mm;
      font-weight: 700;
      color: var(--orange-ink);
    }
    .toc-code-fig {
      width: 21mm;
      font-weight: 700;
      color: var(--orange-ink);
    }
    .toc-label {
      flex-shrink: 1;
      padding-right: 4px;
    }
    .toc-dots {
      flex: 1;
      border-bottom: 1px dotted #A1A1AA;
      margin: 0 5px 3px 5px;
      min-width: 12px;
    }
    .toc-page {
      flex-shrink: 0;
      font-weight: 700;
      color: var(--ink);
      font-variant-numeric: tabular-nums;
      min-width: 6mm;
      text-align: right;
    }

    /* ================================================================
       HALAMAN ISI
       ================================================================ */
    .body-start {
      display: block;
    }
    .page-break {
      page-break-before: always;
    }

    .chapter-title {
      position: relative;
      font-size: 14.2pt;
      font-weight: 800;
      color: var(--charcoal);
      letter-spacing: -0.02em;
      margin: 0 0 4.5mm 0;
      padding-bottom: 2.2mm;
      border-bottom: 1pt solid var(--border-strong);
      line-height: 1.26;
      page-break-after: avoid;
      break-after: avoid;
    }
    .ch-num {
      color: var(--orange);
      margin-right: 2.6mm;
      font-weight: 800;
    }

    h3 {
      position: relative;
      font-size: 10.3pt;
      font-weight: 700;
      color: var(--charcoal);
      margin: 5mm 0 1.8mm 0;
      page-break-after: avoid;
      break-after: avoid;
    }
    .sub-num {
      color: var(--orange-ink);
      font-weight: 700;
      margin-right: 2.2mm;
      font-variant-numeric: tabular-nums;
    }

    p {
      margin: 0 0 2.7mm 0;
      text-align: justify;
      color: var(--ink);
    }

    code {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 8.1pt;
      background: #F4F4F5;
      color: var(--orange-ink);
      padding: 0.6px 3.5px;
      border-radius: 3px;
    }

    .step-list, .manual-list {
      margin: 1.2mm 0 3.4mm 0;
      padding-left: 5.5mm;
    }
    .step-list li, .manual-list li {
      margin-bottom: 1.4mm;
      text-align: justify;
    }

    .note-box {
      border-left: 2.4pt solid var(--orange);
      background: var(--orange-tint);
      padding: 2.6mm 4mm;
      margin: 3mm 0 3.8mm 0;
      font-size: 8.8pt;
      line-height: 1.52;
      color: var(--ink-sec);
      border-radius: 0 4px 4px 0;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .note-box strong {
      color: var(--charcoal);
    }

    /* Tangkapan Layar Full-Width & Modal (gaya Radar POA: tanpa mat putih, border menempel pas di tepi gambar) */
    .figure-block {
      position: relative;
      margin: 4.5mm 0 5.5mm 0;
      text-align: center;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .shot {
      display: block;
      width: 100%;
      height: auto;
      max-height: 112mm;
      margin: 0 auto;
      border: 0.65pt solid var(--border-strong);
      border-radius: 5px;
      background: #FFFFFF;
    }
    .shot.frame-modal {
      width: auto;
      max-width: 116mm;
      max-height: 104mm;
    }
    .shot.frame-narrow {
      width: auto;
      max-width: 88mm;
      max-height: 82mm;
    }

    .caption, .table-caption {
      font-size: 8.3pt;
      font-style: italic;
      color: var(--ink-muted);
      margin-top: 1.8mm;
      text-align: center;
    }
    .table-caption {
      margin-top: 0;
      margin-bottom: 1.8mm;
      text-align: left;
    }
    .cap-label {
      font-style: normal;
      font-weight: 700;
      color: var(--orange-ink);
      margin-right: 1.2mm;
    }

    .table-block {
      position: relative;
      margin: 3.4mm 0 4.6mm 0;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .doc-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.4pt;
      line-height: 1.45;
    }
    .doc-table thead th {
      background: var(--charcoal);
      color: #FFFFFF;
      font-weight: 700;
      text-align: left;
      padding: 2mm 2.6mm;
      border: 0.6pt solid var(--charcoal);
    }
    .doc-table tbody td {
      padding: 1.75mm 2.6mm;
      border: 0.6pt solid var(--border-strong);
      vertical-align: top;
      color: var(--ink);
    }
    .doc-table tbody tr:nth-child(even) td {
      background: var(--stone);
    }

    .st {
      display: inline;
      font-size: 8pt;
      font-weight: 700;
      white-space: nowrap;
    }
    .st-green { color: #047857; }
    .st-amber { color: #B45309; }
    .st-red   { color: #BE123C; }
    .st-slate { color: #52525B; }

    .contact-card {
      margin: 3.2mm 0 4.8mm 0;
      padding: 3.5mm 5mm;
      background: var(--stone);
      border: 0.6pt solid var(--border-strong);
      border-left: 2.6pt solid var(--orange);
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .contact-row {
      display: flex;
      align-items: baseline;
      gap: 4mm;
      padding: 1.6mm 0;
      border-bottom: 0.5pt solid var(--border);
      font-size: 8.75pt;
      line-height: 1.48;
    }
    .contact-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    .contact-k {
      width: 30mm;
      flex-shrink: 0;
      font-weight: 700;
      color: var(--charcoal);
    }
    .contact-v {
      color: var(--ink);
    }

    /* ================================================================
       LAST PAGE: SAMPUL BELAKANG
       ================================================================ */
    .back-cover-page {
      page: backcover;
      page-break-before: always;
      position: relative;
      width: 210mm;
      height: 297mm;
      background: #161B22;
      color: #FFFFFF;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      padding: 26mm 24mm 20mm 24mm;
      text-align: center;
    }
    .back-cover-bottom-rule {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 3pt;
      background: var(--orange);
      z-index: 3;
    }
    .back-cover-crew-wrap {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 104mm;
      overflow: hidden;
      z-index: 0;
      pointer-events: none;
    }
    .back-cover-crew {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
    }
    .back-cover-center {
      position: relative;
      z-index: 2;
      margin: auto 0;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .back-cover-crest {
      width: 18mm;
      height: 21mm;
      object-fit: contain;
      filter: url(#psdkp-crest-outline);
      margin-bottom: 6mm;
    }
    .back-cover-wordmark {
      font-size: 32pt;
      font-weight: 800;
      letter-spacing: -0.02em;
      margin: 0;
      color: #FFFFFF;
    }
    .back-cover-sub {
      font-size: 9.8pt;
      font-weight: 500;
      color: rgba(244, 244, 245, 0.82);
      margin: 2.5mm 0 0 0;
      max-width: 120mm;
      line-height: 1.5;
    }
    .back-cover-divider {
      width: 22mm;
      height: 2pt;
      background: var(--orange);
      margin: 7mm 0;
    }
    .back-cover-note {
      font-size: 8.6pt;
      color: rgba(212, 212, 216, 0.80);
      max-width: 122mm;
      line-height: 1.58;
      margin: 0;
    }
    .back-cover-foot {
      position: relative;
      z-index: 2;
      border-top: 0.6pt solid rgba(255, 255, 255, 0.16);
      padding-top: 5mm;
      width: 100%;
      font-size: 8.2pt;
      color: rgba(228, 228, 231, 0.80);
      line-height: 1.55;
    }
    .back-cover-foot strong {
      color: #FFFFFF;
    }
  `;
}

function wrapHtml(styles, innerHtml) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Buku Panduan Pengguna Nakhoda v1.0 (2026)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&display=swap" rel="stylesheet">
  <style>${styles}</style>
</head>
<body>
  <svg width="0" height="0" style="position:absolute; visibility:hidden;" aria-hidden="true">
    <defs>
      <filter id="psdkp-crest-outline" x="-15%" y="-15%" width="130%" height="130%">
        <feMorphology in="SourceAlpha" result="DILATED" operator="dilate" radius="1.15" />
        <feFlood flood-color="#FFFFFF" flood-opacity="0.92" result="WHITE" />
        <feComposite in="WHITE" in2="DILATED" operator="in" result="OUTLINE" />
        <feMerge>
          <feMergeNode in="OUTLINE" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  </svg>
  ${innerHtml}
</body>
</html>`;
}

function buildCoverHtml(assets) {
  return wrapHtml(
    buildBaseStyles(false, false),
    `
  <!-- ══ SAMPUL DEPAN (TANPA NOMOR HALAMAN) ══ -->
  <section class="cover-page">
    <div class="cover-upper">
      <div class="cover-crew-layer">
        <img class="cover-crew-img" src="${assets.coverCrewBakedUri}" alt="Barisan Awak Kapal Pengawas PSDKP">
      </div>

      <div class="cover-org-row">
        <div class="cover-org-left">
          <img class="cover-crest" src="${assets.psdkpCrestUri}" alt="Logo Ditjen PSDKP">
          <div class="cover-org-text">
            <span class="cover-org-line1">Kementerian Kelautan dan Perikanan RI</span>
            <span class="cover-org-line2">Direktorat Pemantauan dan Operasi Armada, Ditjen PSDKP</span>
          </div>
        </div>
        <div class="cover-edition-tag">
          <strong>Edisi 2026</strong>
          <span>Panduan Operasional</span>
        </div>
      </div>

      <div class="cover-stage-stack">
        <div class="cover-screen-secondary">
          <img src="${assets.coverSecondaryUri}" alt="Pratinjau Halaman Ringkasan Nakhoda">
        </div>
        <div class="cover-screen-primary">
          <img src="${assets.coverPrimaryUri}" alt="Pratinjau Papan Sijil Kapal Nakhoda">
        </div>
      </div>
    </div>

    <div class="cover-accent-rule"></div>

    <div class="cover-lower">
      <div class="cover-lower-grid"></div>
      <div class="cover-lower-glow"></div>

      <div class="cover-title-block">
        <span class="cover-doc-label">Buku Panduan Pengguna</span>
        <h1 class="cover-wordmark">NAKHODA</h1>
        <p class="cover-subtitle">Sistem Pengawakan, Kompetensi STCW-F, dan Papan Sijil Kapal Pengawas</p>
        <p class="cover-desc">Panduan kerja harian untuk mengelola komposisi awak kapal negara, memantau masa berlaku sertifikat BST, mengatur penempatan sijil armada, serta mencetak laporan resmi pimpinan.</p>
      </div>

      <div class="cover-foot">
        <span class="cover-foot-unit">Timja Pengawakan Armada Pengawasan</span>
        <span class="cover-foot-year">Versi 1.0, 2026</span>
      </div>
    </div>
  </section>`
  );
}

function buildFrontMatterHtml(pageMap) {
  return wrapHtml(
    buildBaseStyles(false, true),
    `
  <!-- ══ HALAMAN PEMBUKA (i, ii, iii) ══ -->
  <section class="front-page">
    <h1 class="front-title">Daftar Isi</h1>
    <div class="toc-list">
      <div class="toc-row toc-lvl-1">
        <span class="toc-code toc-code-ch"></span>
        <span class="toc-label">Daftar Isi</span>
        <span class="toc-dots"></span>
        <span class="toc-page">i</span>
      </div>
      <div class="toc-row toc-lvl-1">
        <span class="toc-code toc-code-ch"></span>
        <span class="toc-label">Daftar Tabel</span>
        <span class="toc-dots"></span>
        <span class="toc-page">ii</span>
      </div>
      <div class="toc-row toc-lvl-1">
        <span class="toc-code toc-code-ch"></span>
        <span class="toc-label">Daftar Gambar</span>
        <span class="toc-dots"></span>
        <span class="toc-page">iii</span>
      </div>
      ${renderTocRows(TOC_ITEMS, pageMap, 'toc')}
    </div>
  </section>

  <section class="front-page">
    <h1 class="front-title">Daftar Tabel</h1>
    <div class="toc-list">
      ${renderTocRows(TABLE_ITEMS, pageMap, 'tbl')}
    </div>
  </section>

  <section class="front-page">
    <h1 class="front-title">Daftar Gambar</h1>
    <div class="toc-list toc-list-compact">
      ${renderTocRows(FIGURE_ITEMS, pageMap, 'fig')}
    </div>
  </section>`
  );
}

function buildBodyAndBackHtml(assets, isPass1) {
  let bodyHtml = buildBodyHtml();
  bodyHtml = bodyHtml.replace(/\{\{IMG:([^}]+)\}\}/g, (_, fname) => loadImageDataUri(fname.trim()));

  return wrapHtml(
    buildBaseStyles(isPass1, false),
    `
  <!-- ══ HALAMAN ISI (BAB I PENDAHULUAN MULAI DARI HALAMAN 1) ══ -->
  <main class="body-start">
    ${bodyHtml}
  </main>

  <!-- ══ SAMPUL BELAKANG (TANPA NOMOR HALAMAN) ══ -->
  <section class="back-cover-page">
    <div class="back-cover-bottom-rule"></div>
    <div class="back-cover-crew-wrap">
      <img class="back-cover-crew" src="${assets.backCrewBakedUri}" alt="">
    </div>

    <div class="back-cover-center">
      <img class="back-cover-crest" src="${assets.psdkpCrestUri}" alt="Logo Ditjen PSDKP">
      <h2 class="back-cover-wordmark">NAKHODA</h2>
      <p class="back-cover-sub">
        Sistem Pengawakan, Kompetensi STCW-F, dan Papan Sijil Kapal Pengawas
      </p>
      <div class="back-cover-divider"></div>
      <p class="back-cover-note">
        Panduan penggunaan internal untuk lingkungan Direktorat Pemantauan dan Operasi Armada, Ditjen PSDKP. Versi 1.0, Edisi 2026.
      </p>
    </div>

    <div class="back-cover-foot">
      <div><strong>Timja Pengawakan Armada Pengawasan</strong></div>
      <div>Direktorat Pemantauan dan Operasi Armada, Gedung Mina Bahari IV, Jl. Medan Merdeka Timur No. 16, Jakarta Pusat 10110</div>
    </div>
  </section>`
  );
}

async function renderPdf(browser, html, outPath) {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  });
  await page.pdf({
    path: outPath,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true
  });
  await page.close();
}

function extractAnchorPageMap(pdfPath) {
  const txt = execFileSync('pdftotext', [pdfPath, '-'], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  const pages = txt.split('\f');
  const map = {};
  pages.forEach((content, idx) => {
    const pageNum = idx + 1;
    const re = /@@ANCHOR:([a-zA-Z0-9_-]+)@@/g;
    let m;
    while ((m = re.exec(content)) !== null) {
      if (map[m[1]] == null) {
        map[m[1]] = pageNum;
      }
    }
  });
  return map;
}

async function bakeFlatCoverImages(browser, loginPhotoUri) {
  const page = await browser.newPage();
  const result = await page.evaluate(async (srcUri) => {
    const img = new Image();
    img.src = srcUri;
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
    });

    function drawCoverSlice(ctx, image, dstX, dstY, dstW, dstH, posX, posY) {
      const ir = image.width / image.height;
      const dr = dstW / dstH;
      let sw, sh, sx, sy;
      if (ir > dr) {
        sh = image.height;
        sw = sh * dr;
        sx = (image.width - sw) * posX;
        sy = 0;
      } else {
        sw = image.width;
        sh = sw / dr;
        sx = 0;
        sy = (image.height - sh) * posY;
      }
      ctx.drawImage(image, sx, sy, sw, sh, dstX, dstY, dstW, dstH);
    }

    // 1. Front cover upper canvas (210mm x 200mm -> 1680 x 1600 px) — flat opaque RGB JPEG
    const fw = 1680;
    const fh = 1600;
    const fc = document.createElement('canvas');
    fc.width = fw;
    fc.height = fh;
    const fctx = fc.getContext('2d');

    // Base warm paper gradient (#F6F6F4 -> #FFFFFF)
    const bgGrad = fctx.createLinearGradient(0, 0, 0, fh);
    bgGrad.addColorStop(0, '#F6F6F4');
    bgGrad.addColorStop(0.55, '#FAFAF8');
    bgGrad.addColorStop(1, '#FFFFFF');
    fctx.fillStyle = bgGrad;
    fctx.fillRect(0, 0, fw, fh);

    // Draw grayscale crisp crew formation clearly visible above & behind the UI cards
    const bandTop = Math.round(fh * 0.10);
    const bandH = Math.round(fh * 0.64);
    fctx.save();
    fctx.globalAlpha = 0.38;
    fctx.filter = 'grayscale(100%) contrast(1.08)';
    drawCoverSlice(fctx, img, 0, bandTop, fw, bandH, 0.16, 0.34);
    fctx.restore();

    // Soft top & bottom fades directly into opaque paper color
    const topFade = fctx.createLinearGradient(0, bandTop, 0, bandTop + Math.round(bandH * 0.28));
    topFade.addColorStop(0, 'rgba(246, 246, 244, 1)');
    topFade.addColorStop(0.5, 'rgba(246, 246, 244, 0.45)');
    topFade.addColorStop(1, 'rgba(246, 246, 244, 0)');
    fctx.fillStyle = topFade;
    fctx.fillRect(0, bandTop, fw, Math.round(bandH * 0.30));

    const botFade = fctx.createLinearGradient(0, bandTop + Math.round(bandH * 0.56), 0, bandTop + bandH);
    botFade.addColorStop(0, 'rgba(255, 255, 255, 0)');
    botFade.addColorStop(0.60, 'rgba(255, 255, 255, 0.74)');
    botFade.addColorStop(1, 'rgba(255, 255, 255, 1)');
    fctx.fillStyle = botFade;
    fctx.fillRect(0, bandTop + Math.round(bandH * 0.56), fw, Math.round(bandH * 0.45));

    // Subtle side vignette
    const leftFade = fctx.createLinearGradient(0, 0, Math.round(fw * 0.16), 0);
    leftFade.addColorStop(0, 'rgba(248, 248, 246, 0.55)');
    leftFade.addColorStop(1, 'rgba(248, 248, 246, 0)');
    fctx.fillStyle = leftFade;
    fctx.fillRect(0, bandTop, Math.round(fw * 0.16), bandH);

    // 2. Back cover bottom strip (210mm x 104mm -> 1680 x 832 px) — flat opaque RGB JPEG on #161B22
    const bw = 1680;
    const bh = 832;
    const bc = document.createElement('canvas');
    bc.width = bw;
    bc.height = bh;
    const bctx = bc.getContext('2d');

    bctx.fillStyle = '#161B22';
    bctx.fillRect(0, 0, bw, bh);

    bctx.save();
    bctx.globalAlpha = 0.09;
    bctx.filter = 'grayscale(100%) invert(1) contrast(1.12)';
    drawCoverSlice(bctx, img, 0, 0, bw, bh, 0.20, 0.42);
    bctx.restore();

    const backFade = bctx.createLinearGradient(0, 0, 0, bh);
    backFade.addColorStop(0, 'rgba(22, 27, 34, 1)');
    backFade.addColorStop(0.45, 'rgba(22, 27, 34, 0.85)');
    backFade.addColorStop(1, 'rgba(22, 27, 34, 0.35)');
    bctx.fillStyle = backFade;
    bctx.fillRect(0, 0, bw, bh);

    return {
      coverCrewBakedUri: fc.toDataURL('image/jpeg', 0.92),
      backCrewBakedUri: bc.toDataURL('image/jpeg', 0.92)
    };
  }, loginPhotoUri);
  await page.close();
  return result;
}

function resolveChromiumExecutable() {
  try {
    const def = pw.chromium.executablePath();
    if (def && fs.existsSync(def)) return def;
  } catch (_) {}
  const cacheDir = path.join(process.env.HOME || '/home/pinefeast', '.cache/ms-playwright');
  if (fs.existsSync(cacheDir)) {
    const dirs = fs.readdirSync(cacheDir).filter((d) => d.startsWith('chromium-')).sort().reverse();
    for (const d of dirs) {
      for (const rel of ['chrome-linux64/chrome', 'chrome-linux/chrome']) {
        const p = path.join(cacheDir, d, rel);
        if (fs.existsSync(p)) return p;
      }
    }
  }
  return undefined;
}

async function main() {
  const assets = loadAssets();
  const executablePath = resolveChromiumExecutable();
  const browser = await pw.chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });

  try {
    console.log('[Prep] Merender foto sampul ke JPEG RGB datar (anti-artefak PDF)...');
    const baked = await bakeFlatCoverImages(browser, assets.loginPhotoUri);
    assets.coverCrewBakedUri = baked.coverCrewBakedUri;
    assets.backCrewBakedUri = baked.backCrewBakedUri;

    console.log('[Pass 1] Merender bagian isi sementara untuk memetakan nomor halaman (Bab I = 1)...');
    await renderPdf(browser, buildBodyAndBackHtml(assets, true), TMP_BODY_P1);

    const pageMap = extractAnchorPageMap(TMP_BODY_P1);
    const allIds = [...TOC_ITEMS, ...TABLE_ITEMS, ...FIGURE_ITEMS].map((x) => x.id);
    const missing = allIds.filter((id) => pageMap[id] == null);
    console.log(`  Terpetakan ${allIds.length - missing.length}/${allIds.length} anchor (Bab I = halaman ${pageMap['ch-1']}).`);
    if (missing.length) {
      console.warn('  PERINGATAN anchor belum terpetakan:', missing.join(', '));
    }

    console.log('[Pass 2] Merender Sampul (tanpa nomor), Halaman Pembuka (i-iii), dan Isi (1+)...');
    await renderPdf(browser, buildCoverHtml(assets), TMP_COVER);
    await renderPdf(browser, buildFrontMatterHtml(pageMap), TMP_FRONT);
    await renderPdf(browser, buildBodyAndBackHtml(assets, false), TMP_BODY_P2);

    execFileSync('pdfunite', [TMP_COVER, TMP_FRONT, TMP_BODY_P2, OUT_PDF]);
  } finally {
    await browser.close();
    for (const f of [TMP_COVER, TMP_FRONT, TMP_BODY_P1, TMP_BODY_P2]) {
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
  }

  const info = execFileSync('pdfinfo', [OUT_PDF], { encoding: 'utf8' });
  const pagesMatch = info.match(/Pages:\s+(\d+)/);
  const sizeKb = Math.round(fs.statSync(OUT_PDF).size / 1024);
  console.log(`\n[SELESAI] ${OUT_PDF}`);
  console.log(`  Jumlah halaman: ${pagesMatch ? pagesMatch[1] : '?'} halaman`);
  console.log(`  Ukuran berkas : ${sizeKb} KB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
