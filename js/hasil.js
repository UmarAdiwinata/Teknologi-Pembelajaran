(function () {
  'use strict';
  var el = meja.el, data = meja.data;
  meja.pasang_layar('Hasil & Sertifikat', 'piala');

  var t = meja.total_skor();
  var persen = Math.round(t.skor / t.maks_skor * 100);
  function predikat(p) {
    if (p >= 90) return 'Teknisi Jaringan Andal';
    if (p >= 75) return 'Teknisi Jaringan Terampil';
    if (p >= 60) return 'Teknisi Jaringan Pemula';
    return 'Calon Teknisi, terus berlatih';
  }
  var n_selesai = meja.jumlah_selesai(), kuis_selesai = !!(data.ujian && data.ujian.selesai);
  var lengkap = n_selesai === meja.daftar_tugas.length && kuis_selesai;

  el('ringkas').innerHTML =
    '<div>Skor total<b id="skor_total">' + t.skor + ' / ' + t.maks_skor + '</b></div>' +
    '<div>Bintang<b id="bintang_total">' + t.bintang + ' / ' + t.maks_bintang + '</b></div>' +
    '<div>Level selesai<b>' + n_selesai + ' / ' + meja.daftar_tugas.length + '</b></div>' +
    '<div>Predikat<b id="predikat" style="font-family:inherit;font-size:13px">' + (lengkap ? predikat(persen) : 'belum lengkap') + '</b></div>';

  var baris = meja.daftar_tugas.map(function (l) {
    var p = data.tugas[l.id];
    if (!p || !p.selesai) return '<tr><td>Level ' + l.id + ' - ' + l.judul + '</td><td>' + l.jenis + '</td><td colspan="5"><i>belum selesai</i></td></tr>';
    return '<tr><td>Level ' + l.id + ' - ' + l.judul + '</td><td>' + l.jenis + '</td><td>' + meja.bintang(p.bintang) + '</td><td class="ketik">' + p.skor + '</td><td class="ketik">' + p.salah + '</td><td class="ketik">' + p.bantuan + '</td><td class="ketik">' + meja.jam_menit(p.waktu) + '</td></tr>';
  }).join('');
  baris += kuis_selesai
    ? '<tr><td>Kuis akhir</td><td>10 PG + 5 isian</td><td>' + meja.bintang(data.ujian.bintang) + '</td><td class="ketik">' + data.ujian.skor + '</td><td colspan="3">benar ' + data.ujian.benar + ' dari ' + data.ujian.total + '</td></tr>'
    : '<tr><td>Kuis akhir</td><td>10 PG + 5 isian</td><td colspan="5"><i>belum dikerjakan</i></td></tr>';
  baris += '<tr><th colspan="2">Total</th><th>' + t.bintang + ' bintang</th><th class="ketik">' + t.skor + '</th><th colspan="3">' + persen + '% dari skor maksimal</th></tr>';
  el('isi-tabel').innerHTML = baris;

  var w = el('wadah-sertifikat');
  if (!lengkap) {
    var kurang = [];
    if (n_selesai < meja.daftar_tugas.length) kurang.push((meja.daftar_tugas.length - n_selesai) + ' level');
    if (!kuis_selesai) kurang.push('kuis akhir');
    w.innerHTML = '<div class="info_kunci" id="sertifikat_belum">' + meja.ikon('gembok', 48) +
      '<p><b>Sertifikat terbuka setelah semua bagian selesai.</b> Masih kurang: ' + kurang.join(' dan ') + '.</p><a class="tombol tebal" href="peta.html">Lanjutkan di Peta Level</a></div>';
    return;
  }
  if (!data.nama) {
    w.innerHTML = '<div class="info_kunci">Nama pemain belum diisi. <a class="tombol" href="opsi.html">Isi nama di Pengaturan</a></div>';
    return;
  }
  var tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  w.innerHTML = '<div class="deret_tombol" style="justify-content:center;margin-top:12px"><button type="button" class="tombol tebal" id="tbl_cetak">Cetak sertifikat</button></div>' +
    '<article class="sertifikat" id="sertifikat" aria-label="Sertifikat">' +
    meja.ikon('router', 48) +
    '<p class="judul_s">SERTIFIKAT</p>' +
    '<p>MikroDesk 98 - Petualangan Router MikroTik &amp; Winbox</p>' +
    '<p>diberikan kepada</p>' +
    '<p class="nama_s" id="nama_sertifikat">' + meja.esc(data.nama) + '</p>' +
    '<p>yang telah menyelesaikan enam level simulasi dan kuis akhir materi<br><b>Konfigurasi Router MikroTik Menggunakan Winbox</b> (XI TKJ, Pertemuan 3)<br>dengan predikat <b>' + predikat(persen) + '</b>.</p>' +
    '<div class="nilai_s"><div>Skor total<b>' + t.skor + ' / ' + t.maks_skor + '</b></div><div>Bintang<b>' + t.bintang + ' / ' + t.maks_bintang + '</b></div><div>Nilai kuis<b>' + data.ujian.skor + '</b></div></div>' +
    '<div class="kaki_s"><div>Diterbitkan: ' + tgl + '<br>Media: MikroDesk 98 v1.0 (2026)</div><div class="ttd"><div>Umar Adiwinata<br><small>Pembuat media</small></div></div></div>' +
    '</article>';
  el('tbl_cetak').addEventListener('click', function () { window.print(); });
})();
