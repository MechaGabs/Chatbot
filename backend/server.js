const express = require ('express');
const cors = require ('cors');

const app = express ();
app.use(cors());
app.use(express.json());

const doctors = require('./data/doctors.json');

app.get('/doctors',(req,res) => {
    res.json(doctors);
});

app.listen(3000, () => {
    console.log('servidor rodando em http://localhost:3000');
});

let schedules = [];

//------------------------------------------------------------------------------------------------//

app.post('/schedule', (req, res) => {
  const { nome, dra, data, hora } = req.body;

  if (!nome || !dra || !data || !hora) {
    return res.status(400).json({ error: 'Dados incompletos' });
  }

  const newSchedule = { nome, dra, data, hora };

  schedules.push(newSchedule);

  res.json({
    message: 'Consulta agendada com sucesso',
    data: newSchedule
  });
});