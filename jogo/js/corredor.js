// O corredor da escola: o aluno anda com as setas (ou toque/clique) até a
// porta de uma sala e entra. O armário fica perto da entrada e o auditório,
// onde acontece a formatura, no fim do corredor.

import * as E from "./estado.js";
import { desenharAvatar, desenharBroche } from "./avatar.js";
import { esc } from "./texto.js";
import { iconeEstrela, iconeCadeado, barraXp, abrirModal, ir } from "./ui.js";

const T = 48; // tamanho do ladrilho
const PAREDE = 4; // linhas de parede no alto
const LINHAS = 4; // linhas de piso
const COLUNAS = 48;
const LARGURA = COLUNAS * T;
const ALTURA = (PAREDE + LINHAS) * T + 16;
const PASSO_MS = 120;

const colPorta = (i) => 5 + i * 4;
const COL_ARMARIO = [2, 3];
const COL_AUDITORIO = [45, 46];

const DECORACOES = ["cartaz", "bebedouro", "janela", "armarios", "mural", "cartaz", "janela", "armarios", "cartaz", "bebedouro"];
const CARTAZES = [
  ["print(\"oi\")", "#F3D36B"],
  ["= guarda\n== compara", "#F49AA8"],
  ["# comente\nseu código", "#9FD3C7"],
  ["4 espaços\nde recuo", "#B8C7F2"],
];

export function telaCorredor(app) {
  const aluno = E.obter().aluno;
  const salas = E.salas();
  const nivel = E.nivelAtual();
  const pendente = E.atividadePendente();
  const proxSala = pendente?.sala.id ?? null;

  // Posição inicial: na porta da última sala visitada, ou na entrada.
  const ultima = E.obter().ultimaSala;
  const pos = ultima ? { x: colPorta(ultima - 1), y: PAREDE } : { x: 1, y: PAREDE + 2 };
  let andandoAte = null;
  let ultimoPasso = 0;
  let timerCaminho = null;
  let timerToque = null;

  app.innerHTML = `
  <main class="tela tela-corredor">
    <header class="hud">
      <a class="hud-aluno" href="#/armario" aria-label="Abrir o armário de ${esc(aluno.nome)}">
        <span class="hud-avatar">${desenharAvatar(aluno, { broches: E.broches() })}</span>
        <span class="hud-nome"><strong>${esc(aluno.nome)}</strong><span>Nível ${nivel.nivel}: ${esc(nivel.titulo)}</span></span>
      </a>
      <div class="hud-xp">${barraXp()}</div>
      <ul class="hud-contadores">
        <li title="Estrelas">${iconeEstrela(true)} <span>${E.totalEstrelas()} de ${E.maxEstrelas()}<span class="so-leitor"> estrelas</span></span></li>
        <li title="Broches">${broche()} <span>${E.broches().length} de ${salas.length}<span class="so-leitor"> broches</span></span></li>
      </ul>
      <a class="botao secundario" href="#/armario">Armário</a>
    </header>

    <h1 class="so-leitor" tabindex="-1">Corredor da escola</h1>

    <div class="corredor" tabindex="0" role="region" data-foco
      aria-label="Corredor da escola. Use as setas para andar e Enter para entrar numa sala."
      aria-describedby="aviso-corredor">
      <div class="mundo" style="width:${LARGURA}px;height:${ALTURA}px">
        ${cenario(salas, proxSala, aluno)}
        <div class="balao" hidden></div>
        <div class="jogador">
          <span class="sombra"></span>
          ${desenharAvatar(aluno, { broches: E.broches() })}
        </div>
      </div>
    </div>
    <div class="corredor-rodape">
      <p class="aviso-corredor" id="aviso-corredor" aria-live="polite"></p>
      <div class="dpad" aria-label="Controles de toque">
        <button class="botao icone" data-dir="esq" aria-label="Andar para a esquerda"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
        <button class="botao icone" data-dir="cima" aria-label="Andar para cima"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button>
        <button class="botao icone" data-dir="baixo" aria-label="Andar para baixo"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
        <button class="botao icone" data-dir="dir" aria-label="Andar para a direita"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
        <button class="botao primario" id="usar">Entrar</button>
      </div>
    </div>

    <div class="mural-grid">
      ${
        pendente
          ? `<a class="continuar" href="#/sala/${pendente.sala.id}/${pendente.ex.id}">
               <span class="continuar-rotulo">Continuar de onde parou</span>
               <span class="continuar-titulo">${esc(pendente.ex.titulo)}</span>
               <span class="continuar-onde">Sala ${pendente.sala.id}, ${esc(pendente.sala.nome)}</span>
             </a>`
          : `<div class="continuar feito">
               <span class="continuar-rotulo">Todas as salas concluídas</span>
               <span class="continuar-titulo">Vá até o auditório, no fim do corredor, para a sua formatura.</span>
             </div>`
      }
      <section class="grade" aria-labelledby="titulo-grade">
        <h2 id="titulo-grade">Grade de aulas</h2>
        <ol class="grade-lista">
          ${salas.map((s) => linhaGrade(s)).join("")}
        </ol>
      </section>
    </div>
  </main>`;

  const $ = (s) => app.querySelector(s);
  const viewport = $(".corredor");
  const mundo = $(".mundo");
  const jogador = $(".jogador");
  const balao = $(".balao");
  const aviso = $("#aviso-corredor");

  // ---------------------------------------------------------- interações
  function alvoEm(x, y) {
    if (y !== PAREDE) return null;
    const i = salas.findIndex((_, k) => colPorta(k) === x);
    if (i !== -1) return { tipo: "sala", sala: salas[i] };
    if (COL_ARMARIO.includes(x)) return { tipo: "armario" };
    if (COL_AUDITORIO.includes(x)) return { tipo: "auditorio" };
    return null;
  }

  function descrever(alvo) {
    if (!alvo) return { balao: "", aviso: "" };
    if (alvo.tipo === "armario")
      return { balao: "Armário ↑", aviso: "Seu armário. Aperte seta para cima ou Enter para trocar a aparência e ver os broches." };
    if (alvo.tipo === "auditorio")
      return E.formado()
        ? { balao: "Formatura ↑", aviso: "Auditório. Aperte seta para cima ou Enter para a sua formatura." }
        : { balao: "Fechado", aviso: "Auditório. Ele abre para a formatura quando você concluir as 10 salas." };
    const s = alvo.sala;
    if (!E.salaLiberada(s.id))
      return { balao: "Trancada", aviso: `Sala ${s.id}, ${s.nome}: trancada. Conclua o projeto da Sala ${s.id - 1} para abrir.` };
    return {
      balao: "Entrar ↑",
      aviso: `Sala ${s.id}, ${s.nome}, com ${s.professor.nome}. Aperte seta para cima ou Enter para entrar.`,
    };
  }

  function usar(alvo = alvoEm(pos.x, pos.y)) {
    if (!alvo) return;
    if (alvo.tipo === "armario") return ir("/armario");
    if (alvo.tipo === "auditorio") {
      if (E.formado()) return formatura();
      return negar();
    }
    if (!E.salaLiberada(alvo.sala.id)) return negar();
    E.marcarUltimaSala(alvo.sala.id);
    jogador.classList.add("entrando");
    setTimeout(() => ir(`/sala/${alvo.sala.id}`), 220);
  }

  function negar() {
    jogador.classList.remove("negado");
    void jogador.offsetWidth;
    jogador.classList.add("negado");
  }

  // ------------------------------------------------------------- movimento
  function desenharPosicao(instantaneo = false) {
    const px = pos.x * T + T / 2 - 27;
    const py = pos.y * T + T - 74;
    jogador.style.transition = instantaneo ? "none" : "";
    jogador.style.transform = `translate(${px}px, ${py}px)`;
    jogador.style.zIndex = String(10 + pos.y);

    const largura = viewport.clientWidth;
    const cam = Math.max(0, Math.min(LARGURA - largura, pos.x * T + T / 2 - largura / 2));
    mundo.style.transition = instantaneo ? "none" : "";
    mundo.style.transform = `translateX(${-cam}px)`;

    const alvo = alvoEm(pos.x, pos.y);
    const d = descrever(alvo);
    if (alvo) {
      const cx = alvo.tipo === "sala" ? colPorta(alvo.sala.id - 1) * T + T / 2 : alvo.tipo === "armario" ? 3 * T : 46 * T;
      balao.style.top = `${PAREDE * T - 70}px`;
      balao.hidden = false;
      balao.textContent = d.balao;
      balao.style.left = `${cx}px`;
      balao.classList.toggle("trancado", d.balao === "Trancada" || d.balao === "Fechado");
    } else balao.hidden = true;
    if (aviso.textContent !== d.aviso) aviso.textContent = d.aviso;
    usarBotao.disabled = !alvo;
    usarBotao.textContent = alvo?.tipo === "armario" ? "Abrir" : "Entrar";
  }

  function mover(dx, dy) {
    const agora = performance.now();
    if (agora - ultimoPasso < PASSO_MS - 10) return;
    ultimoPasso = agora;
    if (dy === -1 && pos.y === PAREDE) {
      usar();
      return;
    }
    const nx = Math.max(0, Math.min(COLUNAS - 1, pos.x + dx));
    const ny = Math.max(PAREDE, Math.min(PAREDE + LINHAS - 1, pos.y + dy));
    if (nx === pos.x && ny === pos.y) return;
    pos.x = nx;
    pos.y = ny;
    jogador.classList.toggle("virado", dx < 0 ? true : dx > 0 ? false : jogador.classList.contains("virado"));
    jogador.classList.add("andando");
    clearTimeout(jogador._parar);
    jogador._parar = setTimeout(() => jogador.classList.remove("andando"), 180);
    desenharPosicao();
  }

  function caminharAte(x, y, depois) {
    clearInterval(timerCaminho);
    andandoAte = { x, y, depois };
    timerCaminho = setInterval(() => {
      if (!andandoAte) return clearInterval(timerCaminho);
      const { x: ax, y: ay } = andandoAte;
      if (pos.x !== ax) mover(Math.sign(ax - pos.x), 0);
      else if (pos.y !== ay) mover(0, Math.sign(ay - pos.y));
      else {
        clearInterval(timerCaminho);
        const fn = andandoAte.depois;
        andandoAte = null;
        fn?.();
      }
    }, PASSO_MS);
  }

  function pararCaminho() {
    andandoAte = null;
    clearInterval(timerCaminho);
  }

  const DIRECOES = {
    ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
    a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
    A: [-1, 0], D: [1, 0], W: [0, -1], S: [0, 1],
  };

  function teclas(e) {
    if (document.querySelector("dialog[open]")) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const alvo = e.target;
    // Anda quando o foco está no corredor (ou em lugar nenhum); nos links da
    // grade, as setas continuam rolando a página normalmente.
    const naTela = alvo === viewport || alvo === document.body || alvo.matches?.("h1");
    const dir = DIRECOES[e.key];
    if (dir && (naTela || alvo.closest?.(".dpad"))) {
      e.preventDefault();
      pararCaminho();
      mover(...dir);
      return;
    }
    if ((e.key === "Enter" || e.key === " ") && naTela) {
      e.preventDefault();
      usar();
    }
  }
  document.addEventListener("keydown", teclas);

  // Clique ou toque no mapa: anda até lá (e entra, se for uma porta).
  mundo.addEventListener("click", (e) => {
    const r = mundo.getBoundingClientRect();
    const wx = e.clientX - r.left;
    const wy = e.clientY - r.top;
    const tx = Math.floor(wx / T);
    const ty = Math.floor(wy / T);
    viewport.focus({ preventScroll: true });
    if (ty < PAREDE) {
      const porta = salas.findIndex((_, k) => Math.abs(wx - (colPorta(k) * T + T / 2)) < 36);
      if (porta !== -1) return caminharAte(colPorta(porta), PAREDE, () => usar());
      if (COL_ARMARIO.includes(tx)) return caminharAte(tx, PAREDE, () => usar());
      if (COL_AUDITORIO.includes(tx)) return caminharAte(tx, PAREDE, () => usar());
      return caminharAte(tx, PAREDE);
    }
    caminharAte(Math.min(COLUNAS - 1, tx), Math.min(PAREDE + LINHAS - 1, ty));
  });

  // Controles de toque: segurar repete o passo.
  const usarBotao = $("#usar");
  const VETOR = { esq: [-1, 0], dir: [1, 0], cima: [0, -1], baixo: [0, 1] };
  app.querySelectorAll("[data-dir]").forEach((b) => {
    const [dx, dy] = VETOR[b.dataset.dir];
    const parar = () => clearInterval(timerToque);
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      pararCaminho();
      mover(dx, dy);
      clearInterval(timerToque);
      timerToque = setInterval(() => mover(dx, dy), PASSO_MS + 20);
    });
    b.addEventListener("pointerup", parar);
    b.addEventListener("pointerleave", parar);
    b.addEventListener("pointercancel", parar);
    b.addEventListener("click", (e) => {
      // Teclado (Enter/Espaço no botão) não dispara pointerdown.
      if (e.detail === 0) mover(dx, dy);
    });
  });
  usarBotao.addEventListener("click", () => usar());

  // ------------------------------------------------------------- formatura
  function formatura() {
    const n = E.nivelAtual();
    abrirModal(
      `<form method="dialog" class="modal-corpo certificado">
        <div class="certificado-avatar">${desenharAvatar(aluno, { broches: E.broches(), classe: "comemora" })}</div>
        <p class="certificado-escola">Escola Código</p>
        <h2>Certificado de conclusão</h2>
        <p>Certificamos que <strong>${esc(aluno.nome)}</strong> concluiu as ${salas.length} salas do curso de Python, do primeiro <code>print</code> aos dicionários, com ${E.totalEstrelas()} de ${E.maxEstrelas()} estrelas.</p>
        <p class="certificado-titulo">Nível ${n.nivel}: ${esc(n.titulo)}</p>
        <ul class="certificado-broches">${salas.map((s) => `<li title="${esc(s.nome)}">${desenharBroche(s, true)}</li>`).join("")}</ul>
        <div class="modal-acoes"><button class="botao primario" value="ok" autofocus>Fechar</button></div>
      </form>`,
      { classe: "modal-formatura" }
    );
  }

  const aoRedimensionar = () => desenharPosicao(true);
  window.addEventListener("resize", aoRedimensionar);
  desenharPosicao(true);
  requestAnimationFrame(() => {
    jogador.style.transition = "";
    mundo.style.transition = "";
  });

  return () => {
    pararCaminho();
    clearInterval(timerToque);
    document.removeEventListener("keydown", teclas);
    window.removeEventListener("resize", aoRedimensionar);
  };
}

// ------------------------------------------------------------------ desenho
function broche() {
  return `<svg class="mini-broche" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"/></svg>`;
}

function linhaGrade(s) {
  const livre = E.salaLiberada(s.id);
  const feita = E.salaConcluida(s.id);
  const lista = E.atividadesDa(s);
  const feitos = lista.filter((e) => E.exConcluido(e.id)).length;
  const conteudo = `
    <span class="grade-num" style="--cor:${s.cor}">${s.id}</span>
    <span class="grade-texto">
      <span class="grade-nome">${esc(s.nome)}</span>
      <span class="grade-resumo">${esc(s.resumo)}, com ${esc(s.professor.nome)}</span>
    </span>
    <span class="grade-estado">${
      !livre
        ? `${iconeCadeado()} Trancada`
        : feita
          ? `${iconeEstrela(true)} ${E.estrelasDaSala(s)} de ${lista.length * 3}`
          : `${feitos} de ${lista.length} feitas`
    }</span>`;
  return `<li>${
    livre
      ? `<a class="grade-item${feita ? " feita" : ""}" href="#/sala/${s.id}">${conteudo}</a>`
      : `<div class="grade-item trancada" aria-disabled="true">${conteudo}</div>`
  }</li>`;
}

function texto(x, y, conteudo, classe, ancora = "middle") {
  return `<text x="${x}" y="${y}" text-anchor="${ancora}" class="${classe}">${esc(conteudo)}</text>`;
}

function porta(sala, i, proxSala) {
  const cx = colPorta(i) * T + T / 2;
  const livre = E.salaLiberada(sala.id);
  const feita = E.salaConcluida(sala.id);
  const cor = livre ? sala.cor : "#9AA19B";
  const topo = PAREDE * T;
  return `<g class="porta ${livre ? "" : "trancada"}" data-sala="${sala.id}">
    <rect x="${cx - 36}" y="${topo - 98}" width="72" height="98" rx="3" fill="#E9ECE6" class="contorno"/>
    <rect x="${cx - 29}" y="${topo - 91}" width="58" height="91" fill="${cor}" class="contorno"/>
    <rect x="${cx - 18}" y="${topo - 80}" width="36" height="28" rx="2" fill="${livre ? "#CFE4EE" : "#B8BEB9"}" class="contorno"/>
    ${livre ? "" : `<g transform="translate(${cx - 8} ${topo - 75})" class="porta-cadeado"><rect x="1" y="7" width="14" height="11" rx="2"/><path d="M4 7V4.5a4 4 0 0 1 8 0V7" fill="none" stroke-width="2.4"/></g>`}
    <circle cx="${cx + 19}" cy="${topo - 42}" r="3.5" fill="#F2F5EC" class="contorno"/>
    <g class="placa">
      <rect x="${cx - 74}" y="${topo - 158}" width="148" height="38" rx="4" fill="#F2F5EC" class="contorno"/>
      <rect x="${cx - 74}" y="${topo - 158}" width="8" height="38" fill="${cor}"/>
      ${texto(cx - 58, topo - 142, `Sala ${sala.id}`, "placa-num", "start")}
      ${texto(cx - 58, topo - 127, sala.nome, "placa-nome", "start")}
      ${
        feita
          ? `<g transform="translate(${cx + 72} ${topo - 156})"><circle r="10" fill="${sala.cor}" class="contorno"/><path d="M-4.5 0 L-1 3.5 L5 -3.5" fill="none" stroke="#1D2433" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`
          : ""
      }
    </g>
    ${proxSala === sala.id ? `<path class="seta-proxima" d="M${cx - 9} ${topo - 114} l9 9 l9 -9" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
  </g>`;
}

function decoracao(tipo, cx, k) {
  const topo = PAREDE * T;
  switch (tipo) {
    case "cartaz": {
      const [frase, cor] = CARTAZES[k % CARTAZES.length];
      const linhas = frase.split("\n");
      return `<g class="decoracao" transform="rotate(${k % 2 ? 2 : -2} ${cx} ${topo - 70})">
        <rect x="${cx - 36}" y="${topo - 104}" width="72" height="58" fill="${cor}" class="contorno"/>
        <circle cx="${cx}" cy="${topo - 99}" r="2.6" fill="#D9534F"/>
        ${linhas.map((l, j) => texto(cx, topo - 80 + j * 14 - (linhas.length - 1) * 5, l, "cartaz-texto")).join("")}
      </g>`;
    }
    case "bebedouro":
      return `<g class="decoracao">
        <rect x="${cx - 20}" y="${topo - 62}" width="40" height="62" rx="4" fill="#B9C2C9" class="contorno"/>
        <rect x="${cx - 14}" y="${topo - 56}" width="28" height="12" rx="3" fill="#8D98A1"/>
        <path d="M${cx + 2} ${topo - 50} q6 -10 10 -2" fill="none" stroke="#5DA9E9" stroke-width="2.4" stroke-linecap="round"/>
      </g>`;
    case "janela":
      return `<g class="decoracao">
        <rect x="${cx - 30}" y="${topo - 112}" width="60" height="56" rx="3" fill="#BFE0F2" class="contorno"/>
        <path d="M${cx} ${topo - 112} v56 M${cx - 30} ${topo - 84} h60" stroke="#1D2433" stroke-width="2.4"/>
        <circle cx="${cx - 16}" cy="${topo - 99}" r="5" fill="#F6D365"/>
        <path d="M${cx + 5} ${topo - 66} q7 -12 16 -3 q5 -2 7 3z" fill="#fff" opacity=".9"/>
      </g>`;
    case "armarios":
      return `<g class="decoracao">${[-1, 0, 1]
        .map(
          (d) => `<rect x="${cx + d * 24 - 12}" y="${topo - 96}" width="24" height="96" fill="#5C7A99" class="contorno"/>
          ${[0, 1, 2].map((v) => `<rect x="${cx + d * 24 - 6}" y="${topo - 88 + v * 5}" width="12" height="2" fill="#2E405A"/>`).join("")}
          <rect x="${cx + d * 24 + 4}" y="${topo - 54}" width="3" height="10" rx="1" fill="#2E405A"/>`
        )
        .join("")}</g>`;
    case "mural":
      return `<g class="decoracao">
        <rect x="${cx - 44}" y="${topo - 112}" width="88" height="62" rx="3" fill="#C99A63" class="contorno"/>
        <rect x="${cx - 36}" y="${topo - 104}" width="30" height="22" fill="#F2F5EC" transform="rotate(-4 ${cx - 21} ${topo - 93})"/>
        <rect x="${cx + 2}" y="${topo - 106}" width="32" height="26" fill="#F3D36B" transform="rotate(3 ${cx + 18} ${topo - 93})"/>
        <rect x="${cx - 20}" y="${topo - 78}" width="40" height="22" fill="#9FD3C7"/>
        ${texto(cx, topo - 63, "Feira de ciências", "mural-texto")}
      </g>`;
    default:
      return "";
  }
}

function cenario(salas, proxSala, aluno) {
  const topo = PAREDE * T;
  const fundoPiso = topo + LINHAS * T;
  const portas = salas.map((s, i) => porta(s, i, proxSala)).join("");
  const decor = salas.map((_, i) => decoracao(DECORACOES[i], (colPorta(i) + 2) * T + T / 2, i)).join("");
  const armario = (() => {
    const x = COL_ARMARIO[0] * T + 8;
    const w = COL_ARMARIO.length * T - 16;
    const nome = aluno.nome.length > 9 ? aluno.nome.slice(0, 8) + "…" : aluno.nome;
    return `<g class="meu-armario">
      <rect x="${x}" y="${topo - 112}" width="${w}" height="112" fill="#E4572E" class="contorno"/>
      <path d="M${x + w / 2} ${topo - 112} v112" stroke="#1D2433" stroke-width="2"/>
      ${[0, 1, 2].map((v) => `<rect x="${x + 10}" y="${topo - 102 + v * 6}" width="${w / 2 - 20}" height="2.5" fill="rgba(29,36,51,.45)"/><rect x="${x + w / 2 + 10}" y="${topo - 102 + v * 6}" width="${w / 2 - 20}" height="2.5" fill="rgba(29,36,51,.45)"/>`).join("")}
      <rect x="${x + 8}" y="${topo - 76}" width="${w - 16}" height="18" rx="2" fill="#F2F5EC" class="contorno"/>
      ${texto(x + w / 2, topo - 63, nome, "etiqueta")}
      <rect x="${x + w / 2 - 9}" y="${topo - 46}" width="4" height="14" rx="1" fill="rgba(29,36,51,.6)"/>
      <rect x="${x + w / 2 + 5}" y="${topo - 46}" width="4" height="14" rx="1" fill="rgba(29,36,51,.6)"/>
    </g>`;
  })();
  const auditorio = (() => {
    const cx = (COL_AUDITORIO[0] + 1) * T;
    const aberto = E.formado();
    return `<g class="auditorio">
      <rect x="${cx - 64}" y="${topo - 112}" width="128" height="112" rx="4" fill="#E9ECE6" class="contorno"/>
      <rect x="${cx - 56}" y="${topo - 104}" width="54" height="104" fill="${aberto ? "#8F2D56" : "#7C5A4A"}" class="contorno"/>
      <rect x="${cx + 2}" y="${topo - 104}" width="54" height="104" fill="${aberto ? "#8F2D56" : "#7C5A4A"}" class="contorno"/>
      <circle cx="${cx - 9}" cy="${topo - 48}" r="3.2" fill="#F3D36B"/><circle cx="${cx + 9}" cy="${topo - 48}" r="3.2" fill="#F3D36B"/>
      <rect x="${cx - 70}" y="${topo - 152}" width="140" height="30" rx="4" fill="#1E3D33" class="contorno"/>
      ${texto(cx, topo - 132, "Auditório", "placa-auditorio")}
    </g>`;
  })();

  return `<svg class="cenario" width="${LARGURA}" height="${ALTURA}" viewBox="0 0 ${LARGURA} ${ALTURA}" aria-hidden="true">
    <defs>
      <pattern id="granilite" width="96" height="96" patternUnits="userSpaceOnUse">
        <rect width="96" height="96" fill="#CDD0C9"/>
        <circle cx="12" cy="18" r="1.6" fill="#9EA39B"/><circle cx="40" cy="8" r="1.2" fill="#E9EBE5"/>
        <circle cx="70" cy="30" r="1.8" fill="#A9AEA5"/><circle cx="22" cy="60" r="1.3" fill="#EEF0EA"/>
        <circle cx="58" cy="74" r="1.5" fill="#9EA39B"/><circle cx="86" cy="64" r="1.1" fill="#7F857C"/>
        <circle cx="34" cy="88" r="1.4" fill="#B5BAB1"/><circle cx="80" cy="90" r="1.2" fill="#E9EBE5"/>
        <path d="M0 0 H96 M0 48 H96 M0 0 V96 M48 0 V96" stroke="#B9BDB5" stroke-width="2"/>
      </pattern>
    </defs>
    <rect width="${LARGURA}" height="${topo}" fill="#DDE6E0"/>
    <rect y="${topo - 56}" width="${LARGURA}" height="56" fill="#2F6B52"/>
    <rect y="${topo - 60}" width="${LARGURA}" height="6" fill="#24533F"/>
    <rect y="${topo}" width="${LARGURA}" height="${LINHAS * T}" fill="url(#granilite)"/>
    <rect y="${topo}" width="${LARGURA}" height="6" fill="rgba(29,36,51,.12)"/>
    <rect y="${fundoPiso}" width="${LARGURA}" height="16" fill="#2F6B52"/>
    <rect y="${fundoPiso}" width="${LARGURA}" height="3" fill="#24533F"/>
    <g class="entrada">
      <rect x="6" y="${topo - 112}" width="78" height="112" fill="#E9ECE6" class="contorno"/>
      <rect x="12" y="${topo - 106}" width="32" height="106" fill="#CFE4EE" class="contorno"/>
      <rect x="46" y="${topo - 106}" width="32" height="106" fill="#CFE4EE" class="contorno"/>
      ${texto(45, topo - 122, "Entrada", "placa-entrada")}
    </g>
    ${armario}
    ${decor}
    ${portas}
    ${auditorio}
  </svg>`;
}
