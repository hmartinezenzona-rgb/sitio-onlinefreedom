/* Onlinefreedom — versión nueva: escena de portada, WhatsApp y formulario */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const top = document.getElementById('top');
  const borde = () => top && top.classList.toggle('con-borde', window.scrollY > 8);
  addEventListener('scroll', borde, { passive: true });
  borde();

  /* La escena: el chat avanza y el encargo cae en el tablero. Una vez, con botón para repetir. */
  const escena = document.getElementById('escena');
  const otra = document.querySelector('.otra-vez');
  const cuenta = document.getElementById('cuenta');
  if (escena && !reduce) {
    const pasos = Array.from(escena.querySelectorAll('[data-i]')).sort((a, b) => a.dataset.i - b.dataset.i);
    const tiempos = [300, 1500, 2900, 4300, 5500, 6300];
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
      timers.push(setTimeout(() => { if (otra) otra.hidden = false; }, 7200));
    };
    if (otra) otra.addEventListener('click', corre);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { corre(); io.disconnect(); } }, { threshold: 0.25 });
      io.observe(escena);
    } else {
      corre();
    }
  } else if (cuenta) {
    cuenta.textContent = '3';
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
