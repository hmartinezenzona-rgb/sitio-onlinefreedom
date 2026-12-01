/* Onlinefreedom — versión alternativa: línea del día, apariciones, WhatsApp y formulario */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* encabezado con borde al bajar */
  const top = document.getElementById('top');
  const onScrollTop = () => top && top.classList.toggle('con-borde', window.scrollY > 8);
  addEventListener('scroll', onScrollTop, { passive: true });
  onScrollTop();

  /* la línea del día se llena mientras bajas (el momento animado de la página) */
  const linea = document.getElementById('linea');
  if (linea) {
    const eventos = Array.from(linea.querySelectorAll('.evento'));
    if (reduce) {
      eventos.forEach((e) => e.classList.add('on'));
    } else {
      let pendiente = false;
      const pinta = () => {
        pendiente = false;
        const r = linea.getBoundingClientRect();
        const alto = window.innerHeight;
        // 0 cuando la línea entra por abajo, 1 cuando llega a un tercio de la pantalla
        const p = Math.min(1, Math.max(0, (alto * 0.9 - r.top) / (alto * 0.55 + r.height * 0.5)));
        linea.style.setProperty('--p', p.toFixed(3));
        eventos.forEach((e, i) => e.classList.toggle('on', p >= (i + 0.5) / eventos.length));
      };
      addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pinta); } }, { passive: true });
      addEventListener('resize', pinta);
      pinta();
    }
  }

  /* apariciones suaves */
  if (!reduce && 'IntersectionObserver' in window) {
    const els = document.querySelectorAll('.h2, .lead, .filas div, .pieza, .datos div, .pasos li, .plan, .faq, .forma, .cita');
    els.forEach((el) => el.classList.add('sube'));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach((el) => io.observe(el));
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
