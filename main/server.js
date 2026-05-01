const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "frontend")));

const doctors = require('./backend/Data/doctors.json');

let schedules = [];

app.get('/doctors', (req, res) => {
  res.json(doctors);
});

app.post('/schedule', (req, res) => {
  const { nome, dra, data, hora } = req.body;

  if (!nome || !dra || !data || !hora) {
    return res.status(400).json({ error: 'Dados incompletos' });
  }

  const newSchedule = { nome, dra, data, hora };
  schedules.push(newSchedule);

  res.json({ message: 'Consulta agendada com sucesso', data: newSchedule });
});

// Sempre por último
app.listen(3000, () => {
  console.log('Servidor rodando em http://localhost:3000');
});