(function () {
  'use strict';
  var el = meja.el;
  meja.pasang_layar('Level 2 - IP, Gateway & Ping', 'router');

  var tg = meja.mulai_tugas({
    id: 2,
    tujuan: [
      'Memberi IP dengan prefix /24 pada ether2, ether3, dan ether4 lewat IP → Addresses.',
      'Mengatur IP, subnet mask, dan default gateway tiga PC, lalu memeriksanya dengan ipconfig.',
      'Menguji ping secara bertahap dan menganalisis penyebab ping gagal.',
      'Menjawab isian singkat tentang gateway, prefix, dan connected route.'
    ],
    tahap: [
      { judul: 'IP interface router', bantuan: 'Klik <b>+</b>, ketik <span class="ketik">192.168.11.1/24</span> dengan Interface <b>ether2</b>, OK. Ulangi untuk <span class="ketik">192.168.22.1/24</span> di ether3 dan <span class="ketik">192.168.33.1/24</span> di ether4. Jangan lupa /24.' },
      { judul: 'IP pada PC', bantuan: 'PC1: 192.168.11.2, mask 255.255.255.0, gateway 192.168.11.1. PC2: 192.168.22.2 / 255.255.255.0 / 192.168.22.1. PC3: 192.168.33.2 / 255.255.255.0 / 192.168.33.1. Gateway = IP port router yang tersambung ke PC itu.' },
      { judul: 'Uji ping', bantuan: 'Ikuti daftar langkah dari atas ke bawah. Saat PC1 → PC2 gagal padahal kedua gateway bisa di-ping, penyebabnya Windows Firewall PC2. Jalankan netsh di PC2. Untuk PC2 → PC1, jalankan netsh di PC1.' },
      { judul: 'Isian singkat', bantuan: 'Gateway PC3 = 192.168.33.1. /24 = 255.255.255.0. Tanpa prefix = /32. Perintah Windows = ipconfig. Jaringan yang terpasang langsung = connected route.' }
    ],
    batas: [2, 5]
  });
  if (tg.terkunci) return;

  el('topo-l2').innerHTML = meja.topologi({ pc3: true, aria: 'Topologi Level 2: PC1 di ether2, PC2 di ether3, PC3 di ether4', label: { pc1: 'Lab A', pc2: 'Lab B', pc3: 'Lab C' } });
  var svg = el('topo-l2').querySelector('svg');
  meja.hidupkan_topologi(svg);
  meja.nyala_port(svg, 1, true);
  ['kabel_2', 'kabel_3', 'kabel_4'].forEach(function (id) { svg.querySelector('#' + id).classList.add('lepas'); });

  var daftar_oktet = { pc1: 11, pc2: 22, pc3: 33 };
  var iface_pc = { pc1: 'ether2', pc2: 'ether3', pc3: 'ether4' };
  var iface_dari_oktet = { 11: 'ether2', 22: 'ether3', 33: 'ether4' };
  var lab = { 11: 'Lab A (PC1)', 22: 'Lab B (PC2)', 33: 'Lab C (PC3)' };
  var daftar_kabel = { pc1: 'kabel_2', pc2: 'kabel_3', pc3: 'kabel_4' };

  function parse_ip(s) {
    var m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(s).trim());
    if (!m) return null;
    var a = m.slice(1).map(Number);
    return a.some(function (x) { return x > 255; }) ? null : a;
  }
  function hitung_network(teks) {
    var m = /^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/.exec(teks.trim());
    if (!m) return '';
    var ip = parse_ip(m[1]), pre = +m[2];
    if (!ip || pre > 32) return '';
    var n = ((ip[0] << 24) >>> 0) + (ip[1] << 16) + (ip[2] << 8) + ip[3];
    var mask = pre === 0 ? 0 : (0xFFFFFFFF << (32 - pre)) >>> 0;
    var net = (n & mask) >>> 0;
    return [net >>> 24, (net >>> 16) & 255, (net >>> 8) & 255, net & 255].join('.');
  }

  var alamat = {};
  function render_alamat() {
    var baris = Object.keys(alamat).sort().map(function (k) {
      return '<tr><td>' + alamat[k] + '</td><td>' + hitung_network(alamat[k]) + '</td><td>' + k + '</td><td></td></tr>';
    }).join('');
    el('ad-daftar').innerHTML = baris || '<tr class="baris_kosong"><td colspan="4">Belum ada alamat.</td></tr>';
    el('ad-jumlah').textContent = Object.keys(alamat).length + ' items';
  }
  render_alamat();
  function cek_alamat(teks, iface) {
    var m = /^(\d{1,3}(?:\.\d{1,3}){3})(?:\/(\d{1,2}))?$/.exec(teks.trim());
    if (!m) return 'Format alamat belum benar. Contoh penulisan: <span class="ketik">192.168.11.1/24</span>.';
    var ip = parse_ip(m[1]);
    if (!ip) return 'Setiap oktet IP harus bernilai 0–255.';
    if (m[2] === undefined) return 'Prefix belum ditulis. Tanpa prefix RouterOS menganggapnya <b>/32</b> (jaringan berisi satu alamat), sehingga PC tidak dianggap satu jaringan dengan gatewaynya. Tambahkan <b>/24</b>.';
    if (+m[2] !== 24) return 'Praktik ini memakai prefix <b>/24</b> (subnet mask 255.255.255.0), bukan /' + m[2] + '.';
    if (ip[0] !== 192 || ip[1] !== 168 || !iface_dari_oktet[ip[2]]) return 'Jaringan ' + ip.slice(0, 3).join('.') + '.0/24 tidak ada di tabel praktik. Lihat tabel IP di atas.';
    if (ip[3] === 0) return '<span class="ketik">' + m[1] + '</span> adalah alamat <b>network</b> (alamat jaringannya sendiri), tidak boleh dipasang di interface.';
    if (ip[3] === 255) return '<span class="ketik">' + m[1] + '</span> adalah alamat <b>broadcast</b> jaringan /24, tidak boleh dipakai.';
    if (iface === 'ether1') return 'ether1 adalah <b>WAN</b>. IP-nya nanti diminta otomatis lewat <b>DHCP Client</b> (Level 3), bukan diisi manual.';
    if (iface === 'ether5') return 'ether5 tidak tersambung ke PC mana pun pada topologi ini.';
    var harus = iface_dari_oktet[ip[2]];
    if (iface !== harus) return 'Jaringan 192.168.' + ip[2] + '.0/24 milik ' + lab[ip[2]] + ', yang kabelnya ada di <b>' + harus + '</b>, bukan ' + iface + '.';
    if (ip[3] !== 1) return 'Menurut tabel, IP router di setiap jaringan adalah <b>.1</b> (192.168.' + ip[2] + '.1). Alamat .' + ip[3] + ' disiapkan untuk PC.';
    return '';
  }
  el('ad-tambah').addEventListener('click', function () {
    el('ad-form').hidden = false; el('ad-alamat').value = ''; el('ad-network').value = ''; el('ad-iface').value = 'ether1';
    el('ad-alamat').focus();
  });
  el('ad-batal').addEventListener('click', function () { el('ad-form').hidden = true; el('ad-tambah').focus(); });
  el('ad-alamat').addEventListener('input', function () { el('ad-network').value = hitung_network(this.value); });
  el('ad-alamat').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); el('ad-ok').click(); } });
  el('ad-ok').addEventListener('click', function () {
    var teks = el('ad-alamat').value.trim(), iface = el('ad-iface').value;
    if (!teks) { meja.pesan('pesan_t1', 'info', 'Kolom Address masih kosong.', true); return; }
    var salah = cek_alamat(teks, iface);
    if (salah) { tg.salah(); meja.pesan('pesan_t1', 'error', salah); return; }
    if (alamat[iface]) { meja.pesan('pesan_t1', 'info', iface + ' sudah punya alamat ' + alamat[iface] + '. Pilih interface lain.', true); return; }
    alamat[iface] = teks.replace(/\s/g, '');
    render_alamat();
    var n = +iface.slice(5);
    svg.querySelector('#kabel_' + n).classList.remove('lepas');
    meja.nyala_port(svg, n, true);
    el('ad-form').hidden = true;
    var sisa = 3 - Object.keys(alamat).length;
    meja.pesan('pesan_t1', 'ok', '<span class="ketik">' + alamat[iface] + '</span> terpasang di ' + iface + ', network ' + hitung_network(alamat[iface]) + '. ' + (sisa ? 'Tinggal ' + sisa + ' alamat lagi.' : 'Ketiga gateway sudah siap. Router kini mengenal tiga jaringan sebagai <b>connected route</b>.'));
    if (!sisa) setTimeout(function () { tg.tahap_selesai(1); }, 600);
    else el('ad-tambah').focus();
  });

  var pc_beres = {}, ip_pc = {};
  var wadah_pc = el('wadah-pc');
  ['pc1', 'pc2', 'pc3'].forEach(function (pc, i) {
    var P = pc.toUpperCase();
    var f = meja.bikin('div', 'wb form_pc');
    f.id = 'form-' + pc; f.hidden = i > 0;
    f.setAttribute('role', 'tabpanel'); f.setAttribute('aria-labelledby', 'tab-' + pc);
    f.innerHTML = '<div class="bar_judul"><span class="teks_judul">' + P + ' - Internet Protocol Version 4 (TCP/IPv4) Properties</span></div><div class="wb_isi">' +
      '<p>(o) Use the following IP address:</p>' +
      '<div class="baris_isian"><label for="' + pc + '-ip">IP address:</label><input type="text" class="ketik" id="' + pc + '-ip" autocomplete="off" spellcheck="false"></div>' +
      '<div class="baris_isian"><label for="' + pc + '-mask">Subnet mask:</label><input type="text" class="ketik" id="' + pc + '-mask" autocomplete="off" spellcheck="false"></div>' +
      '<div class="baris_isian"><label for="' + pc + '-gw">Default gateway:</label><input type="text" class="ketik" id="' + pc + '-gw" autocomplete="off" spellcheck="false"></div>' +
      '<div class="deret_tombol kanan"><button type="button" class="tombol tebal" id="' + pc + '-ok">OK</button></div></div>';
    wadah_pc.appendChild(f);
    el(pc + '-ok').addEventListener('click', function () { periksa_pc(pc); });
    f.querySelectorAll('input').forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); periksa_pc(pc); } }); });
  });
  function buka_tab_pc(pc) {
    document.querySelectorAll('.tab_pc [role=tab]').forEach(function (t) {
      var aktif = t.getAttribute('data-pc') === pc;
      t.setAttribute('aria-selected', aktif ? 'true' : 'false');
      el('form-' + t.getAttribute('data-pc')).hidden = !aktif;
    });
  }
  document.querySelectorAll('.tab_pc [role=tab]').forEach(function (t) {
    t.addEventListener('click', function () { buka_tab_pc(t.getAttribute('data-pc')); });
  });
  function periksa_pc(pc) {
    if (pc_beres[pc]) return;
    var n = daftar_oktet[pc], P = pc.toUpperCase();
    var ip = el(pc + '-ip').value.trim(), mask = el(pc + '-mask').value.trim(), gw = el(pc + '-gw').value.trim();
    var a = parse_ip(ip), g = parse_ip(gw), m = [];
    var gw_benar = '192.168.' + n + '.1';
    if (!a) m.push('IP address belum valid (contoh: 192.168.' + n + '.2).');
    else if (a[0] !== 192 || a[1] !== 168 || a[2] !== n) m.push(P + ' tersambung ke ' + iface_pc[pc] + ' (jaringan 192.168.' + n + '.0/24), jadi IP-nya harus diawali <b>192.168.' + n + '.</b>');
    else if (a[3] === 0 || a[3] === 255) m.push('Alamat .' + a[3] + ' adalah alamat ' + (a[3] ? 'broadcast' : 'network') + ', tidak bisa dipakai PC.');
    else if (a[3] === 1) m.push('192.168.' + n + '.1 sudah dipakai router sebagai gateway. Kalau PC memakai IP yang sama, terjadi <b>bentrok IP</b>. Pakai .2 sesuai tabel.');
    if (/^\/?\d{1,2}$/.test(mask)) m.push('Windows meminta subnet mask dalam format desimal bertitik, bukan prefix. /24 ditulis <b>255.255.255.0</b>.');
    else if (mask !== '255.255.255.0') m.push('Subnet mask untuk /24 adalah <b>255.255.255.0</b>.');
    if (!gw) m.push('Default gateway kosong: PC tidak tahu harus mengirim paket ke jaringan lain lewat mana.');
    else if (!g) m.push('Default gateway belum berupa IP yang valid.');
    else if (gw !== gw_benar) {
      if (g[2] !== n) m.push('Gateway harus satu jaringan dengan PC. Gateway ' + P + ' adalah IP ' + iface_pc[pc] + ', yaitu <b>' + gw_benar + '</b>.');
      else if (gw === ip) m.push('Gateway bukan IP PC sendiri, melainkan IP router di jaringan itu.');
      else m.push('Gateway ' + P + ' adalah IP port router yang tersambung dengannya (' + iface_pc[pc] + ' = ' + gw_benar + ').');
    }
    if (m.length) { tg.salah(); meja.pesan('pesan_t2', 'error', '<b>' + P + ':</b> ' + m.join(' ')); return; }
    pc_beres[pc] = true; ip_pc[pc] = ip;
    el(pc + '-ok').disabled = true;
    el(pc + '-ip').readOnly = el(pc + '-mask').readOnly = el(pc + '-gw').readOnly = true;
    el('tab-' + pc).textContent = P + ' [ok]';
    var ly = svg.querySelector('#layar_' + pc); if (ly) ly.classList.add('nyala');
    el('cmd-ipconfig').textContent = 'C:\\Users\\Siswa> ipconfig\n\nWindows IP Configuration\n\nEthernet adapter Ethernet (' + P + '):\n\n   IPv4 Address. . . . . . . . . . . : ' + ip + '\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . . . : ' + gw_benar + '\n\nC:\\Users\\Siswa> _';
    var sisa = ['pc1', 'pc2', 'pc3'].filter(function (x) { return !pc_beres[x]; });
    meja.pesan('pesan_t2', 'ok', P + ' sudah benar: satu jaringan dengan ' + iface_pc[pc] + ' dan gateway-nya ' + gw_benar + '. ' + (sisa.length ? 'Lanjut ke ' + sisa[0].toUpperCase() + '.' : 'Ketiga PC siap diuji.'));
    if (sisa.length) buka_tab_pc(sisa[0]);
    else { isi_target(); setTimeout(function () { tg.tahap_selesai(2); }, 600); }
  }

  var izin = { pc1: false, pc2: false, pc3: false };
  var target = [];
  function isi_target() {
    target = [
      { id: 'gw11', ip: '192.168.11.1', t: '192.168.11.1 (ether2)', router: true },
      { id: 'gw22', ip: '192.168.22.1', t: '192.168.22.1 (ether3)', router: true },
      { id: 'gw33', ip: '192.168.33.1', t: '192.168.33.1 (ether4)', router: true },
      { id: 'pc1', ip: ip_pc.pc1, t: ip_pc.pc1 + ' (PC1)' },
      { id: 'pc2', ip: ip_pc.pc2, t: ip_pc.pc2 + ' (PC2)' },
      { id: 'pc3', ip: ip_pc.pc3, t: ip_pc.pc3 + ' (PC3)' }
    ];
    el('ping-ke').innerHTML = target.map(function (t) { return '<option value="' + t.id + '">' + t.t + '</option>'; }).join('');
  }
  var daftar_langkah = [
    { dari: 'pc1', ke: 'gw11', t: 'PC1 → gateway sendiri (192.168.11.1)' },
    { dari: 'pc1', ke: 'gw22', t: 'PC1 → gateway jaringan lain (192.168.22.1)' },
    { dari: 'pc1', ke: 'pc2', t: 'PC1 → PC2 sampai berhasil' },
    { dari: 'pc2', ke: 'pc1', t: 'PC2 → PC1 sampai berhasil (bukti dua arah)' },
    { dari: 'pc3', ke: 'gw33', t: 'PC3 → gateway sendiri (192.168.33.1)' },
    { dari: 'pc3', ke: 'pc2', t: 'PC3 → PC2 (antar-Lab C dan Lab B)' }
  ];
  var idx_l = 0, diagnosa_beres = false, sibuk = false;
  function render_langkah() {
    el('daftar-ping').innerHTML = daftar_langkah.map(function (l, i) {
      return '<li class="' + (i < idx_l ? 'beres' : i === idx_l ? 'jalan' : '') + '">' + l.t + '</li>';
    }).join('');
  }
  render_langkah();
  ['pc1', 'pc2', 'pc3'].forEach(function (pc) {
    svg.querySelector('#alat_' + pc).addEventListener('click', function () {
      if (tg.keadaan.tahap === 2) { el('ping-dari').value = pc; tg.umumkan('Pengirim ping: ' + pc.toUpperCase()); }
    });
  });
  function cetak_ping(dari, t, berhasil) {
    var baris = 'C:\\Users\\Siswa (' + dari.toUpperCase() + ')> ping ' + t.ip + '\n\nPinging ' + t.ip + ' with 32 bytes of data:\n';
    var ttl = t.router ? 64 : (t.id === dari ? 128 : 127);
    for (var i = 0; i < 4; i++) baris += berhasil ? 'Reply from ' + t.ip + ': bytes=32 time<1ms TTL=' + ttl + '\n' : 'Request timed out.\n';
    baris += '\nPing statistics for ' + t.ip + ':\n    Packets: Sent = 4, Received = ' + (berhasil ? 4 : 0) + ', Lost = ' + (berhasil ? 0 : 4) + ' (' + (berhasil ? 0 : 100) + '% loss)';
    el('cmd-ping').innerHTML = '<span class="' + (berhasil ? 't_ok' : 't_err') + '">' + meja.esc(baris) + '</span>';
  }
  function simulasi(dari, ke) {
    var t = target.filter(function (x) { return x.id === ke; })[0];
    var seg, berhasil;
    if (t.router) { seg = [{ id: daftar_kabel[dari], balik: true }, { id: daftar_kabel[dari] }]; berhasil = true; }
    else if (ke === dari) { seg = []; berhasil = true; }
    else if (!izin[ke]) { seg = [{ id: daftar_kabel[dari], balik: true }, { id: daftar_kabel[ke] }]; berhasil = false; }
    else { seg = [{ id: daftar_kabel[dari], balik: true }, { id: daftar_kabel[ke] }, { id: daftar_kabel[ke], balik: true }, { id: daftar_kabel[dari] }]; berhasil = true; }
    return meja.kirim_paket(svg, seg, { gagal: !berhasil, durasi: 420 }).then(function () { cetak_ping(dari, t, berhasil); return { t: t, berhasil: berhasil }; });
  }
  el('tbl_ping').addEventListener('click', function () {
    if (sibuk || idx_l >= daftar_langkah.length) return;
    var dari = el('ping-dari').value, ke = el('ping-ke').value;
    sibuk = true; el('tbl_ping').disabled = true;
    el('cmd-ping').textContent = 'C:\\Users\\Siswa (' + dari.toUpperCase() + ')> ping …';
    simulasi(dari, ke).then(function (h) {
      sibuk = false; el('tbl_ping').disabled = false;
      nilai(dari, ke, h);
    });
  });
  function nilai(dari, ke, h) {
    var L = daftar_langkah[idx_l];
    if (dari === L.dari && ke === L.ke) {
      if (h.berhasil) {
        var pesan = {
          0: 'PC1 menjangkau gatewaynya. Kabel, IP PC1, dan IP ether2 sudah benar.',
          1: 'Ping ke 192.168.22.1 dijawab router sendiri lewat ether2: semua IP interface adalah milik router.',
          2: 'PC1 → PC2 berhasil! Paket lewat gateway 192.168.11.1, diteruskan router lewat ether3. TTL=127 karena melewati satu router.',
          3: 'Bukti dua arah lengkap. Balasan PC1 kembali lewat gateway PC2 (192.168.22.1).',
          4: 'PC3 menjangkau gatewaynya di ether4.',
          5: 'Lab C dan Lab B terhubung tanpa static route, karena ketiga jaringan adalah <b>connected route</b> di router.'
        }[idx_l];
        idx_l++; render_langkah();
        meja.pesan('pesan_t3', 'ok', pesan);
        if (idx_l >= daftar_langkah.length) setTimeout(function () { tg.tahap_selesai(3); }, 700);
      } else if (idx_l === 2 && !diagnosa_beres) {
        meja.pesan('pesan_t3', 'info', 'PC1 bisa menjangkau kedua gateway, tetapi PC2 <b>Request timed out</b>. Analisis dulu penyebabnya di kotak Diagnosis.', true);
        buka_diagnosa();
      } else if (idx_l === 3) {
        meja.pesan('pesan_t3', 'info', 'Sekarang arah sebaliknya yang gagal. Ingat hasil diagnosis tadi: komputer mana yang sekarang <b>menerima</b> ping dan masih menolaknya?', true);
      } else {
        meja.pesan('pesan_t3', 'info', 'Ping belum berhasil. Periksa panel Windows Firewall.', true);
      }
      return;
    }
    var lompat = daftar_langkah.some(function (l, i) { return i > idx_l && l.dari === dari && l.ke === ke; });
    if (lompat) {
      tg.salah();
      meja.pesan('pesan_t3', 'error', 'Urutan uji dilompati. Teknisi menguji dari yang terdekat supaya tahu di titik mana masalahnya. Langkah sekarang: <b>' + L.t + '</b>.');
    } else {
      meja.pesan('pesan_t3', 'info', 'Hasil ping ' + (h.berhasil ? 'berhasil' : 'gagal') + ', tetapi bukan uji yang sedang dicari. Langkah sekarang: <b>' + L.t + '</b>.', true);
    }
  }
  function buka_diagnosa() {
    if (!el('diagnosa').hidden) return;
    el('diagnosa').hidden = false;
    meja.pilgan(el('pg-diagnosa'), [{
      t: 'PC1 dapat ping 192.168.11.1 dan 192.168.22.1, tetapi ping ke PC2 <b>Request timed out</b>. Penyebab yang paling mungkin adalah …',
      o: ['Windows Firewall PC2 memblokir ping masuk', 'IP ether3 salah', 'Gateway PC1 salah', 'Router butuh static route ke 192.168.22.0/24'],
      b: 0,
      j: 'Kedua gateway terjangkau berarti kabel, IP router, dan gateway PC1 sudah benar. Jaringan 192.168.22.0/24 juga sudah connected route. Yang tersisa: PC2 sendiri menolak ping karena Windows Firewall. Panel firewall sekarang terbuka.',
      h: 'Kalau gateway PC1 atau IP ether3 salah, ping ke gateway pasti ikut gagal. Coba pikir lagi bagian mana yang belum terbukti bekerja.'
    }], {
      saat_salah: function () { tg.salah(); },
      saat_selesai: function () { diagnosa_beres = true; el('fw-panel').hidden = false; }
    });
    el('diagnosa').scrollIntoView({ behavior: meja.boleh_gerak() ? 'smooth' : 'auto', block: 'center' });
  }
  ['pc1', 'pc2', 'pc3'].forEach(function (pc) {
    el('fw-' + pc).addEventListener('click', function () {
      izin[pc] = true; this.disabled = true; this.textContent = pc.toUpperCase() + ': ping diizinkan [ok]';
      meja.pesan('pesan_t3', 'info', 'Aturan "Izinkan ping" aktif di ' + pc.toUpperCase() + '. Ulangi pingnya.', true);
      meja.bunyi.ding();
    });
  });

  var bank = [
    { t: 'Default gateway PC3 pada praktik ini adalah …', terima: ['192.168.33.1'], ph: '192.168.…', h: 'Gateway PC = IP port router yang tersambung dengan PC itu (ether4).', j: '192.168.33.1, IP ether4.' },
    { t: 'Subnet mask yang sama dengan prefix /24 adalah …', terima: ['255.255.255.0'], ph: '255.…', h: '/24 berarti 24 bit pertama bernilai 1, yaitu tiga oktet pertama.', j: '255.255.255.0.' },
    { t: 'IP router yang ditulis tanpa prefix dianggap RouterOS sebagai prefix …', terima: ['/32', '32', 'slash 32'], ph: '/…', h: 'Tanpa prefix, semua 32 bit dianggap bagian network.', j: '/32: jaringannya hanya satu alamat.' },
    { t: 'Perintah Command Prompt Windows untuk melihat IP, subnet mask, dan gateway PC adalah …', terima: ['ipconfig', 'ipconfig /all', 'ipconfig/all'], ph: 'perintah', h: 'Kamu melihat keluarannya di Tahap 2.', j: 'ipconfig.' },
    { t: 'Rute ke jaringan yang terpasang langsung di interface router disebut … route.', terima: ['connected', 'connected route', 'direct connected', 'directly connected'], ph: '… route', h: 'Kata Inggris yang berarti "terhubung".', j: 'Connected route: dikenali otomatis tanpa konfigurasi routing.' },
    { t: 'Alamat network dari PC2 (192.168.22.2/24) adalah …', terima: ['192.168.22.0', '192.168.22.0/24'], ph: '192.168.…', h: 'Pada /24, oktet terakhir alamat network bernilai 0.', j: '192.168.22.0/24.' },
    { t: 'Pesan ping di Windows ketika tidak ada balasan dalam batas waktu adalah "Request …"', terima: ['timed out', 'request timed out', 'time out', 'timeout', 'rto'], ph: 'Request …', h: 'Kamu melihatnya saat PC1 → PC2 gagal.', j: 'Request timed out (RTO).' }
  ];
  meja.isian(el('isian-l2'), meja.kocok(bank).slice(0, 4), {
    awalan: 'l2',
    saat_salah: function () { tg.salah(); },
    saat_selesai: function () { setTimeout(function () { tg.tahap_selesai(4); }, 600); }
  });
})();
