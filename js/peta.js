(function () {
  'use strict';
  var m = meja, el = m.el, data = m.data;
  m.pasang_layar('Peta Level', 'folder');
  var ikon_tugas = ['kabel', 'router', 'globe', 'jendela', 'terminal', 'tangga'];
  var t = m.total_skor(), n = m.jumlah_selesai();
  el('ringkas').innerHTML =
    '<div>Level beres<b id="jml_selesai">' + n + ' / ' + m.daftar_tugas.length + '</b></div>' +
    '<div>Bintang<b id="jml_bintang">' + t.bintang + ' / ' + t.maks_bintang + '</b></div>' +
    '<div>Skor total<b id="skor_total">' + t.skor + ' / ' + t.maks_skor + '</b></div>';

  var sudah_tandai = false;
  function berkas(o) {
    var isi = m.ikon(o.dikunci ? 'gembok' : o.ikon, 32) + '<span class="ket"><b>' + o.nama + '</b><small>' + o.jenis + '</small>' +
      '<small>' + o.ringkas + '</small>' + m.bintang(o.bintang || 0) + ' <small style="display:inline">' + o.status + '</small></span>';
    var kelas = 'berkas_tugas' + (o.dikunci ? ' dikunci' : '') + (o.berikut ? ' berikut' : '');
    if (o.dikunci) return '<div class="' + kelas + '" id="' + o.id + '" role="link" aria-disabled="true" tabindex="0" aria-label="' + o.label + ', terkunci">' + isi + '</div>';
    return '<a class="' + kelas + '" id="' + o.id + '" href="' + o.href + '" aria-label="' + o.label + '">' + isi + '</a>';
  }
  var html = m.daftar_tugas.map(function (l, i) {
    var p = data.tugas[l.id], buka = m.tugas_terbuka(l.id), beres = p && p.selesai;
    var tandai = buka && !beres && !sudah_tandai;
    if (tandai) sudah_tandai = true;
    return berkas({
      id: 'lv_' + l.id, href: l.file, ikon: ikon_tugas[i], dikunci: !buka, berikut: tandai,
      nama: 'Level ' + l.id + ' - ' + l.judul, jenis: '[' + l.jenis + ']', ringkas: l.ringkas,
      bintang: beres ? p.bintang : 0, status: beres ? 'skor ' + p.skor : buka ? 'siap dimainkan' : 'dikunci',
      label: 'Level ' + l.id + ': ' + l.judul + (beres ? ', selesai, ' + p.bintang + ' bintang' : '')
    });
  }).join('');
  var u = data.ujian, ujian_buka = n === m.daftar_tugas.length;
  html += berkas({
    id: 'lv_ujian', href: 'ujian.html', ikon: 'kertas', dikunci: !ujian_buka, berikut: ujian_buka && !(u && u.selesai),
    nama: 'Kuis Akhir', jenis: '[10 PG + 5 isian]', ringkas: ujian_buka ? 'Cek pemahaman semua materi Pertemuan 3.' : 'Kebuka kalau semua level beres. ' + (m.daftar_tugas.length - n) + ' level lagi.',
    bintang: u && u.selesai ? u.bintang : 0, status: u && u.selesai ? 'nilai ' + u.skor : ujian_buka ? 'siap' : 'dikunci', label: 'Kuis Akhir'
  });
  html += berkas({ id: 'lv_hasil', href: 'hasil.html', ikon: 'piala', nama: 'Hasil & Sertifikat', jenis: '[rekap]', ringkas: 'Skor tiap level, predikat, cetak sertifikat.', status: '', label: 'Hasil dan Sertifikat' });
  el('folder_tugas').innerHTML = html;
  el('jumlah_objek').textContent = (m.daftar_tugas.length + 2) + ' objek';

  document.querySelectorAll('.berkas_tugas.dikunci').forEach(function (b) {
    function tolak() {
      m.dialog({ judul: 'Error', jenis: 'error', isi: '<p>' + (b.id === 'lv_ujian' ? 'Kuis akhir baru kebuka setelah 6 level beres.' : 'Akses ditolak. Beresin level sebelumnya dulu.') + '</p>' });
    }
    b.addEventListener('click', tolak);
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tolak(); } });
  });
})();
