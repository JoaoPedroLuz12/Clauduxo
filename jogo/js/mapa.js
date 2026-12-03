// Desenha o mapa da fase em SVG e anima o robô quadro a quadro.

import { desenharRobo } from "./robo.js";

const T = 56; // tamanho de cada casa em pixels do SVG
const ROTACAO = [-90, 0, 90, 180];

function casa(x, y, conteudo, classe = "") {
  return `<g class="${classe}" transform="translate(${x * T} ${y * T})">${conteudo}</g>`;
}

function piso(x, y) {
  const r = `<circle r="1.6" fill="var(--rebite)"/>`;
  return casa(
    x,
    y,
    `<rect x="1" y="1" width="${T - 2}" height="${T - 2}" rx="3" fill="var(--piso)"/>
     <g transform="translate(6 6)">${r}</g><g transform="translate(${T - 6} 6)">${r}</g>
     <g transform="translate(6 ${T - 6})">${r}</g><g transform="translate(${T - 6} ${T - 6})">${r}</g>`
  );
}

function parede(x, y) {
  return casa(x, y, `<rect width="${T}" height="${T}" fill="url(#hachura)"/>`);
}

function saida(x, y) {
  return casa(
    x,
    y,
    `<circle cx="${T / 2}" cy="${T / 2}" r="${T / 2 - 6}" fill="var(--laranja)" stroke="var(--tinta)" stroke-width="2.5"/>
     <circle cx="${T / 2}" cy="${T / 2}" r="${T / 2 - 14}" fill="none" stroke="var(--tinta)" stroke-width="2" stroke-dasharray="4 4"/>
     <text x="${T / 2}" y="${T / 2 + 6}" text-anchor="middle" class="rotulo-saida">S</text>`,
    "saida"
  );
}

function bateria(x, y) {
  return casa(
    x,
    y,
    `<g transform="translate(${T / 2 - 9} ${T / 2 - 15})">
       <rect x="5" y="0" width="8" height="4" rx="1" fill="var(--tinta)"/>
       <rect x="0" y="3" width="18" height="27" rx="3" fill="var(--amarelo)" stroke="var(--tinta)" stroke-width="2.5"/>
       <path d="M10 8 l-5 9 h5 l-2 8 l6 -10 h-5 z" fill="var(--tinta)"/>
     </g>`,
    "bateria"
  );
}

function porta(x, y) {
  return casa(
    x,
    y,
    `<defs><pattern id="listras-${x}-${y}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
       <rect width="6" height="12" fill="var(--amarelo)"/><rect x="6" width="6" height="12" fill="var(--tinta)"/></pattern></defs>
     <rect x="2" y="2" width="${T - 4}" height="${T - 4}" rx="3" fill="url(#listras-${x}-${y})" stroke="var(--tinta)" stroke-width="2.5"/>
     <rect x="${T / 2 - 12}" y="${T / 2 - 9}" width="24" height="18" rx="3" fill="var(--tela)" stroke="var(--tinta)" stroke-width="2"/>
     <circle cx="${T / 2}" cy="${T / 2}" r="3.5" class="luz-porta" fill="#FF5A1F"/>`,
    "porta"
  );
}

function marcador(x, y, letra) {
  return casa(
    x,
    y,
    `<circle cx="${T / 2}" cy="${T / 2}" r="14" fill="none" stroke="var(--azul)" stroke-width="2.5" stroke-dasharray="3 3"/>
     <text x="${T / 2}" y="${T / 2 + 6}" text-anchor="middle" class="rotulo-marcador">${letra.toUpperCase()}</text>`
  );
}

/**
 * @param {HTMLElement} alvo
 * @param {object} cenario {mapa, painel}
 * @param {object} robo configuração visual
 * @param {string[]} modulos módulos instalados (para desenhar o robô)
 */
export function criarMapa(alvo, cenario, robo, modulos) {
  const linhas = cenario.mapa;
  const alt = linhas.length;
  const larg = Math.max(...linhas.map((l) => l.length));
  let fundo = "";
  let itens = "";
  let inicio = [0, 0, 1];
  const baterias = new Map();
  const portas = new Map();

  for (let y = 0; y < alt; y++) {
    for (let x = 0; x < larg; x++) {
      const c = linhas[y][x] ?? "#";
      if (c === "#") {
        fundo += parede(x, y);
        continue;
      }
      fundo += piso(x, y);
      if (c === "S") fundo += saida(x, y);
      else if (/[a-d]/.test(c)) fundo += marcador(x, y, c);
      else if (c === "B") baterias.set(`${x},${y}`, bateria(x, y));
      else if (c === "D") portas.set(`${x},${y}`, porta(x, y));
      else if ("^>v<".includes(c)) inicio = [x, y, "^>v<".indexOf(c)];
    }
  }
  for (const [k, svg] of baterias) itens += svg.replace('class="bateria"', `class="bateria" data-pos="${k}"`);
  for (const [k, svg] of portas) itens += svg.replace('class="porta"', `class="porta" data-pos="${k}"`);

  const painel =
    cenario.painel !== undefined && cenario.painel !== null
      ? `<div class="mapa-painel" title="Número no painel da sala">Painel: <strong>${cenario.painel}</strong></div>`
      : "";

  alvo.innerHTML = `
    <div class="mapa-moldura">
      ${painel}
      <svg class="mapa" viewBox="0 0 ${larg * T} ${alt * T}" role="img" aria-label="Mapa da fase">
        <defs><pattern id="hachura" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="12" height="12" fill="var(--casco)"/><rect width="4" height="12" fill="var(--casco-linha)"/></pattern></defs>
        ${fundo}
        <g class="itens">${itens}</g>
        <g class="ator" style="transform: translate(${inicio[0] * T}px, ${inicio[1] * T}px)">
          <g class="ator-efeito">
            <g class="seta" style="transform: rotate(${ROTACAO[inicio[2]]}deg)">
              <path d="M${T / 2 + 20} ${T / 2 - 7} l9 7 l-9 7 z" fill="var(--laranja)" stroke="var(--tinta)" stroke-width="2" stroke-linejoin="round"/>
            </g>
            <g transform="translate(5 3) scale(${(T - 10) / 120})">${desenharRobo(robo, { modulos })}</g>
          </g>
        </g>
      </svg>
    </div>`;

  const ator = alvo.querySelector(".ator");
  const efeito = alvo.querySelector(".ator-efeito");
  const seta = alvo.querySelector(".seta");
  let rotacaoAtual = ROTACAO[inicio[2]];

  function aplicarRotacao(d) {
    // Gira pelo caminho mais curto, para a seta não dar a volta inteira.
    let alvoGraus = ROTACAO[d];
    while (alvoGraus - rotacaoAtual > 180) alvoGraus -= 360;
    while (alvoGraus - rotacaoAtual < -180) alvoGraus += 360;
    rotacaoAtual = alvoGraus;
    seta.style.transform = `rotate(${rotacaoAtual}deg)`;
  }

  function efeitoUnico(classe) {
    efeito.classList.remove("bateu", "pegou", "sensor", "negado", "abriu");
    void efeito.getBoundingClientRect();
    if (classe) efeito.classList.add(classe);
  }

  return {
    mostrar(frame, { duracao = 250 } = {}) {
      const [x, y, d] = frame.r;
      alvo.style.setProperty("--duracao", `${duracao}ms`);
      ator.style.transform = `translate(${x * T}px, ${y * T}px)`;
      aplicarRotacao(d);
      const bs = new Set(frame.b.map((p) => p.join(",")));
      alvo.querySelectorAll(".bateria").forEach((el) => el.classList.toggle("coletada", !bs.has(el.dataset.pos)));
      const ps = new Set(frame.p.map((p) => p.join(",")));
      alvo.querySelectorAll(".porta").forEach((el) => el.classList.toggle("aberta", !ps.has(el.dataset.pos)));
      const mapaEfeito = { bateu: "bateu", pegar: "pegou", sensor: "sensor", negado: "negado", abrir: "abriu" };
      efeitoUnico(mapaEfeito[frame.e] || null);
    },
  };
}
