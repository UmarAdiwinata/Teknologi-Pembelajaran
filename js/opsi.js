(function () {
  'use strict';
  var m = meja, el = m.el, data = m.data;
  m.pasang_layar('Pengaturan', 'gir');

  function ringkas() {
    var t = m.total_skor();
    el('ringkas_progres').textContent = m.jumlah_selesai() + ' dari ' + m.daftar_tugas.length + ' level beres, kuis ' + (data.ujian && data.ujian.selesai ? 'sudah' : 'belum') + ', skor total ' + t.skor + '.';
  }
  el('opsi_suara').checked = data.opsi.suara;
  el('opsi_gerak').checked = !data.opsi.gerak;
  el('opsi_nama').value = data.nama || '';
  ringkas();

  el('opsi_suara').addEventListener('change', function () {
    data.opsi.suara = this.checked; m.simpan();
    m.pesan('pesan_opsi', 'info', 'Suara ' + (this.checked ? 'nyala' : 'mati') + '.', true);
    m.bunyi.ding();
  });
  el('opsi_gerak').addEventListener('change', function () {
    data.opsi.gerak = !this.checked; m.simpan(); m.terapkan_opsi();
    m.pesan('pesan_opsi', 'info', this.checked ? 'Animasi dikurangi.' : 'Animasi normal.', true);
  });
  el('tbl_tes_suara').addEventListener('click', function () { m.bunyi.chord(); });
  el('tbl_simpan_nama').addEventListener('click', function () {
    var v = el('opsi_nama').value.replace(/\s+/g, ' ').trim();
    if (v.length < 2) { m.pesan('pesan_opsi', 'info', 'Nama minimal 2 huruf.', true); return; }
    data.nama = v; m.simpan();
    m.pesan('pesan_opsi', 'ok', 'Nama disimpan: ' + m.esc(v) + '.');
  });
  el('tbl_reset').addEventListener('click', function () {
    m.tanya('Reset progres', '<p>Semua bintang, skor level, dan nilai kuis bakal <b>dihapus</b>. Nama dan pengaturan tetap. Yakin?</p>', 'Ya, hapus').then(function (ya) {
      if (!ya) { m.pesan('pesan_opsi', 'info', 'Reset dibatalin.', true); return; }
      m.reset_progres(); ringkas();
      m.pesan('pesan_opsi', 'ok', 'Progres kehapus. Semua level dikunci lagi kecuali Level 1.');
    });
  });
})();
