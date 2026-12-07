# REVISI FASE 1 — Perbaikan Bug Filter & Interaksi Direktori Awak Kapal (Nakhoda)

> **Status Dokumen:** Siap Eksekusi (Fase 1 — Bug Fix Demo Kritis)  
> **Lingkup Proyek:** `Nakhoda` (`/home/pinefeast/Projects/Nakhoda/`)  
> **ID Revisi Terkait:** `N-1`

---

## 1. Metadata Fase & Konteks Feedback Presentasi

| Atribut | Nilai |
|---|---|
| **Fase / Prioritas** | Fase 1 — **P0 (Perbaikan Bug Live Demo)** |
| **Target Waktu** | Minggu ke-1 pasca presentasi |
| **Stakeholder & PIC** | • Pembicara 2 (Zaki — mengalami langsung UI tidak responsif saat demo Direktori Awak)<br>• Pembicara 3 (Pimpinan — menyaksikan demo)<br>• Timja Pengawakan Dit. POA |
| **Keterkaitan Lintas Aplikasi** | Memastikan data personil & filter di `DirektoriService.js` konsisten dengan daftar jabatan standar `POS_SIJIL_TOKENS` (`pure/Sijil.js`) dan sinkronisasi masuk/keluar `SIKAP`. |

### Kutipan & Intensi Feedback Presentasi
- *Pembicara 2 (Zaki):* *"Ini untuk direktori awak tuh mungkin sama seperti yang di SIKAP tadi, ini, eh, semua awak yang terdapat di, eh, kapal. Ini, Pak, ini kan ada jabatan juga, ada juru mudi, kelas kapal, ada juga... **Enggak bisa dipencet. Oke. Ini kenapa begini-begini, ya?** Semua status. Nah, ini, Pak."*
- **Intensi:** Pada saat demo langsung di halaman **Direktori Awak Kapal Armada**, Zaki mencoba mengklik/menyaring berdasarkan **jabatan (seperti Juru Mudi)**, **kelas kapal**, dan **status**, namun interaksi dropdown/filter mengalami kendala:
  1. Filter dropdown khusus **Jabatan / Kelompok Jabatan** ternyata **memang belum ada** di bilah filter `Direktori.html` (yang ada baru Periode, Rumpun, Kelas Kapal, Penempatan, Status).
  2. Klik cepat beruntun atau kondisi overlay/loading menyebabkan dropdown terasa macet / tidak merespons (*race condition* RPC & CSS stacking/overlay).
  3. Input tanggal di filter `Rentang kalender` (`#dir-filter-date-start`, `#dir-filter-date-end`) memblokir event keyboard secara agresif (`onkeydown="if(event.key==='Tab'||event.key==='Escape')return true; return false;"`) dan tidak memanggil `load(0)` bila hanya tanggal mulai yang diubah setelah tanggal selesai terisi.

---

## 2. Audit Kondisi Saat Ini (*As-Is*)

| Komponen | Lokasi File Aktual | Kondisi Saat Ini | Root Cause Bug / Gap |
|---|---|---|---|
| **Bilah Filter Direktori** | `html/views/Direktori.html` (baris 67–120) | Memiliki 7 kontrol filter: `dir-filter-periode-mode`, `dir-filter-tahun`, `dir-filter-date-start`/`end`, `dir-filter-rumpun`, `dir-filter-kelas`, `dir-filter-penempatan`, `dir-filter-status`, plus `dir-search-input`. | **1. Filter Jabatan Hilang:** Tidak ada `<select id="dir-filter-jabatan">` meski Zaki mengira ada filter jabatan seperti Juru Mudi/Nakhoda.<br>**2. Layout Wrapping:** `filter-group` memakai `flex-wrap:wrap` tanpa batas `min-width` atau `position:relative; z-index`, berpotensi tertumpuk oleh elemen sibling/overlay pada layar sempit.<br>**3. Date Input Blocking:** `onkeydown` me-return `false` di `<input type="date">`, yang di beberapa browser/iframe memblokir navigasi panah dan membuka picker native. |
| **Controller Direktori** | `html/Script_Direktori.html` (`_bindEvents` baris 38–221, `load` baris 223–304) | Setiap `onchange` langsung memanggil `load(0)` tanpa `requestSeq` guard, tanpa pembatalan visual loading lock, dan tanpa debounce pada `dir-search-input`. | **4. Race Condition RPC:** Saat beberapa dropdown diubah cepat, respon RPC `dir_list` yang lebih lambat dapat menimpa hasil filter terakhir, membuat tabel tampak "macet" atau tidak sesuai pilihan.<br>**5. `openDetailSheet` / Sheet Overlay:** Jika error terjadi saat sheet/modal terbuka, overlay bisa tetap aktif menahan klik ke `.filter-bar`. |
| **Backend `dir_list`** | `services/DirektoriService.js` (`dir_list` baris 499–660) | Menerima filter: `rumpun`, `kelasKapal`, `kategoriKepegawaian`, `statusAktif`, `statusPenempatan`, `bstStatus`, `search`, `perluDilengkapi`, `periodeMode`. | **6. Tidak Ada Filter Jabatan Terstruktur:** Pencarian jabatan hanya melalui teks bebas `search`, tidak ada parameter `jabatan` / `kelompokJabatan` eksak (sehingga mencari `"Juru Mudi"` tidak terisolasi dari nama kapal/catatan).<br>**7. Tidak Ada Daftar Opsi Jabatan Dinamis:** Backend tidak mengembalikan `availableJabatan[]` untuk mengisi dropdown filter secara akurat. |
| **CSS Overlay & Kontrol** | `html/Style.html` (`form-control-md` baris 659, `.filter-bar` baris 1012, `.modal-overlay` baris 1310, `.sheet-overlay` baris 1416) | Overlay menggunakan kelas `.active` untuk visibilitas. | Perlu audit `pointer-events: none` saat tidak `.active`, serta memastikan tidak ada `overflow: hidden` / clipping yang memotong dropdown native `<select>` di dalam GAS iframe. |

---

## 3. Prasyarat Data & Keputusan Stakeholder

| Item | Sumber | Strategi |
|---|---|---|
| **Daftar baku Kelompok Jabatan awak kapal** | `pure/Sijil.js` (`POS_SIJIL_TOKENS`) & sheet `Master_Awak` | Gunakan gabungan daftar standar (`Nakhoda`, `Mualim I/II/III`, `KKM`, `Masinis I/II/III`, `Markonis`, `Serang`, `Juru Mudi`, `Juru Minyak`, `Juru Masak`, `Kelasi`) + jabatan unik aktual di `Master_Awak` (tanpa hardcode mati). |
| **Verifikasi di lingkungan iframe Google Apps Script** | Deploy Clasp / Playwright | Uji perilaku `<select>` dan `pointer-events` baik di local compiled HTML (`verify_playwright.js`) maupun di dalam `<iframe>` (simulasi `HtmlService.XFrameOptionsMode.ALLOWALL`). |

---

## 4. Desain Skema Basis Data & Migrasi Self-Healing

Fase 1 untuk Nakhoda **tidak memerlukan perubahan kolom tabel `Master_Awak`** (non-breaking), namun memanfaatkan referensi `Opsi` agar pilihan jabatan tidak hardcoded:
- Pastikan sheet `Opsi` memiliki grup `AWAK_POS_SIJIL` (sudah didefinisikan di `utils/Constants.js` baris 88 `OPSI_KODE.AWAK_POS_SIJIL`).
- Jika ada variasi penulisan jabatan di `Master_Awak` (mis. `"Juru Mudi"`, `"Juru Mudi I"`, `"JURU_MUDI"`), gunakan normalisasi kanonik di backend saat mencocokkan filter agar tidak ada baris yang terlewat.

---

## 5. Spesifikasi Backend & Kontrak API RPC (`services/DirektoriService.js`)

### 5.1 Pembaruan `dir_list(params)` (baris 499)
- **Parameter Baru pada `params`:**
  - `jabatan` *(string, opsional)*: bisa berupa token (`JURU_MUDI`) atau label (`Juru Mudi`).
  - `includeMeta` *(boolean, opsional)*: bila `true`, ikut mengembalikan `availableJabatan[]` terurut abjad.
- **Logika Pencocokan Jabatan di `filtered` (baris 602+):**
  ```javascript
  var jabatanFilter = String(p.jabatan || '').trim();
  // Di dalam filter callback:
  if (jabatanFilter) {
    var jfUp = jabatanFilter.toUpperCase();
    var itKel = String(it.kelompokJabatan || '').trim();
    var itJab = String(it.jabatanLengkap || '').trim();
    var normFilter = (typeof normalizePosSijil === 'function') ? normalizePosSijil(jabatanFilter) : jfUp;
    var normItem = (typeof normalizePosSijil === 'function') ? normalizePosSijil(itKel || itJab) : itKel.toUpperCase();
    var exactMatch = itKel.toUpperCase() === jfUp || itJab.toUpperCase() === jfUp;
    var tokenMatch = normFilter && normItem === normFilter;
    if (!exactMatch && !tokenMatch) return false;
  }
  ```
  *Catatan Edge Case:* `normalizePosSijil('UNKNOWN')` di `pure/Sijil.js` baris 52 mengembalikan `'KELASI'` sebagai default! Oleh karena itu, **wajib perbaiki guard** agar ketika `jabatanFilter !== 'KELASI'`, item yang `itKel`/`itJab`-nya bukan `'Kelasi'` tidak ikut lolos hanya karena fallback default `'KELASI'`. Gunakan helper khusus `_matchJabatanFilter(jabatanFilter, itKel, itJab)` yang memeriksa regex/kata kunci eksplisit atau exact match terlebih dahulu sebelum fallback!

- **Output Tambahan pada `res` (`dir_list`):**
  - `availableJabatan`: daftar unik jabatan yang tersedia di `Master_Awak` + `Opsi.AWAK_POS_SIJIL` (contoh: `[{ value: 'NAKHODA', label: 'Nakhoda', count: 24 }, { value: 'JURU_MUDI', label: 'Juru Mudi', count: 48 }, ...]`).
  - `appliedFilters`: echo kembali filter aktif untuk verifikasi UI & debugging.

---

## 6. Spesifikasi Frontend, UI/UX & Alur Interaksi

### 6.1 Pembaruan `html/views/Direktori.html`
1. **Tambah Dropdown Filter Jabatan (`#dir-filter-jabatan`):**
   - Letakkan di sebelah `#dir-filter-rumpun` agar urutan logis sesuai penyebutan pengguna: **Periode → Rumpun → Jabatan → Kelas Kapal → Penempatan → Status**.
   ```html
   <select id="dir-filter-jabatan" class="form-control-md" style="width:165px;" aria-label="Filter jabatan awak kapal">
     <option value="">Semua jabatan</option>
   </select>
   ```
2. **Perbaiki Kontainer `.filter-bar` & `.filter-group`:**
   - Tambahkan tombol reset cepat **"Reset filter"** (`#btn-dir-reset-filter`, muncul saat ada minimal 1 filter aktif) agar saat demo tidak perlu mengembalikan dropdown satu per satu.
   - Tambahkan chip **Indikator Filter Aktif** di atas tabel (`#dir-active-filter-chips`) sehingga jelas terlihat filter apa yang sedang menyaring tabel (mis. `Jabatan: Juru Mudi ×`, `Status: Nonaktif ×`).
3. **Perbaiki Input Tanggal (`#dir-filter-date-start`, `#dir-filter-date-end`):**
   - Hapus inline `onkeydown="... return false;"` yang menghambat interaksi; ganti dengan atribut standar `<input type="date">` + event `onclick="try{this.showPicker();}catch(e){}"` yang membuka kalender secara mulus tanpa memblokir aksesibilitas.

### 6.2 Pembaruan `html/Script_Direktori.html`
1. **Request Sequence Guard (`_loadSeq`) & Loading Lock Aman:**
   ```javascript
   var _loadSeq = 0;
   function load(offset) {
     var seq = ++_loadSeq;
     // ... kumpulkan seluruh filter termasuk jabatan ...
     var jabatan = (document.getElementById('dir-filter-jabatan') || {}).value || '';
     rpc('dir_list', { ..., jabatan: jabatan, includeMeta: !_jabatanPopulated })
       .then(function (res) {
         if (seq !== _loadSeq) return; // Abaikan respon RPC lama yang kalah cepat!
         _populateJabatanFilter(res.availableJabatan);
         _renderActiveFilterChips();
         // ... render stats, tabel, paginasi ...
       })
       .catch(function (err) {
         if (seq !== _loadSeq) return;
         // ... tampilkan error state & tombol Coba Lagi ...
       });
   }
   ```
2. **Debounce pada Pencarian & Perlindungan Double-Bind:**
   - Tambah debounce `280ms` pada `searchInput.oninput` selain `Enter`.
   - Pada `resetFilters()`: reset juga `#dir-filter-jabatan` dan `#dir-filter-tahun`, lalu sembunyikan `#dir-active-filter-chips`.
3. **Pengaman Modal & Sheet Overlay (Anti-Click-Freeze):**
   - Pastikan setiap kali berpindah view (di `Script_Core.html` router) atau saat RPC gagal, `Sheet.closeAll()` / `Modal.closeAll()` dipanggil otomatis sehingga tidak pernah ada overlay tak terlihat yang memblokir klik filter.

### 6.3 Pembaruan `html/Style.html`
Periksa dan perkuat aturan CSS sekitar baris 1012, 1310, 1416:
- `.modal-overlay:not(.active)`, `.sheet-overlay:not(.active)` → paksa `pointer-events: none; visibility: hidden; display: none;` agar **tidak pernah** menangkap klik saat tertutup.
- `.filter-bar` dan `.filter-group select.form-control-md` → pastikan `position: relative; z-index: 2; pointer-events: auto; cursor: pointer;` dan tidak terpotong `overflow: hidden` oleh parent card.
- Saat tabel sedang loading (`tbody` menampilkan skeleton), **jangan** menaruh overlay pemblokir di atas `.filter-bar` — biarkan dropdown filter tetap dapat diklik kapan saja.

---

## 7. Kontrak Integrasi Lintas Aplikasi

- **Kompatibilitas `SIKAP` ↔ `Nakhoda`:**
  - Daftar nilai `KelompokJabatan` pada filter `#dir-filter-jabatan` konsisten dengan mapping `KelompokJabatan` yang dikirim oleh `_pushAwakToSikap()` ke `Master_Pegawai_POA` di `SIKAP`.
- **Kompatibilitas `Nakhoda` → `Radar-POA`:**
  - `dir_list` tetap menjaga struktur return `{ total, items, stats, sikapAlerts }` yang dikonsumsi internal oleh `LaporanService.js` (`ringkasan_get`); `availableJabatan` bersifat opsional/aditif sehingga tidak memecahkan pemanggil lama (`ringkasan_get` di baris 44).

---

## 8. Urutan Langkah Implementasi (*Step-by-Step Engineering Checklist*)

1. **Backend (`services/DirektoriService.js`):**
   - Tambah helper `_matchJabatanFilter(filterVal, kelJab, jabLengkap)` yang menangani exact match & token `POS_SIJIL_TOKENS` tanpa false-positive fallback `KELASI`.
   - Tambah filter `p.jabatan` di `dir_list()` dan kembalikan `availableJabatan[]`.
2. **Frontend HTML (`html/views/Direktori.html`):**
   - Tambah `<select id="dir-filter-jabatan">`, tombol `#btn-dir-reset-filter`, container `#dir-active-filter-chips`, dan perbaiki `<input type="date">`.
3. **Frontend CSS (`html/Style.html`):**
   - Audit & perkuat aturan `pointer-events` pada `.sheet-overlay`, `.modal-overlay`, dan `.filter-bar`.
4. **Frontend Controller (`html/Script_Direktori.html` & `html/Script_Core.html`):**
   - Tambah `_loadSeq` anti-race-condition, `_populateJabatanFilter()`, `_renderActiveFilterChips()`, debounce search, dan auto-cleanup overlay saat navigasi tab.
5. **Pengujian (`tests/verify_playwright.js` & `tests/direktori_filter.test.js`):**
   - Tambah test unit backend `dir_list` filter `jabatan` + test Playwright interaksi klik semua dropdown filter di desktop (`1440px`), laptop (`1024px`), dan mobile (`390px`).

---

## 9. Rencana Pengujian & Kriteria Penerimaan (*QA & UAT*)

### Perintah Verifikasi
```bash
cd /home/pinefeast/Projects/Nakhoda
node lint_ui.js
node --test tests/sijil.test.js tests/sync_rules.test.js tests/direktori_filter.test.js
node tests/verify_playwright.js
```

### Kasus Uji Wajib (Playwright & Unit Test)
1. **Klik & Seleksi Seluruh Dropdown Filter Direktori:**
   - Pada `tests/verify_playwright.js`, simulasikan secara berurutan:
     - Pilih `#dir-filter-jabatan` = `JURU_MUDI` → verifikasi seluruh baris hasil memiliki jabatan Juru Mudi, tidak ada elemen overlay yang menghalangi (`locator.selectOption` sukses tanpa timeout/intercept).
     - Pilih `#dir-filter-kelas` = `KELAS_I` → verifikasi kombinasi filter Jabatan + Kelas bekerja bersama.
     - Pilih `#dir-filter-status` = `NONAKTIF` → verifikasi tidak macet meski beralih cepat.
     - Klik `#btn-dir-reset-filter` → semua dropdown kembali ke default dan jumlah total kembali ke total penuh.
2. **Race Condition Rapid-Click:**
   - Ubah filter 3 kali berturut-turut dalam < 200ms → hanya hasil dari pilihan ke-3 (`seq === _loadSeq`) yang dirender ke `#dir-list-tbody`.
3. **Uji Sheet Overlay Cleanup:**
   - Buka detail sheet awak (`openDetailSheet`), tutup sheet (atau navigasi ke tab lain lalu kembali ke Direktori), lalu segera klik `#dir-filter-jabatan` dan `#dir-filter-status` → harus langsung merespons pada klik pertama.
4. **Edge Case Jabatan `KELASI` vs Jabatan Non-Standar:**
   - Filter `jabatan = 'JURU_MUDI'` tidak boleh memunculkan awak dengan jabatan `'Kelasi'` atau jabatan kosong; filter `jabatan = 'KELASI'` hanya memunculkan awak `'Kelasi'`.

### Definition of Done (DoD)
- Seluruh filter di halaman Direktori Awak (termasuk **Jabatan / Juru Mudi**, **Kelas Kapal**, **Rumpun**, **Penempatan**, **Status**, dan **Periode**) dapat diklik mulus tanpa freeze/intercept di desktop & mobile.
- `node lint_ui.js` dan `node tests/verify_playwright.js` lulus 100%.

---

## 10. Risiko, Pitfall Google Apps Script, & Strategi Rollback

| Risiko / Pitfall | Mitigasi Teknis |
|---|---|
| **`<select>` Native Terasa Tidak Responsif di GAS Iframe** | Google Apps Script membungkus HTML di dalam double-iframe (`userCodeAppPanel`). Hindari `transform` / `backdrop-filter` berlebih pada parent langsung `<select>` karena dapat memicu bug komposit Chromium pada popup dropdown native; jaga `.filter-bar` pada stacking context bersih (`transform: none`). |
| **False-Positive Fallback `normalizePosSijil`** | Karena `normalizePosSijil()` di `pure/Sijil.js` me-return `'KELASI'` untuk string tak dikenal, **jangan** ubah perilaku `pure/Sijil.js` yang dipakai Sijil tanpa cek unit test `tests/sijil.test.js`; buat fungsi matcher terpisah di `DirektoriService.js` untuk keperluan filtering Direktori. |
| **Strategi Rollback** | Perubahan terbatas pada filter UI `Direktori.html` / `Script_Direktori.html` dan parameter opsional `p.jabatan` di `dir_list()`; tidak mengubah skema spreadsheet sehingga dapat di-revert aman lewat `git` + `clasp push`. |
