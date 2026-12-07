# REVISI FASE 4 — Indeks Ketersediaan Awak (Kurang/Pas/Surplus), TNA, Data Real PJLP/BST, Cetak Formal, & Optimasi Performa (Nakhoda)

> **Status Dokumen:** Rencana Implementasi Detail (Fase 4 — Pendalaman Pengawakan & Kesiapan Operasional)  
> **Lingkup Proyek:** `Nakhoda` (`/home/pinefeast/Projects/Nakhoda/`)  
> **ID Revisi Terkait:** `N-2`, `N-3`, `N-4`, `N-5`, `N-6`, `X-1`, `X-2`, `X-3`

---

## 1. Metadata Fase & Konteks Feedback Presentasi

| Atribut | Nilai |
|---|---|
| **Fase / Prioritas** | Fase 4 — **P1/P2 (Metrik Ketersediaan, TNA, Data Riil, Cetak Resmi, & Performa)** |
| **Target Waktu** | Minggu ke-4 pasca presentasi |
| **Stakeholder & PIC** | • Pembicara 3 (Pimpinan — menyoroti Indeks Ketersediaan Awak: kurang, pas, surplus)<br>• Pembicara 1 (Pengarah TNA komplementer SiBangkom, eliminasi hardcode & data acak)<br>• **Pak Yamin & Bu Wita** (PIC SDM/Kepegawaian & TNA)<br>• Timja Pengawakan Dit. POA |
| **Keterkaitan Lintas Aplikasi** | • `Radar-POA` (`AggregatorService.js` & `RincianService.js → _rcAwak`) akan mengonsumsi metrik **Indeks Ketersediaan Awak** & rekap **Kurang/Pas/Surplus**.<br>• `SIKAP` (`Master_Pegawai_POA`) menerima push sync data **PJLP** yang diimpor di Nakhoda (`_pushAwakToSikap`). |

### Kutipan & Intensi Feedback Presentasi
1. **Indeks Ketersediaan Awak Kapal (Kurang / Pas / Surplus):**
   - *Pembicara 3:* *"...di pengawakan itu kan ada indeks ketersediaan itu ya, ketersediaan awak kapal. Nah, dengan ini kamu sudah bisa memunculkan potret kurang lebih ya... **Mana yang minus, mana yang kurang gitu kan, mana yang surplus, mana yang... sesuai atau pas gitu.**"*
   - **Intensi:** Evaluasi Papan Sijil tidak cukup hanya menampilkan status `"Kurang"` atau `"Laik"`. Harus dihitung **Indeks Ketersediaan Awak (%)** dan klasifikasi eksplisit **Kurang (Minus)**, **Pas (Sesuai)**, dan **Surplus (+)** baik per jabatan, per kapal, maupun agregat armada.
2. **Fokus ke TNA (Training Need Analysis) — Tidak Duplikasi SiBangkom:**
   - *Pembicara 1:* *"...kita ada namanya nanti analisa untuk gap kompetensi... Dari luar KKP sendiri udah ada namanya SiBangkom... kita hanya mengerucut jadi ke training need analysis tadi. Nah, nanti koordinasikan ke Pak Yamin... sama Bu Wita."*
   - **Intensi:** Sajikan matriks **TNA** yang langsung menjawab *"berapa awak butuh pelatihan X, di kapal/kelas mana, siapa daftar namanya"* untuk bahan pengajuan diklat ke Pak Yamin & Bu Wita.
3. **Data Real PJLP, Data Sertifikasi/BST, & Standar Resmi (Non-Internet):**
   - *Pembicara 2 (Zaki):* *"Lalu awak yang berkualifikasi ini memang belum ada, Pak, karena saya belum dapat data awak yang memang sudah terpenuhi sertifikasinya... Seperti biasa di sini PJLP belum ada karena memang saya belum dapat data PJLP-nya... saya juga menggunakan data yang ada di internet, Pak, karena memang saya belum tahu secara spesifiknya apa memang yang dibutuhkan."*
   - **Intensi:** Sediakan mekanisme **Impor Batch PJLP** & **Impor Batch Sertifikat/BST**, serta modul administrasi untuk memperbarui `Master_Standar_Pelatihan` dan `Master_SafeManning` sesuai peraturan resmi Dit. POA (bukan seed internet/hardcoded).
4. **Perbaikan Format Cetak Report Nakhoda (Setara Radar POA):**
   - *Pembicara 2 (Zaki):* *"Ini sebenarnya juga ada report, Pak, cuma report-nya belum saya benerin, eh, formatnya nanti akan saya benerin juga."*
   - **Intensi:** Porting engine cetak resmi **`NDPrint` (Permen KP 13/2025)** dari Radar POA agar laporan pengawakan Nakhoda langsung formal dan rapi di PDF A4.
5. **Optimasi Kecepatan Loading Kompetensi & Papan Sijil:**
   - *Pembicara 2 (Zaki):* *"Terus juga ada input sertifikatnya, Pak. Ini lagi loading sebentar, Pak... di kapal Orca 1 kan, eh, sebentar, Pak, masih loading."*
   - **Intensi:** Hilangkan jeda loading berulang saat membuka halaman Ringkasan, Kompetensi, dan Papan Sijil.

---

## 2. Audit Kondisi Saat Ini (*As-Is*)

| Komponen | Lokasi File Aktual | Kondisi Saat Ini | Gap / Masalah |
|---|---|---|---|
| **Kalkulasi Sijil** | `pure/Sijil.js` (`evaluateSafeManning`, baris 70–120) & `services/SijilService.js` | Menghitung `kurang = Math.max(0, min - terisi)`, `persen = (totalTerisi / totalKebutuhan) * 100`, dan status biner `'TERPENUHI' | 'KURANG'`. | **1. Bias Surplus Menutupi Defisit:** Jika 1 jabatan surplus +3 dan jabatan lain minus -3, `totalTerisi / totalKebutuhan` menipu seolah `100%`!<br>**2. Tidak Ada Status `SURPLUS` & `PAS`:** Tidak membedakan posisi yang kelebihan awak vs pas vs minus, dan belum menghitung **Indeks Ketersediaan Awak** tercap (`min(terisi, min)`). |
| **Kompetensi & Standar** | `services/KompetensiService.js` (`kom_getDashboard` baris 12–120) & `data/SeedStandarPelatihan.js` | Menampilkan antrean kedaluwarsa & matriks per awak. Pada `kom_getDashboard`, setiap panggilan menjalankan `dir_ensureSeeded()`, `kom_ensureStandarSeeded()`, `kom_ensureSertifikatSeeded()`, lalu membaca 3 sheet penuh tanpa cache. | **1. Belum Ada Modul TNA Agregat** (jumlah kebutuhan per pelatihan + prioritas + ekspor untuk Pak Yamin/Bu Wita).<br>**2. Bottleneck Performa:** Panggilan `ensureSeeded` berulang + `SpreadsheetApp` read berulang.<br>**3. Belum ada Impor Massal Sertifikat/BST** & editor standar resmi. |
| **Ringkasan Eksekutif** | `services/LaporanService.js` (`ringkasan_get` baris 24–120+) | Memanggil 5 service (`akn_getPapan`, `akn_getTren`, `dir_list`, `sijil_getPapanArmada`, `kom_getDashboard`, `keg_list`) yang masing-masing membuka spreadsheet & membaca `Master_Awak` berulang kali. | Latensi tinggi (membaca sheet yang sama 3–4× dalam satu request `ringkasan_get`). |
| **Laporan Cetak** | `services/LaporanService.js` & `html/views/Laporan.html` / `html/Script_Laporan.html` | Pratinjau cetak dasar, belum mengikuti **Tata Naskah Dinas Permen KP 13/2025**. | Format tidak seragam dengan `NDPrint` di `Radar-POA`. |
| **Direktori PJLP** | `services/DirektoriService.js` & `html/views/Direktori.html` | Input awak baru masih satu per satu lewat modal `#modal-dir-awak`. | Belum ada **Impor Batch XLSX PJLP** agar data PJLP yang akan diterima bisa langsung masuk massal dan tersinkron ke SIKAP. |

---

## 3. Prasyarat Data & Keputusan Stakeholder

| Item Prasyarat | PIC / Sumber | Strategi Fallback |
|---|---|---|
| **Formula resmi Indeks Ketersediaan Awak Kapal** | Timja Pengawakan / Pembicara 3 | Gunakan definisi standar manning maritim: `Indeks Ketersediaan (%) = (Σ min(Terisi_j, Minimum_j) / Σ Minimum_j) × 100` (sehingga surplus di satu jabatan **tidak** menutupi kekosongan di jabatan lain), dan simpan bobot/threshold di sheet `Opsi` bila ada penyesuaian bobot perwira vs rating. |
| **Data riil PJLP & data Sertifikat/BST awak** | Timja Pengawakan & operator | Bangun **Template Excel + Smart Importer SheetJS** dengan validasi ketat agar begitu data Excel diterima, operator dapat langsung mengunggah ratusan baris dalam satu klik. |
| **Daftar standar pelatihan resmi (pengganti seed internet)** | **Pak Yamin & Bu Wita** | Sediakan CRUD `Master_Standar_Pelatihan` di tab Admin/Kompetensi + ekspor/impor CSV/XLSX standar kompetensi resmi. |

---

## 4. Desain Skema Basis Data & Migrasi Self-Healing

### 4.1 Perluasan `Master_Standar_Pelatihan` (`RadarPOA_Nakhoda_DB`)
Tambahkan kolom di ujung kanan (self-healing `_ensureStandarPelatihanColumns`) agar mencerminkan sumber regulasi resmi (bukan data internet):

| # | Nama Kolom | Tipe Data | Nullable | Contoh Nilai | Aturan Bisnis |
|---|---|---|:---:|---|---|
| *(Eksisting)* | `KodePelatihan`, `KelompokJabatan`, `TingkatKelas`, `Kategori`, `NamaPelatihan`, `MasaBerlakuBulan`, `Wajib`, `Urutan` | — | — | — | Dipertahankan. |
| +1 | `DasarRegulasi` | Text | Ya | `STCW-F 1995 / Permen KP` | Rujukan resmi yang mewajibkan sertifikat ini. |
| +2 | `PenyelenggaraResmi` | Text | Ya | `BPPP Tegal / Poltek KP` | Lembaga diklat resmi penerbit (acuan TNA). |
| +3 | `IsActive` | Boolean | Tidak | `true` | Nonaktifkan standar lama tanpa menghapus riwayat `TX_Pelatihan_Awak`. |

### 4.2 Parameter Referensi di Sheet `Opsi` (Eliminasi Hardcode `X-1`)
Tambahkan grup parameter baru di `Opsi`:
- `CERT_THRESHOLDS`: `WARN_DAYS = 90`, `CRIT_DAYS = 30` (dibaca oleh `Sertifikat.js` & `KompetensiService.js`, menggantikan angka hardcoded).
- `SIJIL_INDEX_THRESHOLD`: `SEHAT_PCT = 95`, `WASPADA_PCT = 80` (ambang warna Indeks Ketersediaan Awak).
- `ND_SIGNER`: konfigurasi default penandatangan laporan resmi (Ketua Timja Pengawakan / Direktur POA).

### 4.3 Cache Versioning di `data/SheetAccess.js` (Performa `N-6`)
- Tambah `var _REQ_SHEET_OBJECTS_CACHE = {};` (reset otomatis tiap eksekusi GAS karena sifat *stateless per invocation*) di `sheetToObjects(sheet)`:
  - Kunci: `sheet.getParent().getId() + '::' + sheet.getName()`.
  - Jika suatu fungsi melakukan write/update/append ke sheet tersebut (`_invalidateReqSheetCache(sheet)`), hapus entri cache in-memory untuk sheet tersebut dan panggil `bumpCacheVersion()`.
- Tambah guard `CacheService` & `PropertiesService` (`NAKHODA_SEEDED_V1`) di `dir_ensureSeeded()`, `kom_ensureStandarSeeded()`, `kom_ensureSertifikatSeeded()` agar pengecekan seed **tidak lagi membuka sheet** pada setiap request baca!

---

## 5. Spesifikasi Backend & Kontrak API RPC

### 5.1 Indeks Ketersediaan & Status Kurang/Pas/Surplus (`pure/Sijil.js` & `services/SijilService.js`)

#### Rumus Matematis di `pure/Sijil.js` (`evaluateSafeManning`)
Untuk setiap kapal $K$ dan setiap posisi wajib $j \in \text{Master\_SafeManning}[\text{Kelas}(K)]$:
$$\text{Selisih}_{K,j} = \text{Terisi}_{K,j} - \text{Minimum}_{K,j}$$
$$\text{Kurang}_{K,j} = \max(0,\; -\text{Selisih}_{K,j}), \qquad \text{Surplus}_{K,j} = \max(0,\; \text{Selisih}_{K,j})$$
$$\text{TerisiEfektif}_{K,j} = \min(\text{Terisi}_{K,j},\; \text{Minimum}_{K,j})$$
$$\text{StatusPosisi}_{K,j} = \begin{cases} \text{'KURANG'} & \text{jika } \text{Selisih}_{K,j} < 0 \\ \text{'PAS'} & \text{jika } \text{Selisih}_{K,j} = 0 \\ \text{'SURPLUS'} & \text{jika } \text{Selisih}_{K,j} > 0 \end{cases}$$

**Indeks Ketersediaan Awak Kapal $K$ (%):**
$$\text{IndeksKetersediaan}_K = \begin{cases} 100 & \text{jika } \sum_j \text{Minimum}_{K,j} = 0 \\ \text{round}\!\left(\dfrac{\sum_j \text{TerisiEfektif}_{K,j}}{\sum_j \text{Minimum}_{K,j}} \times 100,\; 1\right) & \text{lainnya} \end{cases}$$

**Status Formasi Kapal $K$:**
- `'KURANG_AWAK'` jika ada minimal 1 posisi berstatus `'KURANG'`.
- `'SURPLUS'` jika tidak ada posisi `'KURANG'` dan total `surplus > 0`.
- `'PAS_LAIK'` jika seluruh posisi berstatus `'PAS'` (`kurang === 0 && surplus === 0`).
*(Catatan kompatibilitas: `isLaikOperasi = (defisitPosisi.length === 0)` sehingga kapal `PAS_LAIK` dan `SURPLUS` sama-sama dianggap memenuhi syarat minimum operasi `LAIK_OPERASI`, namun tetap menampilkan badge detil `Pas` vs `Surplus (+N)`).*

**Indeks Ketersediaan Nasional & Rekap per Jabatan (di `SijilService.js → sijil_getPapanArmada`):**
- Mengembalikan tambahan:
  - `metrics.indeksKetersediaanNasional` (`(Σ TerisiEfektif seluruh kapal / Σ Minimum seluruh kapal) × 100`)
  - `metrics.kapalPas`, `metrics.kapalSurplus`, `metrics.kapalKurang`, `metrics.totalSurplusKursi`
  - `rekapPerJabatan[]`: `{ posSijil, label, totalKebutuhan, totalTerisi, selisihNetto, totalKurang, totalSurplus, statusPosisi }` — menjawab langsung kasus seperti *"juru mudi kurang 16 orang"* sekaligus menunjukkan jabatan mana yang pas atau surplus!

### 5.2 Modul TNA & Impor Sertifikat (`services/KompetensiService.js`)
1. **`kom_getTnaSummary(token, filter)`**
   - **Filter:** `{ rumpun, kelasKapal, kapalId, kategoriPelatihan, statusAktif: 'AKTIF', horizonHari }` (default `horizonHari` dari `Opsi.CERT_THRESHOLDS.WARN_DAYS` = `90`).
   - **Logika Bisnis:**
     - Petakan seluruh awak `AKTIF` (`Master_Awak`) dengan daftar sertifikat wajib berdasarkan `KelompokJabatan` (`Master_Standar_Pelatihan` berstatus `Wajib = true` & `IsActive = true`) dan penempatan kapal terkini (`TX_Penugasan_Kapal`).
     - Untuk tiap awak × standar wajib, evaluasi status: `BERLAKU`, `SEGERA_HABIS` (≤ `horizonHari`), `KEDALUWARSA` (< 0), `BELUM_ADA`.
     - Agregasikan menjadi:
       - `kpi`: `{ totalAwakAktif, awakSiapPenuh, awakButuhDiklat, totalGapSertifikat, persenKesiapanKompetensi }`
       - `matriksKebutuhan[]`: per `KodePelatihan` → `{ kodePelatihan, namaPelatihan, dasarRegulasi, totalWajib, berlaku, segeraHabis, kedaluwarsa, belumAda, totalKebutuhanDiklat, prioritas, daftarAwak[] }`
       - `breakdownKelas[]`: kebutuhan diklat per `KELAS_I`..`KELAS_V`.
2. **`kom_importSertifikatBatch(token, { rows, sourceFileName })`**
   - **RBAC:** `SUPERADMIN`, `KADIV`, `STAF` (`DIVISI_ID.AWAK`).
   - Mencocokkan awak berdasar urutan prioritas: `PegawaiID` → `NIP` (18 digit bersih) → `Nama` kanonik (`sanitizeNamaPersonel`).
   - Menulis baris baru ke `TX_Pelatihan_Awak` dalam 1 batch `Range.setValues()` (menandai sertifikat lama untuk kombinasi `(PegawaiID, KodePelatihan)` yang sama sebagai `SUPERSEDED` bila tanggal terbit baru lebih mutakhir).
3. **`kom_saveStandar(token, payload)`** *(diperkuat)*
   - Mendukung input `DasarRegulasi`, `PenyelenggaraResmi`, `MasaBerlakuBulan`, `IsActive`, serta tombol impor massal standar dari CSV/XLSX resmi.

### 5.3 Impor Massal PJLP (`services/DirektoriService.js`)
- **`dir_importPjlpBatch(token, { rows, autoSyncSikap, sourceFileName })`**
  - **RBAC:** `SUPERADMIN`, `KADIV`, `STAF` (`DIVISI_ID.AWAK`).
  - Validasi khusus `PJLP`: **NIP tidak wajib** (jika kosong simpan `'-'`/`''`), Nama wajib disanitasi huruf kapital (`sanitizeNamaPersonel`), `KategoriKepegawaian` otomatis diset `'PJLP'`, mendukung jabatan `Juru Masak (Koki)`, `Juru Minyak (Oiler)`, `Kelasi`, `Juru Mudi`, dll., serta opsional `UkuranBaju` & `UkuranSepatu`.
  - Setelah batch write ke `Master_Awak`, panggil `_pushAwakBatchToSikap()` (jika terhubung) agar `RadarPOA_SIKAP_DB.Master_Pegawai_POA` langsung menerima data PJLP tersebut dengan penanda `SumberSinkronisasi = 'PUSH_NAKHODA'`.

### 5.4 Optimasi `KompetensiService.js`, `SijilService.js`, & `LaporanService.js` (`N-6`)
- Tambahkan chunked `CacheService` (kunci berversi `v{ver}:KOM_DASH` dan `v{ver}:SIJIL_PAPAN`, TTL 600 detik, otomatis di-invalidate oleh `bumpCacheVersion()` setiap mutasi sertifikat/penugasan/awak).
- Di `LaporanService.js → ringkasan_get()`: gunakan data hasil `_REQ_SHEET_OBJECTS_CACHE` sehingga seluruh metrik `ringkasan_get` selesai dalam `< 1,5 detik`.

---

## 6. Spesifikasi Frontend, UI/UX & Porting `NDPrint`

### 6.1 Visualisasi Indeks Ketersediaan & Kurang/Pas/Surplus
- **`html/views/Ringkasan.html` & `html/Script_Ringkasan.html`:**
  - Tambah kartu/strip KPI **Indeks Ketersediaan Awak**: menampilkan nilai persentase (mis. `86,4%`), sub-breakdown **`X Kapal Pas · Y Kapal Surplus · Z Kapal Kurang`**, dan grafik batang horizontal deviasi per posisi sijil (batang kiri oranye/merah untuk minus seperti `Juru Mudi -16`, garis tengah `0 = Pas`, batang kanan hijau/biru untuk posisi `Surplus +N`).
- **`html/views/Sijil.html` & `html/Script_Sijil.html`:**
  - Filter segmen baru di atas Papan Sijil: `Semua Kapal | Kurang Awak (-) | Pas (=) | Surplus (+)`.
  - Pada setiap kartu/baris kapal, tampilkan **Indeks Ketersediaan (%)** + pill status (`Kurang -3`, `Pas · Laik`, atau `Surplus +2`).

### 6.2 Sub-Tab TNA & Impor Sertifikat di `html/views/Kompetensi.html`
- Tambah tab navigasi internal di Kompetensi:
  1. `Tindak Lanjut & Revalidasi` (eksisting)
  2. `Training Need Analysis (TNA)` (baru)
  3. `Matriks Awak` (eksisting)
  4. `Standar Pelatihan Resmi` (baru — kelola `Master_Standar_Pelatihan` & dasar regulasi)
- Pada tab **TNA**:
  - Filter kelas kapal, rumpun, jenis sertifikat, dan horizon (`30 / 60 / 90 hari`).
  - Tabel **Rekap Kebutuhan Diklat** (Nama Sertifikat, Dasar Regulasi, Wajib, Berlaku, Kedaluwarsa, Segera Habis, Belum Ada, **Total Butuh Diklat**, Aksi `Lihat Daftar Nama` / `Ekspor Excel TNA`).
- Tambah tombol **"Impor Massal Sertifikat/BST (XLSX)"** di header Kompetensi (SheetJS preview + validasi pencocokan nama/NIP sebelum simpan).

### 6.3 Tombol Impor Massal PJLP di `html/views/Direktori.html`
- Tambah tombol `#btn-dir-import-pjlp` (`Impor Data PJLP`) + modal SheetJS `#modal-dir-import-pjlp` dengan unduhan template Excel PJLP.

### 6.4 Porting Engine Cetak Formal `NDPrint` (`html/Script_Print.html` & `html/views/Laporan.html`)
- Porting arsitektur `NDPrint` (Permen KP No. 13 Tahun 2025) dari `Radar-POA/html/Script_Print.html`.
- Sediakan **5 Pilihan Jenis Laporan Resmi** di `Laporan.html`:
  1. `ringkasanPengawakan`: Ikhtisar Eksekutif Pengawakan & Komposisi AKN (PNS, P3K, P3K Paruh Waktu, PJLP).
  2. `papanSijilIndeks`: Laporan Kelaikan Formasi Sijil & **Indeks Ketersediaan Awak (Kurang / Pas / Surplus)**.
  3. `rekapTna`: Laporan **Training Need Analysis (TNA)** untuk pengajuan diklat ke Pak Yamin / Bu Wita.
  4. `sertifikatKritis`: Daftar Tindak Lanjut Sertifikat Kedaluwarsa & Akan Habis.
  5. `logKegiatan`: Rekapitulasi Kegiatan Pembinaan & Pengawakan.
- Dukungan Save to PDF A4 bersih (`@media print` terisolasi di `#nd-print-root`) + ekspor XLSX.

---

## 7. Kontrak Integrasi Lintas Aplikasi

| Data di `Nakhoda` | Konsumsi di `Radar-POA` | Konsumsi di `SIKAP` |
|---|---|---|
| `indeksKetersediaanNasional`, `kapalPas`, `kapalSurplus`, `kapalKurang`, `rekapPerJabatan` | `AggregatorService.js` (`_aggIngestNakhoda`) & `RincianService.js` (`_rcAwak` & `_rcArmada`) menampilkan Indeks Ketersediaan dan potret Kurang/Pas/Surplus di Radar POA. | Tidak perlu duplikasi perhitungan di SIKAP. |
| `dir_importPjlpBatch()` | Total kategori `PJLP` otomatis terbaca saat Radar POA menarik `Master_Awak` / `TX_Pengawakan_AKN`. | `Master_Pegawai_POA` menerima sinkronisasi PJLP via `_pushAwakBatchToSikap()`. |
| **Aturan PII Ketat** | **Dilarang** mengirim `NIP`, `NomorIdentitas`, `UkuranBaju`, `UkuranSepatu` ke Radar POA (`RincianService` tetap memfilter kolom pribadi). | `NIP` (jika ada), `UkuranBaju`, `UkuranSepatu` tetap disinkronkan antara `Nakhoda` ↔ `SIKAP` untuk pengadaan seragam internal. |

---

## 8. Urutan Langkah Implementasi (*Step-by-Step Engineering Checklist*)

1. **Pure Logic & Unit Test (`pure/Sijil.js`, `tests/sijil.test.js`):**
   - Perbarui `evaluateSafeManning()` untuk `selisih`, `surplus`, `statusPosisi` (`KURANG`/`PAS`/`SURPLUS`), dan `indeksKetersediaan`.
2. **Data Layer & Cache (`data/SheetAccess.js`, `utils/Constants.js`, `data/SeedDemoAnon.js`):**
   - Tambah `_REQ_SHEET_OBJECTS_CACHE`, guard `NAKHODA_SEEDED_V1`, migrasi kolom `Master_Standar_Pelatihan`, baca threshold dari `Opsi`, serta buat `data/SeedDemoAnon.js`.
3. **Services (`services/SijilService.js`, `services/KompetensiService.js`, `services/DirektoriService.js`, `services/LaporanService.js`):**
   - Perbarui `sijil_getPapanArmada()` (Indeks Ketersediaan & rekap jabatan Kurang/Pas/Surplus).
   - Tambah `kom_getTnaSummary()`, `kom_importSertifikatBatch()`, cache chunked di `kom_getDashboard()`.
   - Tambah `dir_importPjlpBatch()`.
4. **Frontend & Cetak Formal (`html/Script_Print.html`, `html/views/{Ringkasan,Sijil,Kompetensi,Direktori,Laporan}.html`, `html/Script_*.html`):**
   - Implementasikan UI Indeks Ketersediaan, Tab TNA, Modal Impor PJLP & Sertifikat, editor Standar Resmi, dan engine cetak `NDPrint` Permen KP 13/2025.
5. **Audit Kualitas & QA (`lint_ui.js`, `tests/*.test.js`, `tests/verify_playwright.js`).**

---

## 9. Rencana Pengujian & Kriteria Penerimaan (*QA & UAT*)

### Perintah Verifikasi
```bash
cd /home/pinefeast/Projects/Nakhoda
node lint_ui.js
node --test tests/carry.test.js tests/sertifikat.test.js tests/sijil.test.js tests/kelas.test.js tests/kegiatan.test.js tests/sync_rules.test.js
node tests/verify_playwright.js
```

### Kasus Uji Wajib
1. **Validasi Rumus Indeks Ketersediaan (`tests/sijil.test.js`):**
   - Skenario A: Kebutuhan `Nakhoda: 1, Juru Mudi: 2`, Terisi `Nakhoda: 3 (+2 surplus), Juru Mudi: 0 (-2 kurang)` → `totalKebutuhan = 3`, `totalTerisiEfektif = 1 + 0 = 1`, `indeksKetersediaan = 33.3%` (bukan 100%!), `statusOperasi = 'KURANG_AWAK'`, `surplus = 2`, `kurang = 2`.
   - Skenario B: Semua posisi tepat sama (`terisi === minimum`) → `indeksKetersediaan = 100%`, status `'PAS_LAIK'`.
   - Skenario C: Tidak ada posisi kurang & ada posisi berlebih → `indeksKetersediaan = 100%`, status `'SURPLUS'`, `isLaikOperasi = true`.
2. **Agregasi TNA (`kom_getTnaSummary`):**
   - Awak memiliki sertifikat sisa 45 hari (dengan `WARN_DAYS = 90`) → masuk ke kolom `segeraHabis` & `totalKebutuhanDiklat`.
   - Ubah `WARN_DAYS` di `Opsi` jadi `30` → sertifikat sisa 45 hari keluar dari antrean TNA tanpa edit kode.
3. **Impor Batch PJLP & Sync ke SIKAP:**
   - Impor 30 data PJLP tanpa NIP → berhasil 100%, tidak gagal validasi 18 digit NIP, dan tercatat di `Master_Awak` + memicu push sync.
4. **Benchmark Performa & Cetak PDF:**
   - Panggilan berulang `kom_getDashboard` dan `sijil_getPapanArmada` pada warm cache selesai dalam `< 500ms`.
   - Cetak PDF A4 dari 5 jenis laporan `NDPrint` terender bersih tanpa token enum mentah.

---

## 10. Risiko, Pitfall Google Apps Script, & Strategi Rollback

| Risiko / Pitfall | Mitigasi Teknis |
|---|---|
| **Cache Stale Setelah Mutasi atau Impor Massal** | Setiap mutasi (`dir_save`, `dir_importPjlpBatch`, `kom_saveSertifikat`, `kom_importSertifikatBatch`, `sijil_naik`, `sijil_turun`) wajib memanggil `_invalidateReqSheetCache()` dan `bumpCacheVersion()` di dalam `withLock()`. |
| **Batas 100 KB per Kunci `CacheService`** | Gunakan helper chunked cache yang sudah ada di Nakhoda (`ARCHITECTURE.md §1`: memecah payload JSON besar menjadi beberapa chunk `v{ver}:key_0..n`). |
| **Timeout 6 Menit saat Impor Massal + Push Sync ke SIKAP** | Batasi batch impor maksimal 300 baris per request dan lakukan *single bulk push* ke `RadarPOA_SIKAP_DB` memakai `Range.setValues()`, bukan memanggil `_pushAwakToSikap()` satu per satu di dalam loop! |
| **Strategi Rollback** | Perubahan di `evaluateSafeManning()` hanya menambah properti baru tanpa menghapus properti lama (`totalKebutuhan`, `totalTerisi`, `isLaikOperasi`, `posisiRincian`), sehingga pemanggil lama tetap kompatibel 100%. |
