(function () {
  'use strict';
  var el = meja.el;
  meja.pasang_layar('Level 4 - Buru Menu Winbox', 'jendela');

  var jumlah = 10;
  var tg = meja.mulai_tugas({
    id: 4,
    tujuan: [
      'Mengenali fungsi menu-menu penting Winbox (T-1).',
      'Memilih menu yang tepat untuk tugas konfigurasi: IP address, DHCP Client, DNS, NAT, firewall, terminal, dan sistem.',
      'Bekerja teliti dan cepat: 10 kasus dalam 3 menit 30 detik.'
    ],
    tahap: [
      { judul: 'Buru 10 menu', bantuan: 'Hampir semua pengaturan jaringan ada di <b>IP &gt;</b> (Addresses, DHCP Client, DHCP Server, DNS, Firewall, Routes). Urusan router sendiri (nama, user, reset, reboot) ada di <b>System &gt;</b>. Ping tanpa mengetik ada di <b>Tools &gt; Ping</b>; mengetik perintah di <b>New Terminal</b>.' },
      { judul: 'Bonus kilat', bantuan: 'NAT dan Filter Rules sama-sama tab di IP → Firewall. Port fisik dilihat di Interfaces.' }
    ],
    batas: [2, 5],
    batas_waktu: 210,
    saat_mulai: function () { tampil_kasus(); }
  });
  if (tg.terkunci) return;

  var daftar_menu = [
    ['Quick Set'], ['CAPsMAN'], ['WiFi'], ['Interfaces'], ['Bridge'], ['PPP'], ['Switch'],
    ['IP', ['ARP', 'Addresses', 'DHCP Client', 'DHCP Server', 'DNS', 'Firewall', 'Hotspot', 'Pool', 'Routes', 'Services']],
    ['System', ['Clock', 'Identity', 'Logging', 'Password', 'Reboot', 'Reset Configuration', 'Users']],
    ['Queues'], ['Files'], ['Log'],
    ['Tools', ['Bandwidth Test', 'Ping', 'Torch', 'Traceroute']],
    ['New Terminal']
  ];
  var ket = {
    'Quick Set': 'pengaturan cepat untuk router rumahan.',
    'CAPsMAN': 'mengendalikan banyak access point dari satu router.',
    'WiFi': 'mengatur antarmuka nirkabel.',
    'Interfaces': 'daftar port fisik (ether1–ether5) beserta statusnya.',
    'Bridge': 'menggabungkan beberapa port menjadi satu jaringan lapisan 2.',
    'PPP': 'koneksi PPPoE/VPN.',
    'Switch': 'pengaturan chip switch bawaan.',
    'IP>ARP': 'tabel pasangan IP dan MAC Address.',
    'IP>Addresses': 'memberi IP pada interface router.',
    'IP>DHCP Client': 'meminta IP otomatis dari jaringan di atasnya (ISP).',
    'IP>DHCP Server': 'membagikan IP otomatis ke PC klien.',
    'IP>DNS': 'mengatur server DNS dan Allow Remote Requests.',
    'IP>Firewall': 'berisi tab Filter Rules (izinkan/blokir) dan NAT (ubah alamat).',
    'IP>Hotspot': 'halaman login pengguna WiFi publik.',
    'IP>Pool': 'kumpulan rentang alamat untuk DHCP Server.',
    'IP>Routes': 'tabel routing, termasuk default route.',
    'IP>Services': 'layanan akses router (winbox, ssh, www).',
    'System>Clock': 'jam dan tanggal router.',
    'System>Identity': 'nama router.',
    'System>Logging': 'aturan apa saja yang dicatat ke log.',
    'System>Password': 'mengganti password user yang sedang masuk.',
    'System>Reboot': 'menyalakan ulang router tanpa menghapus konfigurasi.',
    'System>Reset Configuration': 'menghapus konfigurasi, bisa tanpa konfigurasi bawaan.',
    'System>Users': 'menambah atau mengatur user dan grupnya.',
    'Queues': 'membatasi bandwidth.',
    'Files': 'berkas di router (backup, sertifikat).',
    'Log': 'catatan kejadian di router.',
    'Tools>Bandwidth Test': 'mengukur kecepatan antar-router MikroTik.',
    'Tools>Ping': 'jendela ping tanpa mengetik perintah.',
    'Tools>Torch': 'memantau lalu lintas di sebuah interface secara langsung.',
    'Tools>Traceroute': 'melacak router yang dilewati paket.',
    'New Terminal': 'mengetik perintah RouterOS secara langsung.'
  };
  var bank = [
    { t: 'Memberi IP 192.168.11.1/24 pada ether2.', j: ['IP>Addresses'] },
    { t: 'Melihat apakah ether3 sudah tersambung kabel (status running).', j: ['Interfaces'] },
    { t: 'Membuat router meminta IP otomatis dari modem ISP di ether1.', j: ['IP>DHCP Client'] },
    { t: 'PC bisa ping 8.8.8.8 tetapi tidak bisa membuka google.com. Periksa pengaturan di …', j: ['IP>DNS'] },
    { t: 'Membuat aturan masquerade agar PC bisa berinternet.', j: ['IP>Firewall'] },
    { t: 'Memblokir ping dari Lab A ke Lab B.', j: ['IP>Firewall'] },
    { t: 'Mengetik perintah /ip address print langsung di router.', j: ['New Terminal'] },
    { t: 'Menguji ping dari router ke 8.8.8.8 lewat jendela, tanpa mengetik perintah.', j: ['Tools>Ping'] },
    { t: 'Mengembalikan router ke kondisi kosong tanpa konfigurasi bawaan.', j: ['System>Reset Configuration'] },
    { t: 'Melihat tabel routing, misalnya default route dari DHCP Client.', j: ['IP>Routes'] },
    { t: 'Mengganti nama router menjadi Lab-TKJ.', j: ['System>Identity'] },
    { t: 'Membuat router membagikan IP otomatis ke PC di ether2.', j: ['IP>DHCP Server'] },
    { t: 'Menambahkan user baru untuk guru dengan password sendiri.', j: ['System>Users'] },
    { t: 'Melihat catatan kejadian, misalnya ada login yang gagal.', j: ['Log'] },
    { t: 'Memeriksa port LAN mana saja yang tergabung dalam bridge bawaan.', j: ['Bridge'] },
    { t: 'Menyalakan ulang router tanpa menghapus konfigurasinya.', j: ['System>Reboot'] }
  ];
  var soal = meja.kocok(bank).slice(0, jumlah);
  var idx = 0, kombo = 0, terbuka = null;

  function tampil_kasus() {
    if (idx >= soal.length) {
      el('teks-kasus').textContent = 'Semua menu ditemukan!';
      el('no-kasus').textContent = jumlah + '/' + jumlah;
      return;
    }
    el('no-kasus').textContent = (idx + 1) + '/' + jumlah;
    el('teks-kasus').textContent = soal[idx].t;
    el('bar-buru').style.width = (idx / jumlah * 100) + '%';
  }

  tampil_kasus();

  function render_menu() {
    var nav = el('wb-menu'); nav.innerHTML = '';
    daftar_menu.forEach(function (m, i) {
      var b = meja.bikin('button', terbuka === m[0] ? 'buka' : '', meja.ikon(m[1] ? 'folder' : 'jendela', 16) + m[0] + (m[1] ? '<span class="panah" aria-hidden="true">' + (terbuka === m[0] ? 'v' : '&gt;') + '</span>' : ''));
      b.type = 'button';
      b.setAttribute('data-menu', m[0]);
      if (m[1]) b.setAttribute('aria-expanded', terbuka === m[0] ? 'true' : 'false');
      b.addEventListener('click', function () {
        if (m[1]) { terbuka = terbuka === m[0] ? null : m[0]; render_menu(); var f = nav.querySelector('.wb_sub button'); if (f) f.focus(); else nav.querySelector('[data-menu="' + m[0] + '"]').focus(); return; }
        terbuka = null; render_menu(); pilih(m[0]);
      });
      nav.appendChild(b);
      if (m[1] && terbuka === m[0]) {
        var sub = meja.bikin('div', 'wb_sub');
        m[1].forEach(function (s) {
          var sb = meja.bikin('button', '', s); sb.type = 'button';
          sb.setAttribute('data-menu', m[0] + '>' + s);
          sb.addEventListener('click', function () { terbuka = null; render_menu(); pilih(m[0] + '>' + s); });
          sub.appendChild(sb);
        });
        nav.appendChild(sub);
      }
    });
  }
  render_menu();

  function buka_jendela(jalur, isi) {
    var nama = jalur.split('>').pop();
    el('wb-area').innerHTML = '<div class="wb"><div class="bar_judul"><span class="teks_judul">' + meja.esc(nama === 'Firewall' ? 'Firewall' : nama) + '</span><span class="tombol_bar" aria-hidden="true">x</span></div><div class="wb_isi">' + isi + '</div></div>';
  }

  function pilih(jalur) {
    var tampil = jalur.replace('>', ' → ');
    if (tg.keadaan.selesai || tg.keadaan.tahap > 0 || idx >= soal.length) { buka_jendela(jalur, meja.esc(ket[jalur] || '')); return; }
    var s = soal[idx];
    if (s.j.indexOf(jalur) >= 0) {
      kombo++;
      buka_jendela(jalur, 'Jendela <b>' + meja.esc(tampil) + '</b> terbuka: ' + meja.esc(ket[jalur] || ''));
      var k = el('kombo'); k.textContent = kombo >= 2 ? 'Kombo x' + kombo : '';
      meja.pesan('pesan_t1', 'ok', '<b>' + meja.esc(tampil) + '</b>: ' + meja.esc(ket[jalur] || ''));
      idx++;
      tampil_kasus();
      if (idx >= soal.length) {
        el('bar-buru').style.width = '100%';
        setTimeout(function () { tg.tahap_selesai(1); }, 700);
      }
    } else {
      kombo = 0; el('kombo').textContent = '';
      tg.salah();
      buka_jendela(jalur, '<b class="t_salah">Bukan jendela yang dicari.</b> ' + meja.esc(ket[jalur] || ''));
      meja.pesan('pesan_t1', 'error', '<b>' + meja.esc(tampil) + '</b> dipakai untuk ' + meja.esc(ket[jalur] || 'keperluan lain') + ' Coba menu lain.');
    }
  }

  meja.pilgan(el('pg-l4'), meja.kocok([
    { t: 'Aturan <b>NAT masquerade</b> dan aturan <b>blokir ping</b> sama-sama dibuat di menu …', o: ['IP → Firewall (tab berbeda: NAT dan Filter Rules)', 'IP → Routes', 'Interfaces', 'System → Users'], b: 0,
      j: 'Keduanya di IP → Firewall; masquerade di tab NAT, blokir ping di tab Filter Rules.', h: 'Ingat kasus masquerade dan blokir ping di babak tadi.' },
    { t: 'Bedanya <b>DHCP Client</b> dan <b>DHCP Server</b> adalah …', o: ['DHCP Client meminta IP untuk router dari ISP; DHCP Server membagikan IP ke PC', 'Keduanya sama saja', 'DHCP Client membagikan IP ke PC; DHCP Server meminta IP ke ISP', 'DHCP Server hanya untuk DNS'], b: 0,
      j: 'Client = meminta (dipasang di ether1). Server = membagikan (misalnya ke PC di ether2).', h: 'Client artinya pihak yang meminta layanan.' },
    { t: 'Kamu ingin menjalankan perintah <span class="ketik">/ip address print</span>. Menu yang dibuka adalah …', o: ['Log', 'New Terminal', 'Tools → Torch', 'Files'], b: 1,
      j: 'New Terminal menerima perintah RouterOS yang diketik.', h: 'Perintah diketik, bukan diklik.' }
  ]).slice(0, 2), {
    saat_salah: function () { tg.salah(); },
    saat_selesai: function () { setTimeout(function () { tg.tahap_selesai(2); }, 600); }
  });
})();
