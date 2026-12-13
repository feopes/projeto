for (const cartao of document.querySelectorAll('.cartao')) {
  const pergunta = cartao.querySelector('.frente').textContent.trim();
  const resposta = cartao.querySelector('.verso').textContent.trim();

  cartao.addEventListener('click', () => {
    const mostrarVerso = cartao.getAttribute('aria-pressed') !== 'true';
    cartao.setAttribute('aria-pressed', String(mostrarVerso));
    cartao.setAttribute('aria-label', mostrarVerso ? resposta : pergunta + ' Virar cartão.');
  });
}

const sintetizador = window.speechSynthesis;
const statusLeitura = document.querySelector('.status-leitura');
let leituraAtual = null;
let inicioPendente;

function lerCartao(texto) {
  clearTimeout(inicioPendente);
  leituraAtual = null;
  sintetizador.cancel();

  const leitura = new SpeechSynthesisUtterance(texto);
  leitura.lang = 'pt-BR';
  leituraAtual = leitura;
  statusLeitura.textContent = 'Preparando leitura…';

  leitura.onstart = () => {
    if (leituraAtual === leitura) statusLeitura.textContent = 'Lendo cartão…';
  };
  leitura.onend = () => {
    if (leituraAtual !== leitura) return;
    leituraAtual = null;
    statusLeitura.textContent = 'Leitura concluída.';
  };
  leitura.onerror = () => {
    if (leituraAtual !== leitura) return;
    leituraAtual = null;
    statusLeitura.textContent = 'Não foi possível ler o cartão. Tente novamente.';
  };

  inicioPendente = setTimeout(() => {
    if (leituraAtual === leitura) sintetizador.speak(leitura);
  }, 120);
}

for (const bloco of document.querySelectorAll('.flashcard')) {
  const botao = bloco.querySelector('.ouvir');
  const pergunta = bloco.querySelector('.frente').textContent.trim();
  const resposta = bloco.querySelector('.verso').textContent.trim();
  botao.setAttribute('aria-label', 'Ouvir cartão: ' + pergunta);

  if (!sintetizador || !window.SpeechSynthesisUtterance) {
    botao.disabled = true;
    statusLeitura.textContent = 'A leitura em voz alta não está disponível neste navegador.';
    continue;
  }

  botao.addEventListener('click', () => lerCartao(pergunta + ' ' + resposta));
}

window.addEventListener('pagehide', () => {
  if (!leituraAtual) return;
  clearTimeout(inicioPendente);
  leituraAtual = null;
  sintetizador.cancel();
  statusLeitura.textContent = '';
});
