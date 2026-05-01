// ============================================================
// CHATBOT DE AGENDAMENTO MÉDICO
// ============================================================

const API_URL = 'http://localhost:3000';

// Estado da conversa
const state = {
  step: 'inicio',
  nome: '',
  dra: '',
  data: '',
  hora: '',
  doctors: []
};

// ============================================================
// INICIALIZAÇÃO
// ============================================================

window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => botMessage('Olá! 👋 Bem-vindo ao agendamento médico.'), 400);
  setTimeout(() => botMessage('Por favor, me diga o seu <strong>nome completo</strong>:'), 1000);

  const input = document.getElementById('input');
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') send();
  });
});

// ============================================================
// ENVIO DE MENSAGEM
// ============================================================

function send() {
  const input = document.getElementById('input');
  const text = input.value.trim();
  if (!text) return;

  userMessage(text);
  input.value = '';

  processStep(text);
}

// ============================================================
// FLUXO DE CONVERSA
// ============================================================

async function processStep(input) {
  switch (state.step) {

    // 1. Coleta o nome
    case 'inicio':
      if (input.length < 3) {
        botMessage('Por favor, insira um nome válido. 😊');
        return;
      }
      state.nome = capitalize(input);
      state.step = 'escolher_medica';
      botMessage('Prazer, <strong>' + state.nome + '</strong>! 😊');
      await loadDoctors();
      break;

    // 2. Escolhe a médica
    case 'escolher_medica':
      const escolha = parseInt(input);
      if (isNaN(escolha) || escolha < 1 || escolha > state.doctors.length) {
        botMessage('Por favor, digite um número entre <strong>1</strong> e <strong>' + state.doctors.length + '</strong>.');
        return;
      }
      state.dra = state.doctors[escolha - 1].Nome;
      state.step = 'escolher_data';
      botMessage('Ótima escolha! Você selecionou <strong>' + state.dra + '</strong>. 🩺');
      setTimeout(() => botMessage('Qual a <strong>data</strong> desejada? (Ex: 15/07/2025)'), 600);
      break;

    // 3. Coleta a data
    case 'escolher_data':
      if (!validarData(input)) {
        botMessage('Data inválida. Use o formato <strong>DD/MM/AAAA</strong> e uma data futura. 📅');
        return;
      }
      state.data = input;
      state.step = 'escolher_hora';
      botMessage('Data registrada: <strong>' + state.data + '</strong>. ✅');
      setTimeout(() => botMessage('Qual o <strong>horário</strong> desejado? (Ex: 14:30)'), 600);
      break;

    // 4. Coleta o horário
    case 'escolher_hora':
      if (!validarHora(input)) {
        botMessage('Horário inválido. Use o formato <strong>HH:MM</strong> entre 08:00 e 18:00. 🕐');
        return;
      }
      state.hora = input;
      state.step = 'confirmacao';
      exibirResumo();
      break;

    // 5. Confirmação
    case 'confirmacao':
      const resposta = input.toLowerCase().trim();
      if (['sim', 's', 'yes', 'confirmar', 'confirmo'].includes(resposta)) {
        await confirmarAgendamento();
      } else if (['nao', 'não', 'n', 'no', 'cancelar'].includes(resposta)) {
        resetState();
        botMessage('Agendamento cancelado. 😔');
        setTimeout(() => botMessage('Vamos recomeçar! Me diga o seu <strong>nome completo</strong>:'), 700);
      } else {
        botMessage('Por favor, responda <strong>sim</strong> ou <strong>não</strong>.');
      }
      break;

    // 6. Reinício após conclusão
    case 'fim':
      const reiniciar = input.toLowerCase().trim();
      if (['sim', 's', 'yes'].includes(reiniciar)) {
        resetState();
        botMessage('Ótimo! Me diga o seu <strong>nome completo</strong>:');
      } else {
        botMessage('Tudo bem! Até logo e cuide-se! 💙');
      }
      break;
  }
}

// ============================================================
// CARREGAR MÉDICAS DA API
// ============================================================

async function loadDoctors() {
  try {
    botMessage('Buscando médicas disponíveis... ⏳');
    const response = await fetch(API_URL + '/doctors');
    if (!response.ok) throw new Error('Erro ao buscar médicas');
    state.doctors = await response.json();

    let lista = 'Nossas médicas disponíveis:<br><br>';
    state.doctors.forEach((doc, i) => {
      lista += '<strong>' + (i + 1) + '.</strong> ' + doc.Nome + ' — <em>' + doc.Especialidade + '</em><br>';
    });
    lista += '<br>Digite o <strong>número</strong> da médica desejada:';

    botMessage(lista);
  } catch (err) {
    botMessage('⚠️ Não foi possível carregar as médicas. Verifique se o servidor está rodando e tente novamente.');
    state.step = 'inicio';
  }
}

// ============================================================
// EXIBIR RESUMO DO AGENDAMENTO
// ============================================================

function exibirResumo() {
  const resumo =
    'Perfeito! Veja o resumo do seu agendamento:<br><br>' +
    '👤 <strong>Paciente:</strong> ' + state.nome + '<br>' +
    '🩺 <strong>Médica:</strong> ' + state.dra + '<br>' +
    '📅 <strong>Data:</strong> ' + state.data + '<br>' +
    '🕐 <strong>Hora:</strong> ' + state.hora + '<br><br>' +
    'Deseja <strong>confirmar</strong>? (sim / não)';
  botMessage(resumo);
}

// ============================================================
// CONFIRMAR AGENDAMENTO NA API
// ============================================================

async function confirmarAgendamento() {
  botMessage('Agendando sua consulta... ⏳');
  try {
    const response = await fetch(API_URL + '/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: state.nome,
        dra: state.dra,
        data: state.data,
        hora: state.hora
      })
    });

    if (!response.ok) throw new Error('Erro ao agendar');

    const data = await response.json();
    botMessage('✅ <strong>' + data.message + '</strong>! Até lá, ' + state.nome + '! 💙');
    state.step = 'fim';
    setTimeout(() => botMessage('Deseja fazer outro agendamento? (sim / não)'), 800);

  } catch (err) {
    botMessage('⚠️ Erro ao confirmar o agendamento. Verifique o servidor e tente novamente.');
  }
}

// ============================================================
// RENDERIZAR MENSAGENS NO CHAT
// ============================================================

function botMessage(html) {
  const chat = document.getElementById('chat');
  const div = document.createElement('div');
  div.classList.add('message', 'bot');
  div.innerHTML = html;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

function userMessage(text) {
  const chat = document.getElementById('chat');
  const div = document.createElement('div');
  div.classList.add('message', 'user');
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

// ============================================================
// VALIDAÇÕES
// ============================================================

function validarData(str) {
  const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  const match = str.match(regex);
  if (!match) return false;

  const dia = parseInt(match[1]);
  const mes = parseInt(match[2]) - 1;
  const ano = parseInt(match[3]);
  const data = new Date(ano, mes, dia);

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  return (
    data >= hoje &&
    data.getFullYear() === ano &&
    data.getMonth() === mes &&
    data.getDate() === dia
  );
}

function validarHora(str) {
  const regex = /^(\d{2}):(\d{2})$/;
  const match = str.match(regex);
  if (!match) return false;

  const hora = parseInt(match[1]);
  const min = parseInt(match[2]);

  return hora >= 8 && hora <= 18 && min >= 0 && min <= 59 && !(hora === 18 && min > 0);
}

// ============================================================
// UTILITÁRIOS
// ============================================================

function capitalize(str) {
  return str
    .toLowerCase()
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function resetState() {
  state.step = 'inicio';
  state.nome = '';
  state.dra = '';
  state.data = '';
  state.hora = '';
}