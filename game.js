
// CORRIDA INSANA - Jogo de corrida de motos
// Criado para a turma 8A

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const faseTexto = document.getElementById("fase");
const vidasTexto = document.getElementById("vidas");
const pontosTexto = document.getElementById("pontos");

const telaInicial = document.getElementById("telaInicial");
const telaFinal = document.getElementById("telaFinal");
const tituloFinal = document.getElementById("tituloFinal");
const textoFinal = document.getElementById("textoFinal");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const themeButton = document.getElementById("themeButton");

const leftButton = document.getElementById("leftButton");
const rightButton = document.getElementById("rightButton");

const LARGURA = 600;
const ALTURA = 700;

const moto = {
  x: 280,
  y: 550,
  largura: 40,
  altura: 75,
  velocidade: 6
};

let vidas = 3;
let pontos = 0;
let fase = 10;
let tempo = 0;
let tempoInicio = 0;
let obstaculos = [20];
let teclas = {};
let jogando = false;
let quadroAnterior = 0;
let tempoAcumulado = 0;
let faixaAnimada = 0;
let movimento = 0;
let proximoObstaculo = 0;

const DURACAO_FASE = 10000;
const TEMPO_JOGO = 100000;

// Envia mensagens para o portal que recebe o jogo.
function enviarMensagem(tipo, dados = {}) {
  if (window.parent !== window) {
    window.parent.postMessage({
      type: tipo,
      ...dados
    }, "*");
  }
}

// Informa ao portal que o jogo está pronto.
enviarMensagem("vrgame:ready");

// Comunica a altura da página ao portal.
function atualizarAltura() {
  enviarMensagem("vrgame:resize", {
    height: document.documentElement.scrollHeight
  });
}

window.addEventListener("resize", atualizarAltura);
window.addEventListener("load", atualizarAltura);

// Recebe o tema e o pedido de tela cheia do portal.
window.addEventListener("message", function(event) {
  const mensagem = event.data;

  if (!mensagem || typeof mensagem !== "object") return;

  if (mensagem.type === "vrgame:theme") {
    document.body.classList.toggle(
      "tema-claro",
      mensagem.theme === "light"
    );
  }

  if (mensagem.type === "vrgame:fullscreen") {
    if (mensagem.enabled) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  }
});

// Desenha a pista da cidade.
function desenharPista() {
  // Gramado nas laterais.
  ctx.fillStyle = "#247a35";
  ctx.fillRect(0, 0, LARGURA, ALTURA);

  // Rua.
  ctx.fillStyle = "#333333";
  ctx.fillRect(80, 0, 440, ALTURA);

  // Bordas da rua.
  ctx.fillStyle = "#eeeeee";
  ctx.fillRect(80, 0, 8, ALTURA);
  ctx.fillRect(512, 0, 8, ALTURA);

  // Faixas da pista.
  ctx.fillStyle = "#ffffff";

  for (let y = -80 + faixaAnimada; y < ALTURA; y += 140) {
    ctx.fillRect(225, y, 8, 65);
    ctx.fillRect(367, y, 8, 65);
  }

  // Prédios da cidade.
  ctx.fillStyle = "#64748b";

  for (let i = 0; i < 5; i++) {
    const y = (i * 160 + movimento * 0.5) % 850 - 100;

    ctx.fillRect(5, y, 60, 80);
    ctx.fillRect(535, y + 50, 60, 80);

    ctx.fillStyle = "#facc15";

    for (let janela = 0; janela < 3; janela++) {
      ctx.fillRect(15 + janela * 15, y + 15, 8, 12);
      ctx.fillRect(545 + janela * 15, y + 65, 8, 12);
    }

    ctx.fillStyle = "#64748b";
  }
}

// Desenha a moto do jogador.
function desenharMoto() {
  ctx.save();

  ctx.translate(moto.x + moto.largura / 2, moto.y);

  // Rodas.
  ctx.fillStyle = "#111111";
  ctx.fillRect(-17, 5, 10, 25);
  ctx.fillRect(7, 5, 10, 25);
  ctx.fillRect(-17, 48, 10, 25);
  ctx.fillRect(7, 48, 10, 25);

  // Corpo da moto.
  ctx.fillStyle = "#ef2222";
  ctx.fillRect(-13, 15, 26, 45);

  // Banco.
  ctx.fillStyle = "#222222";
  ctx.fillRect(-11, 30, 22, 15);

  // Farol.
  ctx.fillStyle = "#facc15";
  ctx.fillRect(-7, 5, 14, 9);

  // Piloto.
  ctx.fillStyle = "#2563eb";
  ctx.beginPath();
  ctx.arc(0, 28, 10, 0, Math.PI * 2);
  ctx.fill();

  // Capacete.
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(0, 20, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Desenha os carros e obstáculos.
function desenharObstaculo(obstaculo) {
  ctx.save();

  ctx.translate(obstaculo.x, obstaculo.y);

  if (obstaculo.tipo === "carro") {
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(0, 0, 45, 75);

    ctx.fillStyle = "#bfdbfe";
    ctx.fillRect(7, 10, 31, 18);
    ctx.fillRect(7, 48, 31, 14);

    ctx.fillStyle = "#111111";
    ctx.fillRect(-4, 10, 5, 18);
    ctx.fillRect(44, 10, 5, 18);
    ctx.fillRect(-4, 48, 5, 18);
    ctx.fillRect(44, 48, 5, 18);
  } else {
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(45, 55);
    ctx.lineTo(0, 55);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(10, 35, 25, 7);
  }

  ctx.restore();
}

// Cria obstáculos na pista.
function criarObstaculo() {
  const posicoes = [115, 255, 400];
  const x = posicoes[Math.floor(Math.random() * posicoes.length)];

  obstaculos.push({
    x: x,
    y: -90,
    largura: 45,
    altura: 75,
    tipo: Math.random() > 0.3 ? "carro" : "cone",
    velocidade: 3 + fase * 0.6,
    contado: false
  });
}

// Verifica se a moto bateu.
function verificarColisao(a, b) {
  const margem = 8;

  return (
    a.x + margem < b.x + b.largura - margem &&
    a.x + a.largura - margem > b.x + margem &&
    a.y + margem < b.y + b.altura - margem &&
    a.y + a.altura - margem > b.y + margem
  );
}

// Atualiza os obstáculos.
function atualizarObstaculos() {
  for (let i = obstaculos.length - 1; i >= 0; i--) {
    const obstaculo = obstaculos[i];

    obstaculo.y += obstaculo.velocidade;

    if (verificarColisao(moto, obstaculo)) {
      vidas--;
      vidasTexto.textContent = vidas;

      obstaculos.splice(i, 1);

      if (vidas <= 0) {
        terminarJogo(false);
        return;
      }

      continue;
    }

    if (obstaculo.y > ALTURA) {
      if (!obstaculo.contado) {
        pontos += 10;
        pontosTexto.textContent = pontos;
      }

      obstaculos.splice(i, 1);
    }
  }
}

// Movimenta a moto.
function atualizarMoto() {
  if (teclas.ArrowLeft || teclas.a || teclas.A) {
    moto.x -= moto.velocidade;
  }

  if (teclas.ArrowRight || teclas.d || teclas.D) {
    moto.x += moto.velocidade;
  }

  if (teclas.ArrowUp || teclas.w || teclas.W) {
    moto.y -= moto.velocidade;
  }

  if (teclas.ArrowDown || teclas.s || teclas.S) {
    moto.y += moto.velocidade;
  }

  // Mantém a moto dentro da pista.
  moto.x = Math.max(95, Math.min(465, moto.x));
  moto.y = Math.max(50, Math.min(ALTURA - 85, moto.y));
}

// Atualiza a fase.
function atualizarFase() {
  const tempoDecorrido = performance.now() - tempoInicio;

  const novaFase = Math.min(
    10,
    Math.floor(tempoDecorrido / DURACAO_FASE) + 1
  );

  if (novaFase > fase) {
    fase = novaFase;
    faseTexto.textContent = fase;
  }
}

// Desenha tudo na tela.
function desenharJogo() {
  ctx.clearRect(0, 0, LARGURA, ALTURA);

  desenharPista();

  obstaculos.forEach(desenharObstaculo);

  desenharMoto();

  // Mostra a velocidade da fase.
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 17px Arial";
  ctx.fillText("FASE " + fase, 15, 30);
}

// Atualização principal.
function atualizar(delta) {
  if (!jogando) return;

  const fator = Math.min(delta / 16.67, 2);

  movimento += fator;
  faixaAnimada = (faixaAnimada + 7 * fator) % 140;

  atualizarMoto();
  atualizarFase();

  tempoAcumulado += delta;
  proximoObstaculo -= delta;

  if (proximoObstaculo <= 0) {
    criarObstaculo();
    proximoObstaculo = Math.max(650, 1450 - fase * 75);
  }

  atualizarObstaculos();

  if (!jogando) return;

  if (performance.now() - tempoInicio >= TEMPO_JOGO) {
    terminarJogo(true);
  }
}

// Ciclo de animação.
function loop(tempoAtual) {
  const delta = quadroAnterior ? tempoAtual - quadroAnterior : 16.67;
  quadroAnterior = tempoAtual;

  if (jogando) {
    atualizar(delta);
  }

  desenharJogo();

  if (jogando) {
    requestAnimationFrame(loop);
  }
}

// Começa a corrida.
function iniciarJogo() {
  vidas = 3;
  pontos = 0;
  fase = 1;

  moto.x = 280;
  moto.y = 550;

  obstaculos = [];
  teclas = {};

  tempoAcumulado = 0;
  proximoObstaculo = 0;
  movimento = 0;
  faixaAnimada = 0;

  faseTexto.textContent = "1 / 10";
  vidasTexto.textContent = vidas;
  pontosTexto.textContent = pontos;

  telaInicial.classList.add("escondido");
  telaFinal.classList.add("escondido");

  tempoInicio = performance.now();
  quadroAnterior = 0;
  jogando = true;

  requestAnimationFrame(loop);
}

// Finaliza o jogo.
function terminarJogo(vitoria) {
  if (!jogando) return;

  jogando = false;

  tituloFinal.textContent = vitoria ? "🏆 VOCÊ VENCEU!" : "💥 FIM DE JOGO!";
  textoFinal.textContent = vitoria
    ? "Parabéns! Você completou as 10 fases!"
    : "Suas vidas acabaram. Tente novamente!";

  telaFinal.classList.remove("escondido");

  enviarMensagem("vrgame:finish", {
    score: pontos,
    maxScore: 100,
    timeMs: Math.round(performance.now() - tempoInicio),
    detail: {
      jogo: "Corrida Insana",
      fase: fase,
      vidas: vidas
    }
  });
}

// Controles do teclado.
window.addEventListener("keydown", function(event) {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
    event.preventDefault();
  }

  teclas[event.key] = true;
});

window.addEventListener("keyup", function(event) {
  teclas[event.key] = false;
});

window.addEventListener("blur", function() {
  teclas = {};
});

// Controles para celular.
leftButton.addEventListener("pointerdown", function() {
  teclas.ArrowLeft = true;
});

leftButton.addEventListener("pointerup", function() {
  teclas.ArrowLeft = false;
});

leftButton.addEventListener("pointerleave", function() {
  teclas.ArrowLeft = false;
});

leftButton.addEventListener("pointercancel", function() {
  teclas.ArrowLeft = false;
});

rightButton.addEventListener("pointerdown", function() {
  teclas.ArrowRight = true;
});

rightButton.addEventListener("pointerup", function() {
  teclas.ArrowRight = false;
});

rightButton.addEventListener("pointerleave", function() {
  teclas.ArrowRight = false;
});

rightButton.addEventListener("pointercancel", function() {
  teclas.ArrowRight = false;
});

// Botões de início e reinício.
startButton.addEventListener("click", iniciarJogo);
restartButton.addEventListener("click", iniciarJogo);

// Alterna entre tema claro e escuro.
themeButton.addEventListener("click", function() {
  document.body.classList.toggle("tema-claro");

  themeButton.textContent =
    document.body.classList.contains("tema-claro") ? "☀️" : "🌙";
});

// Desenha a pista inicial.
desenharJogo();
atualizarAltura();
