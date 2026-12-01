/* Onlinefreedom — interacciones
   1) menú móvil
   2) revelado al hacer scroll (respeta prefers-reduced-motion)
   3) demo de conversación animada en el teléfono
   4) formulario → CRM + WhatsApp
*/

(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- año ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- menú móvil ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  if (toggle && mobileNav) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      mobileNav.hidden = !open;
    };

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    mobileNav.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1080) setOpen(false);
    });
  }

  /* ---------- revelado al scroll ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll(
      '.section-head, .card, .plan, .case-card, .steps li, .cta-band, .contact-form, .contact-card, .final-inner'
    );

    targets.forEach((el) => el.classList.add('reveal'));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    targets.forEach((el) => io.observe(el));
  }

  /* ---------- demo de conversación ---------- */
  // Se reproduce una vez al aparecer y se queda quieta; "Ver de nuevo" la repite.
  const chat = document.getElementById('chat');
  const again = document.querySelector('.ver-de-nuevo');
  if (chat && !reduceMotion) {
    const messages = Array.from(chat.querySelectorAll('.bubble, .chat-note'));
    let timers = [];

    const play = () => {
      timers.forEach(clearTimeout);
      timers = [];
      if (again) again.hidden = true;
      messages.forEach((m) => {
        m.style.transition = 'opacity .45s cubic-bezier(.16, 1, .3, 1), transform .45s cubic-bezier(.16, 1, .3, 1)';
        m.style.opacity = '0';
        m.style.transform = 'translateY(6px)';
      });
      messages.forEach((m, i) => {
        timers.push(setTimeout(() => {
          m.style.opacity = '1';
          m.style.transform = 'none';
        }, 450 + i * 1250));
      });
      timers.push(setTimeout(() => { if (again) again.hidden = false; }, 450 + messages.length * 1250));
    };

    if (again) again.addEventListener('click', play);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) { play(); io.disconnect(); }
      }, { threshold: 0.3 });
      io.observe(chat);
    } else {
      play();
    }
  }

  /* ---------- CONFIG: WhatsApp y CRM ---------- */
  // Cambia aquí tu número (con 52, sin espacios). No se muestra escrito en la página.
  const WHATSAPP = '529624017470';
  // Cada solicitud del formulario se anota sola en el tablero Ventas del CRM.
  const CRM = {
    url: 'https://uvfjtsjroydvhjpgvmdu.supabase.co',
    llave: 'sb_publishable_IdXNIhavHl-GbnYiwuVIzw_T1BFdHYs',
    cuenta: '52bbe7a4-e6e2-41bb-aacd-a4045e15325a',
  };

  const anotarEnCrm = (datos) => {
    try {
      fetch(CRM.url + '/rest/v1/rpc/diagnostico_solicitar', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json', apikey: CRM.llave, Authorization: 'Bearer ' + CRM.llave },
        body: JSON.stringify({ p_account: CRM.cuenta, p: datos }),
      }).catch(() => {});
    } catch (err) { /* sin conexión: igual se abre WhatsApp */ }
  };

  /* ---------- enlaces de WhatsApp con saludo ya escrito ---------- */
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach((a) => {
    const msg = a.dataset.msg || 'Hola, quiero información sobre sus servicios.';
    a.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ---------- formulario → CRM + WhatsApp ---------- */
  const form = document.getElementById('form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const data = new FormData(form);
      const get = (k) => (data.get(k) || '').toString().trim();
      if (get('sitio')) return; // trampa anti-spam

      const folio = 'OF-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      anotarEnCrm({
        origen: 'web', folio, nombre: get('nombre'), telefono: get('whatsapp'),
        correo: get('correo'), giro: get('giro'), reto: get('reto'),
      });

      const lines = [
        `Hola, quiero mi prueba gratis (folio ${folio}).`,
        `Nombre: ${get('nombre')}`,
        `WhatsApp: ${get('whatsapp')}`,
        get('correo') ? `Correo: ${get('correo')}` : null,
        get('giro') ? `Negocio: ${get('giro')}` : null,
        get('reto') ? `Mayor reto: ${get('reto')}` : null,
      ].filter((line) => line !== null);

      const url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
      const boton = form.querySelector('button[type="submit"]');
      const estado = document.getElementById('form-estado');
      if (boton) { boton.setAttribute('aria-busy', 'true'); setTimeout(() => boton.removeAttribute('aria-busy'), 2500); }
      window.open(url, '_blank', 'noopener');
      if (estado) {
        estado.innerHTML = 'Listo, tu folio es <b>' + folio + '</b>. Se abrió WhatsApp con tus datos; solo toca enviar. ' +
          '<a href="' + url + '" target="_blank" rel="noopener">¿No se abrió? Toca aquí.</a>';
      }
    });
  }
})();
