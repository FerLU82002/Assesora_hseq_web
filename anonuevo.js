{
  // Cuenta regresiva con la hora de Lima (UTC-5). En enero solo queda el saludo.
  const $ = id => document.getElementById(id), lima = new Date(Date.now() - 5 * 36e5), enero = lima.getUTCMonth() === 0;
  const anio = lima.getUTCFullYear() + (enero ? 0 : 1), meta = Date.UTC(anio, 0, 1, 5);
  $('anio').textContent = anio;
  const tic = () => {
    const f = Math.floor((meta - Date.now()) / 1000);
    if (f <= 0) { $('reloj').style.display = 'none'; return; }
    [['rd', f / 86400], ['rh', f / 3600 % 24], ['rm', f / 60 % 60], ['rs', f % 60]].forEach(([i, v]) => {
      const b = $(i), t = String(Math.floor(v)).padStart(2, '0');
      if (b.textContent !== t) { b.textContent = t; b.classList.remove('pulso'); void b.offsetWidth; b.classList.add('pulso'); }
    });
    setTimeout(tic, 1000 - Date.now() % 1000);
  };
  tic();

  // Fuegos artificiales discretos en la portada: se detienen si no están a la vista o si la persona prefiere menos movimiento
  const c = document.querySelector('.fiesta'), x = c.getContext('2d'), azar = (a, b) => a + Math.random() * (b - a);
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let w = 0, h = 0, p = [], ver = false, corre = false, antes = 0, sig = 0;
  const estallar = (px, py) => { const col = Math.random() < .6 ? '#ffe3a1' : '#fff'; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283, v = i % 2 ? 3 : 1.8; p.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, col }); } };
  const mover = dt => { for (const q of p) { q.vx *= 1 - .018 * dt; q.vy = q.vy * (1 - .018 * dt) + .01 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.l -= .0085 * dt; } p = p.filter(q => q.l > 0); };
  const pintar = () => { x.clearRect(0, 0, w, h); x.lineCap = 'round'; x.lineWidth = 2.4; for (const q of p) { x.globalAlpha = Math.min(1, q.l * 1.5); x.strokeStyle = q.col; x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(q.x - q.vx * 6, q.y - q.vy * 6); x.stroke(); } x.globalAlpha = 1; };
  const cuadro = t => {
    if (!ver || quieto) { corre = false; return; }
    const dt = Math.min(3, (t - antes) / 16.7); antes = t;
    if (t > sig) { sig = t + azar(1200, 2200); estallar(azar(.36, .95) * w, azar(.14, .36) * h); }
    mover(dt); pintar(); requestAnimationFrame(cuadro);
  };
  const arrancar = () => { if (ver && !corre && !quieto) { corre = true; antes = performance.now(); requestAnimationFrame(cuadro); } };
  const tam = new ResizeObserver(() => { const b = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!b.width) return; w = b.width; h = b.height; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); if (quieto && !p.length) { estallar(w * .55, h * .22); for (let i = 0; i < 40; i++) mover(1); } pintar(); });
  const vista = new IntersectionObserver(e => { ver = e[0].isIntersecting; arrancar(); });
  tam.observe(c); vista.observe(c);
}
