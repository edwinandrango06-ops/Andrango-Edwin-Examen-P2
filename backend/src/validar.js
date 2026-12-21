const ESTADOS = ['programado', 'en_vuelo', 'aterrizado', 'cancelado'];
function fecha(v) {
  const m = /^(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d)(:\d\d)?$/.exec(v ?? '');
  if (!m) return null;
  const s = `${m[1]}T${m[2]}${m[3] || ':00'}`;
  const d = new Date(s + 'Z');
  return !isNaN(d) && d.toISOString().startsWith(s) ? s.replace('T', ' ') : null;
}
function validar(b = {}) {
  const e = {};
  const txt = k => (typeof b[k] === 'string' ? b[k].trim() : '');
  const v = {
    numero_vuelo: txt('numero_vuelo').toUpperCase(), aerolinea: txt('aerolinea'),
    origen: txt('origen').toUpperCase(), destino: txt('destino').toUpperCase(),
    fecha_salida: fecha(b.fecha_salida), fecha_llegada: fecha(b.fecha_llegada),
    estado: b.estado ?? 'programado',
    capacidad: Number(b.capacidad), precio_base: Number(b.precio_base)
  };
  if (!/^[A-Z]{2}\d{4}$/.test(v.numero_vuelo)) e.numero_vuelo = 'Formato AA1234';
  if (!v.aerolinea || v.aerolinea.length > 60) e.aerolinea = 'Obligatoria, máximo 60 caracteres';
  for (const k of ['origen', 'destino'])
    if (!/^[A-Z]{3}$/.test(v[k])) e[k] = 'Código IATA de 3 letras';
  if (!e.destino && v.origen === v.destino) e.destino = 'Debe ser distinto del origen';
  for (const k of ['fecha_salida', 'fecha_llegada'])
    if (!v[k]) e[k] = 'Fecha y hora inválida';
  if (v.fecha_salida && v.fecha_llegada && v.fecha_llegada <= v.fecha_salida)
    e.fecha_llegada = 'Debe ser posterior a la salida';
  if (!ESTADOS.includes(v.estado)) e.estado = 'Estado no permitido';
  if (!Number.isInteger(v.capacidad) || v.capacidad <= 0 || v.capacidad > 2147483647)
    e.capacidad = 'Entero mayor que cero';
  if (b.precio_base === '' || b.precio_base == null || !(v.precio_base >= 0 && v.precio_base <= 99999999.99))
    e.precio_base = 'Número mayor o igual a cero';
  return { v, e };
}
module.exports = { validar, fecha, ESTADOS };
