/**
 * docs/manual/content/sections.js
 * Naskah Buku Panduan Pengguna Nakhoda (Versi 1.0, 2026)
 * Timja Pengawakan Armada Pengawasan, Direktorat Pemantauan dan Operasi Armada
 */

function fig(id, num, caption, imgFile, frameClass = '') {
  const cls = frameClass ? `shot ${frameClass}` : 'shot';
  return `
    <div class="figure-block" id="${id}">
      <span class="pdf-anchor">@@ANCHOR:${id}@@</span>
      <img class="${cls}" src="{{IMG:${imgFile}}}" alt="${caption}">
      <div class="caption"><span class="cap-label">Gambar ${num}.</span> ${caption}</div>
    </div>
  `;
}

function tbl(id, num, caption, headers, rows) {
  const ths = headers.map((h) => `<th>${h}</th>`).join('');
  const trs = rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
    .join('');
  return `
    <div class="table-block" id="${id}">
      <span class="pdf-anchor">@@ANCHOR:${id}@@</span>
      <div class="table-caption"><span class="cap-label">Tabel ${num}.</span> ${caption}</div>
      <table class="doc-table">
        <thead><tr>${ths}</tr></thead>
        <tbody>${trs}</tbody>
      </table>
    </div>
  `;
}

function ch(id, roman, title, isFirst = false) {
  return `
    <h2 class="chapter-title ${isFirst ? '' : 'page-break'}" id="${id}">
      <span class="pdf-anchor">@@ANCHOR:${id}@@</span>
      <span class="ch-num">${roman}.</span>${title}
    </h2>
  `;
}

function sub(id, code, title) {
  return `
    <h3 id="${id}">
      <span class="pdf-anchor">@@ANCHOR:${id}@@</span>
      <span class="sub-num">${code}</span>${title}
    </h3>
  `;
}

const TOC_ITEMS = [
  { id: 'ch-1', level: 1, code: 'I.', label: 'Pendahuluan' },
  { id: 'sub-1-1', level: 2, code: '1.1', label: 'Untuk Apa Nakhoda Dipakai' },
  { id: 'sub-1-2', level: 2, code: '1.2', label: 'Kaitannya dengan PATRA dan Radar POA' },
  { id: 'sub-1-3', level: 2, code: '1.3', label: 'Pembagian Peran dan Hak Akses' },

  { id: 'ch-2', level: 1, code: 'II.', label: 'Login dan Navigasi Dasar' },
  { id: 'sub-2-1', level: 2, code: '2.1', label: 'Cara Masuk dan Daftar Akun Baru' },
  { id: 'sub-2-2', level: 2, code: '2.2', label: 'Menu Samping dan Cara Isi Tanggal' },

  { id: 'ch-3', level: 1, code: 'III.', label: 'Halaman Ringkasan' },
  { id: 'sub-3-1', level: 2, code: '3.1', label: 'Cara Membaca Empat Angka Utama' },
  { id: 'sub-3-2', level: 2, code: '3.2', label: 'Mengecek Kapal Kurang Awak dan Sertifikat Mendesak' },

  { id: 'ch-4', level: 1, code: 'IV.', label: 'Komposisi Awak Kapal Negara (AKN)' },
  { id: 'sub-4-1', level: 2, code: '4.1', label: 'Cara Hitung Snapshot Total dan Empat Kategori Baku' },
  { id: 'sub-4-2', level: 2, code: '4.2', label: 'Memilih Periode dan Memperbarui Angka Rekap' },
  { id: 'sub-4-3', level: 2, code: '4.3', label: 'Postur Jabatan, Grafik Tren, dan Riwayat Periode' },

  { id: 'ch-5', level: 1, code: 'V.', label: 'Direktori Awak Kapal' },
  { id: 'sub-5-1', level: 2, code: '5.1', label: 'Mencari Awak dan Memakai Filter Verifikasi' },
  { id: 'sub-5-2', level: 2, code: '5.2', label: 'Menambah dan Mengedit Data Awak (Aturan Nama dan NIP)' },
  { id: 'sub-5-3', level: 2, code: '5.3', label: 'Detail Awak, Ubah Kategori Massal, dan Sinkronisasi PATRA' },

  { id: 'ch-6', level: 1, code: 'VI.', label: 'Kompetensi dan Sertifikat BST' },
  { id: 'sub-6-1', level: 2, code: '6.1', label: 'Kewajiban BST dan Empat Status Masa Berlaku' },
  { id: 'sub-6-2', level: 2, code: '6.2', label: 'Mencatat Sertifikat Baru dan Revalidasi' },
  { id: 'sub-6-3', level: 2, code: '6.3', label: 'Mengecek Matriks Kepatuhan Personil' },

  { id: 'ch-7', level: 1, code: 'VII.', label: 'Papan Sijil Kapal' },
  { id: 'sub-7-1', level: 2, code: '7.1', label: 'Membaca Matriks 10 Pos Jabatan dan Kode Deviasi' },
  { id: 'sub-7-2', level: 2, code: '7.2', label: 'Menempatkan Awak Naik dan Menurunkan Awak dari Kapal' },

  { id: 'ch-8', level: 1, code: 'VIII.', label: 'Log Kegiatan dan Pembinaan' },
  { id: 'sub-8-1', level: 2, code: '8.1', label: 'Mencatat Kegiatan dan Unggah Bukti ke Drive' },
  { id: 'sub-8-2', level: 2, code: '8.2', label: 'Tampilan Linimasa dan Cara Menganulir Catatan' },

  { id: 'ch-9', level: 1, code: 'IX.', label: 'Laporan Pimpinan dan Ekspor CSV' },
  { id: 'sub-9-1', level: 2, code: '9.1', label: 'Empat Bentuk Naskah Sesuai Permen KP No. 13 Tahun 2025' },
  { id: 'sub-9-2', level: 2, code: '9.2', label: 'Pengaturan Cetak, TTE SRIKANDI, dan Unduh CSV' },

  { id: 'ch-10', level: 1, code: 'X.', label: 'Menu Pengelolaan (Admin)' },
  { id: 'sub-10-1', level: 2, code: '10.1', label: 'Menyetujui Pendaftaran Akun dan Reset Sandi' },
  { id: 'sub-10-2', level: 2, code: '10.2', label: 'Mengecek Riwayat Aktivitas' },

  { id: 'ch-11', level: 1, code: 'XI.', label: 'Kendala yang Sering Terjadi dan Kontak' },
  { id: 'sub-11-1', level: 2, code: '11.1', label: 'Solusi Cepat Masalah Harian' },
  { id: 'sub-11-2', level: 2, code: '11.2', label: 'Kontak Pengelola' }
];

const TABLE_ITEMS = [
  { id: 'tbl-1', code: 'Tabel 1', label: 'Pembagian peran pengguna dan hak akses di Nakhoda' },
  { id: 'tbl-2', code: 'Tabel 2', label: 'Empat kategori kepegawaian baku dan dua lingkup hitung AKN' },
  { id: 'tbl-3', code: 'Tabel 3', label: 'Aturan pengisian formulir profil awak kapal' },
  { id: 'tbl-4', code: 'Tabel 4', label: 'Arti empat status masa berlaku sertifikat' },
  { id: 'tbl-5', code: 'Tabel 5', label: 'Arti angka deviasi Safe Manning pada Papan Sijil Kapal' },
  { id: 'tbl-6', code: 'Tabel 6', label: 'Empat bentuk naskah laporan sesuai Permen KP No. 13 Tahun 2025' },
  { id: 'tbl-7', code: 'Tabel 7', label: 'Daftar kendala yang sering ditemui dan cara mengatasinya' }
];

const FIGURE_ITEMS = [
  { id: 'fig-1', code: 'Gambar 1', label: 'Halaman login Nakhoda' },
  { id: 'fig-2', code: 'Gambar 2', label: 'Formulir pendaftaran akun staf baru' },
  { id: 'fig-3', code: 'Gambar 3', label: 'Halaman Ringkasan setelah masuk ke aplikasi' },
  { id: 'fig-4', code: 'Gambar 4', label: 'Halaman Komposisi AKN dan matriks empat kategori kepegawaian' },
  { id: 'fig-5', code: 'Gambar 5', label: 'Postur kekuatan per jabatan, grafik tren 12 periode, dan riwayat periode' },
  { id: 'fig-6', code: 'Gambar 6', label: 'Halaman Direktori Awak Kapal Armada' },
  { id: 'fig-7', code: 'Gambar 7', label: 'Formulir Tambah Personil Baru' },
  { id: 'fig-8', code: 'Gambar 8', label: 'Panel Detail Personil di sisi kanan layar' },
  { id: 'fig-9', code: 'Gambar 9', label: 'Jendela Ubah Kategori Massal' },
  { id: 'fig-10', code: 'Gambar 10', label: 'Halaman Kompetensi pada tab Prioritas Revalidasi' },
  { id: 'fig-11', code: 'Gambar 11', label: 'Formulir Catat Sertifikat' },
  { id: 'fig-12', code: 'Gambar 12', label: 'Tab Matriks Kepatuhan Personil' },
  { id: 'fig-13', code: 'Gambar 13', label: 'Papan Sijil Kapal untuk sepuluh pos jabatan' },
  { id: 'fig-14', code: 'Gambar 14', label: 'Panel Detail Kapal beserta daftar awak bertugas dan Surat Tugas' },
  { id: 'fig-15', code: 'Gambar 15', label: 'Formulir penempatan personil ke kapal' },
  { id: 'fig-16', code: 'Gambar 16', label: 'Halaman Log Kegiatan pada tampilan daftar' },
  { id: 'fig-17', code: 'Gambar 17', label: 'Formulir Catat Agenda Kegiatan Baru' },
  { id: 'fig-18', code: 'Gambar 18', label: 'Pratinjau Laporan Pimpinan format Nota Dinas' },
  { id: 'fig-19', code: 'Gambar 19', label: 'Jendela Pengaturan Cetak Naskah Dinas' },
  { id: 'fig-20', code: 'Gambar 20', label: 'Pratinjau halaman Lampiran A sampai D' },
  { id: 'fig-21', code: 'Gambar 21', label: 'Halaman Pengguna dan Antrean Persetujuan Akun Baru' },
  { id: 'fig-22', code: 'Gambar 22', label: 'Tab Riwayat Aktivitas' }
];

function buildBodyHtml() {
  return `
    ${ch('ch-1', 'I', 'Pendahuluan', true)}

    ${sub('sub-1-1', '1.1', 'Untuk Apa Nakhoda Dipakai')}
    <p>
      Nakhoda adalah aplikasi yang dipakai sehari-hari oleh Timja Pengawakan Armada Pengawasan di Direktorat Pemantauan dan Operasi Armada (Dit. POA), Ditjen PSDKP. Sebelumnya, daftar awak kapal, masa berlaku sertifikat BST, dan susunan awak per kapal sering tersebar di banyak file Excel yang berbeda versi. Nakhoda mengumpulkan pekerjaan itu di satu tempat supaya angkanya sama ketika diminta pimpinan.
    </p>
    <p>
      Di dalam aplikasi ini ada enam pekerjaan utama yang dipisahkan ke menu masing-masing: melihat jumlah kekuatan awak (Komposisi AKN), mengelola data perorangan awak (Direktori Awak), memantau sertifikat keselamatan laut (Kompetensi &amp; BST), mengatur siapa bertugas di kapal mana (Papan Sijil Kapal), mencatat agenda diklat (Log Kegiatan), dan mencetak laporan dinas (Laporan Pimpinan).
    </p>
    <p>
      Kalau Anda baru pertama kali memakai Nakhoda, cukup baca Bab II dulu untuk masuk dan mengenal menu. Setelah itu, langsung buka bab yang sesuai dengan tugas yang sedang dikerjakan.
    </p>

    ${sub('sub-1-2', '1.2', 'Kaitannya dengan PATRA dan Radar POA')}
    <p>
      Di Dit. POA ada tiga aplikasi yang berjalan berdampingan. Pembagiannya sederhana saja: Nakhoda dipegang Timja Pengawakan Armada Pengawasan untuk urusan awak kapal di lapangan, PATRA (SIKAP) dipegang Subbag Tata Usaha untuk administrasi kepegawaian dan BMN, sedangkan Radar POA dipakai pimpinan untuk melihat ringkasan dari semua tim kerja.
    </p>
    <p>
      Setiap kali Anda menambah awak baru, mengubah profil awak, menempatkan awak di kapal, atau merekam sertifikat BST di Nakhoda, sistem otomatis mengirim pembaruan ke basis data PATRA dengan status <code>DISPARITAS_NAKHODA</code>. Tujuannya agar Subbag TU langsung mendapat notifikasi untuk mengecek dan menyesuaikan arsip kepegawaian tanpa perlu kirim pesan manual satu per satu.
    </p>

    ${sub('sub-1-3', '1.3', 'Pembagian Peran dan Hak Akses')}
    <p>
      Tidak semua akun bisa mengubah data. Hak akses dibagi menjadi tiga peran supaya data induk awak dan papan sijil tidak terubah secara tidak sengaja.
    </p>

    ${tbl(
      'tbl-1',
      '1',
      'Pembagian peran pengguna dan hak akses di Nakhoda',
      ['Peran', 'Pengguna', 'Yang Bisa Dilakukan'],
      [
        [
          '<code>SUPERADMIN</code> / <code>ADMIN</code>',
          'Pengelola sistem dan koordinator Timja Pengawakan Armada Pengawasan',
          'Semua menu terbuka: input dan edit data, anulir catatan, cetak laporan, menyetujui akun staf baru, reset sandi, dan membuka Riwayat Aktivitas.'
        ],
        [
          '<code>OPERATOR</code>',
          'Staf pelaksana pengawakan',
          'Input dan edit Direktori Awak, catat sertifikat BST/STCW-F, tempatkan awak naik/turun kapal, catat Log Kegiatan, serta cetak laporan.'
        ],
        [
          '<code>VIEWER</code>',
          'Pimpinan atau unit lain yang hanya memantau',
          'Melihat seluruh data dan mencetak laporan, tanpa tombol tambah, edit, atau hapus.'
        ]
      ]
    )}

    ${ch('ch-2', 'II', 'Login dan Navigasi Dasar')}

    ${sub('sub-2-1', '2.1', 'Cara Masuk dan Daftar Akun Baru')}
    <p>
      Buka alamat Nakhoda lewat Chrome atau Edge. Di sebelah kiri tampil foto barisan awak kapal pengawas, dan di sebelah kanan ada kotak login.
    </p>

    ${fig('fig-1', '1', 'Halaman login Nakhoda', '01_login.png')}

    <p>Kalau sudah punya akun aktif, langsung masuk dengan cara berikut:</p>
    <ol class="step-list">
      <li>Ketik <strong>Email atau NIP</strong> 18 digit Anda pada kolom pertama.</li>
      <li>Masukkan <strong>Password</strong>. Jika ragu salah ketik, klik ikon mata di ujung kanan kolom.</li>
      <li>Klik <strong>Masuk</strong>. Kalau nanti sesi login habis di tengah-tengah mengisi formulir, akan muncul jendela login kecil. Masuk ulang lewat jendela itu supaya ketikan formulir Anda tidak hilang.</li>
    </ol>

    <p>Kalau belum punya akun, daftar dulu lewat tombol di halaman login:</p>
    <ol class="step-list">
      <li>Klik tautan <strong>Daftar akun staf</strong> di bawah tombol Masuk.</li>
      <li>Isi nama lengkap, email aktif, NIP, dan buat kata sandi baru, lalu kirim permintaan kode OTP.</li>
      <li>Cek kotak masuk email Anda, salin kode 6 digit yang masuk, lalu tempel di layar <strong>Verifikasi kode keamanan</strong>.</li>
      <li>Setelah kode cocok, akun belum langsung bisa dipakai karena harus disetujui dulu oleh Admin Timja Pengawakan Armada Pengawasan.</li>
    </ol>

    ${fig('fig-2', '2', 'Formulir pendaftaran akun staf baru', '02_register.png')}

    ${sub('sub-2-2', '2.2', 'Menu Samping dan Cara Isi Tanggal')}
    <p>
      Begitu masuk, semua menu ada di bilah kiri. Tujuh menu teratas adalah pekerjaan operasional harian. Dua menu di bawahnya (<strong>Pengguna &amp; Akses</strong> dan <strong>Riwayat Aktivitas</strong>) hanya muncul jika akun Anda berstatus Admin. Di pojok kiri bawah ada nama Anda, tombol tanda tanya (<code>?</code>) untuk memutar ulang tur singkat, dan tombol keluar.
    </p>
    <p>
      Bila ada angka kecil di samping nama menu <strong>Kompetensi &amp; BST</strong>, <strong>Papan Sijil Kapal</strong>, atau <strong>Pengguna &amp; Akses</strong>, itu jumlah pekerjaan yang sedang perlu ditangani (sertifikat mendekati habis, kapal kurang awak, atau pendaftar baru yang belum disetujui).
    </p>

    <div class="note-box">
      <strong>Catatan soal kolom tanggal:</strong> Semua kolom tanggal di Nakhoda memang sengaja dikunci dari ketikan keyboard supaya format tanggalnya tidak pernah salah ketik. Klik langsung ikon kalender di sisi kanan kolom untuk memilih tahun, bulan, dan tanggalnya.
    </div>

    ${ch('ch-3', 'III', 'Halaman Ringkasan')}

    ${sub('sub-3-1', '3.1', 'Cara Membaca Empat Angka Utama')}
    <p>
      Halaman <strong>Ringkasan</strong> adalah layar pertama yang muncul setelah login. Bagian paling atas berisi empat angka utama yang dihitung otomatis dari data terbaru di semua modul.
    </p>

    ${fig('fig-3', '3', 'Halaman Ringkasan setelah masuk ke aplikasi', '03_ringkasan.png')}

    <p>
      Kartu pertama menunjukkan total awak kapal negara di seluruh PSDKP beserta porsi Dit. POA dan perubahan dari periode sebelumnya. Kartu kedua memperlihatkan persentase awak yang sertifikat wajibnya sudah lengkap dan masih berlaku. Kartu ketiga menghitung berapa sertifikat yang sudah lewat masa berlaku atau akan habis dalam 90 hari ke depan. Kartu keempat membandingkan jumlah kapal yang awaknya cukup dengan total seluruh kapal pengawas.
    </p>

    ${sub('sub-3-2', '3.2', 'Mengecek Kapal Kurang Awak dan Sertifikat Mendesak')}
    <p>
      Di bawah judul halaman tertulis satu kalimat ringkas yang langsung menyebut kondisi paling mendesak saat itu, misalnya berapa kapal yang sedang kurang awak dan berapa kursi yang kosong. Di bawah empat kartu angka, tersedia daftar kapal yang belum memenuhi formasi serta daftar sertifikat yang paling dekat tanggal habisnya.
    </p>
    <p>
      Anda bisa langsung klik baris kapal atau tautan di kartu tersebut untuk melompat ke <strong>Papan Sijil Kapal</strong> atau <strong>Kompetensi &amp; BST</strong> tanpa harus mencari ulang dari awal.
    </p>

    ${ch('ch-4', 'IV', 'Komposisi Awak Kapal Negara (AKN)')}

    ${sub('sub-4-1', '4.1', 'Cara Hitung Snapshot Total dan Empat Kategori Baku')}
    <p>
      Halaman <strong>Komposisi AKN</strong> dipakai untuk melihat jumlah kekuatan awak per minggu, triwulan, atau semester. Angka di sini selalu berupa <strong>jumlah total terakhir</strong> (snapshot total), bukan angka tambah-kurang mutasi. Selisih naik atau turun dibanding periode sebelumnya dihitung otomatis oleh sistem.
    </p>
    <p>
      Jika pada minggu tertentu tidak ada mutasi atau perubahan di Direktori Awak, sistem otomatis meneruskan angka minggu sebelumnya (<em>carry-forward</em>) supaya deret data mingguan tidak pernah kosong. Selain itu, seluruh perhitungan hanya memakai empat kategori kepegawaian baku. Pemisahan lama PPPK Fungsional dan PPPK Pelaksana sudah dihapus dan digabung ke dalam <code>P3K</code>.
    </p>

    ${tbl(
      'tbl-2',
      '2',
      'Empat kategori kepegawaian baku dan dua lingkup hitung AKN',
      ['Bagian', 'Kode di Sistem', 'Keterangan'],
      [
        ['Kategori 1', '<code>PNS</code>', 'Awak kapal berstatus Pegawai Negeri Sipil.'],
        ['Kategori 2', '<code>P3K</code>', 'PPPK penuh waktu (gabungan fungsional dan pelaksana).'],
        ['Kategori 3', '<code>P3K_PARUH_WAKTU</code>', 'PPPK Paruh Waktu yang bertugas di pengawakan.'],
        ['Kategori 4', '<code>PJLP</code>', 'Tenaga non-ASN seperti Juru Masak atau Juru Minyak PJLP.'],
        ['Lingkup 1', 'AKN Keseluruhan (PSDKP)', 'Seluruh awak kapal pengawas di Pusat dan UPT PSDKP.'],
        ['Lingkup 2', 'AKN Dit. POA', 'Awak kapal yang berada langsung di bawah Dit. POA.']
      ]
    )}

    ${sub('sub-4-2', '4.2', 'Memilih Periode dan Memperbarui Angka Rekap')}
    <p>
      Angka di Komposisi AKN ditarik langsung dari data aktif di <strong>Direktori Awak</strong>. Jadi kalau ada awak baru masuk, pensiun, atau pindah kategori kepegawaian, ubah datanya di Direktori Awak terlebih dahulu.
    </p>

    ${fig('fig-4', '4', 'Halaman Komposisi AKN dan matriks empat kategori kepegawaian', '04_komposisi_utama.png')}

    <ol class="step-list">
      <li>Pilih jenis periode pada bilah <strong>Periode pelaporan</strong>: <em>Minggu kalender</em>, <em>TW I</em> sampai <em>TW IV</em>, <em>Semester I/II</em>, atau <em>Rentang kalender</em>.</li>
      <li>Pilih tanggal lewat ikon kalender (atau pilih tahun untuk mode triwulan dan semester).</li>
      <li>Setelah mengubah data di Direktori Awak, klik tombol <strong>Hitung ulang</strong> di kanan atas agar tabel Komposisi AKN langsung menyegarkan angka snapshot terbarunya.</li>
      <li>Kalau ingin langsung menambah atau mengedit personel, klik tombol <strong>Kelola Direktori Awak</strong>.</li>
    </ol>

    ${sub('sub-4-3', '4.3', 'Postur Jabatan, Grafik Tren, dan Riwayat Periode')}
    <p>
      Di bagian bawah halaman ada tiga panel tambahan. <strong>Postur kekuatan per jabatan awak</strong> membandingkan jumlah awak yang ada sekarang dengan kebutuhan formasi pada jabatan kunci (Nakhoda, KKM, Juru Mudi, Juru Masak). Angka minus berarti jabatan tersebut masih kekurangan personel.
    </p>
    <p>
      Di sebelahnya ada grafik <strong>Tren kekuatan Dit. POA (12 periode)</strong> untuk melihat pergerakan jumlah awak dalam tiga bulan terakhir, serta tabel <strong>Riwayat kalkulasi &amp; mutasi periode</strong> yang mencatat kapan snapshot dihitung dan siapa yang memprosesnya.
    </p>

    ${fig('fig-5', '5', 'Postur kekuatan per jabatan, grafik tren 12 periode, dan riwayat periode', '05_komposisi_jabatan_tren.png')}

    ${ch('ch-5', 'V', 'Direktori Awak Kapal')}

    ${sub('sub-5-1', '5.1', 'Mencari Awak dan Memakai Filter Verifikasi')}
    <p>
      Menu <strong>Direktori Awak</strong> berisi daftar induk seluruh 396+ awak kapal pengawas. Di bagian atas ada empat kartu ringkasan: total personil terdaftar, awak rumpun dek, awak rumpun mesin, dan jumlah data yang perlu diverifikasi.
    </p>

    ${fig('fig-6', '6', 'Halaman Direktori Awak Kapal Armada', '06_direktori_utama.png')}

    <p>
      Gunakan kotak pencarian untuk mencari berdasarkan nama atau NIP, atau saring memakai dropdown <strong>Rumpun</strong>, <strong>Jabatan</strong>, dan <strong>Kelas Kapal</strong>. Kartu keempat (<strong>Perlu verifikasi data</strong>) bisa diklik langsung untuk menyaring awak yang BST-nya belum terisi, sudah kedaluwarsa, atau NIP-nya belum lengkap.
    </p>

    ${sub('sub-5-2', '5.2', 'Menambah dan Mengedit Data Awak (Aturan Nama dan NIP)')}
    <p>
      Klik tombol <strong>Tambah personil baru</strong> di pojok kanan atas untuk mendaftarkan awak baru. Untuk mengedit awak yang sudah ada, klik baris namanya dulu lalu klik <strong>Edit profil</strong> di bagian bawah panel detail.
    </p>

    ${fig('fig-7', '7', 'Formulir Tambah Personil Baru', '07_direktori_modal_tambah.png', 'frame-modal')}

    <p>
      Saat mengisi formulir ini, ada beberapa aturan baku yang otomatis dicek sistem sebelum data bisa disimpan:
    </p>

    ${tbl(
      'tbl-3',
      '3',
      'Aturan pengisian formulir profil awak kapal',
      ['Kolom', 'Cara Pengisian yang Benar', 'Kenapa Diatur Begini'],
      [
        [
          'Nama Lengkap',
          'Wajib <strong>HURUF KAPITAL</strong> (<code>A-Z</code> dan spasi saja). Tanpa gelar (Capt., S.Pi., M.Mar.), tanpa titik, koma, tanda petik, tanda hubung, atau angka.',
          'Kalau ada gelar atau tanda baca yang beda-beda, sistem PATRA bisa menganggap satu orang sebagai dua data berbeda.'
        ],
        [
          'Kategori dan NIP',
          'Untuk <code>PNS</code>, <code>P3K</code>, dan <code>P3K_PARUH_WAKTU</code>, NIP wajib 18 digit angka. Kalau memilih <code>PJLP</code>, kolom NIP otomatis terkunci dan dibiarkan kosong.',
          'Tenaga PJLP memang tidak punya NIP, jadi tidak perlu diisi angka sembarangan.'
        ],
        [
          'Jabatan dan Kelas Kapal',
          'Pilih langsung dari daftar <strong>Kelompok Jabatan</strong> dan <strong>Kelas Kapal</strong>. Tidak ada kolom ketik Jabatan Lengkap maupun Nomor Buku Pelaut.',
          'Supaya penamaan jabatan seragam saat direkap ke Komposisi AKN dan Laporan.'
        ],
        [
          'Penempatan, Seragam, dan SK',
          'Pilih status penempatan (Pusat POA atau Diperbantukan UPT), isi ukuran baju dan sepatu bila ada, dan unggah SK Penempatan jika diperlukan.',
          'Memudahkan pengecekan logistik seragam dan arsip SK penempatan.'
        ]
      ]
    )}

    ${sub('sub-5-3', '5.3', 'Detail Awak, Ubah Kategori Massal, dan Sinkronisasi PATRA')}
    <p>
      Mengklik nama awak pada tabel akan membuka <strong>Panel Detail Personil</strong> di sisi kanan. Semua riwayat orang tersebut tampil di situ: biodata, daftar sertifikat, dan daftar kapal yang pernah ditempati. Dari bawah panel ini Anda bisa langsung klik <strong>+ Catat sertifikat</strong> atau <strong>+ Sijil kapal</strong> tanpa perlu pindah halaman dulu.
    </p>

    ${fig('fig-8', '8', 'Panel Detail Personil di sisi kanan layar', '08_direktori_detail.png')}

    <p>Kalau ada beberapa awak yang status kepegawaiannya berubah bersamaan (misalnya pengangkatan dari PJLP ke P3K Paruh Waktu), tidak perlu diedit satu per satu:</p>
    <ol class="step-list">
      <li>Centang kotak di kiri baris untuk semua awak yang ingin diubah.</li>
      <li>Tombol <strong>Ubah kategori massal</strong> akan muncul di bagian atas halaman. Klik tombol itu.</li>
      <li>Pilih kategori kepegawaian yang baru, lalu klik <strong>Terapkan kategori</strong>.</li>
    </ol>

    ${fig('fig-9', '9', 'Jendela Ubah Kategori Massal', '09_direktori_batch.png', 'frame-narrow')}

    <div class="note-box">
      <strong>Sinkronisasi dengan PATRA (SIKAP):</strong> Klik tombol <strong>Sinkron SIKAP</strong> di kanan atas jika ingin menarik pembaruan data pegawai terbaru dari Subbag TU. Sebaliknya, setiap kali Anda menambah atau mengubah profil awak di Nakhoda, sistem otomatis mengirim pembaruan ke PATRA dengan penanda <code>DISPARITAS_NAKHODA</code> supaya diverifikasi oleh TU.
    </div>

    ${ch('ch-6', 'VI', 'Kompetensi dan Sertifikat BST')}

    ${sub('sub-6-1', '6.1', 'Kewajiban BST dan Empat Status Masa Berlaku')}
    <p>
      Seluruh awak yang sedang bertugas di atas kapal wajib memiliki sertifikat <strong>BST (Basic Safety Training)</strong> yang masih berlaku, termasuk tenaga <code>PJLP</code> seperti Juru Masak dan Juru Minyak. Selain BST, modul ini juga mencatat lebih dari 114 standar kurikulum pelatihan pelaut lainnya (AFF, MEFA, ANKAPIN, ATKAPIN, dan rating dek maupun mesin).
    </p>
    <p>
      Status masa berlaku tidak dipilih secara manual. Sistem menghitungnya otomatis dari tanggal habis berlaku yang Anda masukkan:
    </p>

    ${tbl(
      'tbl-4',
      '4',
      'Arti empat status masa berlaku sertifikat',
      ['Status', 'Batas Hitung Otomatis', 'Tindak Lanjut'],
      [
        ['<span class="st st-green">Berlaku</span>', 'Sisa masa berlaku masih di atas 90 hari.', 'Aman, cukup dipantau berkala.'],
        ['<span class="st st-amber">Segera Habis</span>', 'Sisa masa berlaku 90 hari atau kurang.', 'Segera masukkan ke daftar revalidasi agar tidak terlewat.'],
        ['<span class="st st-red">Kedaluwarsa</span>', 'Tanggal habis berlaku sudah lewat.', 'Harus segera direvalidasi; pertimbangkan penggantian sementara bila sedang berlayar.'],
        ['<span class="st st-slate">Belum Ada</span>', 'Sertifikat wajib belum pernah dicatat.', 'Minta salinan STTPP dari awak atau pangkalan, lalu rekam ke sistem.']
      ]
    )}

    ${sub('sub-6-2', '6.2', 'Mencatat Sertifikat Baru dan Revalidasi')}
    <p>
      Begitu membuka <strong>Kompetensi &amp; BST</strong>, layar otomatis menampilkan tab <strong>Prioritas revalidasi</strong>. Daftar ini sudah diurutkan dari sertifikat yang sudah kedaluwarsa dan yang paling cepat habis supaya Anda tahu siapa yang perlu dihubungi duluan.
    </p>

    ${fig('fig-10', '10', 'Halaman Kompetensi pada tab Prioritas Revalidasi', '10_kompetensi_antrean.png')}

    <ol class="step-list">
      <li>Klik <strong>Catat sertifikat</strong> di kanan atas (atau klik tombol revalidasi langsung di baris antrean).</li>
      <li>Pilih <strong>Nama Personil</strong> dan <strong>Jenis Sertifikat / Pelatihan</strong>.</li>
      <li>Ketik <strong>Nomor Sertifikat</strong> sesuai yang tertulis di lembar STTPP.</li>
      <li>Pilih <strong>Tanggal Terbit</strong> dan <strong>Tanggal Berlaku Sampai</strong> lewat ikon kalender.</li>
      <li>Unggah hasil pindaian STTPP (PDF atau foto) supaya arsipnya langsung tersimpan di Google Drive.</li>
      <li>Klik simpan. Status sertifikat awak akan langsung berubah di seluruh modul.</li>
    </ol>

    ${fig('fig-11', '11', 'Formulir Catat Sertifikat', '12_kompetensi_modal_catat.png', 'frame-modal')}

    ${sub('sub-6-3', '6.3', 'Mengecek Matriks Kepatuhan Personil')}
    <p>
      Kalau ingin melihat kelengkapan sertifikat per orang secara keseluruhan, pindah ke tab <strong>Matriks kepatuhan personil</strong>. Di sini terlihat persentase sertifikat wajib yang sudah dimiliki masing-masing awak dibanding standar jabatannya.
    </p>

    ${fig('fig-12', '12', 'Tab Matriks Kepatuhan Personil', '11_kompetensi_matriks.png')}

    ${ch('ch-7', 'VII', 'Papan Sijil Kapal')}

    ${sub('sub-7-1', '7.1', 'Membaca Matriks 10 Pos Jabatan dan Kode Deviasi')}
    <p>
      <strong>Papan Sijil Kapal</strong> menampilkan susunan awak semua kapal pengawas dalam satu tabel. Setiap baris adalah satu kapal, dan sepuluh kolom di sampingnya adalah pos jabatan wajib: Nakhoda, Mualim, KKM, Masinis, Markonis, Serang, Juru Mudi, Kelasi, Juru Minyak, dan Juru Masak.
    </p>

    ${fig('fig-13', '13', 'Papan Sijil Kapal untuk sepuluh pos jabatan', '13_sijil_matriks.png')}

    <p>
      Angka di dalam kotak menunjukkan selisih antara jumlah awak yang sedang bertugas dengan kebutuhan minimum (<em>Safe Manning</em>) kapal tersebut:
    </p>

    ${tbl(
      'tbl-5',
      '5',
      'Arti angka deviasi Safe Manning pada Papan Sijil Kapal',
      ['Kode / Status', 'Maksudnya', 'Dampak ke Operasi Kapal'],
      [
        ['<code>+1</code> atau lebih', 'Jumlah awak di pos tersebut melebihi batas minimum.', 'Aman, bisa dipakai untuk menutup kekurangan di kapal lain.'],
        ['<code>0</code> (<span class="st st-green">Laik Operasi</span>)', 'Pas sesuai standar minimum.', 'Kapal siap berlayar.'],
        ['<code>-1</code> (<span class="st st-amber">Kurang Awak</span>)', 'Kurang satu orang di pos jabatan tersebut.', 'Perlu tambahan awak sebelum jadwal patroli berikutnya.'],
        ['<code>&le; -2</code> atau pos kunci kosong (<span class="st st-red">Kritis / Tidak Laik Berlayar</span>)', 'Kurang dua orang atau lebih, atau pos Nakhoda/KKM kosong.', 'Kapal ditandai kritis dan tidak laik berlayar sampai pos yang kosong diisi.']
      ]
    )}

    ${sub('sub-7-2', '7.2', 'Menempatkan Awak Naik dan Menurunkan Awak dari Kapal')}
    <p>
      Klik baris kapal mana saja untuk membuka <strong>Panel Detail Kapal</strong> di sebelah kanan. Di sana kelihatan pos mana yang masih kosong, siapa saja yang sedang bertugas, berapa lama mereka sudah di kapal itu, dan tautan <strong>Surat Tugas (SPT)</strong> masing-masing.
    </p>

    ${fig('fig-14', '14', 'Panel Detail Kapal beserta daftar awak bertugas dan Surat Tugas', '14_sijil_detail_kapal.png')}

    <p>Langkah menempatkan awak naik ke kapal:</p>
    <ol class="step-list">
      <li>Klik tombol <strong>+ Tempatkan awak</strong> di dalam Panel Detail Kapal (atau tombol penempatan di pojok kanan atas Papan Sijil).</li>
      <li>Pilih <strong>Kapal</strong>, cari <strong>Nama Personil</strong>, lalu pilih <strong>Pos Jabatan Sijil</strong> yang akan diisi.</li>
      <li>Pilih <strong>Tanggal Naik (TMT)</strong> lewat kalender dan ketik nomor SK atau keterangan bila ada.</li>
      <li>Unggah berkas <strong>Surat Tugas (SPT)</strong> dalam format PDF atau gambar.</li>
      <li>Klik <strong>Tempatkan personil</strong>. Status kelaikan kapal akan otomatis dihitung ulang.</li>
    </ol>

    ${fig('fig-15', '15', 'Formulir penempatan personil ke kapal', '15_sijil_modal_assign.png', 'frame-modal')}

    <div class="note-box">
      <strong>Satu awak hanya boleh aktif di satu kapal:</strong> Kalau awak mau dipindah ke kapal lain, buka kapal lamanya dulu, klik aksi <strong>Turun Kapal</strong> pada nama orang tersebut, dan isi tanggal turunnya. Baru setelah itu tempatkan ke kapal tujuan. Jika muncul peringatan konflik status bertugas dengan data PATRA, konfirmasi dulu ke Subbag TU.
    </div>

    ${ch('ch-8', 'VIII', 'Log Kegiatan dan Pembinaan')}

    ${sub('sub-8-1', '8.1', 'Mencatat Kegiatan dan Unggah Bukti ke Drive')}
    <p>
      Menu <strong>Log Kegiatan</strong> dipakai khusus untuk mencatat pelatihan, bimtek, revalidasi BST/AFF, penyegaran taktik menembak, atau rapat pembinaan awak. Form ini memang dipisah dari Komposisi AKN supaya catatan kegiatan tidak bercampur dengan rekap jumlah personel.
    </p>

    ${fig('fig-16', '16', 'Halaman Log Kegiatan pada tampilan daftar', '16_kegiatan_daftar.png')}

    <ol class="step-list">
      <li>Klik tombol <strong>Catat kegiatan</strong> di kanan atas.</li>
      <li>Isi <strong>Judul Kegiatan</strong>, pilih <strong>Jenis Kegiatan</strong>, lalu pilih <strong>Tanggal Mulai</strong> dan <strong>Tanggal Selesai</strong> lewat kalender.</li>
      <li>Isi lokasi/wilayah pelaksanaan, jumlah peserta, dan catatan singkat kegiatan.</li>
      <li>Lampirkan berkas bukti (daftar hadir, surat tugas, foto, atau video). Anda bisa memilih lebih dari satu berkas sekaligus. Batas ukurannya <strong>15 MB untuk dokumen atau foto</strong>, dan <strong>50 MB untuk video</strong>.</li>
      <li>Klik <strong>Simpan agenda</strong>. Semua berkas otomatis tersimpan ke folder Google Drive Nakhoda.</li>
    </ol>

    ${fig('fig-17', '17', 'Formulir Catat Agenda Kegiatan Baru', '17_kegiatan_modal_tambah.png', 'frame-modal')}

    ${sub('sub-8-2', '8.2', 'Tampilan Linimasa dan Cara Menganulir Catatan')}
    <p>
      Di bawah judul halaman ada dua tab: <strong>Daftar agenda kegiatan</strong> (berbentuk tabel biasa) dan <strong>Linimasa pelaksanaan</strong> (urutan berdasarkan tanggal).
    </p>
    <p>
      Catatan kegiatan tidak dihapus permanen. Kalau ada salah input atau kegiatan dibatalkan, buka detail kegiatannya, klik <strong>Anulir</strong>, lalu tuliskan alasannya. Data yang sudah dianulir otomatis tidak ikut terhitung di statistik maupun di laporan pimpinan.
    </p>

    ${ch('ch-9', 'IX', 'Laporan Pimpinan dan Ekspor CSV')}

    ${sub('sub-9-1', '9.1', 'Empat Bentuk Naskah Sesuai Permen KP No. 13 Tahun 2025')}
    <p>
      Halaman <strong>Laporan Pimpinan &amp; Ekspor</strong> langsung menyusun draf naskah dinas siap cetak memakai format <strong>Permen KP No. 13 Tahun 2025</strong> (font <code>Arial</code>, kop dinas, margin resmi, dan blok tanda tangan). Tampilannya sudah disamakan dengan laporan di PATRA dan Radar POA supaya seragam saat diserahkan ke pimpinan.
    </p>

    ${fig('fig-18', '18', 'Pratinjau Laporan Pimpinan format Nota Dinas', '18_laporan_preview_nodin.png')}

    ${tbl(
      'tbl-6',
      '6',
      'Empat bentuk naskah laporan sesuai Permen KP No. 13 Tahun 2025',
      ['Bentuk Naskah', 'Isi Halaman', 'Pemakaian'],
      [
        [
          'Nota Dinas (Internal, Tanpa Logo)',
          'Halaman 1 pengantar Nota Dinas, ditambah Lampiran I (Ringkasan &amp; Papan Sijil) dan Lampiran II (Sertifikasi &amp; Kegiatan).',
          'Laporan rutin internal di lingkungan Dit. POA atau Ditjen PSDKP.'
        ],
        [
          'Surat Dinas (Resmi, Kop Berlogo KKP)',
          'Halaman 1 Surat Dinas lengkap dengan kop berlogo KKP, ditambah Lampiran I dan II.',
          'Pengiriman ke UPT PSDKP daerah atau unit di luar direktorat.'
        ],
        [
          'Nota Dinas + Lampiran Lengkap (A sampai D)',
          'Halaman 1 Nota Dinas diikuti Lampiran rinci A (Komposisi AKN), B (Kelaikan Sijil), C (Kompetensi &amp; BST), dan D (Log Kegiatan).',
          'Laporan berkala triwulanan atau semesteran yang butuh tabel lengkap.'
        ],
        [
          'Surat Dinas + Lampiran Lengkap (A sampai D)',
          'Halaman 1 Surat Dinas berkop KKP diikuti seluruh Lampiran A sampai D.',
          'Laporan resmi berlampiran lengkap untuk pimpinan tinggi atau lintas instansi.'
        ]
      ]
    )}

    ${sub('sub-9-2', '9.2', 'Pengaturan Cetak, TTE SRIKANDI, dan Unduh CSV')}
    <p>
      Klik tombol <strong>Pengaturan Cetak</strong> sebelum mencetak untuk memilih bentuk naskah dan melengkapi rincian surat.
    </p>

    ${fig('fig-19', '19', 'Jendela Pengaturan Cetak Naskah Dinas', '19_laporan_modal_pengaturan.png', 'frame-modal')}

    <ol class="step-list">
      <li>Pilih <strong>Bentuk Naskah</strong> dari empat opsi di atas dan tentukan <strong>Tanggal Naskah</strong> lewat kalender.</li>
      <li>Pada bagian <strong>Cakupan Data Laporan</strong>, centang modul mana saja yang mau dimasukkan ke laporan.</li>
      <li>Atur penandatangan: isi jabatan dan nama pejabat, pilih delegasi <code>a.n.</code> atau <code>u.b.</code> jika diperlukan, lalu pilih tanda tangan basah atau mode <strong>TTE SRIKANDI</strong> (sistem otomatis menempatkan kode <code>\${ttd_pengirim}</code> di blok tanda tangan).</li>
      <li>Buka bagian lanjutan kalau perlu mengisi Nomor Naskah, Sifat, Lampiran, Hal, Tujuan (Yth.), dan Tembusan.</li>
      <li>Klik <strong>Simpan Pengaturan</strong> untuk mengecek pratinjau di layar dulu, atau klik <strong>Simpan &amp; Cetak</strong> untuk langsung mencetak ke PDF.</li>
    </ol>

    ${fig('fig-20', '20', 'Pratinjau halaman Lampiran A sampai D', '20_laporan_lampiran.png')}

    <p>
      Saat jendela cetak Chrome terbuka, pilih tujuan <strong>Save as PDF</strong>, ukuran kertas <strong>A4</strong>, dan pastikan centang <strong>Background graphics</strong> aktif supaya warna kop dan kepala tabel ikut tercetak.
    </p>
    <p>
      Kalau butuh data mentah untuk diolah lagi di Excel, gunakan dua tombol ekspor di kanan atas halaman: <strong>Ekspor CSV Direktori Awak</strong> dan <strong>Ekspor CSV Papan Sijil</strong>.
    </p>

    ${ch('ch-10', 'X', 'Menu Pengelolaan (Admin)')}

    ${sub('sub-10-1', '10.1', 'Menyetujui Pendaftaran Akun dan Reset Sandi')}
    <p>
      Menu <strong>Pengguna &amp; Akses</strong> hanya terbuka bagi Admin. Di bagian paling atas ada kotak <strong>Antrean persetujuan akun baru</strong> yang menampilkan staf yang sudah selesai memasukkan kode OTP email.
    </p>

    ${fig('fig-21', '21', 'Halaman Pengguna dan Antrean Persetujuan Akun Baru', '21_admin_users.png')}

    <ol class="step-list">
      <li>Cek nama, email, dan NIP pendaftar di tabel antrean.</li>
      <li>Pilih perannya (<code>OPERATOR</code> untuk staf penginput, <code>VIEWER</code> untuk pemantau), lalu klik <strong>Setujui</strong>. Klik <strong>Tolak</strong> kalau pendaftar bukan staf yang berwenang.</li>
      <li>Di tabel daftar pengguna aktif di bawahnya, Admin bisa mengganti peran, menonaktifkan akun staf yang sudah pindah unit, atau melakukan <strong>Reset Password</strong> kalau ada staf yang lupa sandi.</li>
    </ol>

    ${sub('sub-10-2', '10.2', 'Mengecek Riwayat Aktivitas')}
    <p>
      Buka tab <strong>Riwayat Aktivitas</strong> untuk melihat catatan siapa saja yang mengubah data dan kapan waktunya. Setiap baris menampilkan waktu kejadian, nama pelaku, modul yang diubah, serta data sebelum dan sesudah perubahan.
    </p>

    ${fig('fig-22', '22', 'Tab Riwayat Aktivitas', '22_admin_audit.png')}

    ${ch('ch-11', 'XI', 'Kendala yang Sering Terjadi dan Kontak')}

    ${sub('sub-11-1', '11.1', 'Solusi Cepat Masalah Harian')}
    <p>
      Sebelum menghubungi admin, cek dulu daftar masalah di bawah ini karena sebagian besar bisa langsung dibereskan sendiri.
    </p>

    ${tbl(
      'tbl-7',
      '7',
      'Daftar kendala yang sering ditemui dan cara mengatasinya',
      ['Masalah', 'Penyebabnya', 'Solusinya'],
      [
        [
          'Kolom tanggal tidak bisa diketik.',
          'Semua kolom tanggal memang dikunci supaya formatnya seragam (<code>YYYY-MM-DD</code>).',
          'Klik ikon kalender di kanan kolom, lalu pilih tanggal dari kalender.'
        ],
        [
          'Kolom NIP abu-abu dan tidak bisa diisi.',
          'Kategori kepegawaian sedang dipilih <code>PJLP</code>.',
          'Kalau memang PJLP, biarkan kosong dan langsung simpan. Kalau sebenarnya PNS/P3K, ubah dulu kategorinya.'
        ],
        [
          'Nama Lengkap ditolak saat disimpan.',
          'Masih ada gelar (Capt., S.Pi.), titik, koma, tanda petik, atau angka.',
          'Tulis nama murni pakai huruf kapital dan spasi saja, contoh: <code>BAMBANG SUPRIYANTO</code>.'
        ],
        [
          'Kapal berstatus Tidak Laik Berlayar padahal awaknya banyak.',
          'Ada pos kunci yang kosong (Nakhoda atau KKM) atau kurang 2 kursi atau lebih.',
          'Klik baris kapal tersebut di Papan Sijil, cek pos yang merah, lalu isi pos yang kosong.'
        ],
        [
          'Gagal menempatkan awak ke kapal karena sudah aktif di kapal lain.',
          'Satu awak hanya boleh aktif di satu kapal pada waktu bersamaan.',
          'Buka kapal asalnya, jalankan <strong>Turun Kapal</strong> dulu, baru tempatkan ke kapal yang baru.'
        ],
        [
          'Gagal mengunggah berkas STTPP atau bukti kegiatan.',
          'Ukuran berkas melewati batas (15 MB dokumen/foto, 50 MB video).',
          'Kompres dulu ukuran PDF atau fotonya sampai di bawah 15 MB, lalu unggah ulang.'
        ],
        [
          'Sudah daftar akun tapi belum bisa login, atau lupa sandi.',
          'Akun belum disetujui Admin atau kata sandi salah.',
          'Hubungi Admin Timja Pengawakan Armada Pengawasan untuk persetujuan akun atau reset sandi.'
        ]
      ]
    )}

    ${sub('sub-11-2', '11.2', 'Kontak Pengelola')}
    <p>
      Jika ada selisih data dengan PATRA, penambahan kapal pengawas baru, atau kendala teknis lain di luar daftar di atas, hubungi pengelola aplikasi:
    </p>

    <div class="contact-card">
      <div class="contact-row">
        <div class="contact-k">Unit Pengelola</div>
        <div class="contact-v">Timja Pengawakan Armada Pengawasan, Direktorat Pemantauan dan Operasi Armada</div>
      </div>
      <div class="contact-row">
        <div class="contact-k">Instansi</div>
        <div class="contact-v">Direktorat Jenderal Pengawasan Sumber Daya Kelautan dan Perikanan (Ditjen PSDKP), Kementerian Kelautan dan Perikanan RI</div>
      </div>
      <div class="contact-row">
        <div class="contact-k">Alamat Kantor</div>
        <div class="contact-v">Gedung Mina Bahari IV, Jl. Medan Merdeka Timur No. 16, Jakarta Pusat 10110</div>
      </div>
      <div class="contact-row">
        <div class="contact-k">Versi Panduan</div>
        <div class="contact-v">Versi 1.0, Edisi 2026</div>
      </div>
    </div>
  `;
}

module.exports = {
  TOC_ITEMS,
  TABLE_ITEMS,
  FIGURE_ITEMS,
  buildBodyHtml
};
