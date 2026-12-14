// Agenda de ventas: qué mandar hoy, seguimientos, respuestas y demos.
// Los datos viven en este navegador (localStorage). Para pasarlos a otra PC: Ajustes > Exportar / Importar.
(() => {
'use strict';

const KEY = 'agenda_ventas_v1';
const ESTADOS = {
  pendiente: 'Por mandar', enviado: 'Enviado', respondio: 'Respondió', interesado: 'Interesado',
  demo: 'Demo agendada', cliente: 'Cliente', no_ahora: 'No por ahora', sin_respuesta: 'Sin respuesta', descartado: 'Descartado',
};
const OFRECE = { ia: 'Asistente IA', web: 'Web' };
const CERRADOS = ['cliente', 'no_ahora', 'sin_respuesta', 'descartado'];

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

// ---------- Estado ----------
let db = load();
let ui = { view: 'hoy', filtro: 'activos', q: '', mes: today().slice(0, 7), dia: today() };

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
function save() { localStorage.setItem(KEY, JSON.stringify(db)); }
const ajustes = () => Object.assign({ porDia: 8, diasSeguimiento: 4 }, db && db.ajustes);
const list = () => (db ? db.prospectos : []);
const byId = (id) => list().find((p) => p.id === id);
function log(p, texto) { p.historial = p.historial || []; p.historial.push({ f: today(), t: texto }); }

// ---------- Teléfonos (Argentina) ----------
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
function prettyTel(t) { const d = waNumber(t); return d ? `+54 9 ${d.slice(3, d.length - 6)} ${d.slice(-6, -4)}-${d.slice(-4)}` : '—'; }

// ---------- Cálculos del día ----------
function seguimientoVence(p) {
  const { diasSeguimiento } = ajustes();
  if (p.estado !== 'enviado' || !p.enviado) return null;
  if (!p.seguimiento) return addDays(p.enviado, diasSeguimiento);
  return null;
}
function cerrarVence(p) {
  const { diasSeguimiento } = ajustes();
  return p.estado === 'enviado' && p.seguimiento ? addDays(p.seguimiento, diasSeguimiento) : null;
}
function enviadosEl(dia) { return list().filter((p) => p.enviado === dia); }
function pendientesOrdenados() { return list().filter((p) => p.estado === 'pendiente').sort((a, b) => (a.orden || 0) - (b.orden || 0)); }

// Plan: reparte los pendientes en días hábiles desde hoy, respetando el máximo por día.
function plan() {
  const { porDia } = ajustes();
  const out = {};
  const pend = pendientesOrdenados();
  let dia = today();
  let cupo = Math.max(0, porDia - enviadosEl(dia).length);
  if (!isWeekday(dia)) cupo = 0;
  for (const p of pend) {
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

// ---------- Utilidades de interfaz ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 1800); }
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Copiado'); } catch { toast('No se pudo copiar'); } }
const badgeEstado = (e) => `<span class="badge st-${e}">${ESTADOS[e] || e}</span>`;
const badgeOfrece = (o) => `<span class="badge ${o}">${o === 'ia' ? '<i class="fa-solid fa-robot"></i>' : '<i class="fa-solid fa-globe"></i>'} ${OFRECE[o] || o}</span>`;

function row(p, why = '', quick = '') {
  return `<div class="row" role="button" tabindex="0" data-open="${esc(p.id)}">
    <div><span class="name">${esc(p.negocio)}</span> <span class="meta">· ${esc(p.rubro || '')} · ${esc(p.ciudad || '')}</span></div>
    <div class="side">${quick ? `<span class="quick">${quick}</span>` : ''}${badgeOfrece(p.ofrece)} ${badgeEstado(p.estado)}</div>
    ${why ? `<div class="why">${why}</div>` : ''}
  </div>`;
}

// ---------- Vistas ----------
function render() {
  const hoyTxt = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  $('#today').textContent = hoyTxt.charAt(0).toUpperCase() + hoyTxt.slice(1);
  document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === ui.view)));
  const v = $('#view');
  if (!db) { v.innerHTML = vacio(); return; }
  v.innerHTML = { hoy: vistaHoy, calendario: vistaCalendario, comercios: vistaComercios, ajustes: vistaAjustes }[ui.view]();
}

function vacio() {
  return `<div class="panel">
    <h3>Todavía no hay datos en este navegador</h3>
    <p>Importá el archivo de comercios (por ejemplo <b>mis-prospectos.json</b>) o un respaldo exportado desde otra PC.</p>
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
  const esperando = list().filter((p) => p.estado === 'enviado' && !seguimientos.includes(p) && !paraCerrar.includes(p));
  const pct = Math.min(100, Math.round((mandadosHoy / porDia) * 100));

  const quickSend = (p) => `<a class="btn small primary" href="${waLink(p, p.pregunta)}" target="_blank" rel="noopener" data-stop><i class="fa-brands fa-whatsapp"></i> Abrir</a>
    <button class="btn small" data-act="enviado" data-id="${esc(p.id)}" data-stop><i class="fa-solid fa-check"></i> Enviado</button>`;
  const quickSeg = (p) => `<a class="btn small" href="${waLink(p, SEGUIMIENTO)}" target="_blank" rel="noopener" data-stop><i class="fa-brands fa-whatsapp"></i> Seguimiento</a>
    <button class="btn small" data-act="seg-hecho" data-id="${esc(p.id)}" data-stop><i class="fa-solid fa-check"></i> Hecho</button>`;

  return `
  <section class="stats">
    <div class="stat"><b>${mandadosHoy} / ${porDia}</b><span>mensajes nuevos hoy</span><div class="meter"><i style="width:${pct}%"></i></div></div>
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
  ${esperando.length ? `<div class="rows">${esperando.map((p) => row(p, `Enviado el ${fmt(p.enviado)}${p.seguimiento ? `, seguimiento el ${fmt(p.seguimiento)}` : `. Seguimiento el ${fmt(seguimientoVence(p))}`}.`)).join('')}</div>` : '<p class="empty">Nada en espera.</p>'}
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
  const t0 = first.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }); const titulo = t0.charAt(0).toUpperCase() + t0.slice(1);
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
    .filter((p) => !q || [p.negocio, p.rubro, p.ciudad, p.notas].join(' ').toLowerCase().includes(q))
    .sort((a, b) => (a.orden || 0) - (b.orden || 0));
  const chip = (k, label, n) => `<button class="chip" data-filtro="${k}" aria-pressed="${ui.filtro === k}">${label} ${n}</button>`;
  return `
  <div class="toolbar">
    <label class="search"><i class="fa-solid fa-magnifying-glass"></i><input type="search" id="q" placeholder="Buscar por nombre, rubro, ciudad o nota" value="${esc(ui.q)}" aria-label="Buscar"></label>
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
    <p>Cuántos mensajes nuevos querés mandar por día (solo de lunes a viernes) y a los cuántos días va el seguimiento.</p>
    <div class="grid2">
      <label class="f">Mensajes nuevos por día<input type="number" min="1" max="40" id="porDia" value="${a.porDia}"></label>
      <label class="f">Días hasta el seguimiento<input type="number" min="1" max="14" id="diasSeguimiento" value="${a.diasSeguimiento}"></label>
    </div>
  </div>
  <div class="panel">
    <h3>Pasar los datos a otra PC</h3>
    <p>Los datos se guardan solo en este navegador. Exportá un respaldo y abrilo con "Importar" en la otra PC. Conviene exportar al terminar el día.</p>
    <div class="btns">
      <button class="btn primary" data-act="exportar"><i class="fa-solid fa-file-export"></i> Exportar respaldo</button>
      <button class="btn" data-act="importar"><i class="fa-solid fa-file-import"></i> Importar archivo</button>
    </div>
  </div>
  <div class="panel">
    <h3>Borrar todo</h3>
    <p>Elimina los datos de este navegador. Exportá un respaldo antes.</p>
    <button class="btn danger" data-act="borrar-todo"><i class="fa-solid fa-trash"></i> Borrar los datos de este navegador</button>
  </div>`;
}

// ---------- Hoja de detalle ----------
function openSheet(html) { $('#sheet-body').innerHTML = html; const d = $('#sheet'); if (!d.open) d.showModal(); }
function closeSheet() { $('#sheet').close(); }

function msgBox(titulo, texto, p, wa = true) {
  if (!texto) return '';
  return `<div class="msgbox"><div class="mh"><span>${titulo}</span><span class="btns">
    <button class="btn small" data-copy="${esc(texto)}"><i class="fa-regular fa-copy"></i> Copiar</button>
    ${wa ? `<a class="btn small" href="${waLink(p, texto)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> Abrir</a>` : ''}
  </span></div><div class="mt">${esc(texto)}</div></div>`;
}

function detalle(id, modo = '') {
  const p = byId(id);
  if (!p) return;
  const acciones = {
    pendiente: `<a class="btn primary" href="${waLink(p, p.pregunta)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> Abrir chat con la pregunta</a>
      <button class="btn ok" data-act="enviado" data-id="${esc(id)}"><i class="fa-solid fa-check"></i> Marcar enviado</button>`,
    enviado: `<button class="btn primary" data-act="form-respuesta" data-id="${esc(id)}"><i class="fa-solid fa-reply"></i> Registrar respuesta</button>
      ${!p.seguimiento ? `<button class="btn" data-act="seg-hecho" data-id="${esc(id)}"><i class="fa-solid fa-check"></i> Seguimiento enviado</button>` : ''}
      <button class="btn" data-act="estado" data-estado="sin_respuesta" data-id="${esc(id)}">Sin respuesta</button>`,
  };
  const enCurso = `<button class="btn primary" data-act="form-respuesta" data-id="${esc(id)}"><i class="fa-solid fa-reply"></i> Registrar respuesta</button>
    <button class="btn" data-act="form-demo" data-id="${esc(id)}"><i class="fa-regular fa-calendar"></i> Agendar demo</button>
    <button class="btn ok" data-act="estado" data-estado="cliente" data-id="${esc(id)}"><i class="fa-solid fa-handshake"></i> Cliente</button>
    <button class="btn" data-act="estado" data-estado="no_ahora" data-id="${esc(id)}">No por ahora</button>`;
  const act = acciones[p.estado] || (['respondio', 'interesado', 'demo'].includes(p.estado) ? enCurso :
    `<button class="btn" data-act="estado" data-estado="pendiente" data-id="${esc(id)}"><i class="fa-solid fa-rotate-left"></i> Volver a "Por mandar"</button>`);

  const formResp = modo === 'respuesta' ? `<form class="inline-form" data-form="respuesta" data-id="${esc(id)}">
    <label class="f">Qué te respondieron<textarea name="texto" required placeholder="Pegá o resumí la respuesta"></textarea></label>
    <label class="f">Y entonces<select name="res">
      <option value="respondio">Tengo que contestarle (sigue la charla)</option>
      <option value="interesado">Le interesa</option>
      <option value="pivot">Ya tiene ${p.ofrece === 'ia' ? 'asistente' : 'web'}: le pregunto por ${p.ofrece === 'ia' ? 'la web' : 'el asistente'}</option>
      <option value="no_ahora">No por ahora</option>
      <option value="descartado">No le interesa</option>
    </select></label>
    <div class="btns"><button class="btn primary" type="submit">Guardar</button><button class="btn" type="button" data-act="ver" data-id="${esc(id)}">Cancelar</button></div>
  </form>` : '';
  const formDemo = modo === 'demo' ? `<form class="inline-form" data-form="demo" data-id="${esc(id)}">
    <label class="f">Día y hora<input type="datetime-local" name="demo" required value="${p.demo || ''}"></label>
    <div class="btns"><button class="btn primary" type="submit">Agendar</button><button class="btn" type="button" data-act="ver" data-id="${esc(id)}">Cancelar</button></div>
  </form>` : '';

  const proximo = p.estado === 'enviado' ? (p.seguimiento ? `Seguimiento hecho el ${fmt(p.seguimiento)}` : `Seguimiento el ${fmt(seguimientoVence(p))}`) : '';

  openSheet(`
  <div class="sh-head">
    <div><h3>${esc(p.negocio)}</h3><p>${esc(p.rubro || '')} · ${esc(p.ciudad || '')}</p>
      <p style="margin-top:8px">${badgeEstado(p.estado)} ${badgeOfrece(p.ofrece)}</p></div>
    <button class="btn icon x" data-act="cerrar" aria-label="Cerrar"><i class="fa-solid fa-xmark"></i></button>
  </div>
  <div class="sh-body">
    <div class="btns">${act}</div>
    ${formResp}${formDemo}
    ${p.gancho ? `<div class="hook">${esc(p.gancho)}</div>` : ''}
    <dl class="facts">
      <dt>WhatsApp</dt><dd><a href="${waLink(p)}" target="_blank" rel="noopener">${prettyTel(p.tel)}</a></dd>
      ${p.horario ? `<dt>Horario</dt><dd>${esc(p.horario)}</dd>` : ''}
      ${p.enviado ? `<dt>Enviado</dt><dd>${fmt(p.enviado)}${proximo ? ` · ${proximo}` : ''}</dd>` : ''}
      ${p.demo ? `<dt>Demo</dt><dd>${fmt(p.demo)} ${fmtTime(p.demo)}</dd>` : ''}
      ${p.fuente ? `<dt>Fuente</dt><dd>${esc(p.fuente)}</dd>` : ''}
    </dl>
    <p class="sec-title">Mensajes</p>
    ${msgBox(p.estado === 'pendiente' ? '1 · Pregunta' : '1 · Primer mensaje', p.pregunta, p)}
    ${msgBox('2 · Si responde que no tiene', p.propuesta, p, false)}
    ${p.captura ? `<div class="btns"><a class="btn small" href="${esc(p.captura)}" target="_blank" rel="noopener"><i class="fa-regular fa-image"></i> Ver la captura para el mensaje 2</a>
      <a class="btn small" href="demo.html?p=${encodeURIComponent(p.id)}" target="_blank" rel="noopener"><i class="fa-solid fa-mobile-screen"></i> Ver demo animada</a>
      <button class="btn small" data-copy="${esc(new URL('demo.html?p=' + encodeURIComponent(p.id), location.href).href)}"><i class="fa-solid fa-link"></i> Copiar link de la demo</button></div>` : ''}
    ${msgBox('Si ya tiene ' + (p.ofrece === 'ia' ? 'asistente' : 'web'), PIVOT[p.ofrece], p, false)}
    ${msgBox('Cierre amable', CIERRE, p, false)}
    <label class="f">Notas<textarea data-notas="${esc(id)}" placeholder="Quién atiende, qué te dijeron, ideas para la demo">${esc(p.notas || '')}</textarea></label>
    <p class="sec-title">Historial</p>
    ${(p.historial || []).length ? `<ul class="hist">${p.historial.slice().reverse().map((h) => `<li><time>${fmt(h.f, { day: 'numeric', month: 'short' })}</time><span>${esc(h.t)}</span></li>`).join('')}</ul>` : '<p class="empty">Sin movimientos todavía.</p>'}
    <div class="btns">
      <button class="btn small" data-act="editar" data-id="${esc(id)}"><i class="fa-solid fa-pen"></i> Editar datos y mensajes</button>
      <button class="btn small danger" data-act="eliminar" data-id="${esc(id)}"><i class="fa-solid fa-trash"></i> Eliminar</button>
    </div>
  </div>`);
}

function plantilla(f) {
  const n = f.negocio || '[negocio]';
  if (f.ofrece === 'web') return {
    pregunta: `Hola, ¿qué tal? Soy Tadeo Boglione, desarrollador de aplicaciones. Vi ${n} en Google, con muy buenas reseñas.\n\nUna consulta rápida: ¿tienen alguna web donde se puedan ver sus productos o trabajos?`,
    propuesta: `Les pregunto porque hago webs simples para comercios como el de ustedes, para que los encuentren en Google y vean lo que ofrecen. Es un pago único y el dominio queda a su nombre.\n\nSi quieren, les armo un borrador sin compromiso. ¿Les interesa?`,
  };
  return {
    pregunta: `Hola, ¿qué tal? Soy Tadeo Boglione, desarrollador de aplicaciones. Vi ${n} en Google, con muy buenas reseñas.\n\nUna consulta rápida: cuando les escriben por WhatsApp fuera de horario, ¿alguien responde o queda para el otro día?`,
    propuesta: `Les pregunto porque armo asistentes de WhatsApp que responden las consultas de siempre (precios, horarios, turnos) a cualquier hora y les dejan el pedido listo. Ya lo usa un comercio.\n\nLos primeros 2 meses son a un costo mínimo, para que lo prueben. ¿Les gustaría ver un ejemplo?`,
  };
}

function formComercio(id) {
  const p = id ? byId(id) : { ofrece: 'ia' };
  const t = id ? p : Object.assign({}, p, plantilla(p));
  openSheet(`
  <div class="sh-head"><div><h3>${id ? 'Editar comercio' : 'Agregar comercio'}</h3><p>Los mensajes se completan con una plantilla según lo que ofrecés. Ajustalos con un dato real del comercio.</p></div>
    <button class="btn icon x" data-act="cerrar" aria-label="Cerrar"><i class="fa-solid fa-xmark"></i></button></div>
  <form class="sh-body" data-form="comercio" data-id="${esc(id || '')}">
    <div class="grid2">
      <label class="f">Nombre del comercio<input name="negocio" required value="${esc(t.negocio || '')}"></label>
      <label class="f">WhatsApp<input name="tel" required inputmode="tel" placeholder="0351 15-123-4567" value="${esc(t.tel ? prettyTel(t.tel) : '')}"></label>
      <label class="f">Rubro<input name="rubro" value="${esc(t.rubro || '')}"></label>
      <label class="f">Ciudad<input name="ciudad" value="${esc(t.ciudad || '')}"></label>
      <label class="f">Qué le ofrecés primero<select name="ofrece"><option value="ia"${t.ofrece === 'ia' ? ' selected' : ''}>Asistente IA</option><option value="web"${t.ofrece === 'web' ? ' selected' : ''}>Web</option></select></label>
      <label class="f">Horario<input name="horario" value="${esc(t.horario || '')}"></label>
    </div>
    <label class="f">Por qué escribirle (el dato real)<textarea name="gancho" style="min-height:64px">${esc(t.gancho || '')}</textarea></label>
    <label class="f">Mensaje 1 · pregunta corta<textarea name="pregunta">${esc(t.pregunta || '')}</textarea></label>
    <label class="f">Mensaje 2 · propuesta si responde<textarea name="propuesta">${esc(t.propuesta || '')}</textarea></label>
    <div class="btns"><button class="btn primary" type="submit">${id ? 'Guardar' : 'Agregar'}</button>
      <button class="btn" type="button" data-act="${id ? 'ver' : 'cerrar'}" data-id="${esc(id || '')}">Cancelar</button></div>
  </form>`);
}

// ---------- Acciones ----------
function setEstado(p, estado, texto) {
  p.estado = estado;
  log(p, texto || `Estado: ${ESTADOS[estado]}.`);
  save();
}

const ACT = {
  cerrar: closeSheet,
  ver: (b) => detalle(b.dataset.id),
  nuevo: () => formComercio(),
  editar: (b) => formComercio(b.dataset.id),
  'form-respuesta': (b) => detalle(b.dataset.id, 'respuesta'),
  'form-demo': (b) => detalle(b.dataset.id, 'demo'),
  enviado: (b) => {
    const p = byId(b.dataset.id);
    p.enviado = today(); p.seguimiento = null;
    setEstado(p, 'enviado', 'Enviada la pregunta.');
    toast(`${p.negocio}: enviado. Seguimiento el ${fmt(seguimientoVence(p))}.`);
    if ($('#sheet').open) detalle(p.id); render();
  },
  'seg-hecho': (b) => {
    const p = byId(b.dataset.id);
    p.seguimiento = today(); log(p, 'Enviado el seguimiento.'); save();
    toast('Seguimiento registrado');
    if ($('#sheet').open) detalle(p.id); render();
  },
  estado: (b) => {
    const p = byId(b.dataset.id);
    setEstado(p, b.dataset.estado);
    toast(`${p.negocio}: ${ESTADOS[b.dataset.estado]}`);
    if ($('#sheet').open) detalle(p.id); render();
  },
  eliminar: (b) => {
    const p = byId(b.dataset.id);
    if (!confirm(`¿Eliminar ${p.negocio}? No se puede deshacer.`)) return;
    db.prospectos = list().filter((x) => x !== p); save(); closeSheet(); render();
  },
  exportar: () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `agenda-ventas-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  importar: () => $('#file').click(),
  'nuevo-vacio': () => { db = { version: 1, ajustes: { porDia: 8, diasSeguimiento: 4 }, prospectos: [] }; save(); ui.view = 'comercios'; render(); },
  'borrar-todo': () => {
    if (!confirm('¿Borrar todos los datos de este navegador? Exportá un respaldo antes. No se puede deshacer.')) return;
    localStorage.removeItem(KEY); db = null; render();
  },
};

document.addEventListener('click', (e) => {
  const copyBtn = e.target.closest('[data-copy]');
  if (copyBtn) { copy(copyBtn.dataset.copy); return; }
  const tab = e.target.closest('.tabs button');
  if (tab) { ui.view = tab.dataset.view; render(); window.scrollTo(0, 0); return; }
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
  if (e.target.id === 'q') { ui.q = e.target.value; const pos = e.target.selectionStart; render(); const q = $('#q'); q.focus(); q.setSelectionRange(pos, pos); }
  if (e.target.dataset.notas) { byId(e.target.dataset.notas).notas = e.target.value; save(); }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'porDia' || e.target.id === 'diasSeguimiento') {
    const v = Math.max(1, Math.round(Number(e.target.value) || 1));
    db.ajustes = Object.assign(ajustes(), { [e.target.id]: v }); save(); toast('Guardado');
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
      const t = plantilla(p); p.propuesta = t.propuesta; save();
    } else setEstado(p, data.res);
    detalle(p.id); render();
  } else if (f.dataset.form === 'demo') {
    p.demo = data.demo; setEstado(p, 'demo', `Demo agendada para el ${fmt(data.demo)} ${fmtTime(data.demo)}.`);
    detalle(p.id); render();
  } else if (f.dataset.form === 'comercio') {
    const campos = { negocio: data.negocio.trim(), tel: waNumber(data.tel), rubro: data.rubro.trim(), ciudad: data.ciudad.trim(), ofrece: data.ofrece, horario: data.horario.trim(), gancho: data.gancho.trim(), pregunta: data.pregunta.trim(), propuesta: data.propuesta.trim() };
    if (p) { Object.assign(p, campos); log(p, 'Datos editados.'); save(); detalle(p.id); }
    else {
      const id = campos.negocio.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'comercio';
      const unico = byId(id) ? `${id}-${Date.now().toString(36).slice(-4)}` : id;
      const max = Math.max(0, ...list().map((x) => x.orden || 0));
      const nuevo = Object.assign({ id: unico, captura: '', estado: 'pendiente', enviado: null, seguimiento: null, demo: null, notas: '', historial: [], orden: max + 1, fuente: 'Cargado a mano' }, campos);
      log(nuevo, 'Agregado a la agenda.');
      db.prospectos.push(nuevo); save(); detalle(nuevo.id);
    }
    render();
  }
});

// Cambiar la plantilla cuando se elige otra oferta en "Agregar comercio"
document.addEventListener('change', (e) => {
  const f = e.target.closest('[data-form="comercio"]');
  if (!f || f.dataset.id || !['ofrece', 'negocio'].includes(e.target.name)) return;
  const t = plantilla({ ofrece: f.ofrece.value, negocio: f.negocio.value.trim() });
  f.pregunta.value = t.pregunta; f.propuesta.value = t.propuesta;
});

$('#file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.prospectos)) throw new Error('formato');
    if (db && db.prospectos.length) {
      const reemplazar = confirm('Ya hay datos en este navegador.\n\nAceptar: reemplazar todo por el archivo.\nCancelar: sumar solo los comercios nuevos del archivo.');
      if (!reemplazar) {
        const ids = new Set(list().map((p) => p.id));
        const nuevos = data.prospectos.filter((p) => !ids.has(p.id));
        db.prospectos.push(...nuevos); save(); toast(`Se sumaron ${nuevos.length} comercios`); render(); return;
      }
    }
    db = data; save(); toast(`Importados ${data.prospectos.length} comercios`); render();
  } catch { toast('El archivo no es un respaldo válido'); }
});

window.addEventListener('storage', (e) => { if (e.key === KEY) { db = load(); render(); } });

// Primera vez: si junto a la página está mis-prospectos.json (uso local), se carga solo.
(async () => {
  if (!db) {
    try { const r = await fetch('mis-prospectos.json', { cache: 'no-store' }); if (r.ok) { db = await r.json(); save(); } } catch { /* sin archivo: se importa a mano */ }
  }
  render();
})();
})();
