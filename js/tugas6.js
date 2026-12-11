(function () {
  'use strict';
  var el = meja.el;
  meja.pasang_layar('Level 6 - Susun Langkah', 'tangga');
  var daftar_babak = [
    { judul: 'Fase 1: menghubungkan Lab A dan Lab B', kartu: [
      ['a', 'Pasang kabel: PC1 ke ether2, PC2 ke ether3', 'kabel harus tersambung dulu sebelum apa pun bisa diatur.'],
      ['b', 'Buka Winbox, pilih router di tab Neighbors, masuk lewat MAC Address', 'router harus dimasuki dulu sebelum bisa dikonfigurasi.'],
      ['c', 'IP → Addresses: 192.168.11.1/24 di ether2 dan 192.168.22.1/24 di ether3', 'IP router menjadi gateway; diatur setelah berhasil masuk Winbox.'],
      ['d', 'Atur IPv4 PC1 dan PC2 (IP, mask, gateway), periksa dengan ipconfig', 'IP PC diatur sebelum diuji.'],
      ['e', 'Uji ping bertahap dan simpan bukti ping dua arah', 'pengujian dilakukan paling akhir setelah semua terkonfigurasi.']
    ], boleh: ['abdce'], ket: 'Urutan modul: kabel → masuk Winbox → IP router → IP PC → uji ping.' },
    { judul: 'Fase 2: menghubungkan ke internet dan membatasi lalu lintas', kartu: [
      ['a', 'IP → DHCP Client di ether1 sampai status bound', 'router harus punya IP WAN dan default route dulu.'],
      ['b', 'IP → DNS: servers 8.8.8.8, centang Allow Remote Requests', 'DNS diatur setelah router tersambung ke internet.'],
      ['c', 'IP → Firewall → NAT: srcnat, out-interface ether1, masquerade', 'NAT dibutuhkan agar PC ber-IP privat bisa keluar.'],
      ['d', 'Uji ping 8.8.8.8 dan google.com dari router dan PC', 'uji internet dilakukan setelah DHCP Client, DNS, dan NAT siap.'],
      ['e', 'Buat aturan firewall filter, uji ping, lalu nonaktifkan', 'firewall dicoba setelah koneksi terbukti berjalan normal.']
    ], boleh: ['acbde'], ket: 'DHCP Client selalu pertama; DNS dan NAT boleh bertukar; uji internet sebelum firewall.' },
    { judul: 'Urutan troubleshooting saat koneksi gagal', kartu: [
      ['a', 'Koneksi fisik: kabel dan lampu port', 'masalah paling dasar diperiksa paling awal.'],
      ['b', 'Interface: status port running', 'setelah kabel, pastikan port router aktif.'],
      ['c', 'IP address router dan PC (dengan prefix)', 'setelah port aktif, periksa alamatnya.'],
      ['d', 'Default gateway PC', 'gateway dicek setelah IP benar.'],
      ['e', 'DNS dan NAT (untuk internet)', 'diperiksa bila masalahnya ada di akses internet.'],
      ['f', 'Firewall (filter router dan Windows Firewall)', 'aturan blokir diperiksa paling akhir.']
    ], boleh: [], ket: 'Modul: fisik → interface → IP address → gateway → DNS/NAT → firewall.' },
    { judul: 'Perjalanan paket ping PC1 → PC2 dan balasannya', kartu: [
      ['a', 'PC1 melihat 192.168.22.2 berada di jaringan lain', 'PC selalu memeriksa dulu apakah tujuan satu jaringan.'],
      ['b', 'PC1 mengirim paket ke gateway 192.168.11.1 (ether2)', 'karena beda jaringan, paket diserahkan ke gateway.'],
      ['c', 'Router melihat 192.168.22.0/24 terhubung langsung di ether3 (connected route)', 'router memeriksa tabel routing setelah menerima paket.'],
      ['d', 'Router meneruskan paket lewat ether3 ke PC2', 'diteruskan setelah tahu jalurnya.'],
      ['e', 'PC2 membalas ke 192.168.11.2 lewat gatewaynya 192.168.22.1', 'balasan dibuat setelah PC2 menerima paket.'],
      ['f', 'Router meneruskan balasan lewat ether2 ke PC1', 'langkah terakhir: balasan sampai di PC1.']
    ], boleh: [], ket: 'Paket pergi lewat gateway PC1, balasan kembali lewat gateway PC2.' }
  ];

  var wadah = el('babak');
  daftar_babak.forEach(function (b, i) {
    var n = i + 1;
    var sec = meja.bikin('section', 'tahap jendela');
    sec.setAttribute('data-tahap', n);
    sec.setAttribute('aria-labelledby', 'judul_t' + n);
    var slot = '';
    for (var k = 1; k <= b.kartu.length; k++) slot += '<div class="kotak_taruh" data-kotak="s' + k + '" aria-label="Langkah ' + k + '"><span class="no_slot">' + k + '</span><div class="isi_kotak"></div></div>';
    sec.innerHTML = '<div class="bar_judul"><h2 id="judul_t' + n + '">Babak ' + n + ' - ' + b.judul + '</h2></div><div class="isi_jendela">' +
      '<p class="tugasnya"><b>Tugas:</b> susun ' + b.kartu.length + ' kartu dari langkah pertama (1) sampai terakhir (' + b.kartu.length + ').</p>' +
      '<div class="baki" id="baki-' + n + '" aria-label="Kartu langkah"></div>' +
      '<div class="slot_daftar" id="slot-' + n + '">' + slot + '</div>' +
      '<div class="deret_tombol"><button type="button" class="tombol tebal" id="cek-' + n + '">Periksa urutan</button></div>' +
      '<div class="pesan" id="pesan_' + n + '" role="status" aria-live="polite"></div>' +
      (n === 4 ? '<div class="wadah_topo topo_kecil" id="topo-l6"></div>' : '') + '</div>';
    wadah.appendChild(sec);
  });

  var tg = meja.mulai_tugas({
    id: 6,
    tujuan: [
      'Mengurutkan langkah praktik Fase 1 dan Fase 2 sesuai modul.',
      'Mengurutkan pemeriksaan troubleshooting dari yang paling dasar.',
      'Menjelaskan perjalanan paket PC1 → gateway → router → PC2 dan balasannya.'
    ],
    tahap: [
      { judul: 'Fase 1', bantuan: 'Kabel → masuk Winbox → IP router → IP PC → uji ping.' },
      { judul: 'Fase 2', bantuan: 'DHCP Client → DNS → NAT → uji internet → firewall. (DNS dan NAT boleh bertukar.)' },
      { judul: 'Troubleshooting', bantuan: 'Mulai dari fisik, lalu interface, IP address, gateway, DNS/NAT, dan terakhir firewall.' },
      { judul: 'Perjalanan paket', bantuan: 'PC1 cek jaringan → kirim ke gateway → router cek tabel routing → teruskan ke PC2 → PC2 balas lewat gatewaynya → router teruskan ke PC1.' }
    ],
    batas: [2, 5]
  });
  if (tg.terkunci) return;

  var svg = null;
  if (el('topo-l6')) {
    el('topo-l6').innerHTML = meja.topologi({ aria: 'Topologi perjalanan paket PC1 ke PC2', label: { pc1: '192.168.11.2', pc2: '192.168.22.2' } });
    svg = el('topo-l6').querySelector('svg');
    meja.hidupkan_topologi(svg);
    [1, 2, 3].forEach(function (n) { meja.nyala_port(svg, n, true); });
  }

  daftar_babak.forEach(function (b, i) {
    var n = i + 1;
    var targets = Array.prototype.slice.call(document.querySelectorAll('#slot-' + n + ' .kotak_taruh'));
    var api = meja.seret_taruh({
      baki: el('baki-' + n), kotak: targets, mode: 'slot',
      kartu: meja.kocok(b.kartu).map(function (c) { return { id: c[0], html: c[1] }; }),
      saat_ubah: function () { targets.forEach(function (t) { t.classList.remove('meleset', 'pas'); }); }
    });
    var benar_urut = b.kartu.map(function (c) { return c[0]; }).join('');
    el('cek-' + n).addEventListener('click', function () {
      var isi = api.isi(), urut = '';
      for (var k = 1; k <= b.kartu.length; k++) urut += isi['s' + k] || '-';
      if (urut.indexOf('-') >= 0) { meja.pesan('pesan_' + n, 'info', 'Masih ada kotak kosong. Isi semua kotak dulu.', true); return; }
      if (urut === benar_urut || b.boleh.indexOf(urut) >= 0) {
        targets.forEach(function (t) { t.classList.add('pas'); });
        api.kunci_semua(); this.disabled = true;
        meja.pesan('pesan_' + n, 'ok', b.ket);
        if (n === 4 && svg) {
          meja.kirim_paket(svg, [{ id: 'kabel_2', balik: true }, { id: 'kabel_3' }, { id: 'kabel_3', balik: true }, { id: 'kabel_2' }], { durasi: 700 }).then(function () { tg.tahap_selesai(4); });
        } else setTimeout(function () { tg.tahap_selesai(n); }, 700);
        return;
      }
      tg.salah();
      var pertama = null, tepat = 0;
      targets.forEach(function (t, k) {
        var ok = urut[k] === benar_urut[k];
        t.classList.toggle('meleset', !ok); t.classList.toggle('pas', ok);
        if (ok) tepat++; else if (!pertama) pertama = urut[k];
      });
      var kartu = b.kartu.filter(function (c) { return c[0] === pertama; })[0];
      meja.pesan('pesan_' + n, 'error', tepat + ' dari ' + b.kartu.length + ' kartu sudah di posisi benar (hijau). Kartu "<b>' + kartu[1] + '</b>" belum di tempatnya. Petunjuk: ' + kartu[2]);
    });
  });
})();
