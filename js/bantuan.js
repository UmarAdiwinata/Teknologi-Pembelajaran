(function () {
  'use strict';
  var m = meja;
  m.pasang_layar('Petunjuk', 'tanya');
  document.querySelectorAll('[data-bintang]').forEach(function (x) { x.outerHTML = m.bintang(+x.getAttribute('data-bintang')); });
  var arti = [
    ['folder', 'Peta Level', 'daftar level, kunci, bintang'],
    ['gembok', 'Dikunci', 'beresin level sebelumnya dulu'],
    ['tanya', 'Bantuan', 'petunjuk tahap, -1 bintang'],
    ['kabel', 'Seret kartu', 'kartu yang bisa dipindah'],
    ['terminal', 'Terminal', 'ketik perintah RouterOS'],
    ['kertas', 'Kuis Akhir', 'kebuka setelah 6 level'],
    ['piala', 'Hasil', 'rekap skor & sertifikat'],
    ['gir', 'Pengaturan', 'suara, animasi, reset'],
    ['error', 'Error', 'jawaban salah + alasannya'],
    ['ok', 'Berhasil', 'jawaban benar + penjelasan']
  ];
  m.el('daftar_ikon').innerHTML = arti.map(function (a) {
    return '<div class="berkas_tugas" style="min-height:0">' + m.ikon(a[0], 32) + '<span class="ket"><b>' + a[1] + '</b><small>' + a[2] + '</small></span></div>';
  }).join('');
})();
