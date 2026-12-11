(function () {
  'use strict';
  var el = meja.el;
  meja.pasang_layar('Materi', 'buku');

  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function pilih_tab(t, fokus) {
    tabs.forEach(function (x) {
      var aktif = x === t;
      x.setAttribute('aria-selected', aktif ? 'true' : 'false');
      x.tabIndex = aktif ? 0 : -1;
      el(x.getAttribute('aria-controls')).hidden = !aktif;
    });
    if (fokus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pilih_tab(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); pilih_tab(tabs[(i + 1) % tabs.length], true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); pilih_tab(tabs[(i - 1 + tabs.length) % tabs.length], true); }
    });
  });

  function kartu_balik(wadah, data) {
    wadah.innerHTML = data.map(function (d, i) {
      return '<button type="button" aria-pressed="false" data-muka="' + i + '">' + meja.ikon(d[0], 32) + '<b>' + d[1] + '</b><small>klik buat balik</small></button>';
    }).join('');
    wadah.querySelectorAll('button').forEach(function (b) {
      var d = data[+b.getAttribute('data-muka')];
      b.addEventListener('click', function () {
        var balik = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', balik ? 'true' : 'false');
        b.innerHTML = balik ? '<b>' + d[1] + '</b><span>' + d[2] + '</span>' : meja.ikon(d[0], 32) + '<b>' + d[1] + '</b><small>klik buat balik</small>';
      });
    });
  }
  kartu_balik(el('kartu-istilah'), [
    ['router', 'Router', 'Penghubung jaringan yang berbeda. Router meneruskan paket dari satu jaringan ke jaringan lain.'],
    ['router', 'RouterBOARD', 'Perangkat keras (hardware) router buatan MikroTik, misalnya RB951Ui-2HnD.'],
    ['gir', 'RouterOS', 'Sistem operasi yang berjalan di dalam router MikroTik. Pada modul ini memakai RouterOS v7.'],
    ['jendela', 'Winbox', 'Aplikasi GUI resmi MikroTik untuk mengatur router: pilih menu, isi kolom, tanpa menghafal perintah.'],
    ['kabel', 'Interface', 'Port pada router, diberi nama ether1, ether2, dan seterusnya.'],
    ['globe', 'WAN', 'Interface yang mengarah ke internet. Pada praktik ini ether1.'],
    ['komputer', 'LAN', 'Interface yang mengarah ke perangkat lokal: ether2 (PC1) dan ether3 (PC2).'],
    ['info', 'Default gateway', 'IP router di jaringan lokal yang menjadi "pintu keluar" paket menuju jaringan lain.']
  ]);
  kartu_balik(el('kartu-internet'), [
    ['globe', 'DHCP Client', 'Router meminta IP otomatis dari ISP lewat ether1. Status <b>bound</b> = IP sudah didapat. Add Default Route yes membuat jalan ke internet.'],
    ['buku', 'DNS', 'Menerjemahkan nama (google.com) menjadi IP. Isi Servers 8.8.8.8 dan centang Allow Remote Requests agar PC boleh bertanya ke router.'],
    ['router', 'NAT masquerade', 'Mengganti IP privat PC dengan IP router saat keluar lewat ether1, sehingga banyak PC bisa memakai satu koneksi.']
  ]);

  el('topo-materi').innerHTML = meja.topologi({ aria: 'Topologi praktik interaktif', label: { pc1: '192.168.11.2', pc2: '192.168.22.2', internet: 'ether1' } });
  var svg = el('topo-materi').querySelector('svg');
  [1, 2, 3].forEach(function (n) { meja.nyala_port(svg, n, true); });
  meja.hidupkan_topologi(svg);
  var daftar_info = {
    'alat_router': '<b>Router MikroTik</b><br>ether1 = WAN (DHCP Client), ether2 = 192.168.11.1/24 (gateway Lab A), ether3 = 192.168.22.1/24 (gateway Lab B). Router mengenal kedua jaringan sebagai connected route.',
    'alat_pc1': '<b>PC1 (Lab A)</b><br>IP 192.168.11.2/24, gateway 192.168.11.1. Paket ke jaringan lain diserahkan ke gateway.',
    'alat_pc2': '<b>PC2 (Lab B)</b><br>IP 192.168.22.2/24, gateway 192.168.22.1. Balasan ke PC1 juga lewat gatewaynya.',
    'alat_internet': '<b>Internet</b><br>Tersambung ke ether1. Router mendapat IP dari ISP lewat DHCP Client; PC keluar ke internet lewat NAT masquerade.'
  };
  Object.keys(daftar_info).forEach(function (id) {
    svg.querySelector('#' + id).addEventListener('click', function () { el('info-perangkat').innerHTML = daftar_info[id]; });
  });
  var daftar_langkah = [
    ['PC1 melihat 192.168.22.2 ada di jaringan lain, jadi paket dikirim ke gateway 192.168.11.1.', { id: 'kabel_2', balik: true }],
    ['Router menemukan 192.168.22.0/24 terhubung langsung di ether3 dan meneruskan paket ke PC2.', { id: 'kabel_3' }],
    ['PC2 membalas ke 192.168.11.2 lewat gatewaynya, 192.168.22.1.', { id: 'kabel_3', balik: true }],
    ['Router meneruskan balasan lewat ether2 ke PC1. Ping berhasil!', { id: 'kabel_2' }]
  ];
  el('langkah-paket').innerHTML = daftar_langkah.map(function (l) { return '<li>' + l[0] + '</li>'; }).join('');
  var sibuk = false;
  el('tbl_kirim').addEventListener('click', function () {
    if (sibuk) return; sibuk = true; this.disabled = true;
    var li = el('langkah-paket').querySelectorAll('li');
    li.forEach(function (x) { x.className = ''; });
    var p = Promise.resolve();
    daftar_langkah.forEach(function (l, i) {
      p = p.then(function () {
        li[i].className = 'jalan';
        el('info-perangkat').textContent = l[0];
        return meja.kirim_paket(svg, [l[1]], { durasi: 900 }).then(function () { li[i].className = 'lewat'; return meja.jeda(meja.boleh_gerak() ? 250 : 0); });
      });
    });
    var btn = this;
    p.then(function () { sibuk = false; btn.disabled = false; meja.bunyi.ding(); });
  });

  var langkah_nat = [
    { src: '192.168.11.2', dst: '8.8.8.8', ubah: '', di: 0, ket: 'PC1 mengirim paket ke 8.8.8.8. Alamat pengirimnya IP privat 192.168.11.2.' },
    { src: '10.20.30.45', dst: '8.8.8.8', ubah: 'src', di: 1, ket: 'Saat keluar lewat ether1, <b>NAT masquerade</b> mengganti alamat pengirim dengan IP ether1 (10.20.30.45). Router mencatat koneksinya.' },
    { src: '8.8.8.8', dst: '10.20.30.45', ubah: 'dst', di: 2, ket: '8.8.8.8 membalas ke 10.20.30.45, alamat yang dikenal di internet.' },
    { src: '8.8.8.8', dst: '192.168.11.2', ubah: 'dst', di: 4, ket: 'Router melihat catatan koneksi dan mengembalikan alamat tujuan menjadi 192.168.11.2, lalu meneruskannya ke PC1.' }
  ];
  var i_n = 0;
  function tampil_nat() {
    var s = langkah_nat[i_n];
    el('hp-src').innerHTML = '<small>Alamat pengirim (src)</small>' + s.src;
    el('hp-dst').innerHTML = '<small>Alamat tujuan (dst)</small>' + s.dst;
    el('hp-src').className = s.ubah === 'src' ? 'ganti' : '';
    el('hp-dst').className = s.ubah === 'dst' ? 'ganti' : '';
    el('ket-nat').innerHTML = '<b>Langkah ' + (i_n + 1) + '/4.</b> ' + s.ket;
    el('alur-nat').querySelectorAll('span').forEach(function (x, k) { x.classList.toggle('disini', k === s.di); });
    el('tbl_nat').disabled = i_n >= langkah_nat.length - 1;
  }
  tampil_nat();
  el('tbl_nat').addEventListener('click', function () { if (i_n < langkah_nat.length - 1) { i_n++; tampil_nat(); meja.bunyi.tik(); } });
  el('tbl_nat_ulang').addEventListener('click', function () { i_n = 0; tampil_nat(); });

  var daftar_chain = {
    forward: '<b>chain forward</b>: paket dari PC1 ke PC2 hanya <i>melewati</i> router.',
    input: '<b>chain input</b>: Winbox membuka koneksi <i>ke router itu sendiri</i>.',
    input2: '<b>chain input</b>: 192.168.11.1 adalah IP milik router, jadi paketnya ditujukan ke router.',
    forward2: '<b>chain forward</b>: paket dari PC1 ke internet melewati router (masuk ether2, keluar ether1).'
  };
  document.querySelectorAll('[data-chain]').forEach(function (b) {
    b.addEventListener('click', function () { el('ket-chain').innerHTML = daftar_chain[b.getAttribute('data-chain')]; });
  });

  var daftar_ts = [
    ['Winbox tidak menemukan router', 'Kabel atau port PC1 bermasalah', 'Cek kabel ke ether2, klik Refresh di tab Neighbors, atau coba port lain.'],
    ['Login ditolak', 'Router sudah memiliki password', 'Tanyakan password kepada guru atau pendamping.'],
    ['PC tidak dapat ping gateway sendiri', 'IP/subnet PC salah atau kabel di port yang salah', 'Cek IPv4 PC (IP, mask, gateway) dan pastikan kabel di port sesuai tabel.'],
    ['PC1 dapat ping kedua gateway, tetapi tidak dapat ping PC2', 'Windows Firewall PC2 memblokir ping', 'Jalankan perintah netsh "Izinkan ping" di PC2.'],
    ['IP di Address List bertanda merah atau tidak bekerja', 'ether2/ether3 masih bagian dari bridge bawaan', 'Reset router dengan No Default Configuration.'],
    ['DHCP Client tetap searching', 'Tidak ada internet atau kabel ether1 tidak tersambung', 'Cek kabel ether1 dan sumber internet.'],
    ['Router dapat ping 8.8.8.8, PC tidak dapat', 'NAT masquerade belum ada atau gateway PC salah', 'Cek IP → Firewall → NAT dan default gateway PC.'],
    ['Ping 8.8.8.8 berhasil, google.com gagal', 'DNS belum diatur', 'Cek IP → DNS dan DNS server pada PC.'],
    ['PC1 tiba-tiba tidak dapat ping PC2', 'Aturan firewall filter masih aktif', 'Nonaktifkan aturan di IP → Firewall → Filter Rules.']
  ];
  el('akordion-ts').innerHTML = daftar_ts.map(function (t) {
    return '<details class="lipat"><summary>' + t[0] + '</summary><div class="isi_lipat"><p><b>Kemungkinan penyebab:</b> ' + t[1] + '</p><p><b>Solusi:</b> ' + t[2] + '</p></div></details>';
  }).join('');
})();
