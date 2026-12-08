const WHATSAPP = '59899301713';
const CRM_ENDPOINT = ''; // URL del CRM o agenda (POST JSON). Vacío = abre WhatsApp.
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const track = event => (window.dataLayer ||= []).push({ event });
const waUrl = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;

$$('.split').forEach(el => {
  const words = el.textContent.split(' ');
  el.setAttribute('aria-label', el.textContent);
  el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true" style="--i:${i}">${w}</span>`).join(' ');
});
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -6% 0px' });
$$('.reveal, .split').forEach(el => io.observe(el));
setTimeout(() => $$('.hero .reveal, .hero .split, .phero .reveal, .phero .split').forEach(el => el.classList.add('in')), 100);

// Contadores: el HTML ya trae la cifra final
const counters = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  counters.unobserve(e.target);
  if (still) return;
  const el = e.target, { count, prefix = '', suffix = '', decimals = 0 } = el.dataset, final = el.textContent, t0 = performance.now();
  const step = now => {
    const p = Math.min((now - t0) / 1500, 1);
    el.textContent = p < 1 ? prefix + (count * (1 - (1 - p) ** 3)).toFixed(+decimals).replace('.', ',') + suffix : final;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}));
$$('[data-count]').forEach(el => counters.observe(el));

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('.progress').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  $('.top').classList.toggle('scrolled', scrollY > 10);
  const bg = $('.hero-bg img');
  if (bg && !still && scrollY < innerHeight) bg.style.translate = `0 ${-scrollY * .08}px`;
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const burger = $('.burger'), menu = $('#menu');
const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); };
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));

const light = $('dialog.light');
$$('.shot').forEach(b => b.addEventListener('click', () => {
  const img = $('img', b); Object.assign($('img', light), { src: img.src, alt: img.alt }); light.showModal();
}));
light?.addEventListener('click', () => light.close());

document.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (a?.href.startsWith('tel:')) track('phone_click');
  if (a?.href.includes('wa.me')) track('whatsapp_click');
});

const form = $('#form');
if (form) {
  const status = $('.status', form), select = form.elements.motivo;
  const m = new URLSearchParams(location.search).get('motivo');
  if (m) { if (![...select.options].some(o => o.value === m)) select.add(new Option(m.slice(0, 60), m)); select.value = m; }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const req = $$('[required]', form);
    req.forEach(f => f.setAttribute('aria-invalid', !f.value.trim()));
    const bad = req.find(f => !f.value.trim());
    if (bad) { status.textContent = 'Completá los campos marcados para poder contactarte.'; bad.focus(); return; }
    const d = Object.fromEntries(new FormData(form));
    if (CRM_ENDPOINT) {
      try {
        const r = await fetch(CRM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
        if (!r.ok) throw new Error(r.status);
        status.textContent = '¡Listo! Recibimos tu pedido y te vamos a contactar.'; form.reset(); track('form_submit');
      } catch { status.textContent = 'No pudimos enviarlo. Escribinos al 099 301 713.'; }
      return;
    }
    const url = waUrl(`Hola Sonríe, quiero agendar.\nNombre: ${d.nombre}\nTeléfono: ${d.telefono}\nMotivo: ${d.motivo}\nHorario: ${d.horario}`);
    window.open(url, '_blank', 'noopener');
    status.innerHTML = 'Falta un paso: enviá el mensaje en WhatsApp. Si no se abrió, <a target="_blank" rel="noopener">tocá acá</a>.';
    $('a', status).href = url; track('form_whatsapp_open');
  });
}

/* ---------- Perlita: respuestas fijas, sin servidor ---------- */
// El orden importa: lo más grave primero. [palabras, respuesta, link, texto del link]
const KB = [
  [/respirar|tragar|desmay|no para de sangrar|mucha sangre|golpe en la cabeza|fiebre/, 'Eso puede ser una emergencia médica. Acudí ya a una emergencia o llamá a tu servicio de emergencia móvil. No esperes una respuesta por acá.'],
  [/dolor|duele (la|una|mi) |muela|urgen|hinch|roto|rompi|golpe|sangr|absceso|fractur/, 'Siento que estés así. No puedo diagnosticar, pero el equipo te puede orientar ya. Si hay fiebre, dificultad para tragar o un sangrado que no para, andá a una emergencia.', 'urgencias.html', 'Ver urgencias'],
  [/miedo|nervi|ansie|duele|anestesia/, 'Es muy común tener nervios. Contalo al llegar: te explican cada paso, se usa anestesia local cuando hace falta y podés pedir una pausa.', 'primera-consulta.html', 'Cómo es la primera consulta'],
  [/horario|hora|abren|cierran|sabado|domingo/, 'Atendemos de lunes a viernes de 9 a 20 h y sábados de 9 a 14 h. Domingos cerrado.'],
  [/donde|direccion|ubica|llegar|mapa/, 'Estamos en Av. 8 de Octubre 2299, Montevideo.', 'contacto.html', 'Ver mapa'],
  [/precio|cuesta|costo|valor|sale|cuanto/, 'Los precios dependen de cada caso y no quiero darte un número que no esté vigente. Pedilo por WhatsApp.', 'precios.html', 'Cómo trabajamos los pagos'],
  [/cuota|pago|tarjeta|financ|seguro|convenio|mutualista/, 'Las formas de pago y convenios te los confirma el equipo según tu caso.', 'precios.html', 'Ver precios y pagos'],
  [/bracket|ortodon|alineador|invisible|torcid|mordida/, 'La ortodoncia es nuestra especialidad. En la evaluación vemos qué sistema te conviene, tiempos y presupuesto.', 'ortodoncia.html', 'Ver ortodoncia'],
  [/implante|protesis|corona|diente que falta/, 'Para implantes y prótesis primero hace falta una evaluación.', 'implantes.html', 'Ver implantes'],
  [/blanque|carilla|estetic|amarill/, 'Tenemos opciones de estética según el estado de tu boca.', 'estetica.html', 'Ver estética'],
  [/nino|nene|hijo|hija|bebe/, 'Escribinos con la edad y el motivo para orientarte.', 'contacto.html?motivo=Odontopediatría', 'Consultar'],
  [/limpieza|sarro|control|caries|encia|conducto|bruxismo|rechin/, 'Se empieza con una consulta para revisar y explicarte las opciones.', 'tratamientos.html', 'Ver tratamientos'],
  [/resena|opinion|recomienda/, 'En Google la clínica tiene 4,1 estrellas con 209 reseñas (diciembre de 2026).', 'resenas.html', 'Ver reseñas'],
  [/turno|agend|cita|consulta|reserv/, '¡Genial! Dejá tus datos y coordinamos.', 'contacto.html', 'Agendar'],
  [/hola|buen|que tal/, '¡Hola! Contame en qué te puedo ayudar.'],
  [/gracias/, '¡De nada! Que tengas un lindo día 🦷']
];
const bot = $('#bot'), log = $('.log', bot), opener = $('.bot-btn');
function say(text, me = false, href, label) {
  const p = document.createElement('div');
  p.className = 'msg' + (me ? ' me' : ''); p.textContent = text;
  if (href) {
    const a = document.createElement('a'); a.href = href; a.textContent = label + ' →';
    if (href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
    p.append(document.createElement('br'), a);
  }
  log.append(p); log.scrollTop = log.scrollHeight;
}
function reply(q) {
  say(q, true);
  const n = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const hit = KB.find(k => k[0].test(n));
  setTimeout(() => hit ? say(hit[1], false, hit[2], hit[3])
    : say('Esa no la sé todavía. El equipo te la responde por WhatsApp.', false, waUrl('Hola Sonríe, tengo una consulta: ' + q), 'Preguntar por WhatsApp'), 350);
  track('chat_question');
}
['Quiero agendar', 'Tengo dolor', 'Horarios', 'Ortodoncia', 'Precios', 'Dónde están', 'Me da miedo'].forEach(t => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => reply(t); $('.quick', bot).append(b);
});
function setBot(open) {
  bot.hidden = !open; opener.setAttribute('aria-expanded', open);
  if (open && !log.children.length) say('¡Hola! Soy Perlita 🦷, la asistente automática de Sonríe. ¿En qué te ayudo? No compartas datos médicos sensibles.');
  if (open) $('input', bot).focus(); else opener.focus();
}
opener.addEventListener('click', () => setBot(true));
$('.bot-x', bot).addEventListener('click', () => setBot(false));
$('.ask', bot).addEventListener('submit', e => {
  e.preventDefault(); const i = $('input', e.target), q = i.value.trim(); if (q) reply(q); i.value = '';
});
addEventListener('keydown', e => { if (e.key !== 'Escape') return; setMenu(false); if (!bot.hidden) setBot(false); });
