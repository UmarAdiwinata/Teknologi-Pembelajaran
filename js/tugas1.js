(function () {
  'use strict';
  var el = meja.el;
  meja.pasang_layar('Level 1 - Sambung & Masuk', 'kabel');

  var mac = 'D4:CA:6D:3A:1F:20';
  var tg = meja.mulai_tugas({
    id: 1,
    tujuan: [
      'Colok kabel sesuai topologi (ether1 WAN, ether2 PC1, ether3 PC2).',
      'Login ke MikroTik pakai Winbox lewat MAC Address.',
      'Reset router dengan <b>No Default Configuration</b> dan tahu alasannya.',
      'Bedain router, RouterBOARD, RouterOS, dan Winbox.'
    ],
    tahap: [
      { judul: 'Colok kabel', bantuan: 'Internet selalu ke <b>ether1</b> (WAN). PC1 (Lab A) ke <b>ether2</b>, PC2 (Lab B) ke <b>ether3</b>. ether4 dan ether5 tidak dipakai.' },
      { judul: 'Login Winbox', bantuan: 'Tekan <b>Refresh</b>, klik sel <b>MAC Address</b> (bukan 0.0.0.0). Login <span class="ketik">admin</span>, Password <b>kosong</b>, lalu Connect.' },
      { judul: 'Reset konfigurasi', bantuan: 'Klik <b>System</b> lalu <b>Reset Configuration</b>. Centang cuma <b>No Default Configuration</b> (Do Not Backup bebas), tekan Reset Configuration, pilih Yes.' },
      { judul: 'Kuis kilat', bantuan: 'RouterBOARD = hardware, RouterOS = sistem operasi, Winbox = aplikasi GUI. IP 0.0.0.0 di Neighbors = router belum punya IP.' }
    ],
    batas: [2, 5]
  });
  if (tg.terkunci) return;

  el('topo_t1').innerHTML = meja.topologi({ aria: 'Topologi Level 1, kabel yang tercolok akan menyala', label: { pc1: 'Lab A', pc2: 'Lab B' } });
  var svg = el('topo_t1').querySelector('svg');
  meja.hidupkan_topologi(svg);
  ['kabel_1', 'kabel_2', 'kabel_3'].forEach(function (id) { svg.querySelector('#' + id).classList.add('lepas'); });

  var panel = el('panel_port'), port = [];
  for (var i = 1; i <= 5; i++) {
    var t = meja.bikin('div', 'kotak_taruh', '<span class="led_port" aria-hidden="true"></span><span class="lubang" aria-hidden="true"></span><span class="nama_kotak">ether' + i + '</span><div class="isi_kotak"></div>');
    t.setAttribute('data-kotak', 'p' + i);
    t.setAttribute('aria-label', 'Port ether' + i);
    panel.appendChild(t); port.push(t);
  }
  var pasangan = { net: 'p1', pc1: 'p2', pc2: 'p3' };
  var nama_kabel = { net: 'sumber internet', pc1: 'PC1 (Lab A)', pc2: 'PC2 (Lab B)' };
  var tercolok = 0;
  meja.seret_taruh({
    baki: el('baki_kabel'),
    kotak: port,
    kartu: [
      { id: 'pc1', html: 'Kabel dari PC1<small>Lab A, 192.168.11.0/24</small>' },
      { id: 'net', html: 'Kabel dari internet<small>modem / jaringan sekolah</small>' },
      { id: 'pc2', html: 'Kabel dari PC2<small>Lab B, 192.168.22.0/24</small>' }
    ],
    cek: function (kartu, p) {
      var n = p.slice(1);
      if (pasangan[kartu] === p) {
        tercolok++;
        meja.nyala_port(svg, +n, true);
        panel.querySelector('[data-kotak="' + p + '"]').classList.add('terisi');
        var ket = { net: 'ether1 jadi <b>WAN</b>, jalan ke internet.', pc1: 'ether2 jadi port <b>LAN</b> PC1, nanti jadi gateway Lab A.', pc2: 'ether3 jadi port <b>LAN</b> PC2, nanti jadi gateway Lab B.' }[kartu];
        meja.pesan('pesan_t1', 'ok', ket + (tercolok < 3 ? ' Lanjut kabel berikutnya.' : ' Semua kabel nyolok, lampu port nyala.'));
        if (tercolok === 3) meja.kirim_paket(svg, [{ id: 'kabel_2', balik: true }, { id: 'kabel_3' }]).then(function () { tg.tahap_selesai(1); });
        return true;
      }
      tg.salah();
      var alasan;
      if (p === 'p4' || p === 'p5') alasan = 'ether' + n + ' nggak dipakai di praktik ini. Yang dipakai cuma ether1, ether2, ether3.';
      else if (kartu === 'net') alasan = 'ether' + n + ' itu port <b>LAN</b> buat PC. Internet (WAN) masuk ke <b>ether1</b>.';
      else if (p === 'p1') alasan = 'ether1 dipakai buat <b>WAN</b> ke internet, bukan buat ' + nama_kabel[kartu] + '.';
      else alasan = 'ether' + n + ' itu buat ' + (p === 'p2' ? 'PC1 (Lab A)' : 'PC2 (Lab B)') + '. Kabel ' + nama_kabel[kartu] + ' masuk port satunya.';
      meja.pesan('pesan_t1', 'error', alasan);
      return false;
    }
  });

  var ketemu = false;
  el('tab_managed').addEventListener('click', function () {
    meja.pesan('pesan_t2', 'info', 'Tab <b>Managed</b> isinya router yang pernah disimpan. Router baru belum ada di sini, pakai <b>Neighbors</b>.', true);
  });
  el('lg_refresh').addEventListener('click', function () {
    el('lg_status').textContent = 'Searching...';
    el('lg_tabel').innerHTML = '<tr class="baris_kosong"><td colspan="5">Mencari...</td></tr>';
    setTimeout(function () {
      ketemu = true;
      el('lg_tabel').innerHTML = '<tr id="baris_router"><td><button type="button" class="sel_klik" data-isi="' + mac + '">' + mac + '</button></td>' +
        '<td><button type="button" class="sel_klik" data-isi="0.0.0.0">0.0.0.0</button></td><td>MikroTik</td><td>7.16.2</td><td>RB951Ui-2HnD</td></tr>';
      el('lg_status').textContent = '1 router ketemu.';
      meja.bunyi.tik();
      document.querySelectorAll('#lg_tabel .sel_klik').forEach(function (b) {
        b.addEventListener('click', function () {
          el('lg_ke').value = b.getAttribute('data-isi');
          el('baris_router').classList.add('dipilih');
          el('lg_status').textContent = 'Connect To = ' + b.getAttribute('data-isi');
        });
      });
    }, meja.boleh_gerak() ? 400 : 30);
  });
  el('lg_connect').addEventListener('click', function () {
    var ke = el('lg_ke').value.trim().toUpperCase().replace(/-/g, ':');
    var user = el('lg_user').value.trim(), pass = el('lg_pass').value;
    var salah = [];
    if (!ke) salah.push(ketemu ? 'Connect To masih kosong. Klik alamat router di Neighbors.' : 'Connect To masih kosong. Tekan <b>Refresh</b> dulu di Neighbors.');
    else if (ke === '0.0.0.0') salah.push('<span class="ketik">0.0.0.0</span> artinya router <b>belum punya IP</b>, jadi nggak bisa dihubungi lewat IP. Pakai <b>MAC Address</b>-nya.');
    else if (ke !== mac) salah.push('Router <span class="ketik">' + meja.esc(ke) + '</span> nggak ada. Pilih langsung dari Neighbors.');
    if (!user) salah.push('Login kosong. User bawaan MikroTik: <span class="ketik">admin</span>.');
    else if (user.toLowerCase() !== 'admin') salah.push('User <span class="ketik">' + meja.esc(user) + '</span> nggak ada di router baru. User bawaannya <span class="ketik">admin</span>.');
    if (pass !== '') salah.push('Password ditolak. Router latihan yang baru di-reset ini <b>belum dikasih password</b>, jadi dikosongkan.');
    if (salah.length) {
      tg.salah();
      el('lg_status').textContent = 'ERROR: could not connect';
      meja.pesan('pesan_t2', 'error', salah.join(' '));
      return;
    }
    el('lg_status').textContent = 'Connected to ' + mac;
    meja.pesan('pesan_t2', 'ok', 'Masuk lewat <b>MAC Address</b>, bisa walau router belum punya IP. Di lab, kalau guru sudah pasang password, pakai password itu.');
    el('lg_connect').disabled = true;
    setTimeout(function () { tg.tahap_selesai(2); }, 500);
  });

  var menu = [
    ['Quick Set', null, 'pengaturan cepat buat router rumahan. Nggak dipakai di praktik ini.'],
    ['Interfaces', null, 'daftar port fisik (ether1-ether5) dan statusnya.'],
    ['Bridge', null, 'gabungin beberapa port jadi satu jaringan. Konfigurasi bawaan pakai ini.'],
    ['IP', ['Addresses', 'DHCP Client', 'DNS', 'Firewall', 'Routes']],
    ['System', ['Clock', 'Identity', 'Reboot', 'Reset Configuration', 'Users']],
    ['New Terminal', null, 'jalanin perintah RouterOS, misalnya /ping.'],
    ['Log', null, 'catatan kejadian di router.']
  ];
  var ket_sub = {
    'IP>Addresses': 'kasih IP ke interface (Level 2).', 'IP>DHCP Client': 'minta IP otomatis dari ISP (Level 3).',
    'IP>DNS': 'atur server DNS (Level 3).', 'IP>Firewall': 'NAT dan Filter Rules (Level 3).', 'IP>Routes': 'tabel routing.',
    'System>Clock': 'jam dan tanggal router.', 'System>Identity': 'ganti nama router.',
    'System>Reboot': 'nyalain ulang <b>tanpa</b> hapus konfigurasi. Bukan ini.', 'System>Users': 'atur user dan password.'
  };
  var menu_el = el('menu_t3'), sub_el = null;
  function tutup_sub() {
    if (sub_el) { sub_el.remove(); sub_el = null; }
    menu_el.querySelectorAll('button[aria-expanded]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); x.classList.remove('buka'); });
  }
  menu.forEach(function (mn) {
    var b = meja.bikin('button', '', meja.ikon('jendela', 16) + mn[0] + (mn[1] ? '<span class="panah" aria-hidden="true">&gt;</span>' : ''));
    b.type = 'button';
    if (mn[1]) b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', function () {
      tutup_sub();
      if (!mn[1]) { el('ket_menu').innerHTML = '<b>' + mn[0] + '</b>: ' + mn[2]; return; }
      b.setAttribute('aria-expanded', 'true'); b.classList.add('buka');
      sub_el = meja.bikin('div', 'wb_sub');
      mn[1].forEach(function (s) {
        var sb = meja.bikin('button', '', s); sb.type = 'button';
        sb.addEventListener('click', function () {
          var jalur = mn[0] + '>' + s;
          if (jalur === 'System>Reset Configuration') {
            el('dlg_reset').hidden = false;
            el('ket_menu').innerHTML = 'Jendela <b>Reset Configuration</b> kebuka.';
            el('rs_keep').focus();
          } else el('ket_menu').innerHTML = '<b>' + mn[0] + ' &gt; ' + s + '</b>: ' + (ket_sub[jalur] || '');
        });
        sub_el.appendChild(sb);
      });
      b.insertAdjacentElement('afterend', sub_el);
      sub_el.querySelector('button').focus();
    });
    menu_el.appendChild(b);
  });

  el('rs_jalan').addEventListener('click', function () {
    var salah = [];
    if (!el('rs_nodef').checked) salah.push('<b>No Default Configuration</b> belum dicentang. Tanpa itu router masang lagi konfigurasi bawaan (bridge + 192.168.88.1), ether2 dan ether3 tetap nyatu.');
    if (el('rs_keep').checked) salah.push('<b>Keep User Configuration</b> nggak perlu, router praktik dibikin kosong beneran.');
    if (el('rs_caps').checked) salah.push('<b>CAPS Mode</b> itu buat access point yang dikontrol CAPsMAN, bukan buat praktik ini.');
    if (salah.length) { tg.salah(); meja.pesan('pesan_t3', 'error', salah.join(' ')); return; }
    meja.tanya('Reset Configuration', '<p>Router akan di-reset dan restart. Lanjut?</p>', 'Yes').then(function (ya) {
      if (!ya) { meja.pesan('pesan_t3', 'info', 'Reset dibatalkan.', true); return; }
      el('rs_jalan').disabled = true;
      [1, 2, 3].forEach(function (n) { meja.nyala_port(svg, n, false); });
      meja.pesan('pesan_t3', 'info', 'Router lagi reboot...', true);
      setTimeout(function () {
        [1, 2, 3].forEach(function (n) { meja.nyala_port(svg, n, true); });
        meja.pesan('pesan_t3', 'ok', 'Router nyala lagi tanpa konfigurasi bawaan. Sama dengan <code>/system reset-configuration no-defaults=yes</code>. ether2 dan ether3 sekarang bebas dikasih IP sendiri.');
        setTimeout(function () { tg.tahap_selesai(3); }, 400);
      }, meja.boleh_gerak() ? 1000 : 60);
    });
  });

  var bank = [
    { t: 'Sistem operasi di dalam router MikroTik namanya ...', o: ['RouterOS', 'RouterBOARD', 'Winbox', 'Cisco IOS'], b: 0, j: 'RouterOS = sistem operasinya, RouterBOARD = hardware-nya.', h: 'Yang ditanya sistem operasi, bukan hardware atau aplikasi.' },
    { t: 'Hardware router buatan MikroTik disebut ...', o: ['RouterOS', 'RouterBOARD', 'Winbox', 'Neighbors'], b: 1, j: 'RouterBOARD = perangkat keras MikroTik.', h: 'Cari yang artinya "papan" / perangkat fisik.' },
    { t: 'Fungsi utama <b>Winbox</b> adalah ...', o: ['Mengatur router MikroTik lewat tampilan grafis (GUI)', 'Bikin topologi di Packet Tracer', 'Ganti IP PC Windows', 'Mempercepat internet'], b: 0, j: 'Winbox = aplikasi resmi MikroTik buat ngatur router pakai klik menu.', h: 'Winbox dipakai di PC buat ngatur router, bukan PC-nya.' },
    { t: 'Di Neighbors router tampil dengan IP <span class="ketik">0.0.0.0</span>. Artinya ...', o: ['Router rusak', 'Router sudah nyambung internet', 'Router belum punya IP, jadi masuk lewat MAC Address', 'Kabelnya kebalik'], b: 2, j: '0.0.0.0 = belum ada IP. Winbox tetap bisa masuk pakai MAC.', h: 'Ingat cara login di Tahap 2.' },
    { t: 'Kenapa router di-reset pakai <b>No Default Configuration</b>?', o: ['Biar internet lebih cepat', 'Biar ether2 dan ether3 nggak gabung di bridge bawaan dan bisa dikasih IP sendiri-sendiri', 'Biar password admin berubah', 'Biar Winbox nggak bisa masuk'], b: 1, j: 'Konfigurasi bawaan gabungin port LAN dalam bridge, padahal kita butuh dua jaringan.', h: 'Apa isi konfigurasi bawaan, dan apa yang kita butuhkan?' },
    { t: 'Fungsi utama router adalah ...', o: ['Menguatkan sinyal kabel', 'Meneruskan paket antarjaringan yang berbeda', 'Menyimpan berkas bersama', 'Menghubungkan PC dalam satu jaringan saja'], b: 1, j: 'Router menghubungkan jaringan berbeda. Yang satu jaringan saja itu switch.', h: 'Bedakan router dengan switch.' },
    { t: 'Di praktik ini interface WAN (ke internet) adalah ...', o: ['ether1', 'ether2', 'ether3', 'ether5'], b: 0, j: 'ether1 = WAN; ether2 dan ether3 = LAN.', h: 'Ingat kabel di Tahap 1.' },
    { t: 'User bawaan buat login ke MikroTik adalah ...', o: ['root', 'admin', 'user', 'mikrotik'], b: 1, j: 'User bawaan RouterOS: admin.', h: 'Kamu ngetik ini di kolom Login.' }
  ];
  meja.pilgan(el('pg_t4'), meja.kocok(bank).slice(0, 4), {
    saat_salah: function () { tg.salah(); },
    saat_selesai: function () { setTimeout(function () { tg.tahap_selesai(4); }, 500); }
  });
})();
