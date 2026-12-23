{
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let pausa = quieto;

  // Luces colgadas del menú
  const luces = document.querySelector('.luces'), colores = ['#ff3b4e', '#ffd25e', '#35d07f', '#38b6ff'];
  const colgar = () => {
    const w = luces.clientWidth, n = Math.max(3, Math.round(w / 170)), p = w / n;
    let hilo = 'M0 0', focos = '', k = 0;
    for (let i = 0; i < n; i++) {
      hilo += ` Q${(i + .5) * p} 34 ${(i + 1) * p} 0`;
      for (const t of [.17, .39, .61, .83]) {
        const x = (i + t) * p, y = 2 * (1 - t) * t * 34, c = colores[k % 4];
        focos += `<g><rect x="${x - 3}" y="${y - 1}" width="6" height="6" rx="1"/><g class="foco" style="animation-delay:-${(k * .47 % 1.8).toFixed(2)}s"><circle cx="${x}" cy="${y + 12}" r="13" fill="${c}" opacity=".25"/><ellipse cx="${x}" cy="${y + 12}" rx="5.5" ry="8" fill="${c}"/></g></g>`;
        k++;
      }
    }
    luces.innerHTML = `<path d="${hilo}"/>${focos}`;
  };
  colgar();
  addEventListener('resize', colgar);

  // Nieve: solo se mueve cuando está a la vista
  const nevadas = [...document.querySelectorAll('canvas.nieve')].map(c => ({ c, x: c.getContext('2d'), f: [], ver: false }));
  const medir = s => {
    const r = c => c.getBoundingClientRect(), b = r(s.c), d = Math.min(devicePixelRatio || 1, 2);
    if (!b.width) return;
    s.w = b.width; s.h = b.height; s.c.width = s.w * d; s.c.height = s.h * d; s.x.setTransform(d, 0, 0, d, 0, 0);
    s.f = Array.from({ length: Math.min(170, Math.round(s.w * s.h / 6500)) }, () => ({ x: Math.random() * s.w, y: Math.random() * s.h, r: 1 + Math.random() * 3, v: .35 + Math.random() * .9, a: Math.random() * 6.28 }));
    pintar(s, 0);
  };
  const pintar = (s, dt) => {
    s.x.clearRect(0, 0, s.w, s.h); s.x.fillStyle = 'rgba(255,255,255,.88)'; s.x.beginPath();
    for (const p of s.f) {
      p.a += .012 * dt; p.y += p.v * dt; p.x += Math.sin(p.a) * .4 * dt;
      if (p.y > s.h + 4) { p.y = -4; p.x = Math.random() * s.w; }
      s.x.moveTo(p.x + p.r, p.y); s.x.arc(p.x, p.y, p.r, 0, 6.29);
    }
    s.x.fill();
  };
  const tam = new ResizeObserver(es => es.forEach(e => medir(nevadas.find(s => s.c === e.target))));
  const vista = new IntersectionObserver(es => { es.forEach(e => nevadas.find(s => s.c === e.target).ver = e.isIntersecting); arrancar(); });
  let antes = 0, corre = false;
  const cuadro = t => {
    const vivos = nevadas.filter(s => s.ver && s.w);
    if (pausa || !vivos.length) { corre = false; return; }
    const dt = Math.min(3, (t - antes) / 16.7); antes = t;
    vivos.forEach(s => pintar(s, dt)); requestAnimationFrame(cuadro);
  };
  const arrancar = () => { if (!corre && !pausa) { corre = true; antes = performance.now(); requestAnimationFrame(cuadro); } };
  nevadas.forEach(s => { tam.observe(s.c); vista.observe(s.c); });

  // Cuenta regresiva con la fecha de Lima
  const [a, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date()).split('-').map(Number);
  const faltan = Math.round((Date.UTC(a, 11, 25) - Date.UTC(a, m - 1, d)) / 864e5);
  document.getElementById('cuenta').textContent =
    faltan > 1 ? `Faltan ${faltan} días para Navidad` : faltan === 1 ? 'Mañana es Navidad' : faltan === 0 ? '¡Hoy es Navidad!' : '¡Felices fiestas!';

  // Botón para detener las animaciones
  const b = document.getElementById('pausa');
  b.addEventListener('click', () => {
    pausa = !pausa; document.documentElement.classList.toggle('quieto', pausa);
    b.textContent = pausa ? 'Activar animaciones' : 'Detener animaciones'; arrancar();
  });
}
