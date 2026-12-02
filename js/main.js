(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var KEY = 'pengaduan_smpn15';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  function buatKode() {
    var h = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', k = 'PB-';
    for (var i = 0; i < 6; i++) k += h[Math.floor(Math.random() * h.length)];
    return k;
  }

  // menu mobile
  var menuBtn = $('.menu-btn'), nav = $('#nav');
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }
  });

  // anonim
  var anon = $('#anon'), nama = $('#nama'), kelas = $('#kelas');
  anon.addEventListener('change', function () {
    nama.disabled = kelas.disabled = anon.checked;
    if (anon.checked) { nama.value = ''; kelas.value = ''; }
  });

  // penghitung huruf
  var kron = $('#kronologi'), hitung = $('#hitung');
  kron.addEventListener('input', function () { hitung.textContent = kron.value.length; });

  // kirim laporan
  var form = $('#form'), pesan = $('#pesan'), hasil = $('#hasil');
  function tampilPesan(t) { pesan.textContent = t; pesan.hidden = false; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var jenis = form.querySelector('input[name=jenis]:checked');
    if (!$('#peran').value) return tampilPesan('Pilih peranmu dulu: korban, saksi, atau orang tua.');
    if (!jenis) return tampilPesan('Pilih jenis bullying yang terjadi.');
    if (kron.value.trim().length < 20) return tampilPesan('Ceritakan kejadiannya minimal 20 huruf agar guru BK paham.');
    if (!$('#setuju').checked) return tampilPesan('Centang pernyataan bahwa isi laporan benar.');
    pesan.hidden = true;

    var data = {
      kode: buatKode(),
      anonim: anon.checked,
      nama: anon.checked ? '' : nama.value.trim(),
      kelas: anon.checked ? '' : kelas.value.trim(),
      peran: $('#peran').value,
      jenis: jenis.value,
      tanggal: $('#tanggal').value,
      tempat: $('#tempat').value.trim(),
      kronologi: kron.value.trim(),
      kontak: $('#kontak').value.trim(),
      status: 0,
      dibuat: new Date().toISOString()
    };
    var list = load(); list.push(data);
    if (!save(list)) return tampilPesan('Laporan gagal disimpan di browser ini. Coba lagi atau datang ke Ruang BK.');

    $('#kode').textContent = data.kode;
    form.hidden = true; hasil.hidden = false; hasil.focus();
  });

  $('#salin').addEventListener('click', function () {
    var btn = this, k = $('#kode').textContent;
    if (navigator.clipboard) navigator.clipboard.writeText(k).then(function () {
      btn.textContent = 'Kode tersalin'; setTimeout(function () { btn.textContent = 'Salin kode'; }, 1800);
    });
  });
  $('#lagi').addEventListener('click', function () {
    form.reset(); nama.disabled = kelas.disabled = false; hitung.textContent = '0';
    hasil.hidden = true; form.hidden = false; form.scrollIntoView();
  });

  // cek status
  var TAHAP = ['Diterima', 'Ditinjau guru BK', 'Dalam tindak lanjut', 'Selesai'];
  var box = $('#statusHasil');
  $('#cek').addEventListener('submit', function (e) {
    e.preventDefault();
    var k = $('#cekKode').value.trim().toUpperCase();
    var item = load().filter(function (x) { return x.kode === k; })[0];
    box.hidden = false;
    if (!item) {
      box.innerHTML = '<p><strong>Kode tidak ditemukan.</strong> Periksa kembali penulisan kode, atau tanyakan ke Ruang BK.</p>';
      return;
    }
    var li = TAHAP.map(function (t, i) { return '<li class="' + (i <= item.status ? 'on' : '') + '">' + t + '</li>'; }).join('');
    box.innerHTML = '<h3>' + item.kode + '</h3><p>Jenis: ' + item.jenis + '. Dikirim ' +
      new Date(item.dibuat).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) +
      '.</p><ul class="track">' + li + '</ul>';
  });
})();
