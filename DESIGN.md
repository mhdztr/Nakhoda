# DESIGN.md — Panduan Desain & Antarmuka: Nakhoda (v2: Warm Modern Maritime Ledger)
**Naungan Awak Kapal Armada — Timja Pengawakan, Dit. POA, Ditjen PSDKP, KKP RI**

> Sistem desain v2 ini merombak pendekatan sebelumnya yang terlalu kaku dan bernuansa *developer console* menjadi antarmuka **Warm Modern Maritime Ledger**: tetap mempertahankan *color scheme* khas **Oranye Keselamatan (`#D9480F`) + kanvas netral cerah**, tetapi jauh lebih manis (*sweet*), hangat, kontras jelas, manusiawi, mudah digunakan, dan tetap berwibawa untuk operasional Timja Pengawakan dan pimpinan Dit. POA.

---

## 1. Filosofi Desain: Sweet, Jelas, & Profesional

Nakhoda digunakan setiap hari oleh staf Timja Pengawakan (memantau 396+ awak, sertifikat BST/STCW-F, dan Papan Sijil armada) serta dibaca pimpinan dalam sekali lihat. Karena itu:

1. **Hangat & Manis, Bukan Terminal Kaku:** Menghapus penggunaan font monospace yang berlebihan pada KPI, tanggal, dan avatar. Tipografi beralih ke **Plus Jakarta Sans** yang humanis dan bersih dengan angka tabular presisi (`tabular-nums`).
2. **Menu & Aksi Langsung Terlihat:** Sidebar navigasi kiri berdiri di atas permukaan **putih bersih (`#FFFFFF`)** dengan pemisah & bayangan halus di atas kanvas hangat (`#F6F6F4`), item aktif memakai pil oranye lembut (`#FFF1EB`) dengan ikon oranye (`#D9480F`). Tombol aksi sudut kartu dan baris tabel tampil nyata dan mengundang klik, bukan teks abu polos.
3. **Semua Detail & Form Berbentuk Centered Pop-Up Modal (Tanpa Right-Side Drawer):** Seluruh rincian awak, rincian Papan Sijil kapal, matriks kompetensi, dan rincian kegiatan dibuka sebagai **Pop-Up Modal terpusat yang lega (720–840px)** di atas backdrop kontras gelap (`rgba(15, 20, 28, 0.54)`), bukan lembar samping kanan 480px yang sempit dan menyatu dengan tepi layar.
4. **Satu Warna Khas yang Hangat:** **Oranye Keselamatan (`#D9480F`)** — warna pelampung, sekoci, dan keselamatan maritim — menjadi jangkar identitas pada tombol aksi utama (CTA), menu aktif, indikator tab, dan visualisasi data utama.
5. **Bahasa Kerja Bahasa Indonesia Baku & Natural:** Menghindari jargon Inggris kaku (`Recalculate`, `Executive Report`, `Admin & System`, `User & Access`, `Audit Log`, `See more`, atau enum mentah seperti `P3K_PARUH_WAKTU`).

---

## 2. Token Warna (`html/Style.html`)

| Token | Nilai | Peran |
|---|---|---|
| `--ground` | `#F6F6F4` | Kanvas halaman hangat lembut (*soft stone paper*) |
| `--surface` | `#FFFFFF` | Sidebar navigasi, kartu konten, tabel, dan pop-up modal |
| `--surface-subtle` | `#FAFAF8` | Header tabel, area footer modal, dan info tile lembut |
| `--raised` | `#EFEFEA` | Sumur kontrol, hover tombol sekunder, track bar latar |
| `--active` | `#FFF1EB` | Latar pil menu navigasi aktif & sorotan lembut oranye |
| `--border` | `rgba(22, 27, 34, 0.08)` | Garis tepi kartu & pemisah halus |
| `--rule` | `rgba(22, 27, 34, 0.055)` | Garis pemisah baris tabel |
| `--control` | `#D5D8DD` | Garis tepi input, select, dan tombol sekunder |
| `--text` | `#161B22` | Teks utama, judul, dan angka KPI (charcoal hangat) |
| `--ink-secondary` | `#343D48` | Sub-teks penting, label form |
| `--muted` | `#5E6670` | Keterangan sekunder, meta, header tabel |
| `--faint` | `#7A838E` | Placeholder & teks bantu ringan |
| `--primary` | `#D9480F` | **Tombol aksi utama (Primary CTA)** — Oranye Keselamatan |
| `--primary-hover` | `#BD3D0A` | State hover tombol utama |
| `--accent` | `#D9480F` | Warna data utama, ikon aktif, tab aktif |
| `--accent-ink` | `#B53A06` | Teks aksen berdaya kontras tinggi (≥ 5.9:1) |
| `--accent-soft` | `#FFF1EB` | Latar sorotan hangat (menu aktif, badge, callout) |
| `--accent-border` | `#FCD5C5` | Tepi lembut untuk elemen bertema oranye |
| `--positive` | `#18794E` | Status baik / terpenuhi / laik |
| `--negative` | `#C4242A` | Status kritis / kedaluwarsa / kurang awak |
| `--warning` | `#9A6700` | Peringatan segera habis / perlu verifikasi |
| `--pill-positive-bg / ink` | `#E6F7EE` / `#115C3A` | Pill status positif |
| `--pill-negative-bg / ink` | `#FEECEB` / `#9E1C20` | Pill status negatif |
| `--pill-warning-bg / ink` | `#FEF3C7` / `#7C4D00` | Pill status peringatan |
| `--pill-neutral-bg / ink` | `#F1F2F4` / `#47505A` | Pill status netral |
| `--backdrop` | `rgba(15, 20, 28, 0.54)` | Scrim gelap kontras tinggi untuk semua Pop-Up Modal |

---

## 3. Tipografi & Angka Tabular

- **Font Utama:** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`), fallback `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`.
- **Font Monospace:** `JetBrains Mono` — **dibatasi ketat hanya untuk ID teknis sejati**: `NIP` 18 digit, `Nomor Sertifikat`, `RowID`, `Kode Pelatihan`, dan kode `KapalID`.
  - **Dilarang** memakai monospace pada angka KPI, tanggal, jumlah peserta, badge hitungan, atau avatar.
- **Angka Tabular (`tabular-nums`):** Wajib aktif pada seluruh angka KPI, kolom tabel numerik, tanggal, dan persentase agar sejajar presisi.
- **Kapitalisasi Kalimat:** Tanpa `text-transform: uppercase` berlebihan pada label umum.

---

## 4. Geometri, Elevasi & Sistem Kontrol 3-Tier

### 4.1 Skala Kontrol 3-Tier (Aturan Keras `AGENTS.md` & `lint_ui.js`)

| Tier | Tinggi | Padding X | Font | Penggunaan |
|---|---|---|---|---|
| **LG** | `40px` (`--ctl-h-lg`) | `14px` | `14px` | Input & tombol login, tombol simpan utama |
| **MD** | `32px` (`--ctl-h-md`) | `12px` | `13px` | Toolbar filter, pencarian, tombol header, form modal |
| **SM** | `26px` (`--ctl-h-sm`) | `10px` | `12px` | Aksi baris tabel (`Detail`, `Revisi`, `Anulir`, `Turunkan`) |

> **Larangan Keras:** Dilarang menggunakan inline `style="height: ..."` pada `<button>`, `<input>`, maupun `<select>`.

### 4.2 Radius & Bayangan Lembut

| Elemen | Radius | Elevasi |
|---|---|---|
| **Kartu & Panel KPI** | `14px` (`--radius-card`) | `0 1px 2px rgba(16, 24, 40, 0.04), 0 1px 3px rgba(16, 24, 40, 0.025)` |
| **Pop-Up Modal** | `16px` (`--radius-modal`) | `0 24px 48px -12px rgba(16, 24, 40, 0.24), 0 0 0 1px rgba(16, 24, 40, 0.06)` |
| **Tombol & Input** | `8px` (`--radius-control`) | Halus pada hover (`translateY(-1px)` untuk tombol utama) |
| **Item Nav Sidebar** | `10px` | Pil hangat `#FFF1EB` pada item aktif |
| **Status Tag & Chip** | `5px` (`--radius-chip`) | Tag persegi-halus bersih tanpa titik (*no pill, no dot*) |
| **Avatar Personil** | `50%` (lingkaran) | Warna pastel lembut unik per personil (`Format.avatarBg`) |

---

## 5. Arsitektur Shell & Pop-Up Modal

### 5.1 Sidebar Navigasi Kontras Tinggi (`252px`)
- Permukaan `#FFFFFF` dengan border kanan tegas dan shadow halus agar batas menu langsung dikenali.
- Label menu 100% Bahasa Indonesia baku & ramah: `Ringkasan`, `Komposisi AKN`, `Direktori Awak`, `Kompetensi & BST`, `Papan Sijil Kapal`, `Log Kegiatan`, `Laporan Pimpinan`, serta grup `Pengelolaan` (`Pengguna & Akses`, `Riwayat Aktivitas`).
- Di mobile (`≤ 768px`), melipat ke topbar putih 52px dengan tombol `Menu` yang kontras.

### 5.2 Kebijakan Centered Pop-Up Modal (Pengganti Right-Side Drawer)
- **Tidak ada lagi right-side drawer (slide-over 480px).**
- Seluruh 4 tampilan detail (`Detail Personil Awak`, `Detail Papan Sijil Kapal`, `Matriks Kompetensi Personil`, `Detail Agenda Kegiatan`) serta seluruh form input/revisi/anulir tampil sebagai **Centered Pop-Up Modal** (`max-width: 740px–840px` untuk detail, `560px–680px` untuk form, `440px` untuk konfirmasi).
- Backdrop gelap kontras (`rgba(15, 20, 28, 0.54)`), tombol tutup bulat yang jelas, tab bergaya *pill segmented* di dalam modal, dan footer tindakan yang menonjol.
- Tetap mematuhi **Prinsip Anti-Gabruk** (tiap sub-modul punya modal dan alur submit independen).

---

## 6. Kartu KPI & Daftar Komponen Kunci

- **Judul Layar Menonjol & Minim Subtext:** Setiap layar mengandalkan `h1` (`28px / 700`) dengan garis aksen oranye tipis di bawahnya tanpa paragraf penjelasan berulang di bawah judul maupun kartu.
- **Kartu KPI dengan Ikon Besar Pudar di Kanan:** Grid 4 kolom dengan jarak `14px`, radius `14px`, angka `Plus Jakarta Sans` Bold `26–30px`, serta ikon besar (`68px`) di sisi kanan dengan efek *mask fade* lembut (tanpa kotak ikon pojok).
- **Tanpa Pill + Dot & Tanpa Badge Merek:** Tag status memakai tag persegi-halus (`5px` radius) tanpa titik dekoratif; merek `Nakhoda` tampil bersih tanpa lencana `Dit. POA` di sampingnya.
- **Tombol Aksi Sudut Kartu:** Memakai gaya `.btn-card-action` (outline lembut + teks kontras + ikon panah kanan) sehingga pengguna langsung sadar tombol dapat diklik.
- **Papan Sijil 2D:** Sel deviasi beradius `8px`, warna menanjak ke negatif (`0` netral, `-1` merah muda lembut, `≤ -2` merah pekat tegas), hover baris mengundang klik menuju Pop-Up Detail Kapal 2-kolom.
- **Zero-Emoji & Bebas Speedometer:** Diperiksa otomatis oleh `node lint_ui.js`.

---

## 7. Daftar Periksa Penerimaan Desain

- [ ] Seluruh kontrol mematuhi skala 3-tier (`40px / 32px / 26px`) tanpa inline `height`.
- [ ] `node lint_ui.js` bersih (`0 errors`).
- [ ] Tidak ada right-side drawer tersisa; seluruh 4 detail view tampil sebagai Centered Pop-Up Modal berkontras tinggi.
- [ ] Sidebar putih berkontras tinggi dengan item aktif oranye lembut, mudah dikenali di desktop maupun mobile.
- [ ] Tipografi `Plus Jakarta Sans` aktif; monospace hanya untuk NIP/ID/kode sertifikat.
- [ ] Seluruh label menu & antarmuka berbahasa Indonesia yang ramah, natural, dan profesional.
