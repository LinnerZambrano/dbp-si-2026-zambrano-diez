const express = require('express');
const app = express();
const PORT = 3000;

app.get('/mensaje', (req, res) => {
  res.json({
    mensaje: 'Hola desde el servidor'
  });
});

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});