const router = require('express').Router();
const db = require('./db');
const { validar, fecha, ESTADOS } = require('./validar');
const fallo = (status, message, detalles) => Object.assign(new Error(message), { status, detalles });
const idDe = req => {
  if (!/^\d+$/.test(req.params.id)) throw fallo(400, 'El id debe ser un entero');
  return Number(req.params.id);
};
async function buscar(id) {
  const [[fila]] = await db.query('SELECT * FROM vuelos WHERE id=?', [id]);
  if (!fila) throw fallo(404, 'Vuelo no encontrado');
  return fila;
}
function datos(body) {
  const { v, e } = validar(body);
  if (Object.keys(e).length) throw fallo(400, 'Datos inválidos', e);
  return v;
}
router.get('/vuelos', async (req, res) => {
  const q = req.query, where = [], p = [];
  const filtro = (sql, val) => { where.push(sql); p.push(val); };
  if (q.origen) filtro('origen=?', String(q.origen).toUpperCase());
  if (q.destino) filtro('destino=?', String(q.destino).toUpperCase());
  if (q.estado) {
    if (!ESTADOS.includes(q.estado)) throw fallo(400, 'Estado no permitido');
    filtro('estado=?', q.estado);
  }
  for (const [k, sql, hora] of [['desde', 'fecha_salida>=?', '00:00'], ['hasta', 'fecha_salida<=?', '23:59:59']]) {
    if (!q[k]) continue;
    const f = fecha(`${q[k]} ${hora}`);
    if (!f) throw fallo(400, `${k} debe tener formato AAAA-MM-DD`);
    filtro(sql, f);
  }
  const page = Math.min(Math.max(parseInt(q.page) || 1, 1), 100000);
  const limit = Math.min(Math.max(parseInt(q.limit) || 8, 1), 100);
  const w = where.length ? ' WHERE ' + where.join(' AND ') : '';
  const [[{ total }]] = await db.query('SELECT COUNT(*) total FROM vuelos' + w, p);
  const [data] = await db.query(`SELECT * FROM vuelos${w} ORDER BY fecha_salida, id LIMIT ? OFFSET ?`,
    [...p, limit, (page - 1) * limit]);
  res.json({ data, total, page, limit, paginas: Math.ceil(total / limit) || 1 });
});
router.get('/vuelos/:id', async (req, res) => res.json(await buscar(idDe(req))));
router.post('/vuelos', async (req, res) => {
  const [r] = await db.query('INSERT INTO vuelos SET ?', [datos(req.body)]);
  res.status(201).location(`/api/vuelos/${r.insertId}`).json(await buscar(r.insertId));
});
router.put('/vuelos/:id', async (req, res) => {
  const id = idDe(req);
  await buscar(id);
  await db.query('UPDATE vuelos SET ? WHERE id=?', [datos(req.body), id]);
  res.json(await buscar(id));
});
router.delete('/vuelos/:id', async (req, res) => {
  const [r] = await db.query('DELETE FROM vuelos WHERE id=?', [idDe(req)]);
  if (!r.affectedRows) throw fallo(404, 'Vuelo no encontrado');
  res.status(204).end();
});
router.get('/estadisticas', async (req, res) => {
  const [[g]] = await db.query(`SELECT COUNT(*) total, COALESCE(SUM(capacidad),0) asientos,
    COALESCE(ROUND(AVG(precio_base),2),0) precio_promedio FROM vuelos`);
  const [estados] = await db.query('SELECT estado, COUNT(*) total FROM vuelos GROUP BY estado');
  const [rutas] = await db.query(`SELECT origen, destino, COUNT(*) total FROM vuelos
    GROUP BY origen, destino ORDER BY total DESC, origen LIMIT 3`);
  res.json({ ...g, asientos: Number(g.asientos),
    por_estado: Object.fromEntries(ESTADOS.map(e => [e, estados.find(x => x.estado === e)?.total || 0])),
    rutas_frecuentes: rutas });
});
module.exports = router;
