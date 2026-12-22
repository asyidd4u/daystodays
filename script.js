'use strict';

const $ = id => document.getElementById(id);
const acak = (a, b) => a + Math.random() * (b - a);

/* Dekorasi */
function tambah(kelas, isi, gaya) {
  const el = document.createElement('span');
  el.className = kelas;
  el.textContent = isi;
  Object.assign(el.style, gaya);
  $('dekor').appendChild(el);
}
[6,  28, 74, 90].forEach((atas, i) =>
  tambah('awan', '', {top: atas + '%', animationDuration: 35 + i * 9 + 's', animationDelay: -i * 13 + 's', transform: `scale(${acak(.6, 1.1)})`})
);
const benda = ['🌸', '🎀', '🌷', '✿', '🤍', '🧸'];
for (let i = 0; i < 18; i++) {
  tambah('jatuh', benda[i % benda.length], {
    left: acak(0, 96) + '%', fontSize: acak(14, 26) + 'px',
    animationDuration: acak(9, 18) + 's', animationDelay: -acak(0, 18) + 's'
  });
}
for (let i = 0; i < 28; i++) {
  tambah('kilau', '✦', {left: acak(0, 98) + '%', top: acak(0, 98) + '%', fontSize: acak(8, 18) + 'px', animationDelay: -acak(0, 3) + 's'});
}

function hujanHati(x, y, jumlah) {
  for (let i = 0; i < jumlah; i++) {
    const h = document.createElement('span');
    h.className = 'hati';
    h.textContent = ['💗', '🎀', '✨', '🌸'][i % 4];
    h.style.left = x + 'px';
    h.style.top = y + 'px';
    h.style.setProperty('--x', acak(-140, 140) + 'px');
    h.style.setProperty('--y', acak(-200, 60) + 'px');
    h.style.setProperty('--r', acak(-90, 90) + 'deg');
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 1500);
  }
}
document.addEventListener('click', e => {
  if (!e.target.closest('textarea, button')) return;
  if (e.target.closest('textarea')) return;
  hujanHati(e.clientX, e.clientY, 4);
});
document.querySelectorAll('.beruang').forEach(b => b.addEventListener('click', () => {
  b.classList.remove('lompat');
  void b.getBoundingClientRect();
  b.classList.add('lompat');
}));

/* ===== GANTI LAGU DI SINI =====
   Taruh file lagu (mp3) di folder yang sama dengan index.html,
   lalu sesuaikan nama filenya di bawah. Huruf besar/kecil harus sama.
   Kalau filenya tidak ada, otomatis pakai music box bawaan. */
const FILE_LAGU = 'bila.mp3';
const VOLUME = 0.5; // 0 sampai 1

const audio = new Audio();
let adaFile = true;
audio.addEventListener('error', () => {
  adaFile = false;
  if (nyala) setLagu(true); // pindah ke music box
});
audio.loop = true;
audio.volume = VOLUME;
audio.preload = 'auto';
audio.src = FILE_LAGU;

/* Cadangan: music box dibuat oleh Web Audio API. */
const melodi = [76,79,84,83,79,0,81,84,88,86,84,0,77,81,84,83,81,79,79,83,86,84,0,0];
const bass = [60,57,65,55];
let ctx = null, timer = null, posisi = 0, waktu = 0, nyala = false;

function nada(midi, mulai, lama, keras) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
  gain.gain.setValueAtTime(0.0001, mulai);
  gain.gain.linearRampToValueAtTime(keras, mulai + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, mulai + lama);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(mulai);
  oscillator.stop(mulai + lama + 0.02);
}
function jadwal() {
  while (waktu < ctx.currentTime + 0.3) {
    const m = melodi[posisi];
    if (m) nada(m, waktu, 1.1, 0.10);
    if (posisi % 6 === 0) nada(bass[Math.floor(posisi / 6) % bass.length], waktu, 1.8, 0.045);
    waktu += 0.4;
    posisi = (posisi + 1) % melodi.length;
  }
}
async function putarMusicBox() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) throw new Error('Browser ini belum mendukung Web Audio.');
  if (!ctx) ctx = new AudioContextClass();
  await ctx.resume();
  if (!nyala) return ctx.suspend();
  if (!timer) {
    waktu = ctx.currentTime + 0.1;
    jadwal();
    timer = setInterval(jadwal, 100);
  }
}
function tampilkanTombol() {
  const tombol = $('musik');
  tombol.classList.toggle('main', nyala);
  tombol.textContent = nyala ? '♫' : '♪';
  tombol.setAttribute('aria-pressed', String(nyala));
}
async function setLagu(on) {
  nyala = on;
  tampilkanTombol();
  if (!on) {
    audio.pause();
    if (ctx && ctx.state !== 'closed') await ctx.suspend();
    return;
  }
  try {
    if (adaFile) {
      try {
        await audio.play();
        return;
      } catch (error) {
        if (!nyala) return; // dimatikan saat masih memuat
        if (error.name === 'NotAllowedError') throw error;
        adaFile = false;
      }
    }
    await putarMusicBox();
  } catch (error) {
    nyala = false;
    tampilkanTombol();
    $('status').textContent = 'Musik belum bisa diputar di browser ini.';
  }
}
$('musik').addEventListener('click', () => setLagu(!nyala));

/* Navigasi halaman */
function tampil(id) {
  document.querySelectorAll('.blok').forEach(b => b.classList.toggle('aktif', b.id === id));
  window.scrollTo({top: 0, behavior: 'smooth'});
}
$('buka').addEventListener('click', () => {
  setLagu(true);
  tampil('blok2');
});
$('lagi').addEventListener('click', () => tampil('blok2'));
$('kembali').addEventListener('click', () => tampil('blok1'));
$('pesan').addEventListener('input', e => $('angka').textContent = e.target.value.length);

/* Web3Forms */
$('form').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const tombol = $('kirim');
  const status = $('status');
  const pesan = $('pesan').value.trim();

  if (!pesan) {
    status.textContent = 'Pesannya masih kosong nih 🥺';
    return;
  }

  const accessKey = form.elements.access_key.value.trim();
  if (!accessKey) {
    status.textContent = 'wahhh error, bilang ke rasyid untuk perbaikan yaa...';
    return;
  }

  tombol.disabled = true;
  tombol.textContent = 'Mengirim... 🕊️';
  status.textContent = 'Sedang mengirim pesan...';

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: new FormData(form),
      headers: {Accept: 'application/json'}
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) {
      throw new Error(data.message || `Server merespons dengan status ${response.status}`);
    }

    form.reset();
    $('angka').textContent = '0';
    status.textContent = '';
    tampil('blok3');
    hujanHati(window.innerWidth / 2, window.innerHeight / 2, 30);
  } catch (error) {
    console.error('Web3Forms error:', error);
    status.textContent = 'yahh pesannya belum kekirim, coba kasih tau rasyid biar rasyid benerin yaa?.';
  } finally {
    tombol.disabled = false;
    tombol.textContent = 'Kirim pesan 💗';
  }
});
