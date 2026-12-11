(function () {
  'use strict';
  var el = meja.el;
  meja.pasang_layar('Level 5 - Terminal RouterOS', 'terminal');

  var tg = meja.mulai_tugas({
    id: 5,
    tujuan: [
      'Mengonfigurasi IP interface router dengan perintah <span class="ketik">/ip address add</span>.',
      'Memeriksa hasil konfigurasi dengan perintah <span class="ketik">print</span> dan menguji dengan <span class="ketik">/ping</span>.',
      'Mengetik perintah DHCP Client, DNS, dan NAT masquerade (Fase 2).',
      'Membuat aturan firewall filter lewat terminal.'
    ],
    tahap: [
      { judul: 'Fase 1: IP & ping', bantuan: '<span class="ketik">/ip address add address=192.168.11.1/24 interface=ether2</span><br><span class="ketik">/ip address add address=192.168.22.1/24 interface=ether3</span><br><span class="ketik">/ip address print</span><br><span class="ketik">/ping 192.168.22.2</span>' },
      { judul: 'Fase 2: internet', bantuan: '<span class="ketik">/ip dhcp-client add interface=ether1 add-default-route=yes</span><br><span class="ketik">/ip dns set servers=8.8.8.8 allow-remote-requests=yes</span><br><span class="ketik">/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade</span>' },
      { judul: 'Firewall', bantuan: '<span class="ketik">/ip firewall filter add chain=forward src-address=192.168.11.0/24 dst-address=192.168.22.0/24 protocol=icmp action=drop</span><br><span class="ketik">/ip firewall filter print</span>' }
    ],
    batas: [3, 6],
    saat_mulai: function () { el('perintah').focus(); }
  });
  if (tg.terkunci) { el('form-perintah').hidden = true; return; }

  var ruter = { alamat: [], dhcp: null, dns: { servers: '', remote: false }, nat: [], filter: [], identity: 'MikroTik' };
  var catat = { print_ip: false, ping: false, print_fl: false };

  var daftar_tugas = [
    { id: 'ip2', tahap: 1, t: 'Beri IP <code>192.168.11.1/24</code> pada <b>ether2</b>.', cek: function () { return punya('192.168.11.1/24', 'ether2'); } },
    { id: 'ip3', tahap: 1, t: 'Beri IP <code>192.168.22.1/24</code> pada <b>ether3</b>.', cek: function () { return punya('192.168.22.1/24', 'ether3'); } },
    { id: 'print', tahap: 1, t: 'Tampilkan daftar IP address untuk memeriksa hasilnya.', cek: function () { return catat.print_ip; } },
    { id: 'ping', tahap: 1, t: 'Ping PC2 (<code>192.168.22.2</code>) dari router. Windows Firewall PC2 sudah mengizinkan ping.', cek: function () { return catat.ping; } },
    { id: 'dhcp', tahap: 2, t: 'Pasang DHCP Client di <b>ether1</b> dengan default route.', cek: function () { return !!ruter.dhcp; } },
    { id: 'dns', tahap: 2, t: 'Atur DNS server <code>8.8.8.8</code> dan izinkan permintaan DNS dari PC.', cek: function () { return /(^|,)8\.8\.8\.8(,|$)/.test(ruter.dns.servers) && ruter.dns.remote; } },
    { id: 'nat', tahap: 2, t: 'Buat NAT <b>masquerade</b> untuk paket yang keluar lewat <b>ether1</b>.', cek: function () { return ruter.nat.length > 0; } },
    { id: 'fl', tahap: 3, t: 'Blokir <b>ping</b> dari 192.168.11.0/24 ke 192.168.22.0/24 (paket yang melewati router).', cek: function () { return ruter.filter.length > 0; } },
    { id: 'flprint', tahap: 3, t: 'Tampilkan daftar aturan firewall filter.', cek: function () { return catat.print_fl; } }
  ];
  var beres = {};
  function punya(a, i) { return ruter.alamat.some(function (x) { return x.a === a && x.i === i; }); }
  function render_tugas() {
    [1, 2, 3].forEach(function (n) {
      var aktif = tg.keadaan.tahap + 1;
      el('tugas-' + n).innerHTML = daftar_tugas.filter(function (t) { return t.tahap === n; }).map(function (t) {
        return '<li class="' + (beres[t.id] ? 'beres' : n === aktif ? 'jalan' : '') + '">' + t.t + '</li>';
      }).join('');
    });
  }
  render_tugas();
  function periksa_tugas() {
    var aktif = tg.keadaan.tahap + 1, baru = [];
    daftar_tugas.forEach(function (t) { if (!beres[t.id] && t.tahap === aktif && t.cek()) { beres[t.id] = true; baru.push(t); } });
    render_tugas();
    if (baru.length) {
      var sisa = daftar_tugas.filter(function (t) { return t.tahap === aktif && !beres[t.id]; }).length;
      meja.pesan('pesan_l5', 'ok', 'Tugas selesai: ' + baru.map(function (t) { return t.t.replace(/<[^>]+>/g, ''); }).join(' ') + (sisa ? ' (' + sisa + ' tugas lagi di tahap ini)' : ''));
      if (!sisa) setTimeout(function () { tg.tahap_selesai(aktif); render_tugas(); }, 700);
    }
  }

  var layar = el('layar');
  function tulis(html, kelas) {
    var d = document.createElement('div');
    if (kelas) d.className = kelas;
    d.innerHTML = html;
    layar.appendChild(d);
    layar.scrollTop = layar.scrollHeight;
  }
  function prompt() { return '<span class="prompt">[admin@' + meja.esc(ruter.identity) + '] &gt;</span> '; }
  tulis('MikroTik RouterOS 7.16.2 (simulasi MikroDesk 98)', 't_kuning');
  tulis('Router sudah di-reset tanpa konfigurasi bawaan. Ketik <b>help</b> untuk daftar perintah.', 't_redup');
  tulis(' ');

  var pohon = {
    ip: {
      address: { add: 1, print: 1 },
      'dhcp-client': { add: 1, print: 1 },
      dns: { set: 1, print: 1 },
      firewall: { nat: { add: 1, print: 1 }, filter: { add: 1, print: 1 } },
      route: { print: 1 }
    },
    interface: { print: 1 },
    system: { identity: { set: 1, print: 1 } },
    ping: 1,
    help: 1
  };
  var daftar_param = {
    'ip address add': ['address', 'interface', 'comment', 'disabled'],
    'ip dhcp-client add': ['interface', 'add-default-route', 'use-peer-dns', 'use-peer-ntp', 'disabled', 'comment'],
    'ip dns set': ['servers', 'allow-remote-requests'],
    'ip firewall nat add': ['chain', 'out-interface', 'action', 'src-address', 'comment'],
    'ip firewall filter add': ['chain', 'src-address', 'dst-address', 'protocol', 'action', 'comment'],
    'system identity set': ['name'],
    'ping': ['address', 'count', 'interval', 'size']
  };

  function jarak(a, b) {
    var d = [];
    for (var i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (var j = 1; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function urai(teks) {
    var asli = teks.replace(/\s+$/, '');
    var s = asli.replace(/^\s+/, '');
    var geser = asli.length - s.length;
    if (s.charAt(0) === '/') { s = s.slice(1); geser++; }
    var token = [], re = /\S+/g, m;
    while ((m = re.exec(s))) token.push({ t: m[0], kolom: m.index + geser + 1 });
    var hasil = [];
    token.forEach(function (tk) {
      if (tk.t.indexOf('=') < 0 && tk.t.indexOf('/') >= 0 && !/^[\d.]+\/\d+$/.test(tk.t)) {
        var off = 0;
        tk.t.split('/').forEach(function (b) { if (b) hasil.push({ t: b, kolom: tk.kolom + off }); off += b.length + 1; });
      } else hasil.push(tk);
    });
    var node = pohon, jalur = [], param = {}, posisi = [];
    for (var i = 0; i < hasil.length; i++) {
      var tk = hasil[i], kata = tk.t.toLowerCase();
      var sm = kata.indexOf('=');
      if (sm > 0) {
        if (node !== 1) return { galat: 'syntax error (line 1 column ' + tk.kolom + ')', ket: 'Parameter <span class="ketik">' + meja.esc(tk.t) + '</span> ditulis sebelum perintahnya lengkap.' };
        param[kata.slice(0, sm)] = tk.t.slice(sm + 1).toLowerCase();
        continue;
      }
      if (node === 1) { posisi.push(kata); continue; }
      if (kata === '?') return { jalur: 'help' };
      if (node[kata] !== undefined) { jalur.push(kata); node = node[kata]; continue; }
      var saran = Object.keys(node).filter(function (k) { return jarak(k, kata) <= 2; });
      return { galat: 'bad command name ' + meja.esc(tk.t) + ' (line 1 column ' + tk.kolom + ')',
        ket: saran.length ? 'Mungkin maksudmu <span class="ketik">' + saran.join(' / ') + '</span>?' : 'Yang tersedia di sini: <span class="ketik">' + Object.keys(node).join(', ') + '</span>.' };
    }
    if (node !== 1) return { menu: jalur.join(' '), pilihan: Object.keys(node) };
    return { jalur: jalur.join(' '), param: param, posisi: posisi };
  }

  var tahap_perintah = { 'ip dhcp-client add': 2, 'ip dns set': 2, 'ip firewall nat add': 2, 'ip firewall filter add': 3 };

  function galat(teks_router, ket) {
    tg.salah();
    tulis(meja.esc(teks_router), 't_err');
    meja.pesan('pesan_l5', 'error', ket);
  }
  function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s; }

  function jalankan(teks) {
    tulis(prompt() + meja.esc(teks));
    if (!teks.trim()) return;
    var u = urai(teks);
    if (u.galat) { galat(u.galat, u.ket); return; }
    if (u.menu !== undefined) {
      tulis('Itu baru nama menu. Tambahkan perintahnya: ' + u.pilihan.join(', '), 't_redup');
      meja.pesan('pesan_l5', 'info', 'Perintah belum lengkap. Contoh: <span class="ketik">/' + meja.esc(u.menu) + ' ' + u.pilihan[0] + (u.pilihan[0] === 'print' ? '' : ' …') + '</span>', true);
      return;
    }
    var j = u.jalur, p = u.param;

    if (daftar_param[j]) {
      var asing = Object.keys(p).filter(function (k) { return daftar_param[j].indexOf(k) < 0; });
      if (asing.length) {
        var dekat = daftar_param[j].filter(function (k) { return jarak(k, asing[0]) <= 3; });
        galat('expected end of command (line 1 column ' + (teks.toLowerCase().indexOf(asing[0] + '=') + 1) + ')',
          'Parameter <span class="ketik">' + meja.esc(asing[0]) + '</span> tidak dikenal untuk perintah ini.' + (dekat.length ? ' Mungkin maksudmu <span class="ketik">' + dekat[0] + '</span>?' : ' Yang dipakai: <span class="ketik">' + daftar_param[j].slice(0, 5).join(', ') + '</span>.'));
        return;
      }
    }
    var butuh = tahap_perintah[j];
    if (butuh && butuh > tg.keadaan.tahap + 1) {
      tulis('(perintah belum dijalankan)', 't_redup');
      meja.pesan('pesan_l5', 'info', 'Perintah itu untuk Tahap ' + butuh + '. Selesaikan dulu tugas tahap yang sedang aktif.', true);
      return;
    }
    var f = pelaksana[j];
    if (f) f(p, u.posisi);
    periksa_tugas();
  }

  var pelaksana = {
    'help': function () {
      tulis('Perintah yang dikenali simulasi ini:\n' +
        '  /ip address add | print          /ip dhcp-client add | print\n' +
        '  /ip dns set | print               /ip firewall nat add | print\n' +
        '  /ip firewall filter add | print   /ip route print\n' +
        '  /interface print                  /system identity set | print\n' +
        '  /ping <alamat> [count=n]', 't_redup');
    },
    'ip address add': function (p) {
      if (!p.address) return galat('failure: address not specified', 'Tulis alamatnya dengan <span class="ketik">address=…/24</span>.');
      if (!p.interface) return galat('failure: interface not specified', 'Tulis port tujuannya dengan <span class="ketik">interface=ether2</span> (atau ether3).');
      if (!/^ether[1-5]$/.test(p.interface)) return galat('input does not match any value of interface', 'Nama interface di router ini: ether1 sampai ether5.');
      var m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/.exec(p.address);
      if (!m || m.slice(1, 5).some(function (x) { return +x > 255; })) return galat('invalid value for argument address', 'Format alamat belum benar. Contoh: <span class="ketik">address=192.168.11.1/24</span>.');
      if (m[5] === undefined) return galat('(ditolak simulasi) address tanpa prefix → /32', 'Tanpa prefix RouterOS menganggap <b>/32</b>, sehingga PC tidak satu jaringan dengan gatewaynya. Tambahkan <b>/24</b>.');
      if (m[5] !== '24') return galat('(ditolak simulasi) prefix /' + m[5], 'Praktik memakai prefix <b>/24</b>.');
      var benar = { '192.168.11.1/24': 'ether2', '192.168.22.1/24': 'ether3' }[p.address];
      if (p.interface === 'ether1') return galat('(ditolak simulasi) ether1 adalah WAN', 'ether1 tidak diberi IP manual; nanti mendapat IP dari <b>DHCP Client</b> di Tahap 2.');
      if (!benar) return galat('(ditolak simulasi) alamat tidak sesuai tabel', 'Sesuai tabel praktik: <span class="ketik">192.168.11.1/24</span> di ether2 dan <span class="ketik">192.168.22.1/24</span> di ether3.');
      if (benar !== p.interface) return galat('(ditolak simulasi) interface tidak sesuai', '<span class="ketik">' + p.address + '</span> adalah gateway untuk PC yang kabelnya di <b>' + benar + '</b>, bukan ' + p.interface + '.');
      if (punya(p.address, p.interface)) { tulis('failure: already have such address', 't_err'); meja.pesan('pesan_l5', 'info', 'Alamat itu sudah terpasang.', true); return; }
      ruter.alamat.push({ a: p.address, i: p.interface });
      tulis('(tanpa keluaran berarti perintah berhasil)', 't_redup');
      meja.bunyi.ding();
    },
    'ip address print': function () {
      var s = 'Columns: ADDRESS, NETWORK, INTERFACE\n#  ' + pad('ADDRESS', 17) + pad('NETWORK', 14) + 'INTERFACE\n';
      ruter.alamat.forEach(function (x, i) { s += pad(i, 3) + pad(x.a, 17) + pad(x.a.replace(/\.1\/24$/, '.0'), 14) + x.i + '\n'; });
      if (ruter.dhcp) s += 'D  ' + pad('10.20.30.45/24', 17) + pad('10.20.30.0', 14) + 'ether1\n';
      tulis(meja.esc(s));
      if (punya('192.168.11.1/24', 'ether2') && punya('192.168.22.1/24', 'ether3')) catat.print_ip = true;
      else if (tg.keadaan.tahap === 0) meja.pesan('pesan_l5', 'info', 'Daftar belum lengkap. Tampilkan lagi setelah kedua IP terpasang.', true);
    },
    'ping': function (p, pos) {
      var t = p.address || pos[0];
      if (!t) return galat('failure: address not specified', 'Tulis alamat tujuannya, misalnya <span class="ketik">/ping 192.168.22.2</span>.');
      var n = Math.min(10, Math.max(1, parseInt(p.count, 10) || 4));
      var milik = ruter.alamat.map(function (x) { return x.a.split('/')[0]; });
      var status = null, ttl = 64, waktu = '0ms';
      if (milik.indexOf(t) >= 0) { ttl = 64; }
      else if (t === '192.168.22.2') { if (!punya('192.168.22.1/24', 'ether3')) status = 'no route to host'; else ttl = 128; }
      else if (t === '192.168.11.2') { if (!punya('192.168.11.1/24', 'ether2')) status = 'no route to host'; else ttl = 128; }
      else if (t === '8.8.8.8') { if (!ruter.dhcp) status = 'no route to host'; else { ttl = 117; waktu = '14ms'; } }
      else if (t === 'google.com') {
        if (!ruter.dns.servers) return galat('failure: dns name resolution failed', 'Router belum punya DNS server untuk menerjemahkan nama. Atur dulu <span class="ketik">/ip dns set servers=8.8.8.8</span> (Tahap 2).');
        if (!ruter.dhcp) status = 'no route to host'; else { ttl = 116; waktu = '18ms'; t = '142.250.4.100'; }
      } else status = 'timeout';
      var s = '  SEQ ' + pad('HOST', 18) + 'SIZE TTL TIME   STATUS\n';
      for (var i = 0; i < n; i++) s += '  ' + pad(i, 4) + pad(t, 18) + (status ? pad('', 15) + status : pad('56', 5) + pad(ttl, 4) + waktu) + '\n';
      s += '    sent=' + n + ' received=' + (status ? 0 : n) + ' packet-loss=' + (status ? 100 : 0) + '%';
      tulis(meja.esc(s), status ? 't_err' : 't_ok');
      if (status === 'no route to host') meja.pesan('pesan_l5', 'info', '<b>no route to host</b>: router belum mengenal jaringan tujuan. ' + (/^192/.test(t) ? 'Pasang dulu IP di interface yang menuju jaringan itu.' : 'Router belum punya default route ke internet (DHCP Client).'), true);
      if (!status && (p.address || pos[0]) === '192.168.22.2') catat.ping = true;
    },
    'ip dhcp-client add': function (p) {
      if (!p.interface) return galat('failure: interface not specified', 'Tulis <span class="ketik">interface=ether1</span>.');
      if (p.interface !== 'ether1') return galat('(ditolak simulasi) DHCP Client di ' + p.interface, p.interface + ' adalah port LAN. Server DHCP milik ISP ada di sisi <b>ether1</b>.');
      if (p['add-default-route'] && p['add-default-route'] !== 'yes') return galat('(ditolak simulasi) add-default-route=' + p['add-default-route'], 'Tanpa default route router tidak punya jalan ke internet. Pakai <span class="ketik">add-default-route=yes</span> (nilai bawaannya memang yes).');
      if (ruter.dhcp) { tulis('failure: dhcp-client on that interface already exists', 't_err'); return; }
      ruter.dhcp = { status: 'bound' };
      tulis('(tanpa keluaran berarti perintah berhasil)', 't_redup');
      meja.bunyi.ding();
    },
    'ip dhcp-client print': function () {
      var s = 'Columns: INTERFACE, USE-PEER-DNS, ADD-DEFAULT-ROUTE, STATUS, ADDRESS\n# INTERFACE  USE-PEER-DNS  ADD-DEFAULT-ROUTE  STATUS  ADDRESS\n';
      if (ruter.dhcp) s += '0 ether1     yes           yes                bound   10.20.30.45/24';
      tulis(meja.esc(s));
    },
    'ip dns set': function (p) {
      if (!p.servers && !p['allow-remote-requests']) return galat('(tidak ada yang diubah)', 'Tulis yang ingin diatur, misalnya <span class="ketik">servers=8.8.8.8 allow-remote-requests=yes</span>.');
      if (p.servers !== undefined) {
        if (!/(^|,)8\.8\.8\.8(,|$)/.test(p.servers)) return galat('(ditolak simulasi) servers=' + p.servers, /192\.168\./.test(p.servers) ? 'IP 192.168.x.x adalah IP privat di jaringan lokal, bukan server DNS internet. Pakai <b>8.8.8.8</b>.' : 'Sesuai modul, server DNS yang dipakai adalah <b>8.8.8.8</b>.');
        ruter.dns.servers = p.servers;
      }
      if (p['allow-remote-requests'] !== undefined) {
        if (p['allow-remote-requests'] !== 'yes') return galat('(ditolak simulasi) allow-remote-requests=' + p['allow-remote-requests'], 'PC memakai router sebagai DNS, jadi router harus mau melayani: <span class="ketik">allow-remote-requests=yes</span>.');
        ruter.dns.remote = true;
      }
      tulis('(tanpa keluaran berarti perintah berhasil)', 't_redup');
      if (!ruter.dns.remote) meja.pesan('pesan_l5', 'info', 'Server DNS tersimpan. Jangan lupa <span class="ketik">allow-remote-requests=yes</span> supaya PC boleh bertanya DNS ke router.', true);
      else if (!ruter.dns.servers) meja.pesan('pesan_l5', 'info', 'Allow Remote Requests aktif. Server DNS-nya belum diisi.', true);
    },
    'ip dns print': function () {
      tulis(meja.esc('                      servers: ' + ruter.dns.servers + '\n              dynamic-servers: ' + (ruter.dhcp ? '10.20.30.1' : '') + '\n        allow-remote-requests: ' + (ruter.dns.remote ? 'yes' : 'no')));
    },
    'ip firewall nat add': function (p) {
      var m = [];
      if (p.chain !== 'srcnat') m.push(p.chain ? 'Chain <b>' + meja.esc(p.chain) + '</b> tidak tepat; mengganti alamat <i>pengirim</i> memakai <b>srcnat</b>.' : 'Chain belum ditulis: <span class="ketik">chain=srcnat</span>.');
      if (p['out-interface'] !== 'ether1') m.push('Alamat diganti saat paket keluar lewat WAN: <span class="ketik">out-interface=ether1</span>.');
      if (p.action !== 'masquerade') m.push('Action yang mengganti IP privat dengan IP router adalah <span class="ketik">action=masquerade</span>.');
      if (m.length) return galat(p.chain ? '(ditolak simulasi) aturan NAT belum tepat' : 'failure: chain not specified', m.join(' '));
      ruter.nat.push(p);
      tulis('(tanpa keluaran berarti perintah berhasil)', 't_redup');
      meja.bunyi.ding();
    },
    'ip firewall nat print': function () {
      var s = 'Flags: X - disabled, I - invalid; D - dynamic\n';
      ruter.nat.forEach(function (x, i) { s += ' ' + i + '    chain=srcnat action=masquerade out-interface=ether1\n'; });
      tulis(meja.esc(s));
    },
    'ip firewall filter add': function (p) {
      var m = [], A = '192.168.11.0/24', B = '192.168.22.0/24';
      if (p.chain !== 'forward') m.push(p.chain === 'input' ? 'Chain <b>input</b> untuk paket menuju router itu sendiri. Ping PC1 ke PC2 <i>melewati</i> router: <span class="ketik">chain=forward</span>.' : 'Pakai <span class="ketik">chain=forward</span> untuk paket yang melewati router.');
      if (p['src-address'] === B && p['dst-address'] === A) m.push('src-address dan dst-address tertukar. Pengirim adalah jaringan PC1.');
      else {
        if (p['src-address'] !== A) m.push('Pengirim: <span class="ketik">src-address=' + A + '</span>.');
        if (p['dst-address'] !== B) m.push('Tujuan: <span class="ketik">dst-address=' + B + '</span>.');
      }
      if (p.protocol !== 'icmp') m.push('Ping memakai protokol ICMP: <span class="ketik">protocol=icmp</span>' + (p.protocol ? '' : ' (tanpa ini semua lalu lintas ikut terblokir)') + '.');
      if (p.action !== 'drop') m.push('Untuk memblokir: <span class="ketik">action=drop</span>.');
      if (m.length) return galat(p.chain ? '(ditolak simulasi) aturan filter belum tepat' : 'failure: chain not specified', m.join(' '));
      ruter.filter.push(p);
      tulis('(tanpa keluaran berarti perintah berhasil)', 't_redup');
      meja.bunyi.ding();
    },
    'ip firewall filter print': function () {
      var s = 'Flags: X - disabled, I - invalid; D - dynamic\n';
      ruter.filter.forEach(function (x, i) { s += ' ' + i + '    chain=forward action=drop protocol=icmp src-address=192.168.11.0/24\n      dst-address=192.168.22.0/24\n'; });
      tulis(meja.esc(s));
      if (ruter.filter.length) catat.print_fl = true;
    },
    'ip route print': function () {
      var s = 'Flags: D - DYNAMIC; A - ACTIVE; c - CONNECT, d - DHCP\nColumns: DST-ADDRESS, GATEWAY, DISTANCE\n';
      var n = 0;
      if (ruter.dhcp) s += 'DAd ' + pad(n++, 2) + pad('0.0.0.0/0', 18) + pad('10.20.30.1', 14) + '1\n';
      if (ruter.dhcp) s += 'DAc ' + pad(n++, 2) + pad('10.20.30.0/24', 18) + pad('ether1', 14) + '0\n';
      ruter.alamat.forEach(function (x) { s += 'DAc ' + pad(n++, 2) + pad(x.a.replace(/\.1\/24$/, '.0/24'), 18) + pad(x.i, 14) + '0\n'; });
      tulis(meja.esc(s));
      meja.pesan('pesan_l5', 'info', 'Tanda <b>c</b> = connected route: jaringan yang terpasang langsung di interface. ' + (ruter.dhcp ? 'Tanda <b>d</b> = default route dari DHCP Client.' : ''), true);
    },
    'interface print': function () {
      var s = 'Flags: R - RUNNING\nColumns: NAME, TYPE, MTU\n';
      ['ether1', 'ether2', 'ether3', 'ether4', 'ether5'].forEach(function (e, i) { s += pad(i, 2) + (i < 3 ? 'R ' : '  ') + pad(e, 8) + pad('ether', 7) + '1500\n'; });
      tulis(meja.esc(s));
    },
    'system identity set': function (p) {
      if (!p.name) return galat('failure: name not specified', 'Contoh: <span class="ketik">/system identity set name=Lab-TKJ</span>.');
      ruter.identity = p.name; tulis('(nama router diganti; lihat perubahan di prompt)', 't_redup');
    },
    'system identity print': function () { tulis(meja.esc('  name: ' + ruter.identity)); }
  };

  var riwayat = [], pos_r = 0;
  el('form-perintah').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = el('perintah').value;
    if (v.trim()) { riwayat.push(v); pos_r = riwayat.length; }
    el('perintah').value = '';
    jalankan(v);
  });
  el('perintah').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp' && riwayat.length) { e.preventDefault(); pos_r = Math.max(0, pos_r - 1); this.value = riwayat[pos_r]; }
    else if (e.key === 'ArrowDown' && riwayat.length) { e.preventDefault(); pos_r = Math.min(riwayat.length, pos_r + 1); this.value = riwayat[pos_r] || ''; }
  });
})();
