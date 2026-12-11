(function () {
  'use strict';
  var el = meja.el;
  meja.pasang_layar('Level 3 - Gerbang Internet', 'globe');

  var tg = meja.mulai_tugas({
    id: 3,
    tujuan: [
      'Membuat DHCP Client di ether1 sampai status <b>bound</b>.',
      'Mengatur DNS 8.8.8.8 dengan Allow Remote Requests.',
      'Membuat NAT masquerade (srcnat, out-interface ether1) dan menguji internet dari router dan PC.',
      'Menganalisis gangguan internet dari gejalanya.',
      'Membuat aturan firewall filter yang memblokir ping, mengujinya, lalu menonaktifkannya.',
      'Mengelompokkan pengaturan ke menu Winbox yang tepat.'
    ],
    tahap: [
      { judul: 'DHCP Client', bantuan: 'Klik <b>+</b>, pilih Interface <b>ether1</b>, Add Default Route <b>yes</b>, lalu OK.' },
      { judul: 'DNS', bantuan: 'Servers diisi <span class="ketik">8.8.8.8</span> dan centang <b>Allow Remote Requests</b>, lalu OK.' },
      { judul: 'NAT masquerade', bantuan: 'Chain <b>srcnat</b>, Out. Interface <b>ether1</b>, Action <b>masquerade</b>.' },
      { judul: 'Uji internet', bantuan: 'Klik keempat tombol uji satu per satu.' },
      { judul: 'Kasus gangguan', bantuan: 'Router bisa ke internet tetapi PC tidak → NAT. Bisa ping IP tetapi tidak bisa nama → DNS. DHCP Client tetap searching → kabel ether1 / sumber internet.' },
      { judul: 'Firewall filter', bantuan: 'Chain <b>forward</b>, Src <span class="ketik">192.168.11.0/24</span>, Dst <span class="ketik">192.168.22.0/24</span>, Protocol <b>icmp</b>, Action <b>drop</b>. Uji PC1 → PC2, lalu PC2 → PC1, tekan Disable, uji PC1 → PC2 lagi.' },
      { judul: 'Sortir kartu', bantuan: 'DHCP Client: interface ether1 dan Add Default Route. DNS: Servers dan Allow Remote Requests. NAT: srcnat, masquerade, Out. Interface. Filter Rules: forward, drop, icmp.' }
    ],
    batas: [3, 6]
  });
  if (tg.terkunci) return;

  el('topo-l3').innerHTML = meja.topologi({ aria: 'Topologi Level 3: ether1 ke internet, PC1 dan PC2 di ether2 dan ether3', label: { pc1: '192.168.11.2', pc2: '192.168.22.2', internet: 'ISP' } });
  var svg = el('topo-l3').querySelector('svg');
  meja.hidupkan_topologi(svg);
  meja.nyala_port(svg, 2, true); meja.nyala_port(svg, 3, true);
  svg.querySelector('#kabel_1').classList.add('lepas');

  el('dc-tambah').addEventListener('click', function () { el('dc-form').hidden = false; el('dc-iface').focus(); });
  el('dc-batal').addEventListener('click', function () { el('dc-form').hidden = true; });
  el('dc-ok').addEventListener('click', function () {
    var iface = el('dc-iface').value, rute = el('dc-route').value, m = [];
    if (iface !== 'ether1') m.push(iface + ' adalah port <b>LAN</b> ke PC. Server DHCP milik ISP ada di sisi <b>ether1</b> (WAN), jadi DHCP Client dipasang di ether1.');
    if (rute !== 'yes') m.push('Dengan Add Default Route <b>no</b>, router mendapat IP tetapi tidak punya jalan (default route) ke semua tujuan di internet. Pilih <b>yes</b>.');
    if (m.length) { tg.salah(); meja.pesan('pesan_t1', 'error', m.join(' ')); return; }
    el('dc-form').hidden = true; el('dc-tambah').disabled = true;
    var peer = el('dc-peerdns').checked ? 'yes' : 'no';
    function baris(ip, status) { el('dc-daftar').innerHTML = '<tr><td>ether1</td><td>' + peer + '</td><td>yes</td><td>' + ip + '</td><td id="dc-status">' + status + '</td></tr>'; }
    baris('', 'searching…');
    svg.querySelector('#kabel_1').classList.remove('lepas');
    meja.nyala_port(svg, 1, true);
    meja.pesan('pesan_t1', 'info', 'Router mengirim permintaan DHCP lewat ether1…', true);
    meja.kirim_paket(svg, [{ id: 'kabel_1' }, { id: 'kabel_1', balik: true }], { warna: '#7fd7ff' }).then(function () {
      baris('10.20.30.45/24', 'bound');
      meja.pesan('pesan_t1', 'ok', 'Status <b>bound</b>: router mendapat IP <span class="ketik">10.20.30.45/24</span> dari ISP dan otomatis menambahkan <b>default route</b> lewat gateway 10.20.30.1. Setara <code>/ip dhcp-client add interface=ether1 add-default-route=yes</code>.');
      setTimeout(function () { tg.tahap_selesai(1); }, 600);
    });
  });

  el('dns-ok').addEventListener('click', function () {
    var s = el('dns-server').value.trim(), remote = el('dns-remote').checked, m = [];
    if (!s) m.push('Kolom Servers masih kosong.');
    else if (s !== '8.8.8.8') {
      if (/^192\.168\./.test(s)) m.push('<span class="ketik">' + meja.esc(s) + '</span> adalah IP privat di jaringan lokal, bukan server DNS di internet. Praktik memakai <b>8.8.8.8</b>.');
      else m.push('Sesuai modul, server DNS yang dipakai adalah <b>8.8.8.8</b>.');
    }
    if (!remote) m.push('<b>Allow Remote Requests</b> belum dicentang. PC1 bertanya DNS ke router (192.168.11.1); tanpa centang ini, router menolak melayani PC.');
    if (m.length) { tg.salah(); meja.pesan('pesan_t2', 'error', m.join(' ')); return; }
    el('dns-ok').disabled = true;
    meja.pesan('pesan_t2', 'ok', 'Router kini bisa menerjemahkan nama ke IP dan melayani permintaan DNS dari PC. Setara <code>/ip dns set servers=8.8.8.8 allow-remote-requests=yes</code>.');
    setTimeout(function () { tg.tahap_selesai(2); }, 600);
  });

  el('nat-ok').addEventListener('click', function () {
    var c = el('nat-chain').value, o = el('nat-out').value, a = el('nat-action').value, m = [];
    if (c !== 'srcnat') m.push('Chain <b>dstnat</b> mengubah alamat <i>tujuan</i> (dipakai untuk port forwarding). Untuk mengganti alamat <i>pengirim</i> saat keluar, pakai <b>srcnat</b>.');
    if (o !== 'ether1') m.push(o ? o + ' adalah port LAN. Penggantian alamat dilakukan saat paket <b>keluar lewat ether1</b> ke internet.' : 'Out. Interface kosong berarti semua paket keluar ikut diubah, termasuk PC1 ke PC2. Pilih <b>ether1</b>.');
    if (a !== 'masquerade') m.push('Action <b>' + a + '</b> tidak mengganti IP privat PC dengan IP router. Yang dibutuhkan adalah <b>masquerade</b>.');
    if (m.length) { tg.salah(); meja.pesan('pesan_t3', 'error', m.join(' ')); return; }
    el('nat-ok').disabled = true;
    meja.pesan('pesan_t3', 'ok', 'Aturan NAT dibuat. Saat paket PC1 keluar lewat ether1, alamat pengirim <span class="ketik">192.168.11.2</span> diganti <span class="ketik">10.20.30.45</span>. Setara <code>/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade</code>.');
    setTimeout(function () { tg.tahap_selesai(3); }, 600);
  });

  var sudah_uji = {}, sibuk_uji = false;
  var ip_google = '142.250.4.100';
  var daftar_uji = {
    'r-ip': { seg: [{ id: 'kabel_1' }, { id: 'kabel_1', balik: true }], ket: 'Router bisa ke internet karena DHCP Client sudah <b>bound</b> dan memasang default route.',
      out: '[admin@MikroTik] > /ping 8.8.8.8 count=3\n  SEQ HOST            SIZE TTL TIME\n    0 8.8.8.8           56 117 14ms\n    1 8.8.8.8           56 117 13ms\n    2 8.8.8.8           56 117 14ms\n    sent=3 received=3 packet-loss=0%' },
    'r-nama': { seg: [{ id: 'kabel_1' }, { id: 'kabel_1', balik: true }], ket: 'Nama google.com berhasil diterjemahkan ke IP oleh DNS 8.8.8.8.',
      out: '[admin@MikroTik] > /ping google.com count=3\n  SEQ HOST            SIZE TTL TIME\n    0 ' + ip_google + '      56 116 18ms\n    1 ' + ip_google + '      56 116 17ms\n    2 ' + ip_google + '      56 116 18ms\n    sent=3 received=3 packet-loss=0%' },
    'p-ip': { seg: [{ id: 'kabel_2', balik: true }, { id: 'kabel_1' }, { id: 'kabel_1', balik: true }, { id: 'kabel_2' }], ket: 'PC1 bisa ke internet berkat <b>NAT masquerade</b>: di ether1 alamat 192.168.11.2 diganti 10.20.30.45, balasan kembali ke router lalu diteruskan ke PC1.',
      out: 'C:\\Users\\Siswa (PC1)> ping 8.8.8.8\n\nPinging 8.8.8.8 with 32 bytes of data:\nReply from 8.8.8.8: bytes=32 time=15ms TTL=116\nReply from 8.8.8.8: bytes=32 time=14ms TTL=116\nReply from 8.8.8.8: bytes=32 time=15ms TTL=116\nReply from 8.8.8.8: bytes=32 time=14ms TTL=116' },
    'p-nama': { seg: [{ id: 'kabel_2', balik: true }, { id: 'kabel_1' }, { id: 'kabel_1', balik: true }, { id: 'kabel_2' }], ket: 'PC1 bertanya DNS ke router (Allow Remote Requests), router menjawab dengan IP google.com, lalu ping lewat NAT.',
      out: 'C:\\Users\\Siswa (PC1)> ping google.com\n\nPinging google.com [' + ip_google + '] with 32 bytes of data:\nReply from ' + ip_google + ': bytes=32 time=19ms TTL=115\nReply from ' + ip_google + ': bytes=32 time=18ms TTL=115\nReply from ' + ip_google + ': bytes=32 time=18ms TTL=115\nReply from ' + ip_google + ': bytes=32 time=19ms TTL=115' }
  };
  document.querySelectorAll('[data-uji]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (sibuk_uji) return;
      var k = b.getAttribute('data-uji'), u = daftar_uji[k];
      sibuk_uji = true;
      el('cmd-net').textContent = 'Menjalankan ' + b.textContent + '…';
      meja.kirim_paket(svg, u.seg, { durasi: 380 }).then(function () {
        sibuk_uji = false;
        el('cmd-net').innerHTML = '<span class="t_ok">' + meja.esc(u.out) + '</span>';
        b.classList.add('sudah');
        if (!sudah_uji[k]) { sudah_uji[k] = true; b.textContent += ' [ok]'; }
        var n = Object.keys(sudah_uji).length;
        meja.pesan('pesan_t4', 'ok', u.ket + (n < 4 ? ' (' + n + '/4 uji)' : ' Semua uji berhasil: router dan PC sudah terhubung ke internet.'));
        if (n === 4 && tg.keadaan.tahap === 3) setTimeout(function () { tg.tahap_selesai(4); }, 700);
      });
    });
  });

  meja.pilgan(el('pg-kasus'), meja.kocok([
    { t: '<b>Kelompok 2:</b> router bisa ping 8.8.8.8, tetapi PC1 tidak bisa ping 8.8.8.8. Gateway PC1 sudah benar. Yang perlu diperiksa adalah …',
      o: ['NAT masquerade di IP → Firewall → NAT', 'DNS di IP → DNS', 'IP ether2', 'DHCP Client di ether1'], b: 0,
      j: 'Router sudah bisa ke internet (DHCP Client beres). IP privat PC baru bisa keluar dan menerima balasan bila ada NAT masquerade.',
      h: 'Router sendiri sudah tembus internet. Apa yang membedakan paket dari PC dengan paket dari router?' },
    { t: '<b>Kelompok 4:</b> PC1 bisa ping 8.8.8.8, tetapi <span class="ketik">ping google.com</span> menampilkan <i>could not find host</i>. Yang perlu diperiksa adalah …',
      o: ['NAT masquerade', 'DNS (Servers dan Allow Remote Requests)', 'Kabel ether1', 'Windows Firewall PC2'], b: 1,
      j: 'Ping ke IP berhasil berarti jalur internet dan NAT beres. Gagal hanya pada nama berarti penerjemah nama (DNS) bermasalah.',
      h: 'Yang gagal hanya ping ke <i>nama</i>, bukan ke IP.' },
    { t: '<b>Kelompok 6:</b> status DHCP Client di ether1 tetap <b>searching…</b> dan router tidak bisa ping 8.8.8.8. Yang perlu diperiksa pertama adalah …',
      o: ['Allow Remote Requests', 'Aturan firewall filter', 'Kabel ether1 dan sumber internetnya', 'Gateway PC1'], b: 2,
      j: 'Searching berarti router belum mendapat jawaban dari server DHCP ISP. Periksa dulu koneksi fisik: kabel ether1 dan sumber internetnya.',
      h: 'Urutan troubleshooting dimulai dari koneksi fisik.' }
  ]), {
    saat_salah: function () { tg.salah(); },
    saat_selesai: function () { setTimeout(function () { tg.tahap_selesai(5); }, 700); }
  });

  var aturan = null;
  var fl_langkah = ['Aturan aktif: ping PC1 → PC2 gagal', 'Aturan aktif: ping PC2 → PC1 ikut gagal (perhatikan paket balasan)', 'Nonaktifkan aturan dengan tombol Disable', 'Aturan nonaktif: ping PC1 → PC2 berhasil lagi'];
  var idx_f = 0, sibuk_f = false;
  function render_fl() {
    el('fl-langkah').innerHTML = fl_langkah.map(function (t, i) { return '<li class="' + (i < idx_f ? 'beres' : i === idx_f ? 'jalan' : '') + '">' + t + '</li>'; }).join('');
    if (aturan) {
      el('fl-daftar').innerHTML = '<tr class="' + (aturan.aktif ? '' : 'mati') + '"><td>0' + (aturan.aktif ? '' : ' X') + '</td><td>forward</td><td>192.168.11.0/24</td><td>192.168.22.0/24</td><td>icmp</td><td>drop</td></tr>';
      el('fl-disable').disabled = !aturan.aktif; el('fl-enable').disabled = aturan.aktif;
    }
  }
  render_fl();
  el('fl-ok').addEventListener('click', function () {
    var c = el('fl-chain').value, s = el('fl-src').value.trim(), d = el('fl-dst').value.trim(), p = el('fl-proto').value, a = el('fl-action').value, m = [];
    var A = '192.168.11.0/24', B = '192.168.22.0/24';
    if (c === 'input') m.push('Chain <b>input</b> untuk paket yang ditujukan <i>ke router itu sendiri</i>. Ping PC1 ke PC2 <b>melewati</b> router, jadi pakai <b>forward</b>.');
    else if (c === 'output') m.push('Chain <b>output</b> untuk paket yang dibuat router sendiri. Ping PC1 ke PC2 melewati router: pakai <b>forward</b>.');
    if (s === B && d === A) m.push('Src dan Dst tertukar. Pengirim (Src) adalah jaringan PC1 <span class="ketik">' + A + '</span>, tujuan (Dst) jaringan PC2 <span class="ketik">' + B + '</span>.');
    else {
      if (s !== A) m.push(s ? 'Src. Address <span class="ketik">' + meja.esc(s) + '</span> belum tepat. Tulis jaringan PC1 lengkap dengan prefix: <span class="ketik">' + A + '</span>.' : 'Src. Address masih kosong.');
      if (d !== B) m.push(d ? 'Dst. Address <span class="ketik">' + meja.esc(d) + '</span> belum tepat. Tulis jaringan PC2: <span class="ketik">' + B + '</span>.' : 'Dst. Address masih kosong.');
    }
    if (p !== 'icmp') m.push(p ? 'Protocol <b>' + p + '</b> bukan ping. Ping memakai protokol <b>icmp</b>.' : 'Protocol (semua) akan memblokir <i>seluruh</i> lalu lintas PC1 ke PC2, padahal yang diminta hanya ping (<b>icmp</b>).');
    if (a !== 'drop') m.push('Action <b>accept</b> justru mengizinkan. Untuk memblokir pakai <b>drop</b>.');
    if (m.length) { tg.salah(); meja.pesan('pesan_t6', 'error', m.join(' ')); return; }
    aturan = { aktif: true };
    el('fl-ok').disabled = true; el('fl-uji1').disabled = false; el('fl-uji2').disabled = false;
    render_fl();
    meja.pesan('pesan_t6', 'ok', 'Aturan dibuat dan aktif. Sekarang buktikan dengan ping.');
  });
  function uji_fl(arah) {
    if (sibuk_f || !aturan) return;
    sibuk_f = true;
    var seg, gagal = aturan.aktif;
    if (arah === 1) seg = gagal ? [{ id: 'kabel_2', balik: true }] : [{ id: 'kabel_2', balik: true }, { id: 'kabel_3' }, { id: 'kabel_3', balik: true }, { id: 'kabel_2' }];
    else seg = gagal ? [{ id: 'kabel_3', balik: true }, { id: 'kabel_2' }, { id: 'kabel_2', balik: true }] : [{ id: 'kabel_3', balik: true }, { id: 'kabel_2' }, { id: 'kabel_2', balik: true }, { id: 'kabel_3' }];
    meja.kirim_paket(svg, seg, { gagal: gagal, durasi: 420 }).then(function () {
      sibuk_f = false;
      var ket;
      if (arah === 1 && gagal) {
        ket = 'Ping PC1 → PC2 <b>Request timed out</b>: paket dari 192.168.11.0/24 ke 192.168.22.0/24 cocok dengan aturan dan dibuang (drop) di router.';
        if (idx_f === 0) idx_f = 1;
      } else if (arah === 2 && gagal) {
        ket = 'Ping PC2 → PC1 juga gagal. Permintaan PC2 sampai di PC1, tetapi <b>balasan</b> PC1 (dari 192.168.11.0/24 ke 192.168.22.0/24) cocok dengan aturan dan dibuang.';
        if (idx_f === 1) idx_f = 2;
        else if (idx_f === 0) { tg.salah(); ket += ' Tapi urutannya: uji PC1 → PC2 dulu.'; }
      } else if (arah === 1 && !gagal) {
        ket = 'Aturan nonaktif, ping PC1 → PC2 kembali berhasil. Firewall filter terbukti mengendalikan lalu lintas.';
        if (idx_f === 3) idx_f = 4;
      } else ket = 'Ping PC2 → PC1 berhasil karena aturan nonaktif.';
      render_fl();
      meja.pesan('pesan_t6', gagal ? 'info' : 'ok', ket, gagal);
      if (idx_f === 4) { el('fl-uji1').disabled = el('fl-uji2').disabled = true; setTimeout(function () { tg.tahap_selesai(6); }, 700); }
    });
  }
  el('fl-uji1').addEventListener('click', function () { uji_fl(1); });
  el('fl-uji2').addEventListener('click', function () { uji_fl(2); });
  el('fl-disable').addEventListener('click', function () {
    if (!aturan) return;
    if (idx_f < 2) { meja.pesan('pesan_t6', 'info', 'Buktikan dulu pengaruh aturan saat masih aktif (dua uji ping), baru dinonaktifkan.', true); return; }
    aturan.aktif = false; if (idx_f === 2) idx_f = 3; render_fl();
    meja.pesan('pesan_t6', 'info', 'Aturan dinonaktifkan (tanda X). Aturan tidak dihapus, hanya tidak dijalankan. Uji ping PC1 → PC2 lagi.', true);
  });
  el('fl-enable').addEventListener('click', function () { if (aturan) { aturan.aktif = true; render_fl(); } });

  var daftar_menu = { dhcp: 'IP → DHCP Client', dns: 'IP → DNS', nat: 'IP → Firewall → NAT', fl: 'IP → Firewall → Filter Rules' };
  var daftar_kartu = [
    { id: 'a1', t: 'Interface: ether1', k: 'meminta IP otomatis dari ISP', b: 'dhcp', j: 'diisi di jendela DHCP Client, port yang tersambung ke ISP.' },
    { id: 'a2', t: 'Add Default Route: yes', k: 'jalan ke semua tujuan internet', b: 'dhcp', j: 'pilihan di jendela DHCP Client.' },
    { id: 'a3', t: 'Servers: 8.8.8.8', k: 'penerjemah nama situs', b: 'dns', j: 'server DNS diisi di IP → DNS.' },
    { id: 'a4', t: 'Allow Remote Requests', k: 'PC boleh bertanya nama ke router', b: 'dns', j: 'dicentang di IP → DNS.' },
    { id: 'a5', t: 'Chain: srcnat', k: 'mengubah alamat pengirim', b: 'nat', j: 'srcnat adalah chain milik tab NAT.' },
    { id: 'a6', t: 'Action: masquerade', k: 'IP privat diganti IP ether1', b: 'nat', j: 'masquerade hanya ada di NAT.' },
    { id: 'a7', t: 'Out. Interface: ether1', k: 'alamat diganti saat keluar ke internet', b: 'nat', j: 'bagian aturan NAT masquerade.' },
    { id: 'a8', t: 'Chain: forward', k: 'paket yang melewati router', b: 'fl', j: 'chain Filter Rules untuk lalu lintas PC1 ↔ PC2.' },
    { id: 'a9', t: 'Action: drop', k: 'membuang paket yang cocok', b: 'fl', j: 'drop dipakai di Filter Rules untuk memblokir.' },
    { id: 'a10', t: 'Protocol: icmp', k: 'hanya lalu lintas ping', b: 'fl', j: 'dipilih saat membuat aturan blokir ping di Filter Rules.' }
  ];
  var wadah_sortir = el('target-sortir'), target_el = [];
  Object.keys(daftar_menu).forEach(function (k) {
    var t = meja.bikin('div', 'kotak_taruh', '<span class="nama_kotak">' + daftar_menu[k] + '</span><div class="isi_kotak"></div>');
    t.setAttribute('data-kotak', k); t.setAttribute('aria-label', 'Menu ' + daftar_menu[k]);
    wadah_sortir.appendChild(t); target_el.push(t);
  });
  var tertata = 0;
  meja.seret_taruh({
    baki: el('baki-sortir'), kotak: target_el,
    kartu: meja.kocok(daftar_kartu).map(function (c) { return { id: c.id, html: '<b>' + c.t + '</b><small>' + c.k + '</small>' }; }),
    cek: function (id, menu) {
      var c = daftar_kartu.filter(function (x) { return x.id === id; })[0];
      if (c.b === menu) {
        tertata++;
        meja.pesan('pesan_t7', 'ok', '<b>' + c.t + '</b>: ' + c.j + ' (' + tertata + '/' + daftar_kartu.length + ')');
        if (tertata === daftar_kartu.length) setTimeout(function () { tg.tahap_selesai(7); }, 600);
        return true;
      }
      tg.salah();
      meja.pesan('pesan_t7', 'error', '<b>' + c.t + '</b> bukan di ' + daftar_menu[menu] + '. Petunjuk: ' + c.k + '.');
      return false;
    }
  });
})();
