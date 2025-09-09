// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.static(__dirname)); // Servir index.html desde la raíz

// Asegurarse de que exista la carpeta/data para guardar archivos
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const casesFile = path.join(dataDir, 'cases.json');

// Endpoint para registrar eventos de tiempos quirúrgicos
app.post('/events', (req, res) => {
  const event = req.body;

  let cases = [];
  if (fs.existsSync(casesFile)) {
    const raw = fs.readFileSync(casesFile);
    if (raw.length > 0) cases = JSON.parse(raw);
  }

  cases.push({
    ...event,
    timestamp: new Date().toISOString()
  });

  fs.writeFileSync(casesFile, JSON.stringify(cases, null, 2));
  res.json({ status: 'ok', event });
});

// Endpoint para obtener todos los eventos guardados
app.get('/events', (req, res) => {
  if (!fs.existsSync(casesFile)) return res.json([]);
  const raw = fs.readFileSync(casesFile);
  const cases = raw.length > 0 ? JSON.parse(raw) : [];
  res.json(cases);
});

// Servir index.html por defecto
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
