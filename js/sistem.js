(function () {
  'use strict';

  var kunci_simpan = 'umar_winbox_save';

  var daftar_tugas = [
    { id: 1, file: 'tugas1.html', judul: 'Sambung & Masuk', jenis: 'adaptasi misi 1', ringkas: 'Colok kabel ke port yang benar, login Winbox lewat MAC, reset tanpa konfigurasi bawaan.' },
    { id: 2, file: 'tugas2.html', judul: 'IP, Gateway & Ping', jenis: 'adaptasi misi 2', ringkas: 'IP di ether2-ether4, IP tiga PC, lalu ping bertahap sampai semua nyambung.' },
    { id: 3, file: 'tugas3.html', judul: 'Gerbang Internet', jenis: 'adaptasi misi 3', ringkas: 'DHCP Client, DNS, NAT, kasus gangguan, firewall filter, sortir kartu.' },
    { id: 4, file: 'tugas4.html', judul: 'Buru Menu Winbox', jenis: 'game baru', ringkas: 'Baca kasus, klik menu Winbox yang pas. Ada batas waktu.' },
    { id: 5, file: 'tugas5.html', judul: 'Terminal RouterOS', jenis: 'game baru', ringkas: 'Ketik perintah RouterOS v7 di New Terminal.' },
    { id: 6, file: 'tugas6.html', judul: 'Susun Langkah', jenis: 'game baru', ringkas: 'Urutkan langkah Fase 1, Fase 2, troubleshooting, dan perjalanan paket.' }
  ];

  function data_kosong() {
    return { nama: '', opsi: { suara: true, gerak: true }, tugas: {}, ujian: null };
  }
  var data = data_kosong();
  try {
    var mentah = localStorage.getItem(kunci_simpan);
    if (mentah) data = JSON.parse(mentah) || data_kosong();
  } catch (e) { data = data_kosong(); }
  if (!data.opsi) data.opsi = { suara: true, gerak: true };
  if (!data.tugas) data.tugas = {};

  function simpan() {
    try { localStorage.setItem(kunci_simpan, JSON.stringify(data)); } catch (e) { }
  }
  function reset_progres() {
    data.tugas = {}; data.ujian = null;
    simpan();
  }

  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function kocok(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function bikin(tag, kelas, html) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function jeda(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function jam_menit(det) {
    det = Math.max(0, Math.round(det || 0));
    var m = Math.floor(det / 60), d = det % 60;
    return m + ':' + (d < 10 ? '0' : '') + d;
  }
  function boleh_gerak() {
    if (!data.opsi.gerak) return false;
    try { return !window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; }
  }
  function rapikan(s) {
    return String(s || '').toLowerCase()
      .replace(/[“”"'`]/g, '')
      .replace(/\s*(→|->|>|»)\s*/g, '>')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/[.,;:!]+$/, '');
  }
  function cocok(jawab, terima) {
    var a = rapikan(jawab), a2 = a.replace(/\s/g, '');
    if (!a) return false;
    return terima.some(function (t) { var b = rapikan(t); return a === b || a2 === b.replace(/\s/g, ''); });
  }

  var ctx_audio = null;
  function dua_sine(f1, f2, lama, vol, tunda) {
    if (!data.opsi.suara) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx_audio = ctx_audio || new AC();
      if (ctx_audio.state === 'suspended') ctx_audio.resume();
      var t = ctx_audio.currentTime + 0.01 + (tunda || 0);
      [f1, f2].forEach(function (f) {
        var o = ctx_audio.createOscillator(), g = ctx_audio.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(vol || 0.08, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
        o.connect(g); g.connect(ctx_audio.destination);
        o.start(t); o.stop(t + lama + 0.02);
      });
    } catch (e) { }
  }
  var bunyi = {
    klik: function () { dua_sine(1400, 2100, 0.03, 0.03); },
    ding: function () { dua_sine(1047, 1568, 0.45); },
    error: function () { dua_sine(220, 233, 0.35, 0.09); },
    chord: function () { dua_sine(523, 659, 0.5); dua_sine(784, 1047, 0.7, 0.07, 0.18); },
    tik: function () { dua_sine(1800, 2700, 0.06, 0.04); }
  };

  var warna_piksel = { k: '#000000', w: '#ffffff', g: '#c0c0c0', d: '#808080', b: '#000080', B: '#0000ff', c: '#008080', C: '#00ffff', y: '#ffff00', o: '#808000', r: '#ff0000', R: '#800000', G: '#00a000', h: '#008000' };
  var gambar_piksel = {
    komputer: ['................', '.kkkkkkkkkkkkkk.', '.kggggggggggggk.', '.kgbbbbbbbbbbgk.', '.kgbccccccccbgk.', '.kgbcCccccccbgk.', '.kgbccccccccbgk.', '.kgbccccccccbgk.', '.kgbbbbbbbbbbgk.', '.kggggggggggGgk.', '.kkkkkkkkkkkkkk.', '......kddk......', '....kkkkkkkk....', '...kggggggggk...', '...kkkkkkkkkk...', '................'],
    router: ['................', '..k..........k..', '..k..........k..', '...k........k...', '...k........k...', '....k......k....', 'kkkkkkkkkkkkkkkk', 'kddddddddddddddk', 'kdGGdGGdGGddyydk', 'kddddddddddddddk', 'kdwwkwwkwwkwwkdk', 'kdwwkwwkwwkwwkdk', 'kddddddddddddddk', 'kkkkkkkkkkkkkkkk', '.kk..........kk.', '................'],
    buku: ['................', '..kkkkkkkkkkk...', '..kbbbbbbbbbbk..', '..kbwwwwwwwwbk..', '..kbbbbbbbbbbk..', '..kbbwwwwwwbbk..', '..kbbbbbbbbbbk..', '..kbbbbbbbbbbk..', '..kbbbbbbbbbbk..', '..kbbbbbbbbbbk..', '..kbbbbbbbbbbk..', '..kbbbbbbbbbbk..', '..kwwwwwwwwwwk..', '..kgggggggggggk.', '...kkkkkkkkkkkk.', '................'],
    tanya: ['................', '.....kkkkkk.....', '...kkyyyyyykk...', '..kyyykkkkyyyk..', '.kyyykyyyykyyyk.', '.kyyyyyyyykyyyk.', '.kyyyyyyykkyyyk.', '.kyyyyyykkyyyyk.', '.kyyyyyykyyyyyk.', '.kyyyyyykyyyyyk.', '.kyyyyyyyyyyyyk.', '..kyyyyykyyyyk..', '...kkyyyyyykk...', '.....kkkkkk.....', '................', '................'],
    gir: ['......kkkk......', '......kddk......', '..kk.kddddk.kk..', '..kdkddddddkdk..', '...kddddddddk...', '.kkdddkkkkdddkk.', '.kddddkggkddddk.', '.kdddkggggkdddk.', '.kdddkggggkdddk.', '.kddddkggkddddk.', '.kkdddkkkkdddkk.', '...kddddddddk...', '..kdkddddddkdk..', '..kk.kddddk.kk..', '......kddk......', '......kkkk......'],
    info: ['................', '.....kkkkkk.....', '...kkwwwwwwkk...', '..kwwwwbbwwwwk..', '.kwwwwwbbwwwwwk.', '.kwwwwwwwwwwwwk.', '.kwwwwbbbwwwwwk.', '.kwwwwwbbwwwwwk.', '.kwwwwwbbwwwwwk.', '.kwwwwwbbwwwwwk.', '.kwwwwwbbwwwwwk.', '..kwwwbbbbwwwk..', '...kkwwwwwwkk...', '.....kkkkkk.....', '................', '................'],
    error: ['................', '.....kkkkkk.....', '...kkrrrrrrkk...', '..krrrrrrrrrrk..', '.krrwwrrrrwwrrk.', '.krrrwwrrwwrrrk.', '.krrrrwwwwrrrrk.', '.krrrrrwwrrrrrk.', '.krrrrwwwwrrrrk.', '.krrrwwrrwwrrrk.', '.krrwwrrrrwwrrk.', '..krrrrrrrrrrk..', '...kkrrrrrrkk...', '.....kkkkkk.....', '................', '................'],
    ok: ['................', '.....kkkkkk.....', '...kkGGGGGGkk...', '..kGGGGGGGGGGk..', '.kGGGGGGGGGwwGk.', '.kGGGGGGGGwwGGk.', '.kGGGGGGGwwGGGk.', '.kGwwGGGwwGGGGk.', '.kGGwwGwwGGGGGk.', '.kGGGwwwGGGGGGk.', '.kGGGGwGGGGGGGk.', '..kGGGGGGGGGGk..', '...kkGGGGGGkk...', '.....kkkkkk.....', '................', '................'],
    folder: ['................', '................', '..kkkkk.........', '.kyyyyyk........', 'kyyyyyyykkkkkkk.', 'kwwwwwwwwwwwwwyk', 'kyyyyyyyyyyyyyyk', 'kyyyyyyyyyyyyyyk', 'kyyyyyyyyyyyyyyk', 'kyyyyyyyyyyyyyyk', 'kyyyyyyyyyyyyyyk', 'kyyyyyyyyyyyyyyk', 'kooooooooooooook', 'kkkkkkkkkkkkkkkk', '................', '................'],
    piala: ['................', '...kkkkkkkkkk...', '.kkkywyyyyyykkk.', 'k..kywyyyyyyk..k', 'k..kywyyyyyyk..k', '.k.kyyyyyyyyk.k.', '..kkyyyyyyyykk..', '....kyyyyyyk....', '.....kyyyyk.....', '......kyyk......', '......kyyk......', '.....kooook.....', '....kooooook....', '...kkkkkkkkkk...', '................', '................'],
    kertas: ['................', '..kkkkkkkkkk....', '..kwwwwwwwwkk...', '..kwwwwwwwwkwk..', '..kwGwwwwwwkkkk.', '..kGwkkkkkwwwwk.', '..kwwwwwwwwwwwk.', '..kwGwwwwwwwwwk.', '..kGwkkkkkwwwwk.', '..kwwwwwwwwwwwk.', '..kwrwrwwwwwwwk.', '..kwwrwkkkkwwwk.', '..kwrwrwwwwwwwk.', '..kwwwwwwwwwwwk.', '..kkkkkkkkkkkkk.', '................'],
    gembok: ['................', '.....kkkkkk.....', '....kddddddk....', '...kdk....kdk...', '...kdk....kdk...', '...kdk....kdk...', '..kkkkkkkkkkkk..', '..kyyyyyyyyyyk..', '..kyyyykkyyyyk..', '..kyyyykkyyyyk..', '..kyyyyykyyyyk..', '..kyyyyykyyyyk..', '..kyyyyyyyyyyk..', '..kooooooooook..', '..kkkkkkkkkkkk..', '................'],
    terminal: ['................', 'kkkkkkkkkkkkkkkk', 'kbbbbbbbbbbbbwbk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkGkkkkkkkkkkkkk', 'kkkGkkkkkkkkkkkk', 'kkkkGkkkkkkkkkkk', 'kkkGkkkkkkkkkkkk', 'kkGkkkwwwwkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kggggggggggggggk', 'kkkkkkkkkkkkkkkk', '................', '................'],
    jendela: ['................', 'kkkkkkkkkkkkkkkk', 'kbbbbbbbbbbbgggk', 'kkkkkkkkkkkkkkkk', 'kgggggkwwwwwwwwk', 'kgddgdkwwwwwwwwk', 'kgggggkwkkkkkwwk', 'kgddgdkwwwwwwwwk', 'kgggggkwkkkkwwwk', 'kgddgdkwwwwwwwwk', 'kgggggkwkkkkkkwk', 'kgggggkwwwwwwwwk', 'kkkkkkkkkkkkkkkk', '................', '................', '................'],
    tangga: ['................', '............kkkk', '............kbbk', '............kbbk', '........kkkkkbbk', '........kcckkbbk', '........kcckkbbk', '....kkkkkcckkbbk', '....kGGkkcckkbbk', '....kGGkkcckkbbk', 'kkkkkGGkkcckkbbk', 'kyykkGGkkcckkbbk', 'kyykkGGkkcckkbbk', 'kkkkkkkkkkkkkkkk', '................', '................'],
    kabel: ['................', '....kkkkkk......', '...kwwwwwwk.....', '...kwykykwk.....', '...kwwwwwwk.....', '...kggggggk.....', '...kggggggk.....', '....kkggkk......', '.....khhk.......', '.....khhk.......', '.....khhkkkkk...', '......khhhhhhk..', '.......kkkkkhhk.', '...........khhk.', '...........khhk.', '................'],
    globe: ['................', '.....kkkkkk.....', '...kkBBBBBBkk...', '..kBBBGGBBBBBk..', '.kBBGGGGBBBBBBk.', '.kBGGGGGBBBGGBk.', '.kBBGGGBBBGGGBk.', '.kBBBGBBBBGGGBk.', '.kBBBBBBBBBGGBk.', '.kBBBBGGBBBBBBk.', '.kBBBGGGGBBBBBk.', '..kBBGGGBBBBBk..', '...kkBBBBBBkk...', '.....kkkkkk.....', '................', '................'],
    bintang: ['................', '.......kk.......', '.......kk.......', '......kyyk......', '......kyyk......', 'kkkkkkyyyykkkkkk', '.kyyyyyyyyyyyyk.', '..kyyyyyyyyyyk..', '...kyyyyyyyyk...', '...kyyyyyyyyk...', '..kyyyykkyyyyk..', '..kyyyk..kyyyk..', '.kyyk......kyyk.', '.kkk........kkk.', '................', '................']
  };
  gambar_piksel.bintang_kosong = gambar_piksel.bintang.map(function (b) { return b.replace(/y/g, 'g'); });
  var simpanan_ikon = {};
  function ikon(nama, ukuran) {
    ukuran = ukuran || 32;
    if (!simpanan_ikon[nama]) {
      var g = gambar_piksel[nama] || gambar_piksel.info, isi = '';
      g.forEach(function (baris, y) {
        var x = 0;
        while (x < 16) {
          var c = baris.charAt(x) || '.', p = 1;
          while (x + p < 16 && (baris.charAt(x + p) || '.') === c) p++;
          if (c !== '.') isi += '<rect x="' + x + '" y="' + y + '" width="' + p + '" height="1" fill="' + warna_piksel[c] + '"/>';
          x += p;
        }
      });
      simpanan_ikon[nama] = isi;
    }
    return '<svg class="piksel" viewBox="0 0 16 16" width="' + ukuran + '" height="' + ukuran + '" aria-hidden="true">' + simpanan_ikon[nama] + '</svg>';
  }
  function bintang(n, besar) {
    var s = '<span class="bintang' + (besar ? ' besar' : '') + '" role="img" aria-label="' + n + ' dari 3 bintang">';
    for (var i = 0; i < 3; i++) s += ikon(i < n ? 'bintang' : 'bintang_kosong', besar ? 40 : 20);
    return s + '</span>';
  }

  function terapkan_opsi() {
    document.documentElement.classList.toggle('tanpa_gerak', !data.opsi.gerak);
  }

  var isi_start = [
    ['index.html', 'komputer', 'Desktop'], ['peta.html', 'folder', 'Peta Level'], ['materi.html', 'buku', 'Materi'],
    ['bantuan.html', 'tanya', 'Petunjuk'], ['ujian.html', 'kertas', 'Kuis Akhir'], ['hasil.html', 'piala', 'Hasil'],
    ['-'], ['opsi.html', 'gir', 'Pengaturan'], ['tentang.html', 'info', 'Tentang']
  ];
  function pasang_layar(nama_tugas, ikon_tugas, dengan_ikon) {
    terapkan_opsi();
    var bar = bikin('nav', 'taskbar');
    bar.setAttribute('aria-label', 'Taskbar');
    bar.innerHTML = '<button type="button" class="tombol start" id="tbl_start" aria-expanded="false" aria-controls="menu_start">' + ikon('router', 20) + 'Start</button>' +
      '<span class="tugas_aktif">' + ikon(ikon_tugas || 'jendela', 16) + '<span>' + esc(nama_tugas || 'MikroDesk 98') + '</span></span>' +
      '<span class="baki_jam">' + ikon('komputer', 16) + '<span class="jam" id="jam_baki">--:--</span></span>';
    document.body.appendChild(bar);
    var menu = bikin('div', 'menu_start');
    menu.id = 'menu_start'; menu.hidden = true;
    menu.innerHTML = '<div class="pita" aria-hidden="true">MikroDesk 98</div><nav aria-label="Menu Start">' + isi_start.map(function (m) {
      return m[0] === '-' ? '<hr>' : '<a href="' + m[0] + '">' + ikon(m[1], 24) + m[2] + '</a>';
    }).join('') + '</nav>';
    document.body.appendChild(menu);
    var tbl = el('tbl_start');
    function atur_menu(buka) {
      menu.hidden = !buka; tbl.setAttribute('aria-expanded', buka ? 'true' : 'false'); tbl.setAttribute('aria-pressed', buka ? 'true' : 'false');
      if (buka) menu.querySelector('a').focus();
    }
    tbl.addEventListener('click', function (e) { e.stopPropagation(); atur_menu(menu.hidden); });
    document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) atur_menu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { atur_menu(false); tbl.focus(); } });
    function jam() {
      var d = new Date(), j = el('jam_baki');
      if (j) j.textContent = (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
    }
    jam(); setInterval(jam, 20000);
    if (dengan_ikon !== false) {
      var kiri = bikin('nav', 'ikon_kiri');
      kiri.setAttribute('aria-label', 'Ikon desktop');
      kiri.innerHTML = isi_start.filter(function (m) { return m[0] !== '-' && m[0] !== 'index.html'; }).map(function (m) {
        return '<a class="ikon_meja" href="' + m[0] + '">' + ikon(m[1], 32) + '<span>' + m[2] + '</span></a>';
      }).join('');
      document.body.appendChild(kiri);
      document.body.classList.add('ada_ikon');
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('.tombol, .ikon_meja, [role="tab"]');
      if (t && !t.hasAttribute('data-senyap')) bunyi.klik();
    }, true);
    document.querySelectorAll('[data-ikon]').forEach(function (x) { x.outerHTML = ikon(x.getAttribute('data-ikon'), +(x.getAttribute('data-ukuran') || 16)); });
    var np = el('nama_pemain');
    if (np) np.textContent = data.nama ? 'Pemain: ' + data.nama : '';
  }

  var no_dialog = 0;
  function dialog(o) {
    no_dialog++;
    var id_judul = 'judul_dialog_' + no_dialog, asal = document.activeElement;
    var latar = bikin('div', 'dialog_latar');
    var jdl = bikin('div', 'jendela dialog');
    jdl.setAttribute('role', o.jenis === 'error' || o.jenis === 'tanya' ? 'alertdialog' : 'dialog');
    jdl.setAttribute('aria-modal', 'true');
    jdl.setAttribute('aria-labelledby', id_judul);
    var nama_ikon = { error: 'error', ok: 'ok', tanya: 'tanya' }[o.jenis] || 'info';
    jdl.innerHTML = '<div class="bar_judul"><span class="teks_judul" id="' + id_judul + '">' + esc(o.judul) + '</span>' +
      (o.bisa_tutup === false ? '' : '<button type="button" class="tombol_bar" aria-label="Tutup">x</button>') + '</div>' +
      '<div class="isi_dialog">' + ikon(nama_ikon, 32) + '<div>' + o.isi + '</div></div><div class="deret_tombol"></div>';
    var deret = jdl.querySelector('.deret_tombol'), sudah = false;
    function tutup() {
      if (sudah) return; sudah = true;
      latar.remove();
      document.removeEventListener('keydown', tekan, true);
      if (asal && asal.focus && document.contains(asal)) asal.focus();
    }
    (o.tombol || [{ teks: 'OK', tebal: true }]).forEach(function (t) {
      var b = bikin('button', 'tombol' + (t.tebal ? ' tebal' : ''), t.teks);
      b.type = 'button';
      if (t.id) b.id = t.id;
      b.style.minWidth = '80px';
      b.addEventListener('click', function () { if (t.aksi && t.aksi(tutup, jdl) === false) return; tutup(); });
      deret.appendChild(b);
    });
    var x = jdl.querySelector('.bar_judul .tombol_bar');
    if (x) x.addEventListener('click', tutup);
    function tekan(e) {
      if (e.key === 'Escape' && o.bisa_tutup !== false) { e.preventDefault(); tutup(); return; }
      if (e.key === 'Tab') {
        var f = jdl.querySelectorAll('button, input, select, a[href]');
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }
    document.addEventListener('keydown', tekan, true);
    latar.appendChild(jdl);
    document.body.appendChild(latar);
    if (o.jenis === 'error') bunyi.error();
    var fokus = jdl.querySelector('input') || jdl.querySelector('.deret_tombol .tebal') || jdl.querySelector('.deret_tombol button');
    if (fokus) setTimeout(function () { fokus.focus(); }, 20);
    return { tutup: tutup, el: jdl };
  }
  function tanya(judul, isi, teks_ya) {
    return new Promise(function (r) {
      dialog({ judul: judul, isi: isi, jenis: 'tanya', tombol: [
        { teks: teks_ya || 'Ya', tebal: true, aksi: function () { r(true); } },
        { teks: 'Batal', aksi: function () { r(false); } }
      ] });
    });
  }

  function pesan(target, jenis, html, diam) {
    if (typeof target === 'string') target = el(target);
    if (!target) return;
    target.className = 'pesan ' + jenis;
    var judul = jenis === 'ok' ? 'Berhasil' : jenis === 'error' ? 'Error' : 'Info';
    target.innerHTML = ikon(jenis === 'ok' ? 'ok' : jenis === 'error' ? 'error' : 'info', 32) + '<span><b class="judul_pesan">' + judul + '</b>' + html + '</span>';
    if (!diam) { if (jenis === 'ok') bunyi.ding(); else if (jenis === 'error') bunyi.error(); }
  }

  function pilgan(wadah, daftar, o) {
    o = o || {};
    var sisa = daftar.length;
    daftar.forEach(function (s, i) {
      var blok = bikin('div', 'soal');
      var urut = kocok(s.o.map(function (teks, k) { return { teks: teks, k: k }; }));
      blok.innerHTML = '<p class="teks_soal"><span class="no_soal">' + (i + 1) + '</span><span>' + s.t + '</span></p><div class="daftar_pilihan"></div><div class="pesan" role="status" aria-live="polite"></div>';
      var dp = blok.querySelector('.daftar_pilihan'), fb = blok.querySelector('.pesan');
      urut.forEach(function (op, n) {
        var b = bikin('button', 'tombol pilihan', '<b>' + 'abcde'[n] + '.</b> <span>' + op.teks + '</span>');
        b.type = 'button';
        b.setAttribute('data-senyap', '');
        b.addEventListener('click', function () {
          if (op.k === s.b) {
            b.classList.add('benar');
            dp.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
            pesan(fb, 'ok', s.j || '');
            sisa--;
            if (o.saat_benar) o.saat_benar(i);
            if (!sisa && o.saat_selesai) o.saat_selesai();
          } else {
            b.classList.add('keliru'); b.disabled = true;
            pesan(fb, 'error', s.h || 'Baca lagi soalnya, coba pilihan lain.');
            if (o.saat_salah) o.saat_salah(i);
          }
        });
        dp.appendChild(b);
      });
      wadah.appendChild(blok);
    });
  }

  function isian(wadah, daftar, o) {
    o = o || {};
    var sisa = daftar.length;
    daftar.forEach(function (s, i) {
      var id = (o.awalan || 'isi') + '_' + i;
      var blok = bikin('div', 'isian_blok');
      blok.innerHTML = '<label for="' + id + '" class="teks_soal"><span class="no_soal">' + (i + 1) + '</span><span>' + s.t + '</span></label>' +
        '<div class="isian_baris"><input type="text" id="' + id + '" autocomplete="off" spellcheck="false" placeholder="' + esc(s.ph || 'jawaban') + '">' +
        '<button type="button" class="tombol" data-senyap>Periksa</button></div><div class="pesan" role="status" aria-live="polite"></div>';
      var inp = blok.querySelector('input'), btn = blok.querySelector('button'), fb = blok.querySelector('.pesan');
      function periksa() {
        if (!inp.value.trim()) { pesan(fb, 'info', 'Isi dulu jawabannya.', true); return; }
        if (cocok(inp.value, s.terima)) {
          inp.readOnly = true; btn.disabled = true; blok.classList.add('lulus');
          pesan(fb, 'ok', s.j || '');
          sisa--;
          if (o.saat_benar) o.saat_benar(i);
          if (!sisa && o.saat_selesai) o.saat_selesai();
        } else {
          pesan(fb, 'error', s.h || 'Cek lagi ejaannya.');
          if (o.saat_salah) o.saat_salah(i);
        }
      }
      btn.addEventListener('click', periksa);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); periksa(); } });
      wadah.appendChild(blok);
    });
  }

  function seret_taruh(o) {
    var baki = o.baki, mode = o.mode || 'langsung', kotak = o.kotak;
    var kartu = {}, dipilih = null, abaikan_klik = 0, seret = null;
    var info = bikin('p', 'info_seret');
    info.setAttribute('aria-live', 'polite');
    baki.insertAdjacentElement('afterend', info);
    function umumkan(t) { info.textContent = t; }
    function wadah_isi(t) { return t.querySelector('.isi_kotak') || t; }

    function pilih(id) {
      if (dipilih && kartu[dipilih]) { kartu[dipilih].classList.remove('dipilih'); kartu[dipilih].setAttribute('aria-pressed', 'false'); }
      kotak.concat(mode === 'slot' ? [baki] : []).forEach(function (t) { t.classList.toggle('siap', !!id); });
      dipilih = id;
      if (id) {
        kartu[id].classList.add('dipilih'); kartu[id].setAttribute('aria-pressed', 'true');
        umumkan('Dipilih: "' + kartu[id].textContent + '". Sekarang pilih kotak tujuan.');
      }
    }
    function taruh(id, t) {
      var k = kartu[id];
      if (!k || !t) return;
      pilih(null);
      if (mode === 'langsung') {
        if (t === baki) return;
        if (o.cek(id, t.getAttribute('data-kotak'))) {
          wadah_isi(t).appendChild(k);
          k.classList.add('kunci'); k.disabled = true; k.removeAttribute('aria-pressed');
          t.classList.add('pas'); setTimeout(function () { t.classList.remove('pas'); }, 600);
          umumkan('');
        } else {
          k.classList.add('ditolak'); setTimeout(function () { k.classList.remove('ditolak'); }, 600);
          t.classList.add('meleset'); setTimeout(function () { t.classList.remove('meleset'); }, 600);
          k.focus();
        }
      } else {
        if (t !== baki) {
          var lama = wadah_isi(t).querySelector('.kartu_seret');
          if (lama && lama !== k) baki.appendChild(lama);
        }
        wadah_isi(t).appendChild(k);
        umumkan('Kartu ditaruh di ' + (t === baki ? 'baki' : t.getAttribute('aria-label')) + '.');
        if (o.saat_ubah) o.saat_ubah();
        k.focus();
      }
    }
    function kotak_di(x, y) {
      var e = document.elementFromPoint(x, y);
      if (!e) return null;
      var t = e.closest('[data-kotak]');
      if (t && (kotak.indexOf(t) >= 0 || (mode === 'slot' && t === baki))) return t;
      return null;
    }
    document.addEventListener('pointermove', function (e) {
      if (!seret) return;
      if (!seret.jalan) {
        if (Math.abs(e.clientX - seret.x) + Math.abs(e.clientY - seret.y) < 8) return;
        seret.jalan = true;
        var k = kartu[seret.id];
        seret.bayang = k.cloneNode(true);
        seret.bayang.classList.add('bayang_seret'); seret.bayang.classList.remove('dipilih');
        seret.bayang.style.width = seret.lebar + 'px';
        document.body.appendChild(seret.bayang);
        k.classList.add('diseret');
        pilih(null);
      }
      e.preventDefault();
      seret.bayang.style.left = (e.clientX - seret.dx) + 'px';
      seret.bayang.style.top = (e.clientY - seret.dy) + 'px';
      var t = kotak_di(e.clientX, e.clientY);
      if (t !== seret.sorot) {
        if (seret.sorot) seret.sorot.classList.remove('sorot');
        if (t) t.classList.add('sorot');
        seret.sorot = t;
      }
    }, { passive: false });
    function lepas(e, batal) {
      if (!seret) return;
      var s = seret; seret = null;
      if (!s.jalan) return;
      abaikan_klik = Date.now() + 60;
      s.bayang.remove();
      if (s.sorot) s.sorot.classList.remove('sorot');
      kartu[s.id].classList.remove('diseret');
      if (batal) return;
      var t = kotak_di(e.clientX, e.clientY);
      if (t) taruh(s.id, t);
    }
    document.addEventListener('pointerup', function (e) { lepas(e, false); });
    document.addEventListener('pointercancel', function (e) { lepas(e, true); });

    o.kartu.forEach(function (c) {
      var k = bikin('button', 'kartu_seret', c.html);
      k.type = 'button';
      k.setAttribute('data-kartu', c.id);
      k.setAttribute('aria-pressed', 'false');
      k.setAttribute('data-senyap', '');
      k.addEventListener('pointerdown', function (e) {
        if ((e.pointerType === 'mouse' && e.button !== 0) || k.disabled) return;
        var r = k.getBoundingClientRect();
        seret = { id: c.id, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, lebar: r.width, jalan: false };
      });
      k.addEventListener('click', function (e) {
        e.stopPropagation();
        if (Date.now() < abaikan_klik || k.disabled) return;
        bunyi.klik();
        pilih(dipilih === c.id ? null : c.id);
      });
      k.addEventListener('dragstart', function (e) { e.preventDefault(); });
      kartu[c.id] = k;
      baki.appendChild(k);
    });
    function pasang_kotak(t) {
      if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '0');
      if (!t.hasAttribute('role')) t.setAttribute('role', 'button');
      t.addEventListener('click', function () {
        if (Date.now() < abaikan_klik) return;
        if (dipilih) taruh(dipilih, t); else umumkan('Pilih kartu dulu, baru kotaknya.');
      });
      t.addEventListener('keydown', function (e) {
        if (e.target !== t) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.click(); }
      });
    }
    kotak.forEach(pasang_kotak);
    if (mode === 'slot') {
      baki.setAttribute('data-kotak', 'baki');
      baki.setAttribute('aria-label', 'Baki kartu');
      pasang_kotak(baki);
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dipilih) pilih(null); });
    return {
      isi: function () {
        var h = {};
        kotak.forEach(function (t) { var k = wadah_isi(t).querySelector('.kartu_seret'); h[t.getAttribute('data-kotak')] = k ? k.getAttribute('data-kartu') : null; });
        return h;
      },
      kunci_semua: function () { Object.keys(kartu).forEach(function (k) { kartu[k].disabled = true; kartu[k].classList.add('kunci'); }); }
    };
  }

  function topologi(o) {
    o = o || {};
    var L = o.label || {}, pc3 = !!o.pc3;
    var px = [236, 278, 320, 362, 404];
    var posisi = { pc1: 110, pc2: pc3 ? 330 : 500, pc3: 550 };
    function pc(id, x, nama, ket) {
      return '<g class="alat" id="alat_' + id + '" tabindex="0" role="button" aria-label="' + nama + (ket ? ', ' + ket : '') + '">' +
        '<rect class="bingkai" x="' + (x - 42) + '" y="262" width="84" height="56" fill="#c0c0c0" stroke="#000" stroke-width="2"/>' +
        '<rect class="layar" id="layar_' + id + '" x="' + (x - 35) + '" y="268" width="70" height="40" fill="#000080"/>' +
        '<text x="' + x + '" y="293" text-anchor="middle" class="lbl" style="fill:#fff;font-weight:bold">' + nama + '</text>' +
        '<rect x="' + (x - 10) + '" y="318" width="20" height="8" fill="#808080"/><rect x="' + (x - 24) + '" y="326" width="48" height="5" fill="#404040"/>' +
        '<text x="' + x + '" y="348" text-anchor="middle" class="lbl_kecil">' + (ket || '') + '</text></g>';
    }
    var s = '<svg class="topo" viewBox="0 0 660 360" role="group" aria-label="' + esc(o.aria || 'Topologi: internet, router MikroTik, PC') + '">';
    s += '<path id="kabel_1" class="kabel" d="M' + px[0] + ',150 C' + px[0] + ',95 330,110 330,78"/>';
    s += '<path id="kabel_2" class="kabel" d="M' + px[1] + ',196 C' + px[1] + ',240 ' + posisi.pc1 + ',225 ' + posisi.pc1 + ',262"/>';
    s += '<path id="kabel_3" class="kabel" d="M' + px[2] + ',196 C' + px[2] + ',235 ' + posisi.pc2 + ',225 ' + posisi.pc2 + ',262"/>';
    if (pc3) s += '<path id="kabel_4" class="kabel" d="M' + px[3] + ',196 C' + px[3] + ',240 ' + posisi.pc3 + ',225 ' + posisi.pc3 + ',262"/>';
    s += '<g class="alat" id="alat_internet" tabindex="0" role="button" aria-label="Internet' + (L.internet ? ', ' + L.internet : '') + '">' +
      '<path class="bingkai" d="M270 70 h-6 v-14 h8 v-12 h18 v-10 h44 v8 h22 v12 h14 v16 z" fill="#ffffff" stroke="#000080" stroke-width="2"/>' +
      '<text x="318" y="58" text-anchor="middle" class="lbl" style="font-weight:bold">Internet</text>' +
      (L.internet ? '<text x="400" y="48" class="lbl_kecil">' + L.internet + '</text>' : '') + '</g>';
    s += '<g class="alat" id="alat_router" tabindex="0" role="button" aria-label="Router MikroTik' + (L.router ? ', ' + L.router : '') + '">' +
      '<rect class="bingkai" x="196" y="140" width="250" height="62" fill="#303030" stroke="#000" stroke-width="2"/>' +
      '<text x="208" y="160" style="font:bold 12px Tahoma,sans-serif;fill:#fff">MikroTik</text>';
    for (var i = 0; i < 5; i++) {
      s += '<rect class="led" id="led_' + (i + 1) + '" x="' + (px[i] + 5) + '" y="148" width="7" height="7"/>' +
        '<rect x="' + (px[i] - 12) + '" y="170" width="24" height="20" fill="#c0c0c0" stroke="#000"/>' +
        '<rect x="' + (px[i] - 6) + '" y="184" width="12" height="6" fill="#404040"/>';
    }
    s += '</g>';
    var tampil_port = o.semua_port ? [0, 1, 2, 3, 4] : (pc3 ? [0, 1, 2, 3] : [0, 1, 2]);
    tampil_port.forEach(function (j) { s += '<text x="' + px[j] + '" y="' + (j % 2 ? 230 : 216) + '" text-anchor="middle" class="lbl_kecil" style="font-size:11px">ether' + (j + 1) + '</text>'; });
    s += pc('pc1', posisi.pc1, 'PC1', L.pc1) + pc('pc2', posisi.pc2, 'PC2', L.pc2);
    if (pc3) s += pc('pc3', posisi.pc3, 'PC3', L.pc3);
    s += '<g id="lapis_paket"></g></svg>';
    return s;
  }

  function kirim_paket(svg, segmen, o) {
    o = o || {};
    var NS = 'http://www.w3.org/2000/svg';
    var g = document.createElementNS(NS, 'g');
    g.innerHTML = '<rect x="-11" y="-8" width="22" height="16" fill="' + (o.warna || '#ffff00') + '" stroke="#000" stroke-width="2"/><path d="M-11 -8 L0 1 L11 -8" fill="none" stroke="#000" stroke-width="2"/>';
    svg.querySelector('#lapis_paket').appendChild(g);
    var cepat = !boleh_gerak(), durasi = cepat ? 1 : (o.durasi || 650);
    function taruh_di(p) { g.setAttribute('transform', 'translate(' + Math.round(p.x / 4) * 4 + ',' + Math.round(p.y / 4) * 4 + ')'); }
    function satu(sg) {
      return new Promise(function (r) {
        var path = svg.querySelector('#' + sg.id);
        if (!path) { r(); return; }
        path.classList.add('lewat');
        var pj = path.getTotalLength(), mulai = null;
        if (cepat) { taruh_di(path.getPointAtLength(sg.balik ? 0 : pj)); setTimeout(function () { path.classList.remove('lewat'); r(); }, 60); return; }
        function langkah(ts) {
          if (mulai === null) mulai = ts;
          var f = Math.min(1, (ts - mulai) / durasi);
          taruh_di(path.getPointAtLength(sg.balik ? pj * (1 - f) : pj * f));
          if (f < 1) requestAnimationFrame(langkah); else { path.classList.remove('lewat'); r(); }
        }
        requestAnimationFrame(langkah);
      });
    }
    var p = Promise.resolve();
    segmen.forEach(function (sg) { p = p.then(function () { return satu(sg); }); });
    return p.then(function () {
      if (o.gagal) {
        g.innerHTML = '<rect x="-12" y="-12" width="24" height="24" fill="#ff0000" stroke="#000" stroke-width="2"/><path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#fff" stroke-width="4"/>';
        bunyi.error();
        return jeda(cepat ? 200 : 700).then(function () { g.remove(); return false; });
      }
      g.remove();
      return true;
    });
  }
  function hidupkan_topologi(svg) {
    var t_led = null;
    svg.querySelectorAll('.alat').forEach(function (p) {
      p.addEventListener('click', function () {
        if (p.id === 'alat_router') {
          bunyi.tik();
          svg.querySelectorAll('.led').forEach(function (l) { l.classList.add('kedip'); });
          clearTimeout(t_led);
          t_led = setTimeout(function () { svg.querySelectorAll('.led').forEach(function (l) { l.classList.remove('kedip'); }); }, 700);
        } else if (/^alat_pc/.test(p.id)) {
          var ly = p.querySelector('.layar');
          if (ly) { ly.classList.add('nyala'); setTimeout(function () { ly.classList.remove('nyala'); }, 600); }
          bunyi.klik();
        }
      });
      p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
    });
  }
  function nyala_port(svg, n, hidup) {
    var led = svg.querySelector('#led_' + n), kb = svg.querySelector('#kabel_' + n);
    if (led) led.classList.toggle('nyala', hidup !== false);
    if (kb) { kb.classList.toggle('hidup', hidup !== false); if (hidup !== false) kb.classList.remove('lepas'); }
  }

  function hitung_nilai(salah, bantuan, batas, waktu, batas_waktu) {
    batas = batas || [2, 5];
    var telat = batas_waktu && waktu > batas_waktu;
    var b = salah <= batas[0] ? 3 : salah <= batas[1] ? 2 : 1;
    if (telat) b -= 1;
    b = Math.max(1, Math.min(3, b - bantuan));
    var skor = Math.max(30, Math.min(100, 100 - salah * 5 - bantuan * 10 - (telat ? 10 : 0)));
    return { bintang: b, skor: skor };
  }
  function tugas_terbuka(id) {
    if (id <= 1) return true;
    var p = data.tugas[id - 1];
    return !!(p && p.selesai);
  }
  function jumlah_selesai() {
    return daftar_tugas.filter(function (t) { return data.tugas[t.id] && data.tugas[t.id].selesai; }).length;
  }
  function total_skor() {
    var s = 0, b = 0;
    daftar_tugas.forEach(function (t) { var p = data.tugas[t.id]; if (p && p.selesai) { s += p.skor; b += p.bintang; } });
    if (data.ujian && data.ujian.selesai) { s += data.ujian.skor; b += data.ujian.bintang; }
    return { skor: s, bintang: b, maks_skor: (daftar_tugas.length + 1) * 100, maks_bintang: (daftar_tugas.length + 1) * 3 };
  }

  function mulai_tugas(cfg) {
    var info = daftar_tugas[cfg.id - 1];
    var hud = el('hud');
    var bagian = Array.prototype.slice.call(document.querySelectorAll('[data-tahap]'));
    var k = { salah: 0, bantuan: 0, mulai: 0, tahap: 0, selesai: false, dibantu: {} };
    var api = { keadaan: k };

    if (!tugas_terbuka(cfg.id)) {
      bagian.forEach(function (b) { b.hidden = true; });
      hud.innerHTML = '<div class="info_kunci" style="flex:1">' + ikon('gembok', 32) + '<p><b>Level ini masih dikunci.</b> Selesaikan Level ' + (cfg.id - 1) + ' dulu.</p><a class="tombol" href="peta.html">Buka Peta Level</a></div>';
      api.terkunci = true;
      api.salah = api.tahap_selesai = api.umumkan = function () { };
      return api;
    }

    hud.className = 'hud timbul';
    hud.innerHTML = '<span>Tahap <b id="hud_tahap">0/' + cfg.tahap.length + '</b></span><span>Salah <b id="hud_salah">0</b></span>' +
      '<span>Bantuan <b id="hud_bantuan">0</b></span><span>Waktu <b id="hud_waktu">0:00</b></span><span id="hud_bintang">' + bintang(3) + '</span>' +
      '<span class="kanan"><button type="button" class="tombol" id="tbl_tujuan">Tujuan</button><button type="button" class="tombol" id="tbl_bantuan">' + ikon('tanya', 16) + 'Bantuan</button></span>';
    var suara_baca = bikin('div', 'sr_saja');
    suara_baca.setAttribute('aria-live', 'polite');
    document.body.appendChild(suara_baca);

    function segarkan() {
      el('hud_tahap').textContent = Math.min(k.tahap, cfg.tahap.length) + '/' + cfg.tahap.length;
      el('hud_salah').textContent = k.salah;
      el('hud_bantuan').textContent = k.bantuan;
      var w = k.mulai ? (Date.now() - k.mulai) / 1000 : 0;
      el('hud_bintang').innerHTML = bintang(hitung_nilai(k.salah, k.bantuan, cfg.batas, w, cfg.batas_waktu).bintang);
    }
    setInterval(function () {
      if (!k.mulai || k.selesai) return;
      el('hud_waktu').textContent = jam_menit((Date.now() - k.mulai) / 1000);
      if (cfg.batas_waktu) segarkan();
    }, 500);
    function tampil_tahap() {
      bagian.forEach(function (b, i) { b.hidden = i > k.tahap; b.classList.toggle('beres', i < k.tahap); });
      var sisa_el = el('tahap_sisa');
      if (sisa_el) {
        var sisa = cfg.tahap.length - k.tahap - 1;
        sisa_el.textContent = sisa > 0 ? sisa + ' tahap lagi kebuka setelah tahap ini beres.' : '';
        sisa_el.hidden = sisa <= 0;
      }
    }
    function teks_tujuan() {
      return '<p><b>' + esc(info.jenis) + '.</b> ' + esc(info.ringkas) + '</p><p>Yang dilatih:</p><ul>' +
        cfg.tujuan.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
        '<p>Bintang dihitung dari jumlah salah' + (cfg.batas_waktu ? ' dan waktu (batas ' + jam_menit(cfg.batas_waktu) + ')' : '') + '. Bantuan = -1 bintang.</p>';
    }
    el('tbl_tujuan').addEventListener('click', function () { dialog({ judul: 'Tujuan Level ' + cfg.id, isi: teks_tujuan() }); });
    el('tbl_bantuan').addEventListener('click', function () {
      if (k.selesai) return;
      var t = cfg.tahap[k.tahap];
      if (!t) return;
      if (k.dibantu[k.tahap]) { dialog({ judul: 'Bantuan', isi: '<p><b>' + esc(t.judul) + '</b></p><p>' + t.bantuan + '</p>', jenis: 'tanya' }); return; }
      tanya('Bantuan', '<p>Buka petunjuk tahap <b>' + esc(t.judul) + '</b>? Bintang level ini berkurang 1.</p>', 'Ya, buka').then(function (ya) {
        if (!ya) return;
        k.bantuan++; k.dibantu[k.tahap] = true; segarkan();
        dialog({ judul: 'Bantuan', isi: '<p><b>' + esc(t.judul) + '</b></p><p>' + t.bantuan + '</p>', jenis: 'tanya' });
      });
    });

    api.salah = function (n) { if (k.selesai) return; k.salah += (n || 1); segarkan(); };
    api.umumkan = function (t) { suara_baca.textContent = t; };
    api.tahap_selesai = function (n) {
      if (k.selesai || n !== k.tahap + 1) return;
      k.tahap = n; segarkan();
      if (k.tahap >= cfg.tahap.length) { tamat(); return; }
      tampil_tahap();
      api.umumkan('Tahap ' + n + ' beres. Lanjut: ' + cfg.tahap[k.tahap].judul + '.');
      var b = bagian[k.tahap];
      if (b) setTimeout(function () { b.scrollIntoView({ block: 'start' }); }, 300);
    };
    function tamat() {
      k.selesai = true;
      tampil_tahap();
      var waktu = Math.round((Date.now() - k.mulai) / 1000);
      var h = hitung_nilai(k.salah, k.bantuan, cfg.batas, waktu, cfg.batas_waktu);
      var lama = data.tugas[cfg.id], ada = lama && lama.selesai, rekor = !ada || h.skor > lama.skor;
      data.tugas[cfg.id] = {
        selesai: true,
        skor: ada ? Math.max(lama.skor, h.skor) : h.skor,
        bintang: ada ? Math.max(lama.bintang, h.bintang) : h.bintang,
        salah: rekor ? k.salah : lama.salah,
        bantuan: rekor ? k.bantuan : lama.bantuan,
        waktu: rekor ? waktu : lama.waktu,
        main: ((lama && lama.main) || 0) + 1
      };
      simpan();
      bunyi.chord();
      var lanjut = daftar_tugas[cfg.id];
      var tbl = [{ teks: 'Ulangi', aksi: function () { location.reload(); } }, { teks: 'Peta', aksi: function () { location.href = 'peta.html'; } }];
      tbl.push(lanjut ? { teks: 'Level ' + lanjut.id + ' >', tebal: true, id: 'tbl_lanjut', aksi: function () { location.href = lanjut.file; } }
        : { teks: 'Kuis Akhir >', tebal: true, id: 'tbl_lanjut', aksi: function () { location.href = 'ujian.html'; } });
      dialog({
        judul: 'Berhasil', jenis: 'ok', tombol: tbl,
        isi: '<p><b>Level ' + cfg.id + ' selesai.</b></p>' + bintang(h.bintang, true) +
          '<p>Skor <b>' + h.skor + '</b>/100 &middot; salah ' + k.salah + ' &middot; bantuan ' + k.bantuan + ' &middot; waktu ' + jam_menit(waktu) + '</p>' +
          (rekor ? '' : '<p>Skor terbaikmu tetap ' + data.tugas[cfg.id].skor + '.</p>') +
          '<p>' + (h.bintang === 3 ? 'Rapi, kayak teknisi beneran.' : h.bintang === 2 ? 'Oke. Kurangi salah biar dapat 3 bintang.' : 'Beres. Coba ulang biar bintangnya nambah.') + '</p>'
      });
    }

    bagian.forEach(function (b) { b.hidden = true; });
    dialog({
      judul: 'Level ' + cfg.id + ' - ' + info.judul, bisa_tutup: false, isi: teks_tujuan(),
      tombol: [{ teks: 'Mulai', tebal: true, id: 'tbl_mulai_tugas', aksi: function () {
        k.mulai = Date.now(); tampil_tahap(); segarkan();
        if (cfg.saat_mulai) cfg.saat_mulai();
      } }]
    });
    return api;
  }

  window.meja = {
    daftar_tugas: daftar_tugas, kunci_simpan: kunci_simpan,
    get data() { return data; },
    simpan: simpan, reset_progres: reset_progres,
    el: el, esc: esc, kocok: kocok, bikin: bikin, jeda: jeda, jam_menit: jam_menit,
    rapikan: rapikan, cocok: cocok, boleh_gerak: boleh_gerak, terapkan_opsi: terapkan_opsi,
    bunyi: bunyi, ikon: ikon, bintang: bintang, pasang_layar: pasang_layar,
    dialog: dialog, tanya: tanya, pesan: pesan, pilgan: pilgan, isian: isian, seret_taruh: seret_taruh,
    topologi: topologi, kirim_paket: kirim_paket, hidupkan_topologi: hidupkan_topologi, nyala_port: nyala_port,
    hitung_nilai: hitung_nilai, tugas_terbuka: tugas_terbuka, jumlah_selesai: jumlah_selesai, total_skor: total_skor,
    mulai_tugas: mulai_tugas
  };
})();
