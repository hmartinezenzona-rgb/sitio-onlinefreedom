/* Onlinefreedom — versión oscura: apariciones, escena de portada, luz en las cajas, WhatsApp y formulario */
(() => {
  document.documentElement.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const top = document.getElementById('top');
  const borde = () => top && top.classList.toggle('con-borde', window.scrollY > 8);
  addEventListener('scroll', borde, { passive: true });
  borde();

  /* aparición al bajar, escalonada entre hermanos */
  const els = Array.from(document.querySelectorAll('.aparece'));
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('ya'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.filter((en) => en.isIntersecting).forEach((en, i) => {
        en.target.style.setProperty('--d', (i * 0.07).toFixed(2) + 's');
        en.target.classList.add('ya');
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
  }

  /* barras y línea de pasos se llenan al verse */
  ['.barras', '#pasos'].forEach((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    if (reduce || !('IntersectionObserver' in window)) { el.classList.add('lleno'); return; }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { el.classList.add('lleno'); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
  });

  /* la escena se endereza al bajar */
  const escena = document.getElementById('escena');
  if (escena && !reduce) {
    let pend = false;
    const inclina = () => {
      pend = false;
      const r = escena.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (r.top - window.innerHeight * 0.25) / (window.innerHeight * 0.6)));
      escena.style.setProperty('--t', t.toFixed(3));
    };
    addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(inclina); } }, { passive: true });
    inclina();
  }

  /* el chat avanza y el encargo cae en el tablero; una vez, con botón para repetir */
  const otra = document.querySelector('.otra-vez');
  const cuenta = document.getElementById('cuenta');
  if (escena && !reduce) {
    const pasos = Array.from(escena.querySelectorAll('[data-paso]')).sort((a, b) => a.dataset.paso - b.dataset.paso);
    const tiempos = [500, 1700, 3100, 4500, 5700, 6400];
    let timers = [];
    escena.classList.add('anima');
    const corre = () => {
      timers.forEach(clearTimeout);
      timers = [];
      if (otra) otra.hidden = true;
      if (cuenta) cuenta.textContent = '2';
      pasos.forEach((p) => p.classList.remove('ya'));
      pasos.forEach((p, i) => timers.push(setTimeout(() => {
        p.classList.add('ya');
        if (p.classList.contains('nueva') && cuenta) cuenta.textContent = '3';
      }, tiempos[i] || 600 + i * 1200)));
      timers.push(setTimeout(() => { if (otra) otra.hidden = false; }, 7300));
    };
    if (otra) otra.addEventListener('click', corre);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { corre(); io.disconnect(); } }, { threshold: 0.3 });
      io.observe(escena);
    } else {
      corre();
    }
  } else if (cuenta) {
    cuenta.textContent = '3';
  }

  /* luz que sigue al cursor en las cajas (solo con mouse) */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.caja').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--x', (e.clientX - r.left) + 'px');
        c.style.setProperty('--y', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* WhatsApp y CRM (mismos datos que el sitio actual) */
  const WHATSAPP = '529624017470';
  const CRM = {
    url: 'https://uvfjtsjroydvhjpgvmdu.supabase.co',
    llave: 'sb_publishable_IdXNIhavHl-GbnYiwuVIzw_T1BFdHYs',
    cuenta: '52bbe7a4-e6e2-41bb-aacd-a4045e15325a',
  };
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach((a) => {
    const msg = a.dataset.msg || 'Hola, quiero información sobre sus servicios.';
    a.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  const form = document.getElementById('form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const get = (k) => (data.get(k) || '').toString().trim();
      if (get('sitio')) return;
      const folio = 'OF-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      try {
        fetch(CRM.url + '/rest/v1/rpc/diagnostico_solicitar', {
          method: 'POST',
          keepalive: true,
          headers: { 'Content-Type': 'application/json', apikey: CRM.llave, Authorization: 'Bearer ' + CRM.llave },
          body: JSON.stringify({ p_account: CRM.cuenta, p: { origen: 'web', folio, nombre: get('nombre'), telefono: get('whatsapp'), correo: get('correo'), giro: get('giro'), reto: get('reto') } }),
        }).catch(() => {});
      } catch (err) { /* sin conexión: igual se abre WhatsApp */ }
      const lines = [
        `Hola, quiero mi prueba gratis (folio ${folio}).`,
        `Nombre: ${get('nombre')}`,
        `WhatsApp: ${get('whatsapp')}`,
        get('correo') ? `Correo: ${get('correo')}` : null,
        get('giro') ? `Negocio: ${get('giro')}` : null,
        get('reto') ? `Mayor reto: ${get('reto')}` : null,
      ].filter((l) => l !== null);
      const url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
      const boton = form.querySelector('button[type="submit"]');
      if (boton) { boton.setAttribute('aria-busy', 'true'); setTimeout(() => boton.removeAttribute('aria-busy'), 2500); }
      window.open(url, '_blank', 'noopener');
      const estado = document.getElementById('form-estado');
      if (estado) {
        estado.innerHTML = 'Listo, tu folio es <b>' + folio + '</b>. Se abrió WhatsApp con tus datos; solo toca enviar. ' +
          '<a href="' + url + '" target="_blank" rel="noopener">¿No se abrió? Toca aquí.</a>';
      }
    });
  }
})();
