(function () {
  'use strict';
  var m = meja, el = m.el, data = m.data;
  m.pasang_layar('Desktop', 'komputer');

  el('topo_mini').innerHTML = m.topologi({ aria: 'Topologi praktik: internet ke ether1, PC1 ke ether2, PC2 ke ether3', label: { pc1: '192.168.11.2', pc2: '192.168.22.2' } });
  var svg = el('topo_mini').querySelector('svg');
  [1, 2, 3].forEach(function (n) { m.nyala_port(svg, n, true); });
  m.hidupkan_topologi(svg);
  var sibuk = false;
  function kirim(dari) {
    if (sibuk) return;
    sibuk = true;
    var jalur = dari === 'pc1' ? [{ id: 'kabel_2', balik: true }, { id: 'kabel_3' }, { id: 'kabel_3', balik: true }, { id: 'kabel_2' }]
      : dari === 'pc2' ? [{ id: 'kabel_3', balik: true }, { id: 'kabel_2' }, { id: 'kabel_2', balik: true }, { id: 'kabel_3' }]
      : [{ id: 'kabel_1' }, { id: 'kabel_1', balik: true }];
    m.kirim_paket(svg, jalur).then(function () { sibuk = false; m.bunyi.tik(); });
  }
  ['pc1', 'pc2', 'router'].forEach(function (x) { svg.querySelector('#alat_' + x).addEventListener('click', function () { kirim(x); }); });

  function segarkan_sapaan() {
    el('sapaan').textContent = data.nama ? 'Halo, ' + data.nama + '!' : 'Halo, teknisi!';
    el('nama_pemain').textContent = data.nama ? 'Pemain: ' + data.nama : '';
    var n = m.jumlah_selesai();
    el('ket_mulai').textContent = n ? 'Progres: ' + n + ' dari ' + m.daftar_tugas.length + ' level beres.' : 'Belum ada level yang dimainkan.';
  }

  function minta_nama(wajib) {
    var d = m.dialog({
      judul: 'Nama Pemain', bisa_tutup: !wajib,
      isi: '<p>Nama ini dipakai buat nyapa dan dicetak di <b>sertifikat</b>.</p>' +
        '<label for="isi_nama"><b>Nama lengkap:</b></label><input type="text" id="isi_nama" style="width:100%" maxlength="40" autocomplete="name" value="' + m.esc(data.nama) + '">' +
        '<div class="pesan" id="pesan_nama" role="status" aria-live="polite"></div>',
      tombol: [{ teks: 'OK', tebal: true, id: 'tbl_simpan_nama', aksi: function (tutup, j) {
        var v = j.querySelector('#isi_nama').value.replace(/\s+/g, ' ').trim();
        if (v.length < 2) { m.pesan(j.querySelector('#pesan_nama'), 'info', 'Minimal 2 huruf ya.', true); return false; }
        data.nama = v; m.simpan(); segarkan_sapaan(); m.bunyi.ding();
      } }]
    });
    d.el.querySelector('#isi_nama').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); el('tbl_simpan_nama').click(); }
    });
  }
  el('tbl_ganti_nama').addEventListener('click', function () { minta_nama(false); });

  var boot = el('layar_boot'), logo = el('logo_boot'), bar = el('bar_boot');
  var teks = ['Starting RouterOS...', 'Checking ether1-ether5...', 'Loading Winbox...', 'OK'];
  var beres = false;
  function tutup_boot() {
    if (beres) return;
    beres = true;
    boot.classList.add('tutup');
    boot.remove();
    segarkan_sapaan();
    if (!data.nama) minta_nama(true); else el('menu_mulai').focus();
  }
  logo.addEventListener('click', function () { el('router_boot').classList.toggle('menyala'); m.bunyi.chord(); });
  el('tbl_lewati').addEventListener('click', tutup_boot);

  var pernah = false;
  try { pernah = sessionStorage.getItem('umar_winbox_boot') === '1'; sessionStorage.setItem('umar_winbox_boot', '1'); } catch (e) { }
  var total = pernah || !m.boleh_gerak() ? 500 : 2600, mulai = Date.now(), blok = 0;
  el('router_boot').classList.add('menyala');
  var t = setInterval(function () {
    if (beres) { clearInterval(t); return; }
    var f = Math.min(1, (Date.now() - mulai) / total), mau = Math.round(f * 20);
    while (blok < mau) { bar.appendChild(document.createElement('i')); blok++; }
    bar.setAttribute('aria-valuenow', Math.round(f * 100));
    el('status_boot').textContent = teks[Math.min(teks.length - 1, Math.floor(f * teks.length))];
    if (f >= 1) { clearInterval(t); setTimeout(tutup_boot, 300); }
  }, 120);
})();
