/* Kain tapis di bagian atas: setiap sel adalah satu "piksel" benang. */
{
  const kanvas = document.querySelector('#tapis'), c = kanvas.getContext('2d');
  const EMAS = '#f0b63f', TERANG = '#ffe19a', MERAH = '#c2324a', DASAR = '#2a0b16', GANTI = '#5a1020';
  const mod = (a, n) => ((a % n) + n) % n;
  const garis = (x, y, t) => y === 0 || y === t - 1 ? EMAS : MERAH;
  const wajik = (x, y) => {
    const d = Math.abs(mod(x, 14) - 7) + Math.abs(y - 6);
    return d === 6 ? EMAS : d === 3 ? MERAH : d === 0 ? TERANG : null;
  };
  const rebung = (x, y) => {
    const d = Math.abs(mod(x, 10) - 5);
    return d * 1.6 < y ? (d * 1.6 > y - 2.4 ? TERANG : EMAS) : null;
  };
  const kapal = (x, y) => {
    const a = Math.abs(mod(x + 28, 56) - 28);
    const lambung = 21 - Math.floor((a / 22) ** 2.4 * 13);
    if (a <= 22 && y >= lambung && y <= lambung + 3) return y === lambung + 1 ? MERAH : EMAS;
    if (a >= 19 && a <= 22 && y >= 6 && y <= 8) return EMAS;                       // ujung kapal
    if (a <= 7 && y >= 3 + a * .7 + (a % 2 ? 3 : 0) && y <= 14) return y === 12 ? MERAH : a % 2 ? EMAS : TERANG; // siger
    if (a <= 5 && y > 14 && y < lambung) return EMAS;
    if (a >= 10 && a <= 12 && y >= 11 && y <= 13) return TERANG;                   // penumpang
    if (a === 11 && y > 13 && y < lambung) return EMAS;
    if (y === 27 || y === 29) return mod(x + (y === 29 ? 2 : 0), 4) < 2 ? MERAH : null; // air
    return null;
  };
  // [tinggi, motif, warna dasar]
  const pita = [
    [3, garis, GANTI], [13, wajik, DASAR], [3, garis, GANTI], [10, rebung, DASAR], [3, garis, GANTI],
    [32, kapal, DASAR],
    [3, garis, GANTI], [10, (x, y) => rebung(x, 9 - y), DASAR], [3, garis, GANTI], [13, wajik, DASAR],
  ];
  const tinggiPola = pita.reduce((n, p) => n + p[0], 0);
  const gambar = () => {
    const w = kanvas.clientWidth, h = kanvas.clientHeight, r = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    kanvas.width = w * r; kanvas.height = h * r; c.setTransform(r, 0, 0, r, 0, 0);
    const s = h < 400 ? 5 : Math.max(8, Math.min(12, w / 58));
    const kolom = Math.ceil(w / s / 2) + 1, baris = Math.ceil(h / s);
    const geser = Math.floor(tinggiPola / 2 - baris / 2) - 2;                     // kapal di tengah
    for (let b = 0; b < baris; b++) {
      let y = mod(b + geser, tinggiPola), i = 0;
      while (y >= pita[i][0]) y -= pita[i++][0];
      const [t, motif, dasar] = pita[i];
      c.fillStyle = dasar; c.fillRect(0, b * s, w, s + 1);
      for (let k = -kolom; k <= kolom; k++) {
        const warna = motif(k, y, t);
        if (!warna) continue;
        const acak = Math.abs(Math.sin(k * 12.9898 + b * 78.233) * 43758.5453) % 1;
        c.globalAlpha = .8 + acak * .2;
        c.fillStyle = warna;
        c.fillRect(w / 2 + (k - .5) * s + s * .07, b * s + s * .07, s * .86, s * .86);
        c.globalAlpha = .22; c.fillStyle = '#fff';                                 // kilau benang
        c.fillRect(w / 2 + (k - .5) * s + s * .07, b * s + s * .07, s * .86, s * .2);
      }
      c.globalAlpha = 1;
    }
    // Lipatan kain, cahaya dari kiri atas.
    const lipat = c.createLinearGradient(0, 0, w, h * .12);
    [[0, .5], [.07, 0], [.27, .12], [.35, .5], [.42, .04], [.63, 0], [.71, .46], [.78, .02], [.94, .1], [1, .42]]
      .forEach(([p, a]) => lipat.addColorStop(p, `rgba(20,4,12,${a})`));
    c.fillStyle = lipat; c.fillRect(0, 0, w, h);
  };
  const pengamat = new ResizeObserver(gambar);
  pengamat.observe(kanvas);
}

/* Sertifikat diambil dari sertifikat.js. Selama daftarnya kosong, bagian ini tidak tampil. */
if (SERTIFIKAT.length) {
  document.querySelectorAll('[data-sertifikat]').forEach(el => { el.hidden = false; });
  const daftar = document.querySelector('.sertifikat');
  for (const s of SERTIFIKAT) {
    const li = document.createElement('li');
    if (s.gambar) {
      const a = document.createElement('a'), img = document.createElement('img');
      a.href = img.src = 'img/sertifikat/' + s.gambar;
      img.alt = 'Sertifikat ' + s.acara; img.loading = 'lazy';
      a.append(img); li.append(a);
    }
    const h = document.createElement('h4'), p = document.createElement('p');
    h.textContent = s.acara;
    p.textContent = [s.peran, s.tahun].filter(Boolean).join(', ');
    li.append(h, p); daftar.append(li);
  }
}
