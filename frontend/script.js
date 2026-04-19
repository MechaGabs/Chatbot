const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const doctors = require('./data/doctors.json');

app.get('/doctors', (req, res) => {
  res.json(doctors);
});

app.listen(3000, () => {
  console.log('Servidor rodando em http://localhost:3000');
});