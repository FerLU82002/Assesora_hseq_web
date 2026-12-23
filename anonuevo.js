{
  const raiz = document.documentElement, $ = id => document.getElementById(id);
  let pausa = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const tonos = ['#ffcf33', '#fff3c4', '#ff5a6e', '#5fd8ff', '#b79bff', '#8ef0a8'], azar = (a, b) => a + Math.random() * (b - a);

  // Banderines bajo el menú
  const tira = document.querySelector('.banderines');
  const colgar = () => {
    const w = tira.clientWidth, n = Math.max(2, Math.round(w / 240)), p = w / n; let hilo = 'M0 0', b = '', k = 0;
    for (let i = 0; i < n; i++) {
      hilo += ` Q${(i + .5) * p} 30 ${(i + 1) * p} 0`;
      for (const t of [.1, .26, .42, .58, .74, .9]) {
        const x = (i + t) * p, y = 60 * t * (1 - t);
        b += `<path class="bandera" style="animation-delay:-${(k * .37 % 1.9).toFixed(2)}s" d="M${x - 12} ${y}h24l-12 28z" fill="${['#ffcf33', '#fff', '#e3223a', '#5fd8ff'][k++ % 4]}"/>`;
      }
    }
    tira.innerHTML = `<path class="hilo" d="${hilo}"/>${b}`;
  };
  colgar(); addEventListener('resize', colgar);

  // Fuegos artificiales y confeti: solo se dibujan cuando están a la vista
  const lienzos = [...document.querySelectorAll('canvas.fiesta')].map(c => ({ c, x: c.getContext('2d'), cohetes: [], chispas: [], papel: [], cada: +c.dataset.cada, sig: 0, ver: false }));
  const papelito = (s, y) => ({ x: azar(0, s.w), y, v: azar(.5, 1.4), g: azar(0, 6), c: tonos[Math.floor(azar(0, 6))], t: azar(3, 6) });
  const medir = s => {
    const b = s.c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!b.width) return;
    s.w = b.width; s.h = b.height; s.c.width = s.w * d; s.c.height = s.h * d; s.x.setTransform(d, 0, 0, d, 0, 0);
    s.papel = Array.from({ length: Math.min(60, Math.round(s.w * s.h / 15000)) }, () => papelito(s, azar(0, s.h)));
    if (!s.chispas.length) { estallar(s, s.w * .8, s.h * .24); estallar(s, s.w * .5, s.h * .16); for (let i = 0; i < 22; i++) mover(s, 1); }
    pintar(s);
  };
  const estallar = (s, x, y) => {
    const c = tonos[Math.floor(azar(0, 6))], n = 54, f = Math.min(4.6, Math.max(2.6, s.w / 260));
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = f * (i % 3 ? azar(.86, 1.05) : azar(.4, .6)); s.chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, m: azar(.011, .017), c: i % 3 ? c : '#fff3c4' }); }
  };
  const mover = (s, dt) => {
    for (const p of s.papel) { p.y += p.v * dt; p.g += .05 * dt; p.x += Math.sin(p.g) * .6 * dt; if (p.y > s.h + 6) Object.assign(p, papelito(s, -6)); }
    for (const r of s.cohetes) { r.y -= r.v * dt; if (r.y <= r.fin) { estallar(s, r.x, r.y); r.fuera = 1; } }
    s.cohetes = s.cohetes.filter(r => !r.fuera);
    for (const p of s.chispas) { p.vx *= 1 - .022 * dt; p.vy = p.vy * (1 - .022 * dt) + .028 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= p.m * dt; }
    s.chispas = s.chispas.filter(p => p.l > 0);
  };
  const pintar = s => {
    const x = s.x; x.clearRect(0, 0, s.w, s.h); x.lineCap = 'round'; x.globalAlpha = .85;
    for (const p of s.papel) { x.fillStyle = p.c; const a = Math.abs(Math.cos(p.g)) * p.t + 1; x.fillRect(p.x - a / 2, p.y, a, p.t * 1.5); }
    x.globalAlpha = 1; x.strokeStyle = '#fff3c4'; x.lineWidth = 2.5;
    for (const r of s.cohetes) { x.beginPath(); x.moveTo(r.x, r.y); x.lineTo(r.x, r.y + 16); x.stroke(); }
    x.lineWidth = 2.4;
    for (const p of s.chispas) { x.globalAlpha = p.l; x.strokeStyle = p.c; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * 4, p.y - p.vy * 4); x.stroke(); }
    x.globalAlpha = 1;
  };
  let antes = 0, corre = false;
  const cuadro = t => {
    const vivos = lienzos.filter(s => s.ver && s.w); if (pausa || !vivos.length) { corre = false; return; }
    const dt = Math.min(3, (t - antes) / 16.7); antes = t;
    for (const s of vivos) {
      if (t > s.sig && s.cohetes.length < 3) { s.sig = t + azar(.6, 1.3) * s.cada; s.cohetes.push({ x: azar(.08, .94) * s.w, y: s.h, v: s.h / 62, fin: azar(.1, .42) * s.h }); }
      mover(s, dt); pintar(s);
    }
    requestAnimationFrame(cuadro);
  };
  const arrancar = () => { if (!corre && !pausa) { corre = true; antes = performance.now(); requestAnimationFrame(cuadro); } };
  const tam = new ResizeObserver(es => es.forEach(e => medir(lienzos.find(s => s.c === e.target))));
  const vista = new IntersectionObserver(es => { es.forEach(e => lienzos.find(s => s.c === e.target).ver = e.isIntersecting); arrancar(); });
  lienzos.forEach(s => { tam.observe(s.c); vista.observe(s.c); });

  // La grúa coloca el último número cada vez que la obra entra en pantalla
  const obra = document.querySelector('.obra');
  const grua = new IntersectionObserver(es => es.forEach(e => obra.classList.toggle('llega', e.isIntersecting && !pausa)), { threshold: .35 });
  grua.observe(obra);

  // Cuenta regresiva con la hora de Lima (UTC-5). En enero solo queda el saludo.
  const lima = new Date(Date.now() - 5 * 36e5), enero = lima.getUTCMonth() === 0, anio = lima.getUTCFullYear() + (enero ? 0 : 1), meta = Date.UTC(anio, 0, 1, 5);
  document.querySelectorAll('.anio').forEach(e => e.textContent = anio);
  $('nCien').textContent = String(anio).slice(0, 3); $('nFin').textContent = String(anio).slice(3);
  const tic = () => {
    const f = Math.floor((meta - Date.now()) / 1000);
    if (f <= 0) { $('reloj').hidden = true; $('reloj').style.display = 'none'; $('falta').textContent = '¡Ya llegó el año nuevo!'; return; }
    [['rd', f / 86400], ['rh', f / 3600 % 24], ['rm', f / 60 % 60], ['rs', f % 60]].forEach(([i, v]) => $(i).textContent = String(Math.floor(v)).padStart(2, '0'));
    setTimeout(tic, 1000 - Date.now() % 1000);
  };
  tic();

  // Doce uvas, doce propósitos
  const uvas = [...document.querySelectorAll('.uvas button')];
  uvas.forEach(b => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    const n = uvas.filter(u => u.getAttribute('aria-pressed') === 'true').length;
    $('cuantas').textContent = n === 12 ? `¡Las 12 uvas! Tu ${anio} empieza con seguridad.` : n ? `Llevas ${n} de 12 uvas.` : 'Toca cada uva para sumar el propósito.';
    if (n === 12) lienzos.filter(s => s.ver && s.w).forEach(s => [.2, .4, .6, .8].forEach(k => estallar(s, s.w * k, s.h * azar(.2, .5))));
  }));

  $('pausa').addEventListener('click', e => { pausa = !pausa; raiz.classList.toggle('quieto', pausa); e.target.textContent = pausa ? 'Activar animaciones' : 'Detener animaciones'; arrancar(); });
}
