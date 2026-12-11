```
==============================================================
 MIKRODESK 98 - LATIHAN ROUTER MIKROTIK & WINBOX
 Media interaktif DMI, Pertemuan 3 (XI TKJ)
 Dibuat oleh : Umar Adiwinata
 Versi       : 1.0 (2026)
==============================================================
```

ISI FOLDER
==========

    media\index.html      desktop + layar boot + isi nama
    media\peta.html       peta level (gembok, bintang, skor total)
    media\bantuan.html    petunjuk / cara main
    media\materi.html     materi interaktif (7 tab)
    media\tugas1..6.html  enam level
    media\ujian.html      kuis akhir
    media\hasil.html      rekap nilai + sertifikat
    media\tentang.html    info mapel, CP/TP, pembuat
    media\opsi.html       suara, animasi, nama, reset progres
    media\style.css       satu-satunya berkas CSS
    media\js\             JS per halaman, intinya di sistem.js
    media\aset\ikon.svg   ikon tab browser

CARA BUKA
=========

Klik dua kali `media\index.html`. Udah, gitu aja. Nggak perlu
internet, nggak perlu server, nggak perlu install apa-apa.
Progres disimpan di localStorage browser dengan kunci
`umar_winbox_save`.

Tampilannya sengaja dibikin kayak desktop jadul: ikon di kiri,
taskbar + tombol Start + jam di bawah, tiap halaman jadi
jendela. Tombol x di judul jendela = kembali. Di HP jendelanya
jadi layar penuh dan ikon kiri disembunyikan (pakai Start).

DAFTAR LEVEL
============

    1  Sambung & Masuk     adaptasi Misi 1  colok kabel, login Winbox via MAC, reset no-defaults, PG
    2  IP, Gateway & Ping  adaptasi Misi 2  IP ether2-4, IP PC1-3, ping bertahap, firewall Windows, isian
    3  Gerbang Internet    adaptasi Misi 3  DHCP Client, DNS, NAT, kasus gangguan, filter, sortir kartu
    4  Buru Menu Winbox    game baru        10 kasus acak, klik menu Winbox v7, batas 3:30, combo
    5  Terminal RouterOS   game baru        ketik perintah v7 (parser + pesan error mirip RouterOS)
    6  Susun Langkah       game baru        urutkan Fase 1, Fase 2, troubleshooting, perjalanan paket

Level kebuka berurutan. Kuis akhir (10 PG + 5 isian, diacak)
kebuka setelah 6 level beres. Sertifikat muncul di hasil.html
kalau semua level + kuis sudah selesai.

TEKNIK DMI (RPS) YANG DIPAKAI
=============================

 - Navigasi tombol
     menu Start, ikon desktop, tombol Kembali/Desktop di tiap
     jendela, tombol x di judul jendela, peta level, tombol
     "Level berikutnya" di dialog Berhasil.
 - Movieclip interaktif
     layar boot (router yang lampunya bisa diklik), topologi
     SVG di desktop/materi/level (klik router = LED kedip, klik
     PC = paket jalan), animasi paket ping/NAT/firewall di
     Level 1, 2, 3, 6, stepper NAT di materi.
 - Drag & drop
     Level 1 (kabel ke port), Level 3 (kartu ke menu Winbox),
     Level 6 (urutan langkah, 4 babak). Bisa mouse, ketuk
     kartu lalu ketuk kotak, atau keyboard (Enter, Tab, Enter).
 - Pilihan ganda
     Level 1 tahap 4, Level 2 diagnosis, Level 3 kasus
     gangguan, Level 4 bonus, kuis akhir (10 soal).
 - Isian singkat
     Level 2 tahap 4, Level 5 (terminal), login Winbox dan
     form IP di Level 1-3, kuis akhir (5 soal). Jawaban
     dicek longgar: huruf besar/kecil, spasi, tanda panah.

KONTROL
=======

    Klik / ketuk        semua tombol, menu, kartu, perangkat
    Tab / Shift+Tab     pindah fokus
    Enter / Spasi       tekan tombol, pilih kartu, taruh kartu
    Esc                 tutup dialog / batal pilih kartu / tutup Start
    Panah kiri/kanan    pindah tab di materi
    Panah atas/bawah    riwayat perintah di terminal Level 5

BINTANG & SKOR
==============

    bintang  = 3 (salah sedikit) / 2 / 1, dipotong 1 tiap bantuan,
               dipotong 1 kalau lewat batas waktu (Level 4), min 1
    skor     = 100 - 5 x salah - 10 x bantuan (min 30)
    kuis     = persen benar, bintang 3 kalau >= 90, 2 kalau >= 75
    total    = 6 level + kuis, maks 700 poin / 21 bintang

Yang disimpan selalu skor terbaik.

CATATAN DEV
===========

 - Semua JS pakai pola satu IIFE per berkas, nama snake_case.
   Fungsi bersama ada di objek global `meja` (sistem.js):
   pasang_layar, dialog, tanya, pesan, pilgan, isian,
   seret_taruh, topologi, kirim_paket, mulai_tugas, dst.
 - Ikon pixel-art 16x16 dibikin dari grid teks di sistem.js
   lalu dirender jadi <rect> SVG (crispEdges). Nggak ada
   gambar luar.
 - Suara pakai Web Audio, dua gelombang sinus (ding/chord/
   error). Mati kalau suara dimatikan di Pengaturan.
 - Font: Tahoma / MS Sans Serif buat UI, Lucida Console /
   Courier New buat terminal. Semua font bawaan Windows.
 - Hormat prefers-reduced-motion + opsi "Kurangi animasi".
 - Lebar 360-1366 px tanpa scroll samping. Tabel lebar dan
   terminal punya scroll sendiri.
 - Isi materi ikut modul ajar MIKRO-NET Pertemuan 3 dan
   RouterOS v7. Winbox/terminal di sini tiruan, bukan semua
   fitur asli.
 - Uji otomatis: `_alat\uji-04.py` (Playwright + Chrome).
   Tangkapan layarnya di `_alat\tangkapan\04\`.
 - Ukuran folder media sekitar 250 KB.

--------------------------------------------------------------
 Umar Adiwinata - Desain Multimedia Interaktif - 2026
--------------------------------------------------------------
