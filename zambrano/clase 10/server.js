'use strict';

const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_PATH = path.join(__dirname, 'data', 'reservas.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'sitio_web')));

async function leerReservas() {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function guardarReservas(reservas) {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, JSON.stringify(reservas, null, 2), 'utf8');
}

function validarReserva(body) {
  const errores = [];
  const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
  const correo = typeof body.correo === 'string' ? body.correo.trim() : '';
  const personas = Number(body.personas);
  const fecha = typeof body.fecha === 'string' ? body.fecha.trim() : '';
  const hora = typeof body.hora === 'string' ? body.hora.trim() : '';
  const comentario = typeof body.comentario === 'string' ? body.comentario.trim() : '';

  if (nombre.length < 3 || nombre.length > 60) errores.push('Nombre inválido (3 a 60 caracteres).');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) errores.push('Correo inválido.');
  if (!Number.isInteger(personas) || personas < 1 || personas > 6) errores.push('Personas debe ser entre 1 y 6.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) errores.push('Fecha inválida (YYYY-MM-DD).');
  if (!hora) errores.push('Hora obligatoria.');

  return {
    errores,
    datos: { nombre, correo, personas, fecha, hora, comentario }
  };
}

// GET todos
app.get('/api/reservas', async (req, res, next) => {
  try {
    const reservas = await leerReservas();
    res.status(200).json(reservas);
  } catch (err) {
    next(err);
  }
});

// GET por id
app.get('/api/reservas/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    const reservas = await leerReservas();
    const reserva = reservas.find((r) => r.id === id);
    if (!reserva) return res.status(404).json({ error: 'Reserva no encontrada.' });
    res.status(200).json(reserva);
  } catch (err) {
    next(err);
  }
});

// POST crear
app.post('/api/reservas', async (req, res, next) => {
  try {
    const { errores, datos } = validarReserva(req.body || {});
    if (errores.length) return res.status(400).json({ errores });

    const reservas = await leerReservas();
    const nextId = reservas.length ? Math.max(...reservas.map((r) => r.id)) + 1 : 1;
    const nueva = { id: nextId, ...datos };
    reservas.push(nueva);
    await guardarReservas(reservas);

    res.status(201).json(nueva);
  } catch (err) {
    next(err);
  }
});

// PUT actualizar
app.put('/api/reservas/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    const { errores, datos } = validarReserva(req.body || {});
    if (errores.length) return res.status(400).json({ errores });

    const reservas = await leerReservas();
    const idx = reservas.findIndex((r) => r.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Reserva no encontrada.' });

    reservas[idx] = { id, ...datos };
    await guardarReservas(reservas);
    res.status(200).json(reservas[idx]);
  } catch (err) {
    next(err);
  }
});

// DELETE eliminar
app.delete('/api/reservas/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }
    const reservas = await leerReservas();
    const idx = reservas.findIndex((r) => r.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Reserva no encontrada.' });

    const [eliminada] = reservas.splice(idx, 1);
    await guardarReservas(reservas);
    res.status(200).json({ mensaje: 'Reserva eliminada.', reserva: eliminada });
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});