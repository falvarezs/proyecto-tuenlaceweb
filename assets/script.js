/* =========================================================
   TuEnlaceWeb — interacciones
   Sin dependencias. Si el navegador es antiguo, la página
   sigue funcionando: solo se pierden los detalles animados.
   ========================================================= */
(function () {
  'use strict';

  /* Número de WhatsApp del negocio (formato internacional, sin + ni espacios). */
  var WHATSAPP_NUMBER = '584141292353';

  var doc = document;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Cabecera con sombra al hacer scroll ---------- */
  var header = doc.querySelector('.site-header');

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  if (header) {
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- 2. Menú móvil ---------- */
  var toggle = doc.querySelector('.nav-toggle');
  var nav = doc.getElementById('nav-menu');
  var navLinks = nav ? nav.querySelectorAll('a') : [];

  function setNav(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
    doc.body.classList.toggle('nav-locked', open && window.innerWidth <= 900);
  }

  function closeNav() {
    setNav(false);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(toggle.getAttribute('aria-expanded') !== 'true');
    });

    Array.prototype.forEach.call(navLinks, function (link) {
      link.addEventListener('click', closeNav);
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeNav();
        toggle.focus();
      }
    });

    var desktop = window.matchMedia('(min-width: 901px)');
    var onDesktop = function (event) {
      if (event.matches) closeNav();
    };
    if (desktop.addEventListener) desktop.addEventListener('change', onDesktop);
    else if (desktop.addListener) desktop.addListener(onDesktop);

    // Cierra el menú al tocar fuera del panel.
    doc.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      closeNav();
    });
  }

  /* ---------- 3. Enlace activo según la sección visible ---------- */
  var sections = Array.prototype.slice
    .call(doc.querySelectorAll('section[id]'))
    .filter(function (section) {
      return Array.prototype.some.call(navLinks, function (link) {
        return link.getAttribute('href') === '#' + section.id;
      });
    });

  function markActive(id) {
    Array.prototype.forEach.call(navLinks, function (link) {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var visible = {};

    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.id] = entry.isIntersecting;
        });

        for (var i = 0; i < sections.length; i++) {
          if (visible[sections[i].id]) {
            markActive(sections[i].id);
            return;
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach(function (section) {
      spy.observe(section);
    });
  }

  /* ---------- 4. Aparición suave al hacer scroll ---------- */
  var reveals = doc.querySelectorAll('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(reveals, function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var index = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
          el.style.transitionDelay = Math.min(index, 5) * 70 + 'ms';
          el.classList.add('is-visible');
          observer.unobserve(el);
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 }
    );

    Array.prototype.forEach.call(reveals, function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- 5. Preguntas frecuentes: una abierta a la vez ---------- */
  var faqItems = doc.querySelectorAll('.faq-item');

  Array.prototype.forEach.call(faqItems, function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      Array.prototype.forEach.call(faqItems, function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- 6. Año del pie de página ---------- */
  var year = doc.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- 7. Formulario: valida y abre WhatsApp ---------- */
  var form = doc.getElementById('contact-form');
  if (!form) return;

  var status = doc.getElementById('form-status');
  var fieldNames = ['nombre', 'tipo', 'mensaje'];

  function fieldOf(name) {
    return form.elements[name];
  }

  function errorOf(name) {
    return form.querySelector('[data-error-for="' + name + '"]');
  }

  function setError(name, message) {
    var input = fieldOf(name);
    var slot = errorOf(name);
    if (!input || !slot) return;
    slot.textContent = message || '';
    input.classList.toggle('is-invalid', Boolean(message));
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function validateField(name) {
    var input = fieldOf(name);
    if (!input) return true;

    if (name === 'nombre' && input.value.trim().length < 2) {
      setError(name, 'Escribe tu nombre para que sepamos cómo llamarte.');
      return false;
    }

    if (name === 'tipo' && !input.value) {
      setError(name, 'Elige la opción que más se parezca a lo que necesitas.');
      return false;
    }

    if (name === 'mensaje' && input.value.trim().length < 8) {
      setError(name, 'Cuéntanos algo más: con un par de frases basta.');
      return false;
    }

    setError(name, '');
    return true;
  }

  Array.prototype.forEach.call(fieldNames, function (name) {
    var input = fieldOf(name);
    if (!input) return;
    input.addEventListener('blur', function () {
      if (input.value) validateField(name);
    });
    input.addEventListener('input', function () {
      if (input.classList.contains('is-invalid')) validateField(name);
    });
    input.addEventListener('change', function () {
      if (input.classList.contains('is-invalid')) validateField(name);
    });
  });

  function setStatus(message, kind) {
    if (!status) return;
    status.textContent = message || '';
    status.classList.toggle('is-success', kind === 'success');
    status.classList.toggle('is-error', kind === 'error');
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var firstInvalid = null;

    fieldNames.forEach(function (name) {
      if (!validateField(name) && !firstInvalid) firstInvalid = fieldOf(name);
    });

    if (firstInvalid) {
      setStatus('Revisa los campos marcados y volvemos a intentarlo.', 'error');
      firstInvalid.focus();
      return;
    }

    var nombre = fieldOf('nombre').value.trim();
    var tipo = fieldOf('tipo').value;
    var mensaje = fieldOf('mensaje').value.trim();

    var texto =
      'Hola, soy ' + nombre + '. Quiero cotizar mi web.\n\n' +
      'Necesito: ' + tipo + '\n' +
      'Cuento un poco más: ' + mensaje;

    var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(texto);

    var ventana = window.open(url, '_blank', 'noopener');
    if (!ventana) {
      setStatus('Tu navegador bloqueó la pestaña. Abre WhatsApp aquí: ', 'error');
      if (status) {
        var enlace = doc.createElement('a');
        enlace.href = url;
        enlace.target = '_blank';
        enlace.rel = 'noopener';
        enlace.textContent = 'abrir WhatsApp';
        status.appendChild(enlace);
      }
      return;
    }

    setStatus('¡Listo! Se abrió WhatsApp con tu mensaje escrito. Solo falta enviarlo.', 'success');
    form.reset();
  });
})();
