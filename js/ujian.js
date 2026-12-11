(function () {
  'use strict';
  var el = meja.el, data = meja.data;
  meja.pasang_layar('Kuis Akhir', 'kertas');
  var wadah = el('isi-kuis');

  var sisa = meja.daftar_tugas.length - meja.jumlah_selesai();
  if (sisa > 0) {
    wadah.innerHTML = '<div class="info_kunci" id="kuis-terkunci">' + meja.ikon('gembok', 48) +
      '<h2>Kuis akhir masih terkunci</h2><p>Selesaikan <b>' + sisa + ' level lagi</b> untuk membuka kuis ini.</p><a class="tombol tebal" href="peta.html">Ke Peta Level</a></div>';
    return;
  }

  var bank_pg = [
    { t: 'Aplikasi untuk mengatur router MikroTik melalui tampilan grafis (GUI) adalah …', o: ['Packet Tracer', 'Winbox', 'Command Prompt', 'Control Panel'], b: 1, j: 'Winbox adalah aplikasi GUI resmi MikroTik.' },
    { t: 'Router yang baru di-reset dapat dimasuki melalui Winbox menggunakan MAC Address karena …', o: ['MAC Address lebih cepat daripada IP', 'router belum memiliki IP Address', 'IP Address tidak dapat dipakai di Winbox', 'MAC Address dapat diganti sesuka hati'], b: 1, j: 'Router tanpa konfigurasi belum punya IP (0.0.0.0), jadi Winbox masuk lewat MAC Address.' },
    { t: 'PC1 tersambung ke ether2 yang ber-IP 192.168.11.1/24. Default gateway PC1 adalah …', o: ['192.168.11.2', '192.168.22.1', '192.168.11.1', '192.168.11.0'], b: 2, j: 'Gateway PC = IP interface router yang tersambung langsung dengannya.' },
    { t: 'PC1 (192.168.11.2) dapat ping PC2 (192.168.22.2) walaupun berbeda jaringan karena …', o: ['router meneruskan paket antara ether2 dan ether3', 'keduanya memakai subnet mask yang sama', 'keduanya memakai DNS 8.8.8.8', 'keduanya terhubung ke switch yang sama'], b: 0, j: 'Router mengenal kedua jaringan (connected route) dan meneruskan paket di antara keduanya.' },
    { t: 'Status DHCP Client pada ether1 yang menandakan router sudah mendapat IP adalah …', o: ['searching', 'running', 'disabled', 'bound'], b: 3, j: 'bound = IP sudah diperoleh dari server DHCP.' },
    { t: 'PC dapat ping 8.8.8.8 tetapi gagal ping google.com. Bagian yang perlu diperiksa adalah …', o: ['NAT masquerade', 'IP ether2', 'DNS', 'kabel ether1'], b: 2, j: 'Ping ke IP berhasil, ke nama gagal: penerjemah nama (DNS) bermasalah.' },
    { t: 'Perbedaan menu NAT dan Filter Rules pada IP → Firewall adalah …', o: ['NAT memblokir lalu lintas, Filter Rules mengubah alamat', 'NAT mengubah alamat agar PC dapat ke internet, Filter Rules mengizinkan atau memblokir lalu lintas', 'keduanya hanya untuk memblokir ping', 'NAT untuk DNS, Filter Rules untuk DHCP'], b: 1, j: 'NAT = mengubah alamat; Filter Rules = accept/drop.' },
    { t: 'IP 192.168.11.1 dimasukkan pada ether2 tanpa prefix. Akibatnya …', o: ['RouterOS menganggapnya /32 sehingga PC tidak satu jaringan dengan gatewaynya', 'RouterOS otomatis memakai /24', 'IP otomatis menjadi DHCP Client', 'ether2 berubah menjadi WAN'], b: 0, j: 'Tanpa prefix dianggap /32 (jaringan satu alamat).' },
    { t: 'Urutan uji ping yang dianjurkan pada praktik adalah …', o: ['PC di jaringan lain, lalu gateway sendiri', 'google.com, lalu 8.8.8.8', 'gateway sendiri, gateway lain, lalu PC di jaringan lain', 'urutan bebas karena hasilnya sama'], b: 2, j: 'Uji dari yang terdekat supaya titik masalah mudah ditemukan.' },
    { t: 'PC1 dapat ping kedua gateway, tetapi tidak dapat ping PC2. Penyebab yang paling sering adalah …', o: ['NAT masquerade belum ada', 'DNS belum diatur', 'DHCP Client masih searching', 'Windows Firewall PC2 memblokir ping'], b: 3, j: 'Jalur sampai router sudah terbukti; PC2 sendiri yang menolak ping.' },
    { t: 'Aturan firewall untuk memblokir ping dari PC1 ke PC2 (melewati router) memakai chain …', o: ['input', 'forward', 'output', 'srcnat'], b: 1, j: 'forward untuk paket yang melewati router; input untuk paket menuju router sendiri.' },
    { t: 'Router bisa ping 8.8.8.8, tetapi PC1 tidak bisa (gateway PC1 benar). Penyebab paling mungkin …', o: ['DHCP Client belum bound', 'NAT masquerade belum dibuat', 'IP ether3 salah', 'Allow Remote Requests belum dicentang'], b: 1, j: 'IP privat PC baru bisa ke internet setelah ada NAT masquerade.' },
    { t: 'Fungsi pilihan <b>Add Default Route: yes</b> pada DHCP Client adalah …', o: ['Membagikan IP ke PC', 'Membuat router punya jalan ke semua tujuan internet lewat ether1', 'Mengaktifkan DNS', 'Memblokir ping'], b: 1, j: 'Default route 0.0.0.0/0 lewat gateway ISP.' },
    { t: '<b>RouterOS</b> adalah …', o: ['perangkat keras router MikroTik', 'sistem operasi yang berjalan di router MikroTik', 'aplikasi untuk mengatur router dari PC', 'nama port WAN'], b: 1, j: 'RouterOS = sistem operasi; RouterBOARD = perangkat keras.' },
    { t: 'Aturan forward <span class="ketik">src 192.168.11.0/24, dst 192.168.22.0/24, icmp, drop</span> aktif. Ping PC2 → PC1 juga gagal karena …', o: ['aturan otomatis berlaku dua arah', 'balasan PC1 (dari 11.x ke 22.x) cocok dengan aturan dan dibuang', 'PC2 belum punya gateway', 'NAT belum dibuat'], b: 1, j: 'Permintaan PC2 sampai, tetapi balasan PC1 cocok dengan aturan.' },
    { t: 'ether1 memakai DHCP Client, sedangkan ether2 dan ether3 diberi IP manual karena …', o: ['ether2 dan ether3 adalah gateway PC sehingga alamatnya harus tetap', 'ether1 tidak bisa diberi IP', 'DHCP hanya untuk port nomor 1', 'IP manual lebih cepat'], b: 0, j: 'Gateway harus tetap; IP WAN cukup diminta dari server DHCP ISP.' }
  ];
  var bank_is = [
    { t: 'Nama aplikasi resmi MikroTik untuk mengatur router lewat tampilan grafis adalah …', terima: ['winbox', 'win box'], j: 'Winbox.' },
    { t: 'Sistem operasi yang berjalan di router MikroTik disebut …', terima: ['routeros', 'router os', 'mikrotik routeros'], j: 'RouterOS.' },
    { t: 'Default gateway PC2 (192.168.22.2/24) pada praktik adalah …', terima: ['192.168.22.1'], j: '192.168.22.1, IP ether3.' },
    { t: 'Status DHCP Client ketika router sudah mendapat IP dari ISP adalah …', terima: ['bound'], j: 'bound.' },
    { t: 'Chain firewall untuk lalu lintas yang melewati router adalah …', terima: ['forward', 'chain forward', 'chain=forward'], j: 'forward.' },
    { t: 'Action NAT yang mengganti IP privat PC dengan IP router di ether1 adalah …', terima: ['masquerade', 'action=masquerade', 'masquerading'], j: 'masquerade.' },
    { t: 'Prefix untuk subnet mask 255.255.255.0 adalah …', terima: ['/24', '24', 'slash 24'], j: '/24.' },
    { t: 'Tab di jendela login Winbox yang menampilkan router yang terdeteksi adalah …', terima: ['neighbors', 'neighbor', 'neighbours', 'tab neighbors'], j: 'Neighbors.' },
    { t: 'Menu Winbox untuk memberi IP pada interface (tulis menu → submenu) adalah …', terima: ['ip > addresses', 'ip addresses', 'ip address', 'ip > address', 'ip→addresses', '/ip address'], j: 'IP → Addresses.' }
  ];

  var pg = meja.kocok(bank_pg).slice(0, 10).map(function (s) {
    return { s: s, urut: meja.kocok(s.o.map(function (x, k) { return k; })) };
  });
  var isn = meja.kocok(bank_is).slice(0, 5);
  var total = pg.length + isn.length;

  var html = '<p>Kerjakan sendiri, ya. Ada <b>10 pilihan ganda</b> dan <b>5 isian singkat</b>. Urutan soal dan pilihan diacak. Pembahasan muncul setelah jawaban dikumpulkan.</p>' +
    '<div class="hud timbul"><span aria-live="polite" id="terjawab">Terjawab 0/' + total + '</span></div>' +
    '<h2>A. Pilihan ganda</h2>';
  pg.forEach(function (q, i) {
    html += '<fieldset class="soal_ujian" id="pg-' + i + '"><legend class="teks_soal"><span class="no_soal">' + (i + 1) + '</span><span>' + q.s.t + '</span></legend><div class="opsi_daftar">';
    q.urut.forEach(function (k, n) {
      html += '<label class="opsi_radio" data-k="' + k + '"><input type="radio" name="pg' + i + '" value="' + k + '"><span><b class="ketik">' + 'ABCD'[n] + '.</b> ' + q.s.o[k] + '</span></label>';
    });
    html += '</div><div class="bahas"></div></fieldset>';
  });
  html += '<h2>B. Isian singkat</h2><p>Huruf besar/kecil dan spasi tidak berpengaruh.</p>';
  isn.forEach(function (q, i) {
    html += '<div class="soal_ujian isian_blok" id="is-' + i + '"><label for="isi-' + i + '" class="teks_soal"><span class="no_soal">' + (11 + i) + '</span><span>' + q.t + '</span></label>' +
      '<div class="isian_baris"><input type="text" id="isi-' + i + '" autocomplete="off" spellcheck="false" placeholder="ketik jawaban"></div><div class="bahas"></div></div>';
  });
  html += '<div class="deret_tombol"><button type="button" class="tombol tebal" id="tbl_kumpul">Kumpulkan jawaban</button></div><div id="hasil-kuis"></div>';
  wadah.innerHTML = html;

  function hitung_terjawab() {
    var n = 0;
    pg.forEach(function (q, i) { if (document.querySelector('input[name="pg' + i + '"]:checked')) n++; });
    isn.forEach(function (q, i) { if (el('isi-' + i).value.trim()) n++; });
    el('terjawab').textContent = 'Terjawab ' + n + '/' + total;
    return n;
  }
  wadah.addEventListener('change', hitung_terjawab);
  wadah.addEventListener('input', hitung_terjawab);
  isn.forEach(function (q, i) { el('isi-' + i).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); var b = el('isi-' + (i + 1)); if (b) b.focus(); else el('tbl_kumpul').focus(); } }); });

  var dikumpul = false;
  el('tbl_kumpul').addEventListener('click', function () {
    if (dikumpul) return;
    var n = hitung_terjawab();
    if (n < total) {
      meja.tanya('Masih ada yang kosong', '<p>' + (total - n) + ' soal belum dijawab. Soal kosong dihitung salah. Tetap kumpulkan?</p>', 'Ya, kumpulkan').then(function (ya) { if (ya) nilai(); });
    } else nilai();
  });

  function nilai() {
    dikumpul = true;
    var benar = 0;
    pg.forEach(function (q, i) {
      var pilih = document.querySelector('input[name="pg' + i + '"]:checked');
      var ok = pilih && +pilih.value === q.s.b;
      if (ok) benar++;
      var blok = el('pg-' + i);
      blok.querySelectorAll('input').forEach(function (r) { r.disabled = true; });
      blok.querySelectorAll('.opsi_radio').forEach(function (l) {
        var k = +l.getAttribute('data-k');
        if (k === q.s.b) l.classList.add('kunci_benar');
        else if (pilih && +pilih.value === k) l.classList.add('pilihan_salah');
      });
      meja.pesan(blok.querySelector('.bahas'), ok ? 'ok' : 'error', (ok ? '' : 'Jawaban benar: <b>' + q.s.o[q.s.b] + '</b>. ') + q.s.j, true);
    });
    isn.forEach(function (q, i) {
      var inp = el('isi-' + i), ok = meja.cocok(inp.value, q.terima);
      if (ok) benar++;
      inp.readOnly = true;
      el('is-' + i).classList.toggle('lulus', ok);
      meja.pesan(el('is-' + i).querySelector('.bahas'), ok ? 'ok' : 'error', (ok ? '' : 'Jawabanmu: "' + meja.esc(inp.value.trim() || '(kosong)') + '". ') + 'Jawaban yang diterima: <b>' + q.j + '</b>', true);
    });
    var skor = Math.round(benar / total * 100);
    var bintang = skor >= 90 ? 3 : skor >= 75 ? 2 : 1;
    var lama = data.ujian;
    data.ujian = {
      selesai: true,
      skor: lama && lama.selesai ? Math.max(lama.skor, skor) : skor,
      benar: lama && lama.selesai && lama.skor > skor ? lama.benar : benar,
      total: total,
      bintang: lama && lama.selesai ? Math.max(lama.bintang, bintang) : bintang,
      main: ((lama && lama.main) || 0) + 1
    };
    meja.simpan();
    el('tbl_kumpul').disabled = true;
    if (skor >= 75) meja.bunyi.chord(); else meja.bunyi.error();
    el('hasil-kuis').innerHTML = '<div class="jendela" style="margin-top:14px"><div class="bar_judul"><h2>Nilai kuis</h2></div><div class="isi_jendela" role="status" style="text-align:center">' +
      meja.bintang(bintang, true) + '<p class="nilai_besar" id="nilai_ujian">' + skor + '</p><p>Benar <b>' + benar + '</b> dari ' + total + ' soal. ' + (skor >= 75 ? 'Tuntas (KKM 75).' : 'Belum mencapai KKM 75. Baca pembahasan lalu coba lagi.') + '</p>' +
      (lama && lama.selesai && lama.skor > skor ? '<p>Nilai terbaikmu tetap <b>' + lama.skor + '</b>.</p>' : '') +
      '<div class="deret_tombol" style="justify-content:center"><a class="tombol tebal" href="hasil.html" id="tbl_ke_hasil">Lihat hasil &amp; sertifikat</a><button type="button" class="tombol" id="tbl_ulang_kuis">Ulangi kuis (soal diacak lagi)</button></div>' +
      '<p>Gulir ke atas untuk membaca pembahasan setiap soal.</p></div></div>';
    el('tbl_ulang_kuis').addEventListener('click', function () { location.reload(); });
    el('hasil-kuis').scrollIntoView({ behavior: meja.boleh_gerak() ? 'smooth' : 'auto' });
  }
})();
