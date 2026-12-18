// Agenda de ventas: qué mandar hoy, seguimientos, respuestas y demos, separado por rubro.
// Los datos viven en este navegador (localStorage). Para pasarlos a otra PC: Ajustes > Exportar / Importar.
(() => {
'use strict';

const KEY = 'agenda_ventas_v1';
const TEMA = 'agenda_tema';
const ESTADOS = {
  pendiente: 'Por mandar', enviado: 'Enviado', respondio: 'Respondió', propuesta: 'Propuesta enviada', interesado: 'Interesado',
  demo: 'Demo agendada', cliente: 'Cliente', no_ahora: 'No por ahora', sin_respuesta: 'Sin respuesta', descartado: 'Descartado',
};
const OFRECE = { ia: 'Asistente IA', web: 'Web' };
const CERRADOS = ['cliente', 'no_ahora', 'sin_respuesta', 'descartado'];
const EN_CURSO = ['respondio', 'propuesta', 'interesado', 'demo'];
const VISTAS = ['hoy', 'calendario', 'comercios', 'ajustes'];

const RUBROS = {
  concesionarias: {
    nombre: 'Concesionarias', rubro: 'Concesionaria de autos', re: /concesionaria|autos|automotor|motos|veh[ií]culo/i,
    img: 'https://images.unsplash.com/photo-1777175013302-eaf4b3ef785a', pos: '58% 60%',
    alt: 'Autos nuevos en el salón de una concesionaria',
  },
  inmobiliarias: {
    nombre: 'Inmobiliarias', rubro: 'Inmobiliaria', re: /inmobiliari|propiedad|bienes ra[ií]ces/i,
    img: 'https://images.unsplash.com/photo-1523217582562-09d0def993a6', pos: '50% 42%',
    alt: 'Casa blanca de dos plantas con jardín',
  },
  arquitectos: {
    nombre: 'Arquitectos', rubro: 'Estudio de arquitectura', re: /arquitect/i,
    img: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e', pos: '50% 50%',
    alt: 'Arquitecto dibujando un plano con lápiz y regla',
  },
};

// Lo que se contesta cuando ya tienen lo que se ofreció primero: se pasa a la otra oferta con una pregunta.
const PIVOT = {
  ia: '¡Buenísimo, gracias por contarme! Y una última: ¿tienen alguna web donde se puedan ver sus productos y precios, o eso lo manejan solo por WhatsApp?',
  web: '¡Buenísimo, gracias por contarme! Y una última: cuando les escriben por WhatsApp fuera de horario, ¿alguien responde o queda para el otro día?',
};
const CIERRE = '¡Gracias por responder! Si más adelante les sirve, me escriben. ¡Éxitos!';
const SEGUIMIENTO = 'Hola, ¿cómo andan? Les escribí hace unos días con una consulta. ¿Pudieron verla? Si no es el momento, no hay problema, y gracias igual.';

// ---------- Fechas ----------
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const today = () => iso(new Date());
const fmt = (s, opts = { weekday: 'short', day: 'numeric', month: 'short' }) => parse(s).toLocaleDateString('es-AR', opts);
const fmtTime = (s) => (s && s.length > 10 ? s.slice(11, 16) + ' h' : '');
const isWeekday = (s) => { const w = parse(s).getDay(); return w !== 0 && w !== 6; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- Estado ----------
let db = load();
let ui = { rubro: '', view: 'hoy', filtro: 'activos', q: '', mes: today().slice(0, 7), dia: today(), canal: {}, importar: 'sumar' };

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
function save() { localStorage.setItem(KEY, JSON.stringify(db)); }
const ajustes = () => Object.assign({ porDia: 8, diasSeguimiento: 4 }, db && db.ajustes);
const all = () => (db ? db.prospectos : []);
const enRubro = (p, k) => RUBROS[k].re.test(p.rubro || '');
const deRubro = (k) => all().filter((p) => enRubro(p, k));
const list = () => (RUBROS[ui.rubro] ? deRubro(ui.rubro) : all());
const byId = (id) => all().find((p) => p.id === id);
function log(p, texto) { p.historial = p.historial || []; p.historial.push({ f: today(), t: texto }); }

// ---------- Contacto ----------
function waNumber(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('549') && d.length === 13) return d;
  if (d.startsWith('54')) d = d.slice(2);
  if (d.startsWith('9')) d = d.slice(1);
  if (d.startsWith('0')) d = d.slice(1);
  if (d.length === 12) for (const a of [2, 3, 4]) if (d.substr(a, 2) === '15') { d = d.slice(0, a) + d.slice(a + 2); break; }
  return '549' + d;
}
const waLink = (p, text) => `https://wa.me/${waNumber(p.tel)}${text ? '?text=' + encodeURIComponent(text) : ''}`;
function prettyTel(t) { const d = waNumber(t); return d ? `+54 9 ${d.slice(3, d.length - 6)} ${d.slice(-6, -4)}-${d.slice(-4)}` : ''; }
// Acepta "@usuario", "usuario" o el link del perfil.
function igHandle(raw) {
  const s = String(raw || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').split(/[/?#\s]/)[0];
  return /^[\w.]{1,30}$/.test(s) ? s : '';
}
const igDm = (p) => `https://ig.me/m/${p.ig}`;
const igPerfil = (p) => `https://www.instagram.com/${p.ig}/`;

// ---------- Mensajes (editables por comercio) ----------
const MSG = {
  pregunta: (p) => p.pregunta || '',
  propuesta: (p) => p.propuesta || '',
  seguimiento: (p) => (p.textos && p.textos.seguimiento) ?? SEGUIMIENTO,
  pivot: (p) => (p.textos && p.textos.pivot) ?? PIVOT[p.ofrece] ?? '',
  cierre: (p) => (p.textos && p.textos.cierre) ?? CIERRE,
};
function setMsg(p, key, v) {
  if (key === 'pregunta' || key === 'propuesta') p[key] = v;
  else { p.textos = p.textos || {}; p.textos[key] = v; }
  save();
}

// ---------- Cálculos del día ----------
function seguimientoVence(p) {
  const { diasSeguimiento } = ajustes();
  if (p.estado !== 'enviado' || !p.enviado || p.seguimiento) return null;
  return addDays(p.enviado, diasSeguimiento);
}
function cerrarVence(p) {
  const { diasSeguimiento } = ajustes();
  return p.estado === 'enviado' && p.seguimiento ? addDays(p.seguimiento, diasSeguimiento) : null;
}
// El máximo por día cuenta los envíos de todos los rubros: es el mismo WhatsApp.
function enviadosEl(dia) { return all().filter((p) => p.enviado === dia); }
function pendientesOrdenados() { return list().filter((p) => p.estado === 'pendiente').sort((a, b) => (a.orden || 0) - (b.orden || 0)); }
const ultimaFecha = (p) => ((p.historial || []).slice(-1)[0] || {}).f;

// Plan: reparte los pendientes en días hábiles desde hoy, respetando el máximo por día.
function plan() {
  const { porDia } = ajustes();
  const out = {};
  let dia = today();
  let cupo = isWeekday(dia) ? Math.max(0, porDia - enviadosEl(dia).length) : 0;
  for (const p of pendientesOrdenados()) {
    let guard = 0;
    while (cupo <= 0 && guard++ < 400) { dia = addDays(dia, 1); cupo = isWeekday(dia) ? porDia : 0; }
    (out[dia] = out[dia] || []).push(p);
    cupo--;
  }
  return out;
}

function eventos(dia) {
  const ev = [];
  for (const p of list()) {
    if (p.enviado === dia) ev.push({ t: 'env', p, label: 'Enviado' });
    if (seguimientoVence(p) === dia) ev.push({ t: 'seg', p, label: 'Seguimiento' });
    if (p.seguimiento === dia) ev.push({ t: 'seg', p, label: 'Seguimiento enviado' });
    if (p.demo && p.demo.slice(0, 10) === dia) ev.push({ t: 'demo', p, label: 'Demo ' + fmtTime(p.demo) });
  }
  if (dia >= today()) for (const p of plan()[dia] || []) ev.push({ t: 'plan', p, label: 'Para mandar' });
  return ev;
}

function resumen(items) {
  const hoy = today();
  return {
    total: items.length,
    respondieron: items.filter((p) => p.estado === 'respondio').length,
    seguimientos: items.filter((p) => { const s = seguimientoVence(p); return s && s <= hoy; }).length,
    porMandar: items.filter((p) => p.estado === 'pendiente').length,
  };
}

// ---------- Utilidades de interfaz ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2400); }
// Copia con la API moderna y, si el navegador no la permite, con el método clásico.
function copiaClasica(text) {
  const t = document.createElement('textarea');
  t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  ($('#sheet').open ? $('#sheet') : document.body).appendChild(t);
  t.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; }
  t.remove();
  return ok;
}
async function copy(text, aviso = 'Copiado') {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch { ok = copiaClasica(text); }
  toast(ok ? aviso : 'No se pudo copiar: seleccioná el texto y copialo a mano');
  return ok;
}
const badgeEstado = (e) => `<span class="badge st-${e}">${ESTADOS[e] || e}</span>`;
const badgeOfrece = (o) => `<span class="badge ${o}">${o === 'ia' ? '<i class="fa-solid fa-robot"></i>' : '<i class="fa-solid fa-globe"></i>'} ${OFRECE[o] || o}</span>`;
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const href = (rubro, vista) => `#/${rubro}${vista && vista !== 'hoy' ? '/' + vista : ''}`;

function row(p, why = '', quick = '') {
  return `<div class="row" role="button" tabindex="0" data-open="${esc(p.id)}">
    <div class="row-main"><span class="name">${esc(p.negocio)}</span> <span class="meta">· ${esc(p.rubro || '')} · ${esc(p.ciudad || '')}</span></div>
    <div class="side">${badgeOfrece(p.ofrece)} ${badgeEstado(p.estado)}</div>
    ${why ? `<div class="why">${why}</div>` : ''}
    ${quick ? `<div class="quick">${quick}</div>` : ''}
  </div>`;
}

// Botones de envío rápidos: usan el texto guardado del comercio.
const sendBtns = (p, key) => `
  ${p.tel ? `<button class="btn small" data-send="wa" data-key="${key}" data-id="${esc(p.id)}" data-stop><i class="fa-brands fa-whatsapp"></i> WhatsApp</button>` : ''}
  ${p.ig ? `<button class="btn small" data-send="ig" data-key="${key}" data-id="${esc(p.id)}" data-stop><i class="fa-brands fa-instagram"></i> Instagram</button>` : ''}`;

// ---------- Encabezado ----------
function renderTop() {
  const dark = document.documentElement.dataset.theme === 'dark';
  const r = RUBROS[ui.rubro];
  const titulo = r ? r.nombre : 'Todos los rubros';
  const fecha = cap(new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }));
  $('#top').innerHTML = `<div class="top-in">
    <div class="bar">
      <a class="brand" href="#/" aria-label="Agenda de ventas, inicio"><span class="mark" aria-hidden="true"><i class="fa-solid fa-paper-plane"></i></span><span>Agenda de ventas</span></a>
      ${ui.rubro ? `<nav class="rubro-switch" aria-label="Rubros">${Object.entries(RUBROS).map(([k, x]) => `<a href="${href(k, ui.view)}"${k === ui.rubro ? ' aria-current="page"' : ''}>${x.nombre}</a>`).join('')}</nav>` : `<span class="top-date">${fecha}</span>`}
      <button class="btn icon theme" data-act="tema" aria-label="${dark ? 'Pasar a modo claro' : 'Pasar a modo oscuro'}" title="${dark ? 'Modo claro' : 'Modo oscuro'}"><i class="fa-solid ${dark ? 'fa-sun' : 'fa-moon'}"></i></button>
    </div>
    ${ui.rubro ? `<div class="sub">
      <div class="where"><a class="back" href="#/"><i class="fa-solid fa-arrow-left"></i> Inicio</a><h1>${titulo}</h1><p class="today">${fecha}</p></div>
      <nav class="tabs" aria-label="Secciones">
        ${[['hoy', 'fa-solid fa-sun', 'Hoy'], ['calendario', 'fa-regular fa-calendar', 'Calendario'], ['comercios', 'fa-solid fa-store', 'Comercios'], ['ajustes', 'fa-solid fa-gear', 'Ajustes']]
          .map(([v, i, t]) => `<a href="${href(ui.rubro, v)}"${ui.view === v ? ' aria-current="page"' : ''} aria-label="${t}"><i class="${i}"></i><span>${t}</span></a>`).join('')}
      </nav>
    </div>` : ''}
  </div>`;
}

// ---------- Vistas ----------
function render() {
  renderTop();
  document.body.classList.toggle('is-home', !ui.rubro);
  const v = $('#view');
  if (!ui.rubro) { v.innerHTML = vistaInicio(); return; }
  if (!db) { v.innerHTML = vacio(); return; }
  v.innerHTML = { hoy: vistaHoy, calendario: vistaCalendario, comercios: vistaComercios, ajustes: vistaAjustes }[ui.view]();
}

function vistaInicio() {
  const h = new Date().getHours();
  const saludo = h < 6 ? 'Buenas noches' : h < 13 ? 'Buen día' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
  const s = resumen(all());
  const paraHoy = isWeekday(today()) ? Math.min(s.porMandar, Math.max(0, ajustes().porDia - enviadosEl(today()).length)) : 0;
  const partes = [];
  if (s.respondieron) partes.push(`<b>${plural(s.respondieron, 'respuesta', 'respuestas')}</b> para contestar`);
  if (s.seguimientos) partes.push(`<b>${plural(s.seguimientos, 'seguimiento', 'seguimientos')}</b>`);
  if (paraHoy) partes.push(`<b>${plural(paraHoy, 'mensaje nuevo', 'mensajes nuevos')}</b> para mandar`);
  const lede = !db ? 'Todavía no hay comercios cargados en este navegador. Importá tu archivo para empezar.'
    : partes.length ? `Hoy tenés ${partes.length > 1 ? partes.slice(0, -1).join(', ') + ' y ' + partes.slice(-1) : partes[0]}.`
    : 'Hoy no tenés nada pendiente. Buen momento para cargar comercios nuevos.';
  // Los rubros sin tarjeta también avisan: si alguien respondió o toca seguirlo, se ve arriba.
  const sinTarjeta = resumen(all().filter((p) => !Object.keys(RUBROS).some((k) => enRubro(p, k))));
  const otros = sinTarjeta.total;
  const avisos = [];
  if (sinTarjeta.respondieron) avisos.push(plural(sinTarjeta.respondieron, 'respuesta', 'respuestas'));
  if (sinTarjeta.seguimientos) avisos.push(plural(sinTarjeta.seguimientos, 'seguimiento', 'seguimientos'));

  const card = (k) => {
    const r = RUBROS[k];
    const c = resumen(deRubro(k));
    const datos = [plural(c.total, 'comercio', 'comercios')];
    if (c.porMandar) datos.push(`${c.porMandar} por mandar`);
    if (c.seguimientos) datos.push(plural(c.seguimientos, 'seguimiento', 'seguimientos'));
    const src = (w) => `${r.img}?w=${w}&q=70&auto=format&fit=crop`;
    return `<a class="rubro" href="#/${k}">
      <img src="${src(900)}" srcset="${src(600)} 600w, ${src(900)} 900w, ${src(1300)} 1300w" sizes="(max-width: 900px) 100vw, 690px" alt="${esc(r.alt)}" style="object-position:${r.pos}" decoding="async">
      <span class="rubro-body">
        <span class="rubro-text"><span class="rubro-name">${r.nombre}</span><span class="rubro-data">${datos.join(' · ')}</span></span>
        <span class="rubro-go" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i></span>
      </span>
      ${c.respondieron ? `<span class="rubro-flag"><i class="fa-solid fa-reply"></i> ${c.respondieron} te ${c.respondieron === 1 ? 'respondió' : 'respondieron'}</span>` : ''}
    </a>`;
  };

  return `
  <section class="hero">
    <h1>${saludo}, Tadeo.<span>¿Qué rubro trabajamos hoy?</span></h1>
    <p class="lede">${lede}</p>
    ${avisos.length ? `<a class="aviso-otros" href="#/todos"><i class="fa-solid fa-reply" aria-hidden="true"></i> En otros rubros: ${avisos.join(' y ')} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>` : ''}
  </section>
  <section class="rubros" aria-label="Rubros">${Object.keys(RUBROS).map(card).join('')}</section>
  ${!db ? `<div class="panel home-import">
    <h3>Cargá tus comercios</h3>
    <p>Importá el archivo de comercios o un respaldo exportado desde otra PC. Los datos quedan solo en este navegador.</p>
    <div class="btns"><button class="btn primary" data-act="importar"><i class="fa-solid fa-file-import"></i> Importar archivo</button>
    <button class="btn" data-act="nuevo-vacio"><i class="fa-solid fa-plus"></i> Empezar de cero</button></div>
  </div>` : ''}
  <div class="home-foot">
    ${otros ? `<p>Además tenés ${plural(otros, 'comercio', 'comercios')} de otros rubros (veterinarias, corralones y más). <a href="#/todos/comercios">Verlos</a></p>` : ''}
    ${db ? `<p>Los datos se guardan solo en este navegador. <a href="#/concesionarias/ajustes">Exportar o importar</a></p>` : ''}
  </div>`;
}

function vacio() {
  return `<div class="panel">
    <h3>Todavía no hay datos en este navegador</h3>
    <p>Importá el archivo de comercios o un respaldo exportado desde otra PC.</p>
    <div class="btns"><button class="btn primary" data-act="importar"><i class="fa-solid fa-file-import"></i> Importar archivo</button>
    <button class="btn" data-act="nuevo-vacio"><i class="fa-solid fa-plus"></i> Empezar de cero</button></div>
  </div>`;
}

function vistaHoy() {
  const hoy = today();
  const { porDia } = ajustes();
  const mandadosHoy = enviadosEl(hoy).length;
  const paraHoy = plan()[hoy] || [];
  const respondieron = list().filter((p) => p.estado === 'respondio');
  const seguimientos = list().filter((p) => { const s = seguimientoVence(p); return s && s <= hoy; });
  const paraCerrar = list().filter((p) => { const c = cerrarVence(p); return c && c <= hoy; });
  const demos = list().filter((p) => p.demo && p.demo.slice(0, 10) >= hoy && !CERRADOS.includes(p.estado)).sort((a, b) => a.demo.localeCompare(b.demo));
  const interesados = list().filter((p) => p.estado === 'interesado');
  const esperando = list().filter((p) => (p.estado === 'enviado' && !seguimientos.includes(p) && !paraCerrar.includes(p)) || p.estado === 'propuesta');
  const pct = Math.min(100, Math.round((mandadosHoy / porDia) * 100));

  const quickSend = (p) => `${sendBtns(p, 'pregunta')}
    <button class="btn small" data-act="enviado" data-id="${esc(p.id)}" data-stop><i class="fa-solid fa-check"></i> Enviado</button>`;
  const quickSeg = (p) => `${sendBtns(p, 'seguimiento')}
    <button class="btn small" data-act="seg-hecho" data-id="${esc(p.id)}" data-stop><i class="fa-solid fa-check"></i> Hecho</button>`;
  const espera = (p) => p.estado === 'propuesta' ? `Propuesta enviada el ${fmt(ultimaFecha(p) || hoy)}.`
    : `Enviado el ${fmt(p.enviado)}${p.seguimiento ? `, seguimiento el ${fmt(p.seguimiento)}` : `. Seguimiento el ${fmt(seguimientoVence(p))}`}.`;

  return `
  <section class="stats">
    <div class="stat"><b>${mandadosHoy} / ${porDia}</b><span>mensajes nuevos hoy (todos los rubros)</span><div class="meter"><i style="width:${pct}%"></i></div></div>
    <div class="stat"><b>${respondieron.length}</b><span>te respondieron</span></div>
    <div class="stat"><b>${seguimientos.length}</b><span>seguimientos para hoy</span></div>
    <div class="stat"><b>${demos.length}</b><span>demos agendadas</span></div>
  </section>

  <h2>Te respondieron <small>Contestales primero</small></h2>
  ${respondieron.length ? `<div class="rows">${respondieron.map((p) => row(p, ultimo(p))).join('')}</div>` : '<p class="empty">Nadie esperando tu respuesta.</p>'}

  ${demos.length ? `<h2>Demos y reuniones</h2><div class="rows">${demos.map((p) => row(p, `<i class="fa-regular fa-calendar"></i> ${fmt(p.demo)} ${fmtTime(p.demo)}`)).join('')}</div>` : ''}

  <h2>Seguimientos de hoy <small>Uno solo por comercio</small></h2>
  ${seguimientos.length ? `<div class="rows">${seguimientos.map((p) => row(p, `Enviado el ${fmt(p.enviado)}. Sin respuesta.`, quickSeg(p))).join('')}</div>` : '<p class="empty">No hay seguimientos para hoy.</p>'}

  <h2>Para mandar hoy <small>${mandadosHoy >= porDia ? 'Llegaste al máximo de hoy' : `Quedan ${Math.max(0, porDia - mandadosHoy)} de ${porDia}`}</small></h2>
  ${!isWeekday(hoy) ? '<p class="empty">Hoy es fin de semana: los envíos nuevos quedan para el lunes.</p>' :
    paraHoy.length ? `<div class="rows">${paraHoy.map((p) => row(p, esc(p.gancho), quickSend(p))).join('')}</div>` : '<p class="empty">No quedan comercios por mandar hoy. Cargá más en Comercios.</p>'}

  ${interesados.length ? `<h2>Interesados <small>Agendá la demo</small></h2><div class="rows">${interesados.map((p) => row(p, ultimo(p))).join('')}</div>` : ''}

  ${paraCerrar.length ? `<h2>Sin respuesta después del seguimiento <small>Pasalos a "Sin respuesta"</small></h2><div class="rows">${paraCerrar.map((p) => row(p, `Seguimiento el ${fmt(p.seguimiento)}.`, `<button class="btn small" data-act="estado" data-estado="sin_respuesta" data-id="${esc(p.id)}" data-stop>Cerrar</button>`)).join('')}</div>` : ''}

  <h2>Esperando respuesta <small>${esperando.length}</small></h2>
  ${esperando.length ? `<div class="rows">${esperando.map((p) => row(p, espera(p))).join('')}</div>` : '<p class="empty">Nada en espera.</p>'}
  `;
}

function ultimo(p) {
  const h = (p.historial || []).slice(-1)[0];
  return h ? `<b>${fmt(h.f)}:</b> ${esc(h.t)}` : '';
}

function vistaCalendario() {
  const [y, m] = ui.mes.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
  const hoy = today();
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const s = iso(d);
    if (i >= 35 && d.getMonth() !== m - 1) break;
    const ev = eventos(s);
    const grupos = ['env', 'plan', 'seg', 'demo'].map((t) => {
      const e = ev.filter((x) => x.t === t);
      if (!e.length) return '';
      const name = { env: 'enviado', plan: 'para mandar', seg: 'seguimiento', demo: 'demo' }[t];
      return `<span class="ev ${t}">${e.length === 1 && t === 'demo' ? esc(e[0].p.negocio) : `${e.length} ${name}${e.length > 1 && t !== 'plan' ? 's' : ''}`}</span>`;
    }).join('');
    cells.push(`<button class="day${d.getMonth() !== m - 1 ? ' out' : ''}${s === hoy ? ' is-today' : ''}${s === ui.dia ? ' sel' : ''}" data-dia="${s}"><span class="n">${d.getDate()}</span>${grupos}</button>`);
  }
  const ev = eventos(ui.dia);
  const titulo = cap(first.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }));
  return `
  <div class="cal-head">
    <button class="btn icon" data-mes="-1" aria-label="Mes anterior"><i class="fa-solid fa-chevron-left"></i></button>
    <h3>${titulo}</h3>
    <button class="btn icon" data-mes="1" aria-label="Mes siguiente"><i class="fa-solid fa-chevron-right"></i></button>
  </div>
  <div class="cal">${['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map((d) => `<span class="dow">${d}</span>`).join('')}${cells.join('')}</div>
  <div class="legend"><span><span class="ev env">Enviado</span></span><span><span class="ev plan">Para mandar</span></span><span><span class="ev seg">Seguimiento</span></span><span><span class="ev demo">Demo</span></span></div>
  <h2>${fmt(ui.dia, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
  ${ev.length ? `<div class="rows">${ev.map((e) => row(e.p, `<span class="ev ${e.t}">${esc(e.label)}</span>`)).join('')}</div>` : '<p class="empty">Nada este día.</p>'}
  `;
}

function vistaComercios() {
  const counts = {};
  for (const p of list()) counts[p.estado] = (counts[p.estado] || 0) + 1;
  const activos = list().filter((p) => !CERRADOS.includes(p.estado)).length;
  const q = ui.q.trim().toLowerCase();
  const items = list()
    .filter((p) => ui.filtro === 'todos' || (ui.filtro === 'activos' ? !CERRADOS.includes(p.estado) : p.estado === ui.filtro))
    .filter((p) => !q || [p.negocio, p.rubro, p.ciudad, p.notas, p.ig].join(' ').toLowerCase().includes(q))
    .sort((a, b) => (a.orden || 0) - (b.orden || 0));
  const chip = (k, label, n) => `<button class="chip" data-filtro="${k}" aria-pressed="${ui.filtro === k}">${label} <span>${n}</span></button>`;
  return `
  <div class="toolbar">
    <label class="search"><i class="fa-solid fa-magnifying-glass"></i><input type="search" id="q" placeholder="Buscar por nombre, ciudad, Instagram o nota" value="${esc(ui.q)}" aria-label="Buscar"></label>
    <button class="btn primary" data-act="nuevo"><i class="fa-solid fa-plus"></i> Agregar comercio</button>
  </div>
  <div class="chips">
    ${chip('activos', 'Activos', activos)}${chip('todos', 'Todos', list().length)}
    ${Object.keys(ESTADOS).filter((k) => counts[k]).map((k) => chip(k, ESTADOS[k], counts[k])).join('')}
  </div>
  ${items.length ? `<div class="rows">${items.map((p) => row(p, esc(p.gancho || ''))).join('')}</div>` : '<p class="empty">No hay comercios con ese filtro.</p>'}
  `;
}

function vistaAjustes() {
  const a = ajustes();
  return `
  <div class="panel">
    <h3>Ritmo de envíos</h3>
    <p>Cuántos mensajes nuevos querés mandar por día entre todos los rubros (solo de lunes a viernes) y a los cuántos días va el seguimiento.</p>
    <div class="grid2">
      <label class="f">Mensajes nuevos por día<input type="number" min="1" max="40" id="porDia" value="${a.porDia}"></label>
      <label class="f">Días hasta el seguimiento<input type="number" min="1" max="14" id="diasSeguimiento" value="${a.diasSeguimiento}"></label>
    </div>
  </div>
  <div class="panel">
    <h3>Importar y exportar</h3>
    <p>Los datos se guardan solo en este navegador. Exportá un respaldo al terminar el día. "Importar y sumar" agrega los comercios nuevos del archivo y actualiza los que ya tenés, sin borrar nada.</p>
    <div class="btns">
      <button class="btn primary" data-act="importar"><i class="fa-solid fa-file-import"></i> Importar y sumar</button>
      <button class="btn" data-act="exportar"><i class="fa-solid fa-file-export"></i> Exportar respaldo</button>
    </div>
  </div>
  <div class="panel">
    <h3>Reemplazar o borrar</h3>
    <p>Reemplazar cambia todos los datos de este navegador por los del archivo. Exportá un respaldo antes.</p>
    <div class="btns">
      <button class="btn danger" data-act="reemplazar"><i class="fa-solid fa-right-left"></i> Reemplazar todo con un archivo</button>
      <button class="btn danger" data-act="borrar-todo"><i class="fa-solid fa-trash"></i> Borrar los datos de este navegador</button>
    </div>
  </div>`;
}

// ---------- Hoja de detalle ----------
function openSheet(html) { $('#sheet-body').innerHTML = html; const d = $('#sheet'); if (!d.open) d.showModal(); fitAll(); }
function closeSheet() { $('#sheet').close(); }
function fit(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }
function fitAll() { document.querySelectorAll('#sheet textarea.mt').forEach(fit); }

function msgBox(titulo, key, p) {
  const texto = MSG[key](p);
  if (!texto && key !== 'propuesta') return '';
  return `<div class="msgbox">
    <div class="mh"><span>${titulo}</span><span class="btns">
      <button class="btn small" data-send="copy" data-key="${key}" data-id="${esc(p.id)}"><i class="fa-regular fa-copy"></i> Copiar</button>
      ${p.tel ? `<button class="btn small" data-send="wa" data-key="${key}" data-id="${esc(p.id)}"><i class="fa-brands fa-whatsapp"></i> WhatsApp</button>` : ''}
      <button class="btn small" data-send="ig" data-key="${key}" data-id="${esc(p.id)}"><i class="fa-brands fa-instagram"></i> Instagram</button>
    </span></div>
    <textarea class="mt" data-msg="${key}" data-id="${esc(p.id)}" aria-label="${esc(titulo)}" spellcheck="true">${esc(texto)}</textarea>
  </div>`;
}

function detalle(id, modo = '') {
  const p = byId(id);
  if (!p) return;
  const eid = esc(id);
  const enviar = `${p.tel ? `<button class="btn primary" data-send="wa" data-key="pregunta" data-id="${eid}"><i class="fa-brands fa-whatsapp"></i> Mandar por WhatsApp</button>` : ''}
    <button class="btn${p.tel ? '' : ' primary'}" data-send="ig" data-key="pregunta" data-id="${eid}"><i class="fa-brands fa-instagram"></i> Mandar por Instagram</button>
    <button class="btn ok" data-act="enviado" data-id="${eid}"><i class="fa-solid fa-check"></i> Marcar enviado</button>`;
  const acciones = {
    pendiente: enviar,
    enviado: `<button class="btn primary" data-act="form-respuesta" data-id="${eid}"><i class="fa-solid fa-reply"></i> Registrar respuesta</button>
      ${!p.seguimiento ? `<button class="btn" data-act="seg-hecho" data-id="${eid}"><i class="fa-solid fa-check"></i> Seguimiento enviado</button>` : ''}
      <button class="btn" data-act="estado" data-estado="sin_respuesta" data-id="${eid}">Sin respuesta</button>`,
  };
  const enCurso = `<button class="btn primary" data-act="form-respuesta" data-id="${eid}"><i class="fa-solid fa-reply"></i> Registrar respuesta</button>
    ${p.estado !== 'propuesta' ? `<button class="btn" data-act="estado" data-estado="propuesta" data-id="${eid}"><i class="fa-solid fa-paper-plane"></i> Propuesta enviada</button>` : ''}
    <button class="btn" data-act="form-demo" data-id="${eid}"><i class="fa-regular fa-calendar"></i> Agendar demo</button>
    <button class="btn ok" data-act="estado" data-estado="cliente" data-id="${eid}"><i class="fa-solid fa-handshake"></i> Cliente</button>
    <button class="btn" data-act="estado" data-estado="no_ahora" data-id="${eid}">No por ahora</button>`;
  const act = acciones[p.estado] || (EN_CURSO.includes(p.estado) ? enCurso :
    `<button class="btn" data-act="estado" data-estado="pendiente" data-id="${eid}"><i class="fa-solid fa-rotate-left"></i> Volver a "Por mandar"</button>`);

  const formResp = modo === 'respuesta' ? `<form class="inline-form" data-form="respuesta" data-id="${eid}">
    <label class="f">Qué te respondieron<textarea name="texto" required placeholder="Pegá o resumí la respuesta"></textarea></label>
    <label class="f">Y entonces<select name="res">
      <option value="respondio">Tengo que contestarle (sigue la charla)</option>
      <option value="propuesta">Ya le mandé la propuesta</option>
      <option value="interesado">Le interesa</option>
      <option value="pivot">Ya tiene ${p.ofrece === 'ia' ? 'asistente' : 'web'}: le pregunto por ${p.ofrece === 'ia' ? 'la web' : 'el asistente'}</option>
      <option value="no_ahora">No por ahora</option>
      <option value="descartado">No le interesa</option>
    </select></label>
    <div class="btns"><button class="btn primary" type="submit">Guardar</button><button class="btn" type="button" data-act="ver" data-id="${eid}">Cancelar</button></div>
  </form>` : '';
  const formDemo = modo === 'demo' ? `<form class="inline-form" data-form="demo" data-id="${eid}">
    <label class="f">Día y hora<input type="datetime-local" name="demo" required value="${p.demo || ''}"></label>
    <div class="btns"><button class="btn primary" type="submit">Agendar</button><button class="btn" type="button" data-act="ver" data-id="${eid}">Cancelar</button></div>
  </form>` : '';

  const proximo = p.estado === 'enviado' ? (p.seguimiento ? `Seguimiento hecho el ${fmt(p.seguimiento)}` : `Seguimiento el ${fmt(seguimientoVence(p))}`) : '';

  openSheet(`
  <div class="sh-head">
    <div><h3>${esc(p.negocio)}</h3><p>${esc(p.rubro || '')} · ${esc(p.ciudad || '')}</p>
      <p class="sh-badges">${badgeEstado(p.estado)} ${badgeOfrece(p.ofrece)}</p></div>
    <button class="btn icon x" data-act="cerrar" aria-label="Cerrar"><i class="fa-solid fa-xmark"></i></button>
  </div>
  <div class="sh-body">
    <div class="btns">${act}</div>
    ${formResp}${formDemo}
    ${p.gancho ? `<div class="hook">${esc(p.gancho)}</div>` : ''}
    <dl class="facts">
      <dt>WhatsApp</dt><dd>${p.tel ? `<a href="${waLink(p)}" target="_blank" rel="noopener">${prettyTel(p.tel)}</a>` : '<span class="muted">Sin número</span>'}</dd>
      <dt><label for="ig-input">Instagram</label></dt><dd class="ig-dd"><input id="ig-input" class="inline-in" data-ig="${eid}" value="${p.ig ? '@' + esc(p.ig) : ''}" placeholder="@usuario" autocomplete="off" spellcheck="false">
        ${p.ig ? `<a href="${igPerfil(p)}" target="_blank" rel="noopener">Ver perfil</a>` : ''}</dd>
      ${p.horario ? `<dt>Horario</dt><dd>${esc(p.horario)}</dd>` : ''}
      ${p.enviado ? `<dt>Enviado</dt><dd>${fmt(p.enviado)}${proximo ? ` · ${proximo}` : ''}</dd>` : ''}
      ${p.demo ? `<dt>Demo</dt><dd>${fmt(p.demo)} ${fmtTime(p.demo)}</dd>` : ''}
      ${p.fuente ? `<dt>Fuente</dt><dd>${esc(p.fuente)}</dd>` : ''}
    </dl>
    <div class="sec-row"><p class="sec-title">Mensajes</p><p class="sec-note">Editalos acá mismo: se guardan solos. Instagram no deja precargar el texto, así que el botón lo copia y abre el chat para que lo pegues.</p></div>
    ${msgBox(p.estado === 'pendiente' ? '1 · Pregunta' : '1 · Primer mensaje', 'pregunta', p)}
    ${p.estado === 'enviado' ? msgBox('Seguimiento', 'seguimiento', p) : ''}
    ${msgBox('2 · Propuesta, si responde', 'propuesta', p)}
    ${p.captura ? `<div class="btns"><a class="btn small" href="${esc(p.captura)}" target="_blank" rel="noopener"><i class="fa-regular fa-image"></i> Ver la captura para el mensaje 2</a>
      <a class="btn small" href="demo.html?p=${encodeURIComponent(p.id)}" target="_blank" rel="noopener"><i class="fa-solid fa-mobile-screen"></i> Ver demo animada</a>
      <button class="btn small" data-copy="${esc(new URL('demo.html?p=' + encodeURIComponent(p.id), location.href).href)}"><i class="fa-solid fa-link"></i> Copiar link de la demo</button></div>` : ''}
    ${msgBox('Si ya tiene ' + (p.ofrece === 'ia' ? 'asistente' : 'web'), 'pivot', p)}
    ${msgBox('Cierre amable', 'cierre', p)}
    <label class="f">Notas<textarea data-notas="${eid}" placeholder="Quién atiende, qué te dijeron, ideas para la demo">${esc(p.notas || '')}</textarea></label>
    <p class="sec-title">Historial</p>
    ${(p.historial || []).length ? `<ul class="hist">${p.historial.slice().reverse().map((h) => `<li><time>${fmt(h.f, { day: 'numeric', month: 'short' })}</time><span>${esc(h.t)}</span></li>`).join('')}</ul>` : '<p class="empty">Sin movimientos todavía.</p>'}
    <div class="btns">
      <button class="btn small" data-act="editar" data-id="${eid}"><i class="fa-solid fa-pen"></i> Editar datos</button>
      <button class="btn small danger" data-act="eliminar" data-id="${eid}"><i class="fa-solid fa-trash"></i> Eliminar</button>
    </div>
  </div>`);
}

function plantilla(f) {
  const n = f.negocio || '[negocio]';
  if (f.ofrece === 'web') {
    const tipo = RUBROS.arquitectos.re.test(f.rubro || '') ? 'arq' : RUBROS.inmobiliarias.re.test(f.rubro || '') ? 'inmo' : RUBROS.concesionarias.re.test(f.rubro || '') ? 'auto' : 'otro';
    if (tipo === 'arq') return {
      pregunta: `Hola, ¿cómo andan? Vi los proyectos de ${n} en Instagram, muy lindos. Me fijé si tenían una web con el portfolio y no encontré. ¿Lo muestran en algún lado o manejan todo por Instagram?`,
      propuesta: 'Te pregunto porque me dedico a esto: soy Tadeo y armo webs para estudios de arquitectura.\n\nUna web simple con sus proyectos en fotos grandes, quiénes son y un botón de WhatsApp para consultas, para poner en la bio de Instagram y en la ficha de Google, así el que busca arquitecto los encuentra.\n\nSi querés, te armo un borrador sin compromiso con algunos de tus proyectos y lo ves. ¿Te lo armo?',
    };
    const que = { auto: ['el stock', '¿Lo publican'], inmo: ['las propiedades', '¿Las publican'], otro: ['sus productos', '¿Los publican'] }[tipo];
    const web = {
      auto: ['concesionarias', 'Una web simple con todo el stock (año, km y precio) y un botón de WhatsApp en cada auto, para poner en la bio de Instagram y en la ficha de Google, así el que busca un auto lo encuentra al toque.', 'algunos de tus autos'],
      inmo: ['inmobiliarias', 'Una web simple con todas las propiedades, filtros por zona y precio y un botón de WhatsApp en cada una, para poner en la bio de Instagram y en la ficha de Google.', 'algunas de tus propiedades'],
      otro: ['comercios', 'Una web simple con lo que ofrecen, precios y un botón de WhatsApp, para poner en la bio de Instagram y en la ficha de Google.', 'tus productos'],
    }[tipo];
    return {
      pregunta: `Hola, ¿cómo andan? Vi que ${n} tiene muy buenas reseñas en Google. Me fijé si tenían ${que[0]} en alguna web y no encontré. ${que[1]} en algún lado o manejan todo por acá?`,
      propuesta: `Te pregunto porque me dedico a esto: soy Tadeo y armo webs para ${web[0]}.\n\n${web[1]}\n\nSi querés, te armo un borrador sin compromiso con ${web[2]} y lo ves. ¿Te lo armo?`,
    };
  }
  return {
    pregunta: `Hola, ¿cómo andan? Vi ${n} en Google, con muy buenas reseñas. Una consulta rápida: cuando les escriben por WhatsApp fuera de horario, ¿alguien responde o queda para el otro día?`,
    propuesta: `Les pregunto porque armo asistentes de WhatsApp que responden las consultas de siempre (precios, horarios, turnos) a cualquier hora y les dejan el pedido listo. Ya lo usa un comercio.\n\nLos primeros 2 meses son a un costo mínimo, para que lo prueben. ¿Les gustaría ver un ejemplo?`,
  };
}

function formComercio(id) {
  const r = RUBROS[ui.rubro];
  const p = id ? byId(id) : { ofrece: r ? 'web' : 'ia', rubro: r ? r.rubro : '' };
  const t = id ? p : Object.assign({}, p, plantilla(p));
  openSheet(`
  <div class="sh-head"><div><h3>${id ? 'Editar comercio' : 'Agregar comercio'}</h3><p>${id ? 'Los mensajes se editan en la ficha del comercio.' : 'Los mensajes se completan con una plantilla según el rubro. Ajustalos con un dato real del comercio.'}</p></div>
    <button class="btn icon x" data-act="cerrar" aria-label="Cerrar"><i class="fa-solid fa-xmark"></i></button></div>
  <form class="sh-body" data-form="comercio" data-id="${esc(id || '')}">
    <div class="grid2">
      <label class="f">Nombre del comercio<input name="negocio" required value="${esc(t.negocio || '')}"></label>
      <label class="f">Rubro<input name="rubro" value="${esc(t.rubro || '')}"></label>
      <label class="f">WhatsApp<input name="tel" inputmode="tel" placeholder="0351 15-123-4567" value="${esc(t.tel ? prettyTel(t.tel) : '')}"></label>
      <label class="f">Instagram<input name="ig" placeholder="@usuario" autocomplete="off" spellcheck="false" value="${t.ig ? '@' + esc(t.ig) : ''}"></label>
      <label class="f">Ciudad<input name="ciudad" value="${esc(t.ciudad || '')}"></label>
      <label class="f">Qué le ofrecés primero<select name="ofrece"><option value="web"${t.ofrece === 'web' ? ' selected' : ''}>Web</option><option value="ia"${t.ofrece === 'ia' ? ' selected' : ''}>Asistente IA</option></select></label>
      <label class="f">Horario<input name="horario" value="${esc(t.horario || '')}"></label>
    </div>
    <label class="f">Por qué escribirle (el dato real)<textarea name="gancho" style="min-height:64px">${esc(t.gancho || '')}</textarea></label>
    ${id ? '' : `<label class="f">Mensaje 1 · pregunta corta<textarea name="pregunta">${esc(t.pregunta || '')}</textarea></label>
    <label class="f">Mensaje 2 · propuesta si responde<textarea name="propuesta">${esc(t.propuesta || '')}</textarea></label>`}
    <div class="btns"><button class="btn primary" type="submit">${id ? 'Guardar' : 'Agregar'}</button>
      <button class="btn" type="button" data-act="${id ? 'ver' : 'cerrar'}" data-id="${esc(id || '')}">Cancelar</button></div>
  </form>`);
}

// ---------- Importar ----------
// Sumar: agrega los comercios nuevos y, en los que ya existen, se queda con el que tiene más historial
// (el más avanzado) y completa los campos vacíos con el otro. "actualizar" en el archivo pisa esos campos.
function sumar(data) {
  if (!db) db = { version: data.version || 1, ajustes: data.ajustes || { porDia: 8, diasSeguimiento: 4 }, prospectos: [] };
  const pisar = Array.isArray(data.actualizar) ? data.actualizar : [];
  let nuevos = 0, actualizados = 0;
  for (const f of data.prospectos) {
    const e = byId(f.id);
    if (!e) { db.prospectos.push(f); nuevos++; continue; }
    const antes = JSON.stringify(e);
    const archivoGana = (f.historial || []).length > (e.historial || []).length;
    const [gana, pierde] = archivoGana ? [f, e] : [e, f];
    const out = Object.assign({}, pierde, gana);
    for (const k of Object.keys(pierde)) if ((out[k] === '' || out[k] == null) && pierde[k] != null && pierde[k] !== '') out[k] = pierde[k];
    for (const k of pisar) if (f[k] != null && f[k] !== '') out[k] = f[k];
    Object.keys(e).forEach((k) => delete e[k]);
    Object.assign(e, out);
    if (JSON.stringify(e) !== antes) actualizados++;
  }
  save();
  return { nuevos, actualizados };
}

// ---------- Acciones ----------
function setEstado(p, estado, texto) {
  p.estado = estado;
  log(p, texto || `Estado: ${ESTADOS[estado]}.`);
  save();
}
function refrescar(p) { if ($('#sheet').open) detalle(p.id); render(); }

function enviar(btn) {
  const p = byId(btn.dataset.id);
  const key = btn.dataset.key;
  const box = document.querySelector(`#sheet[open] textarea[data-msg="${key}"][data-id="${CSS.escape(p.id)}"]`);
  const text = box ? box.value : MSG[key](p);
  const modo = btn.dataset.send;
  if (modo === 'copy') { copy(text); return; }
  if (modo === 'wa') {
    if (!p.tel) { toast('Este comercio no tiene WhatsApp cargado'); return; }
    window.open(waLink(p, text), '_blank', 'noopener');
    if (key === 'pregunta') ui.canal[p.id] = 'WhatsApp';
    return;
  }
  if (!p.ig) {
    if (!$('#sheet').open) detalle(p.id);
    $('#ig-input')?.focus();
    toast('Cargá el usuario de Instagram del comercio');
    return;
  }
  window.open(igDm(p), '_blank', 'noopener');
  copy(text, 'Mensaje copiado. Pegalo en el chat de Instagram');
  if (key === 'pregunta') ui.canal[p.id] = 'Instagram';
}

const ACT = {
  cerrar: closeSheet,
  ver: (b) => detalle(b.dataset.id),
  nuevo: () => formComercio(),
  editar: (b) => formComercio(b.dataset.id),
  'form-respuesta': (b) => detalle(b.dataset.id, 'respuesta'),
  'form-demo': (b) => detalle(b.dataset.id, 'demo'),
  tema: () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem(TEMA, t); } catch { /* sin almacenamiento */ }
    renderTop();
  },
  enviado: (b) => {
    const p = byId(b.dataset.id);
    p.enviado = today(); p.seguimiento = null;
    setEstado(p, 'enviado', `Enviada la pregunta${ui.canal[p.id] ? ' por ' + ui.canal[p.id] : ''}.`);
    toast(`${p.negocio}: enviado. Seguimiento el ${fmt(seguimientoVence(p))}.`);
    refrescar(p);
  },
  'seg-hecho': (b) => {
    const p = byId(b.dataset.id);
    p.seguimiento = today(); log(p, 'Enviado el seguimiento.'); save();
    toast('Seguimiento registrado');
    refrescar(p);
  },
  estado: (b) => {
    const p = byId(b.dataset.id);
    setEstado(p, b.dataset.estado);
    toast(`${p.negocio}: ${ESTADOS[b.dataset.estado]}`);
    refrescar(p);
  },
  eliminar: (b) => {
    const p = byId(b.dataset.id);
    if (!confirm(`¿Eliminar ${p.negocio}? No se puede deshacer.`)) return;
    db.prospectos = all().filter((x) => x !== p); save(); closeSheet(); render();
  },
  exportar: () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `agenda-ventas-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  importar: () => { ui.importar = 'sumar'; $('#file').click(); },
  reemplazar: () => { ui.importar = 'reemplazar'; $('#file').click(); },
  'nuevo-vacio': () => { db = { version: 1, ajustes: { porDia: 8, diasSeguimiento: 4 }, prospectos: [] }; save(); location.hash = href(ui.rubro || 'concesionarias', 'comercios'); },
  'borrar-todo': () => {
    if (!confirm('¿Borrar todos los datos de este navegador? Exportá un respaldo antes. No se puede deshacer.')) return;
    localStorage.removeItem(KEY); db = null; render();
  },
};

document.addEventListener('click', (e) => {
  const send = e.target.closest('[data-send]');
  if (send) { e.preventDefault(); enviar(send); return; }
  const copyBtn = e.target.closest('[data-copy]');
  if (copyBtn) { copy(copyBtn.dataset.copy); return; }
  const a = e.target.closest('[data-act]');
  if (a) { e.preventDefault(); ACT[a.dataset.act]?.(a); return; }
  if (e.target.closest('[data-stop]')) return;
  const open = e.target.closest('[data-open]');
  if (open) { detalle(open.dataset.open); return; }
  const f = e.target.closest('[data-filtro]');
  if (f) { ui.filtro = f.dataset.filtro; render(); return; }
  const mes = e.target.closest('[data-mes]');
  if (mes) { const [y, m] = ui.mes.split('-').map(Number); const d = new Date(y, m - 1 + Number(mes.dataset.mes), 1); ui.mes = iso(d).slice(0, 7); render(); return; }
  const dia = e.target.closest('[data-dia]');
  if (dia) { ui.dia = dia.dataset.dia; render(); }
});
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-open]')) { e.preventDefault(); detalle(e.target.dataset.open); }
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'q') { ui.q = t.value; const pos = t.selectionStart; render(); const q = $('#q'); q.focus(); q.setSelectionRange(pos, pos); }
  if (t.dataset.notas) { byId(t.dataset.notas).notas = t.value; save(); }
  if (t.dataset.msg) { setMsg(byId(t.dataset.id), t.dataset.msg, t.value); fit(t); }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'porDia' || t.id === 'diasSeguimiento') {
    const v = Math.max(1, Math.round(Number(t.value) || 1));
    db.ajustes = Object.assign(ajustes(), { [t.id]: v }); save(); toast('Guardado');
  }
  if (t.dataset.ig) {
    const p = byId(t.dataset.ig);
    const h = igHandle(t.value);
    if (t.value.trim() && !h) { toast('Ese usuario de Instagram no es válido'); return; }
    p.ig = h; save(); toast(h ? `Instagram guardado: @${h}` : 'Instagram borrado');
    detalle(p.id); render();
  }
  // Cambiar la plantilla cuando se elige otra oferta o rubro en "Agregar comercio"
  const f = t.closest('[data-form="comercio"]');
  if (f && !f.dataset.id && ['ofrece', 'negocio', 'rubro'].includes(t.name)) {
    const tp = plantilla({ ofrece: f.ofrece.value, negocio: f.negocio.value.trim(), rubro: f.rubro.value });
    f.pregunta.value = tp.pregunta; f.propuesta.value = tp.propuesta;
  }
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  const data = Object.fromEntries(new FormData(f));
  const p = byId(f.dataset.id);
  if (f.dataset.form === 'respuesta') {
    log(p, 'Respondieron: "' + data.texto.trim() + '"');
    if (data.res === 'pivot') {
      const antes = p.ofrece; p.ofrece = antes === 'ia' ? 'web' : 'ia';
      setEstado(p, 'respondio', `Ya tienen ${antes === 'ia' ? 'asistente' : 'web'}. Pasar a ofrecer ${p.ofrece === 'ia' ? 'el asistente' : 'la web'}.`);
      p.propuesta = plantilla(p).propuesta; save();
    } else setEstado(p, data.res);
    refrescar(p);
  } else if (f.dataset.form === 'demo') {
    p.demo = data.demo; setEstado(p, 'demo', `Demo agendada para el ${fmt(data.demo)} ${fmtTime(data.demo)}.`);
    refrescar(p);
  } else if (f.dataset.form === 'comercio') {
    const ig = igHandle(data.ig);
    if (data.ig.trim() && !ig) { toast('Ese usuario de Instagram no es válido'); return; }
    if (!data.tel.trim() && !ig) { toast('Cargá al menos el WhatsApp o el Instagram'); return; }
    const campos = { negocio: data.negocio.trim(), tel: waNumber(data.tel), ig, rubro: data.rubro.trim(), ciudad: data.ciudad.trim(), ofrece: data.ofrece, horario: data.horario.trim(), gancho: data.gancho.trim() };
    if (p) { Object.assign(p, campos); log(p, 'Datos editados.'); save(); detalle(p.id); }
    else {
      Object.assign(campos, { pregunta: data.pregunta.trim(), propuesta: data.propuesta.trim() });
      const id = campos.negocio.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'comercio';
      const unico = byId(id) ? `${id}-${Date.now().toString(36).slice(-4)}` : id;
      const max = Math.max(0, ...all().map((x) => x.orden || 0));
      const nuevo = Object.assign({ id: unico, captura: '', estado: 'pendiente', enviado: null, seguimiento: null, demo: null, notas: '', historial: [], orden: max + 1, fuente: 'Cargado a mano' }, campos);
      log(nuevo, 'Agregado a la agenda.');
      db.prospectos.push(nuevo); save(); detalle(nuevo.id);
    }
    render();
  }
});

$('#file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  let data;
  try { data = JSON.parse(await file.text()); if (!Array.isArray(data.prospectos)) throw new Error('formato'); }
  catch { toast('El archivo no es un respaldo válido'); return; }
  if (ui.importar === 'reemplazar') {
    if (db && all().length && !confirm(`Se van a reemplazar los ${all().length} comercios de este navegador por los ${data.prospectos.length} del archivo. ¿Seguir?`)) return;
    db = data; save(); toast(`Importados ${data.prospectos.length} comercios`); render(); return;
  }
  const r = sumar(data);
  toast(`${plural(r.nuevos, 'comercio nuevo', 'comercios nuevos')}, ${plural(r.actualizados, 'actualizado', 'actualizados')}`);
  render();
});

window.addEventListener('storage', (e) => { if (e.key === KEY) { db = load(); render(); } });

// Rutas: #/ inicio · #/concesionarias · #/inmobiliarias/comercios · #/arquitectos · #/todos/comercios
function route() {
  const [, r = '', v = ''] = location.hash.split('/');
  const rubro = RUBROS[r] || r === 'todos' ? r : '';
  if (rubro !== ui.rubro) { ui.filtro = 'activos'; ui.q = ''; }
  ui.rubro = rubro;
  ui.view = VISTAS.includes(v) ? v : 'hoy';
  if ($('#sheet').open) closeSheet();
  render();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

// Primera vez: si junto a la página está mis-prospectos.json (uso local), se carga solo.
(async () => {
  if (!db) {
    try { const r = await fetch('mis-prospectos.json', { cache: 'no-store' }); if (r.ok) { db = await r.json(); save(); } } catch { /* sin archivo: se importa a mano */ }
  }
  route();
})();
})();
