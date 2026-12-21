require('dotenv').config();
const express = require('express');
const path = require('path');
const app = express();
app.use(express.json());
app.use('/api', require('./rutas'));
app.use(express.static(path.join(__dirname, '../../frontend')));
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
app.use((err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY')
    return res.status(409).json({ error: 'El número de vuelo ya existe', detalles: { numero_vuelo: 'Ya está registrado' } });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    error: status === 500 ? 'Error interno del servidor' : err.type === 'entity.parse.failed' ? 'JSON mal formado' : err.message,
    detalles: err.detalles
  });
});
app.listen(process.env.PORT || 3000, () => console.log('API lista'));
