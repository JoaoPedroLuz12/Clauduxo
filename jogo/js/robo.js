// Catálogo de peças do robô e o desenho dele em SVG.
// Cada peça tem o nível do jogador em que ela é desbloqueada.

export const PECAS = {
  chassi: [
    { id: "quadrado", nome: "Quadrado", nivel: 1 },
    { id: "arredondado", nome: "Arredondado", nivel: 1 },
    { id: "capsula", nome: "Cápsula", nivel: 1 },
    { id: "hexagonal", nome: "Hexagonal", nivel: 3 },
    { id: "tanque", nome: "Tanque", nivel: 5 },
    { id: "orbe", nome: "Orbe", nivel: 7 },
  ],
  visor: [
    { id: "olhos", nome: "Dois olhos", nivel: 1 },
    { id: "faixa", nome: "Faixa", nivel: 1 },
    { id: "ciclope", nome: "Ciclope", nivel: 2 },
    { id: "feliz", nome: "Sorridente", nivel: 3 },
    { id: "oculos", nome: "Óculos", nivel: 4 },
    { id: "estrelas", nome: "Estrelas", nivel: 6 },
  ],
  antena: [
    { id: "nenhuma", nome: "Nenhuma", nivel: 1 },
    { id: "simples", nome: "Simples", nivel: 1 },
    { id: "dupla", nome: "Dupla", nivel: 2 },
    { id: "parabolica", nome: "Parabólica", nivel: 4 },
    { id: "helice", nome: "Hélice", nivel: 6 },
    { id: "coroa", nome: "Coroa", nivel: 8 },
  ],
  cor: [
    { id: "laranja", nome: "Laranja", hex: "#FF5A1F", nivel: 1 },
    { id: "azul", nome: "Azul", hex: "#2E6BD6", nivel: 1 },
    { id: "verde", nome: "Verde", hex: "#2FA36B", nivel: 1 },
    { id: "amarelo", nome: "Amarelo", hex: "#F2C230", nivel: 1 },
    { id: "branco", nome: "Branco", hex: "#F4F5F2", nivel: 1 },
    { id: "grafite", nome: "Grafite", hex: "#3A4150", nivel: 1 },
    { id: "roxo", nome: "Roxo", hex: "#7A4FD0", nivel: 2 },
    { id: "rosa", nome: "Rosa", hex: "#E0457B", nivel: 3 },
    { id: "dourado", nome: "Dourado", hex: "#C9A227", nivel: 5 },
    { id: "cromado", nome: "Cromado", hex: "#AEB8C2", nivel: 7 },
  ],
};

export const CATEGORIAS = [
  { id: "chassi", nome: "Chassi", lista: "chassi" },
  { id: "visor", nome: "Visor", lista: "visor" },
  { id: "antena", nome: "Antena", lista: "antena" },
  { id: "cor1", nome: "Cor do corpo", lista: "cor" },
  { id: "cor2", nome: "Cor dos detalhes", lista: "cor" },
];

const NOMES = ["Byte", "Pixel", "Faísca", "Nano", "Bit", "Parafuso"];

export function roboPadrao() {
  return {
    nome: NOMES[Math.floor(Math.random() * NOMES.length)],
    chassi: "arredondado",
    visor: "olhos",
    antena: "simples",
    cor1: "laranja",
    cor2: "grafite",
  };
}

export function hexDaCor(id) {
  return (PECAS.cor.find((c) => c.id === id) || PECAS.cor[0]).hex;
}

const TELA = "#0F2B2E";
const BRILHO = "#8BF0C8";
const TINTA = "#1B2438";

// Caixa do rosto e topo do corpo, por chassi.
const GEOMETRIA = {
  quadrado: { rosto: [34, 48, 52, 30], topo: 38 },
  arredondado: { rosto: [34, 50, 52, 28], topo: 38 },
  capsula: { rosto: [38, 46, 44, 28], topo: 30 },
  hexagonal: { rosto: [35, 52, 50, 28], topo: 32 },
  tanque: { rosto: [32, 50, 56, 26], topo: 40 },
  orbe: { rosto: [36, 52, 48, 28], topo: 34 },
};

function clarear(hex, q) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = Math.round(r + (255 - r) * q);
  g = Math.round(g + (255 - g) * q);
  b = Math.round(b + (255 - b) * q);
  return `rgb(${r},${g},${b})`;
}

function escurecer(hex, q) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * (1 - q));
  const g = Math.round(((n >> 8) & 255) * (1 - q));
  const b = Math.round((n & 255) * (1 - q));
  return `rgb(${r},${g},${b})`;
}

function corpo(chassi, c1) {
  const borda = `stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"`;
  const sombra = escurecer(c1, 0.18);
  switch (chassi) {
    case "quadrado":
      return `<rect x="22" y="38" width="76" height="72" rx="6" fill="${c1}" ${borda}/>
        <rect x="25" y="98" width="70" height="9" rx="3" fill="${sombra}"/>`;
    case "capsula":
      return `<rect x="30" y="30" width="60" height="82" rx="30" fill="${c1}" ${borda}/>
        <path d="M33 92 a27 18 0 0 0 54 0" fill="${sombra}"/>`;
    case "hexagonal":
      return `<polygon points="60,32 97,48 97,96 60,113 23,96 23,48" fill="${c1}" ${borda}/>
        <polygon points="26,90 60,106 94,90 94,95 60,110 26,95" fill="${sombra}"/>`;
    case "tanque":
      return `<rect x="20" y="40" width="80" height="62" rx="10" fill="${c1}" ${borda}/>
        <rect x="23" y="90" width="74" height="9" rx="3" fill="${sombra}"/>`;
    case "orbe":
      return `<circle cx="60" cy="74" r="40" fill="${c1}" ${borda}/>
        <path d="M24 84 a37 37 0 0 0 72 0" fill="${sombra}"/>`;
    default:
      return `<rect x="22" y="38" width="76" height="72" rx="22" fill="${c1}" ${borda}/>
        <rect x="30" y="98" width="60" height="9" rx="4" fill="${sombra}"/>`;
  }
}

function base(chassi, c2) {
  if (chassi === "tanque") {
    return `<rect x="14" y="100" width="92" height="22" rx="11" fill="${TINTA}"/>
      <circle cx="28" cy="111" r="6" fill="${c2}"/><circle cx="49" cy="111" r="6" fill="${c2}"/>
      <circle cx="71" cy="111" r="6" fill="${c2}"/><circle cx="92" cy="111" r="6" fill="${c2}"/>`;
  }
  if (chassi === "orbe") {
    return `<ellipse cx="60" cy="118" rx="22" ry="6" fill="${TINTA}"/>
      <rect x="54" y="110" width="12" height="8" fill="${TINTA}"/>`;
  }
  return `<rect x="40" y="106" width="40" height="8" fill="${TINTA}"/>
    <circle cx="38" cy="116" r="9" fill="${TINTA}"/><circle cx="38" cy="116" r="3.5" fill="${c2}"/>
    <circle cx="82" cy="116" r="9" fill="${TINTA}"/><circle cx="82" cy="116" r="3.5" fill="${c2}"/>`;
}

function visor(tipo, [x, y, w, h], c2) {
  const cx = x + w / 2, cy = y + h / 2;
  const tela = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${TELA}" stroke="${TINTA}" stroke-width="2.5"/>`;
  switch (tipo) {
    case "faixa":
      return tela + `<rect x="${x + 7}" y="${cy - 4}" width="${w - 14}" height="8" rx="4" fill="${BRILHO}" class="olho"/>`;
    case "ciclope":
      return tela + `<circle cx="${cx}" cy="${cy}" r="9" fill="${BRILHO}" class="olho"/>
        <circle cx="${cx + 2}" cy="${cy - 1}" r="3.5" fill="${TELA}"/>`;
    case "feliz":
      return tela + `<path d="M${cx - 17} ${cy + 3} q6 -10 12 0 M${cx + 5} ${cy + 3} q6 -10 12 0"
        stroke="${BRILHO}" stroke-width="3.5" fill="none" stroke-linecap="round" class="olho"/>`;
    case "oculos":
      return tela + `<circle cx="${cx - 11}" cy="${cy}" r="8" fill="none" stroke="${c2}" stroke-width="3"/>
        <circle cx="${cx + 11}" cy="${cy}" r="8" fill="none" stroke="${c2}" stroke-width="3"/>
        <line x1="${cx - 3}" y1="${cy}" x2="${cx + 3}" y2="${cy}" stroke="${c2}" stroke-width="3"/>
        <circle cx="${cx - 11}" cy="${cy}" r="3.5" fill="${BRILHO}" class="olho"/>
        <circle cx="${cx + 11}" cy="${cy}" r="3.5" fill="${BRILHO}" class="olho"/>`;
    case "estrelas": {
      const estrela = (sx) => {
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 3 : 7.5;
          const a = (Math.PI / 5) * i - Math.PI / 2;
          pts.push(`${(sx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
        }
        return `<polygon points="${pts.join(" ")}" fill="${BRILHO}" class="olho"/>`;
      };
      return tela + estrela(cx - 11) + estrela(cx + 11);
    }
    default:
      return tela + `<circle cx="${cx - 11}" cy="${cy}" r="5.5" fill="${BRILHO}" class="olho"/>
        <circle cx="${cx + 11}" cy="${cy}" r="5.5" fill="${BRILHO}" class="olho"/>`;
  }
}

function antena(tipo, topo, c2) {
  const haste = (x1, x2, y2) =>
    `<line x1="${x1}" y1="${topo + 2}" x2="${x2}" y2="${y2}" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/>`;
  switch (tipo) {
    case "simples":
      return haste(60, 60, topo - 16) + `<circle cx="60" cy="${topo - 19}" r="5" fill="${c2}" stroke="${TINTA}" stroke-width="2"/>`;
    case "dupla":
      return haste(50, 42, topo - 16) + haste(70, 78, topo - 16) +
        `<circle cx="41" cy="${topo - 19}" r="4.5" fill="${c2}" stroke="${TINTA}" stroke-width="2"/>
         <circle cx="79" cy="${topo - 19}" r="4.5" fill="${c2}" stroke="${TINTA}" stroke-width="2"/>`;
    case "parabolica":
      return haste(60, 60, topo - 10) +
        `<path d="M44 ${topo - 22} a16 12 0 0 0 32 0 z" fill="${c2}" stroke="${TINTA}" stroke-width="2.5" stroke-linejoin="round"/>
         <line x1="60" y1="${topo - 16}" x2="66" y2="${topo - 28}" stroke="${TINTA}" stroke-width="2"/>
         <circle cx="66" cy="${topo - 29}" r="2.5" fill="${TINTA}"/>`;
    case "helice":
      return haste(60, 60, topo - 14) +
        `<g class="helice" style="transform-origin:60px ${topo - 16}px">
           <ellipse cx="60" cy="${topo - 16}" rx="20" ry="4" fill="${c2}" stroke="${TINTA}" stroke-width="2"/>
         </g>
         <circle cx="60" cy="${topo - 16}" r="3.5" fill="${TINTA}"/>`;
    case "coroa":
      return `<polygon points="42,${topo + 2} 42,${topo - 16} 51,${topo - 7} 60,${topo - 20} 69,${topo - 7} 78,${topo - 16} 78,${topo + 2}"
        fill="#F2C230" stroke="${TINTA}" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="60" cy="${topo - 6}" r="2.5" fill="#E0457B"/>`;
    default:
      return "";
  }
}

function bracos(chassi, c2) {
  const largura = chassi === "capsula" ? 30 : chassi === "tanque" ? 20 : 22;
  const xe = largura, xd = 120 - largura;
  const y = chassi === "orbe" ? 76 : 72;
  const lado = (x, s) => `
    <line x1="${x}" y1="${y}" x2="${x - 10 * s}" y2="${y + 10}" stroke="${TINTA}" stroke-width="5" stroke-linecap="round"/>
    <line x1="${x}" y1="${y}" x2="${x - 10 * s}" y2="${y + 10}" stroke="${c2}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M${x - 10 * s - 5} ${y + 13} l5 -4 l5 4" stroke="${TINTA}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return lado(xe, 1) + lado(xd, -1);
}

function painelMemoria([x, y, w, h], chassi) {
  const py = y + h + (chassi === "tanque" ? 5 : 8);
  const cx = x + w / 2;
  return `<rect x="${cx - 16}" y="${py}" width="32" height="10" rx="3" fill="${TELA}" stroke="${TINTA}" stroke-width="2"/>
    <circle cx="${cx - 8}" cy="${py + 5}" r="2.3" fill="#F2C230" class="led led1"/>
    <circle cx="${cx}" cy="${py + 5}" r="2.3" fill="${BRILHO}" class="led led2"/>
    <circle cx="${cx + 8}" cy="${py + 5}" r="2.3" fill="#FF5A1F" class="led led3"/>`;
}

function scanner(topo, chassi) {
  const x = chassi === "capsula" ? 82 : chassi === "orbe" ? 86 : 90;
  const y = chassi === "orbe" ? topo + 14 : topo + 6;
  return `<path d="M${x - 8} ${y + 4} a8 8 0 0 1 16 0 z" fill="${TINTA}"/>
    <circle cx="${x}" cy="${y + 1}" r="3" fill="${BRILHO}" class="scanner"/>`;
}

/**
 * Desenha o robô.
 * @param {object} robo configuração (chassi, visor, antena, cor1, cor2)
 * @param {object} opcoes { modulos: ids instalados, classe, titulo }
 */
export function desenharRobo(robo, opcoes = {}) {
  const modulos = opcoes.modulos || ["locomocao", "garra"];
  const c1 = hexDaCor(robo.cor1);
  const c2 = hexDaCor(robo.cor2);
  const geo = GEOMETRIA[robo.chassi] || GEOMETRIA.arredondado;
  const titulo = opcoes.titulo ? `<title>${opcoes.titulo}</title>` : "";
  const brilho =
    robo.cor1 === "dourado" || robo.cor1 === "cromado"
      ? `<ellipse cx="44" cy="${geo.topo + 12}" rx="10" ry="5" fill="${clarear(c1, 0.6)}" opacity=".8"/>`
      : "";
  return `<svg class="robo ${opcoes.classe || ""}" width="120" height="130" viewBox="0 0 120 130" role="img" aria-label="${opcoes.titulo || "Robô"}" xmlns="http://www.w3.org/2000/svg">${titulo}
    ${antena(robo.antena, geo.topo, c2)}
    ${base(robo.chassi, c2)}
    ${modulos.includes("garra") ? bracos(robo.chassi, c2) : ""}
    ${corpo(robo.chassi, c1)}
    ${brilho}
    ${visor(robo.visor, geo.rosto, c2)}
    ${modulos.includes("memoria") ? painelMemoria(geo.rosto, robo.chassi) : ""}
    ${modulos.includes("sensores") ? scanner(geo.topo, robo.chassi) : ""}
  </svg>`;
}
