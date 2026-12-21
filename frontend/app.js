const $ = s => document.querySelector(s);
const form = $('#form'), filtros = $('#filtros');
let page = 1, paginas = 1, editando = null, vuelos = [], consulta = 0;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const aviso = (m, mal) => { $('#aviso').textContent = m; $('#aviso').className = mal ? 'mal' : ''; };

async function api(url, opt) {
  const r = await fetch('/api' + url, { headers: { 'Content-Type': 'application/json' }, ...opt });
  if (r.status === 204) return;
  const j = await r.json().catch(() => ({ error: 'El servidor no respondió correctamente' }));
  if (!r.ok) throw new Error([j.error, ...Object.entries(j.detalles || {}).map(([k, v]) => `${k}: ${v}`)].join('. '));
  return j;
}

async function cargar() {
  const turno = ++consulta;
  $('#carga').hidden = false;
  try {
    const q = new URLSearchParams([...new FormData(filtros)].filter(x => x[1]));
    q.set('page', page);
    const [l, s] = await Promise.all([api('/vuelos?' + q), api('/estadisticas')]);
    if (turno !== consulta) return;
    if (page > l.paginas) { page = l.paginas; return cargar(); }
    vuelos = l.data; paginas = l.paginas;
    $('#filas').innerHTML = vuelos.map(v => `<tr><td><b>${esc(v.numero_vuelo)}</b><small>${esc(v.aerolinea)}</small>
      <td class="ruta">${esc(v.origen)} → ${esc(v.destino)}<td>${v.fecha_salida.slice(0, 16)}<td>${v.fecha_llegada.slice(0, 16)}
      <td class="${v.estado}">${v.estado.replace('_', ' ')}<td>${v.capacidad}<td>$${v.precio_base.toFixed(2)}
      <td><button class="sec" data-editar="${v.id}">Editar</button> <button class="sec" data-borrar="${v.id}">Eliminar</button>`).join('')
      || '<tr><td colspan="8">No hay vuelos con estos filtros.';
    $('#pag').textContent = `Página ${page} de ${paginas} (${l.total} vuelos)`;
    $('#ant').disabled = page <= 1; $('#sig').disabled = page >= paginas;
    const dato = (n, t) => `<div><b>${n}</b>${t}</div>`;
    $('#stats').innerHTML = dato(s.total, 'vuelos registrados')
      + Object.entries(s.por_estado).map(([e, n]) => dato(n, e.replace('_', ' '))).join('')
      + dato(s.asientos, 'asientos') + dato('$' + s.precio_promedio.toFixed(2), 'precio promedio')
      + dato(s.rutas_frecuentes.map(r => esc(`${r.origen}-${r.destino}`)).join(', ') || 'Sin datos', 'rutas frecuentes');
  } catch (e) { aviso(e.message, true); }
  finally { if (turno === consulta) $('#carga').hidden = true; }
}

function abrir(v) {
  form.reset(); editando = v?.id ?? null; $('#error').textContent = '';
  $('#titulo').textContent = v ? 'Editar vuelo' : 'Registrar vuelo';
  if (v) for (const el of form.elements)
    if (el.name) el.value = el.type === 'datetime-local' ? v[el.name].slice(0, 16).replace(' ', 'T') : v[el.name];
  $('#dlg').showModal();
}

form.onsubmit = async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const malo = [...form.elements].find(el => el.willValidate && !el.checkValidity());
  let msg = malo ? `Revisa el campo ${malo.parentElement.firstChild.textContent}` : '';
  if (!msg && d.origen.toUpperCase() === d.destino.toUpperCase()) msg = 'El destino debe ser distinto del origen';
  if (!msg && d.fecha_llegada <= d.fecha_salida) msg = 'La llegada debe ser posterior a la salida';
  if (msg) return $('#error').textContent = msg;
  const boton = e.submitter; boton.disabled = true;
  try {
    await api('/vuelos' + (editando ? '/' + editando : ''), { method: editando ? 'PUT' : 'POST', body: JSON.stringify(d) });
    $('#dlg').close(); aviso(editando ? 'Vuelo actualizado' : 'Vuelo registrado'); cargar();
  } catch (err) { $('#error').textContent = err.message; }
  finally { boton.disabled = false; }
};
$('#filas').onclick = async e => {
  const { editar, borrar } = e.target.dataset;
  const v = vuelos.find(x => x.id == (editar || borrar));
  if (editar) abrir(v);
  if (borrar && confirm(`¿Eliminar el vuelo ${v.numero_vuelo}? No se puede deshacer.`)) {
    try { await api('/vuelos/' + v.id, { method: 'DELETE' }); aviso('Vuelo eliminado'); cargar(); }
    catch (err) { aviso(err.message, true); }
  }
};
filtros.onsubmit = e => { e.preventDefault(); page = 1; aviso(''); cargar(); };
filtros.onreset = () => setTimeout(() => { page = 1; cargar(); });
$('#nuevo').onclick = () => abrir();
$('#cerrar').onclick = () => $('#dlg').close();
$('#ant').onclick = () => { page--; cargar(); };
$('#sig').onclick = () => { page++; cargar(); };
cargar();
