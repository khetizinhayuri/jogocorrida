
(() => {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 600;
  canvas.style.cssText = "width:100%;max-width:400px;background:#333;border:4px solid white;border-radius:12px;";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  let faixa = 1;
  let pontos = 0;
  let vidas = 3;
  let obstaculos = [];
  let rodando = false;
  let pergunta = false;
  let velocidade = 4;

  const faixas = [100, 200, 300];
  let motoY = 500;

  function desenhar() {
    ctx.fillStyle = "#267044";
    ctx.fillRect(0, 0, 400, 600);

    ctx.fillStyle = "#444";
    ctx.fillRect(40, 0, 320, 600);

    ctx.strokeStyle = "white";
    ctx.setLineDash([25, 20]);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(150, 0);
    ctx.lineTo(150, 600);
    ctx.moveTo(250, 0);
    ctx.lineTo(250, 600);
    ctx.stroke();
    ctx.setLineDash([]);

    obstaculos.forEach(o => {
      ctx.font = "35px Arial";
      ctx.fillText("🚧", o.x - 18, o.y);
    });

    ctx.font = "45px Arial";
    ctx.fillText("🏍️", faixas[faixa] - 22, motoY);

    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Pontos: " + pontos, 10, 30);
    ctx.fillText("Vidas: " + vidas, 280, 30);
  }

  function criarObstaculo() {
    const f = Math.floor(Math.random() * 3);
    obstaculos.push({ x: faixas[f], y: -20, faixa: f });
  }

  function mover() {
    if (!rodando || pergunta) return;

    obstaculos.forEach(o => {
      o.y += velocidade;

      if (o.faixa === faixa &&
          o.y > motoY - 50 &&
          o.y < motoY + 10) {
        vidas--;
        o.y = 700;
      }
    });

    obstaculos = obstaculos.filter(o => o.y < 650);

    if (vidas <= 0) {
      rodando = false;
      alert("Fim de jogo! Você fez " + pontos + " pontos!");
      return;
    }

    desenhar();
    requestAnimationFrame(mover);
  }

  function desafio() {
    pergunta = true;
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    const resposta = Number(prompt("Desafio de Matemática!\nQuanto é " + a + " + " + b + "?"));

    if (resposta === a + b) {
      pontos += 50;
      alert("Parabéns! +50 pontos!");
    } else {
      vidas--;
      alert("Resposta incorreta! A resposta era " + (a + b));
    }

    pergunta = false;
    if (vidas <= 0) {
      rodando = false;
      alert("Fim de jogo! Pontos: " + pontos);
    } else {
      mover();
    }
  }

  document.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" && faixa > 0) faixa--;
    if (e.key === "ArrowRight" && faixa < 2) faixa++;
    desenhar();
  });

  const esquerda = document.createElement("button");
  esquerda.textContent = "⬅️";
  esquerda.onclick = () => {
    if (faixa > 0) faixa--;
    desenhar();
  };

  const direita = document.createElement("button");
  direita.textContent = "➡️";
  direita.onclick = () => {
    if (faixa < 2) faixa++;
    desenhar();
  };

  document.body.append(esquerda, direita);

  const iniciar = document.createElement("button");
  iniciar.textContent = "🏁 COMEÇAR CORRIDA";
  iniciar.onclick = () => {
    if (rodando) return;
    rodando = true;
    mover();
    setInterval(() => {
      if (rodando && !pergunta) criarObstaculo();
    }, 1300);
    setInterval(() => {
      if (rodando && !pergunta) desafio();
    }, 12000);
  };

  document.body.appendChild(iniciar);
  desenhar();
})();
