// Catálogo de aparência do aluno e o desenho do avatar em SVG.
// Cada item tem um nível mínimo: subir de nível libera roupas e acessórios.

export const PELES = {
  p1: "#F7DCC8",
  p2: "#ECC3A0",
  p3: "#D69E76",
  p4: "#B47A52",
  p5: "#8C5837",
  p6: "#5F3B26",
};

export const CORES_CABELO = {
  preto: "#231F20",
  castanho: "#5B3A22",
  ruivo: "#B4501F",
  loiro: "#E2B85A",
  grisalho: "#A7A9AC",
  azul: "#3F6FE0",
  rosa: "#EA6FA0",
  verde: "#3BAA6E",
};

export const CORES_ROUPA = {
  azul: "#2F5FC4",
  vermelho: "#D2453B",
  verde: "#2E8B57",
  amarelo: "#F2BC2E",
  roxo: "#7A4BC0",
  cinza: "#7D8590",
  branco: "#F4F6F3",
  laranja: "#F07A2B",
  preto: "#2A2E37",
};

export const CORES_MOCHILA = {
  azul: "#3462C9",
  vermelha: "#D24A3F",
  verde: "#2E8B57",
  amarela: "#F2BC2E",
  roxa: "#7A4BC0",
  rosa: "#EA6FA0",
};

const nome = (id) =>
  ({
    p1: "Tom 1", p2: "Tom 2", p3: "Tom 3", p4: "Tom 4", p5: "Tom 5", p6: "Tom 6",
    oculos_redondos: "Óculos redondos", oculos: "Óculos", bone: "Boné", laco: "Laço",
    trancas: "Tranças", moicano: "Moicano", jaleco: "Jaleco de monitor", nenhum: "Nenhum",
    nenhuma: "Sem mochila", xadrez: "Camisa xadrez", polo: "Polo do uniforme",
  })[id] || id.charAt(0).toUpperCase() + id.slice(1);

const item = (id, nivel = 1, extra = {}) => ({ id, nome: nome(id), nivel, ...extra });

/** Categorias da aparência, na ordem em que aparecem no armário. */
export const CATALOGO = {
  pele: {
    titulo: "Tom de pele",
    cor: true,
    itens: Object.entries(PELES).map(([id, hex]) => item(id, 1, { hex })),
  },
  cabelo: {
    titulo: "Cabelo",
    itens: [
      item("curto"), item("raspado"), item("cacheado"), item("crespo"), item("afro"),
      item("longo"), item("rabo", 1, { nome: "Rabo de cavalo" }), item("trancas"), item("coque"),
      item("moicano", 4),
    ],
  },
  cor_cabelo: {
    titulo: "Cor do cabelo",
    cor: true,
    itens: Object.entries(CORES_CABELO).map(([id, hex]) =>
      item(id, { azul: 3, rosa: 5, verde: 7 }[id] || 1, { hex })
    ),
  },
  roupa: {
    titulo: "Roupa",
    itens: [
      item("camiseta"), item("moletom"), item("polo"), item("xadrez", 2), item("jaqueta", 4), item("jaleco", 8),
    ],
  },
  cor_roupa: {
    titulo: "Cor da roupa",
    cor: true,
    itens: Object.entries(CORES_ROUPA).map(([id, hex]) => item(id, { laranja: 3, preto: 6 }[id] || 1, { hex })),
  },
  acessorio: {
    titulo: "Acessório",
    itens: [
      item("nenhum"), item("oculos"), item("oculos_redondos"), item("laco", 2), item("fone", 3),
      item("bone", 5), item("coroa", 10, { nome: "Coroa de lenda" }),
    ],
  },
  mochila: {
    titulo: "Mochila",
    cor: true,
    itens: [
      item("nenhuma", 1, { hex: null }),
      ...Object.entries(CORES_MOCHILA).map(([id, hex]) =>
        item(id, { roxa: 2, rosa: 6 }[id] || 1, { hex, nome: `Mochila ${id}` })
      ),
    ],
  },
};

export const AVATAR_PADRAO = {
  nome: "",
  pele: "p3",
  cabelo: "curto",
  cor_cabelo: "castanho",
  roupa: "camiseta",
  cor_roupa: "azul",
  acessorio: "nenhum",
  mochila: "vermelha",
};

const TINTA = "#1D2433";
const LINHA = `stroke="${TINTA}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;

function escurecer(hex, f = 0.78) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

// ------------------------------------------------------------------ cabelo
// Partes de trás (atrás da cabeça) e da frente (franja) de cada penteado.
function cabeloAtras(estilo, cor) {
  const f = `fill="${cor}" ${LINHA}`;
  switch (estilo) {
    case "cacheado":
      return `<path d="M24 74 C14 52 24 22 60 20 C96 22 106 52 96 74 C100 86 90 94 84 86 L36 86 C30 94 20 86 24 74Z" ${f}/>`;
    case "crespo":
      return `<ellipse cx="60" cy="54" rx="44" ry="38" ${f}/>`;
    case "afro":
      return `<circle cx="60" cy="52" r="50" ${f}/>`;
    case "longo":
      return `<path d="M26 60 C24 30 42 20 60 20 C78 20 96 30 94 60 L98 122 C86 128 74 124 70 118 L50 118 C46 124 34 128 22 122Z" ${f}/>`;
    case "rabo":
      return `<path d="M88 40 C110 44 112 80 104 100 C100 90 96 78 90 66Z" ${f}/>`;
    case "trancas":
      return [18, 102]
        .map((x) =>
          [0, 1, 2, 3]
            .map((i) => `<ellipse cx="${x}" cy="${80 + i * 13}" rx="6.5" ry="8" ${f}/>`)
            .join("") + `<path d="M${x - 4} 134 l4 8 l4 -8" fill="${cor}" ${LINHA}/>`
        )
        .join("");
    case "coque":
      return `<circle cx="60" cy="22" r="15" ${f}/>`;
    default:
      return "";
  }
}

function cabeloFrente(estilo, cor) {
  const f = `fill="${cor}" ${LINHA}`;
  switch (estilo) {
    case "raspado":
      return `<path d="M29 56 C29 36 44 27 60 27 C76 27 91 36 91 56 C84 44 72 39 60 39 C48 39 36 44 29 56Z" ${f} opacity=".92"/>`;
    case "cacheado":
      return `<path d="M27 58 C24 40 34 28 44 30 C46 22 58 20 62 26 C68 20 80 22 80 30 C92 30 96 44 93 58 C88 50 84 46 78 46 C74 52 66 50 62 46 C56 52 48 52 44 46 C36 46 31 50 27 58Z" ${f}/>`;
    case "crespo":
    case "afro":
      return `<path d="M27 58 C27 38 42 26 60 26 C78 26 93 38 93 58 C88 48 80 42 70 42 C64 46 56 46 50 42 C40 42 32 48 27 58Z" ${f}/>`;
    case "longo":
      return `<path d="M27 66 C24 36 40 24 60 24 C80 24 96 36 93 66 C90 54 86 46 78 42 C70 52 52 56 38 50 C33 54 29 60 27 66Z" ${f}/>`;
    case "trancas":
      return `<path d="M27 62 C25 36 40 25 60 25 C80 25 95 36 93 62 C88 50 76 42 62 40 L60 30 L58 40 C44 42 32 50 27 62Z" ${f}/>`;
    case "moicano":
      return `<path d="M30 56 C30 40 40 32 48 30 L72 30 C80 32 90 40 90 56 C84 46 76 42 70 42 L50 42 C44 42 36 46 30 56Z" fill="${escurecer(cor, 0.9)}" opacity=".45"/>
        <path d="M48 40 L46 12 L54 22 L58 6 L64 22 L72 12 L72 40Z" ${f}/>`;
    case "rabo":
    case "coque":
    case "curto":
    default:
      return `<path d="M27 60 C25 34 42 24 60 24 C80 24 96 34 93 60 C90 50 82 44 72 42 C64 49 46 51 34 48 C31 52 29 56 27 60Z" ${f}/>`;
  }
}

// ------------------------------------------------------------------- roupa
let contadorId = 0;

function roupa(estilo, cor, cid) {
  const tronco = "M22 160 C22 128 34 112 60 112 C86 112 98 128 98 160 Z";
  const escura = escurecer(cor);
  switch (estilo) {
    case "moletom":
      return `<path d="M38 118 C36 98 84 98 82 118Z" fill="${escura}" ${LINHA}/>
        <path d="${tronco}" fill="${cor}" ${LINHA}/>
        <path d="M44 160 L46 140 L74 140 L76 160" fill="${escura}" ${LINHA}/>
        <path d="M54 116 L53 132 M66 116 L67 132" stroke="${TINTA}" stroke-width="2.2" stroke-linecap="round"/>`;
    case "polo":
      return `<path d="${tronco}" fill="${cor}" ${LINHA}/>
        <path d="M60 116 L60 134" stroke="${TINTA}" stroke-width="2.2"/>
        <circle cx="60" cy="124" r="1.8" fill="${TINTA}"/><circle cx="60" cy="131" r="1.8" fill="${TINTA}"/>
        <path d="M45 112 L60 117 L52 127Z M75 112 L60 117 L68 127Z" fill="#F4F6F3" ${LINHA}/>`;
    case "xadrez":
      return `<defs><clipPath id="${cid}"><path d="${tronco}"/></clipPath></defs>
        <path d="${tronco}" fill="${cor}"/>
        <g clip-path="url(#${cid})" opacity=".45">
          ${[30, 46, 62, 78, 94].map((x) => `<rect x="${x}" y="110" width="7" height="52" fill="${escurecer(cor, 0.55)}"/>`).join("")}
          ${[118, 134, 150].map((y) => `<rect x="20" y="${y}" width="80" height="7" fill="${escurecer(cor, 0.55)}"/>`).join("")}
        </g>
        <path d="${tronco}" fill="none" ${LINHA}/>
        <path d="M60 114 L60 160" stroke="${TINTA}" stroke-width="2"/>
        <path d="M46 112 L60 118 L54 128Z M74 112 L60 118 L66 128Z" fill="${cor}" ${LINHA}/>`;
    case "jaqueta":
      return `<path d="${tronco}" fill="${cor}" ${LINHA}/>
        <path d="M50 113 L60 160 L70 113 C66 118 54 118 50 113Z" fill="#F4F6F3" ${LINHA}/>
        <path d="M50 113 L44 128 L50 132 L54 124 M70 113 L76 128 L70 132 L66 124" fill="${escura}" ${LINHA}/>
        <path d="M34 146 h12 M74 146 h12" stroke="${TINTA}" stroke-width="2.2" stroke-linecap="round"/>`;
    case "jaleco":
      return `<path d="${tronco}" fill="#FBFCFA" ${LINHA}/>
        <path d="M50 113 L60 140 L70 113 C66 118 54 118 50 113Z" fill="${cor}" ${LINHA}/>
        <path d="M50 113 L46 132 L60 140 M70 113 L74 132 L60 140 M60 140 L60 160" fill="none" ${LINHA}/>
        <rect x="72" y="140" width="14" height="12" rx="2" fill="#FBFCFA" ${LINHA}/>
        <path d="M76 136 L76 144" stroke="#2F5FC4" stroke-width="3" stroke-linecap="round"/>`;
    case "camiseta":
    default:
      return `<path d="${tronco}" fill="${cor}" ${LINHA}/>
        <path d="M48 113 Q60 124 72 113" fill="none" ${LINHA}/>`;
  }
}

function mochilaAtras(cor) {
  return `<rect x="16" y="120" width="88" height="44" rx="14" fill="${cor}" ${LINHA}/>`;
}
function mochilaAlcas(cor) {
  return `<path d="M38 115 L34 160 M82 115 L86 160" stroke="${TINTA}" stroke-width="9" stroke-linecap="round"/>
    <path d="M38 115 L34 160 M82 115 L86 160" stroke="${cor}" stroke-width="5" stroke-linecap="round"/>`;
}

// -------------------------------------------------------------- acessórios
function acessorioAtras(tipo) {
  return tipo === "fone"
    ? `<path d="M24 66 C20 14 100 14 96 66" fill="none" stroke="${TINTA}" stroke-width="9" stroke-linecap="round"/>
       <path d="M24 66 C20 14 100 14 96 66" fill="none" stroke="#E4572E" stroke-width="5" stroke-linecap="round"/>`
    : "";
}

function acessorioFrente(tipo, corCabelo) {
  switch (tipo) {
    case "oculos":
      return `<g fill="rgba(255,255,255,.28)" ${LINHA}>
        <rect x="37" y="60" width="21" height="16" rx="5"/><rect x="62" y="60" width="21" height="16" rx="5"/></g>
        <path d="M58 66 L62 66" ${LINHA}/>`;
    case "oculos_redondos":
      return `<g fill="rgba(255,255,255,.28)" ${LINHA}><circle cx="48" cy="68" r="10"/><circle cx="72" cy="68" r="10"/></g>
        <path d="M58 66 Q60 63 62 66" fill="none" ${LINHA}/>`;
    case "fone":
      return `<rect x="17" y="56" width="14" height="22" rx="6" fill="#E4572E" ${LINHA}/>
        <rect x="89" y="56" width="14" height="22" rx="6" fill="#E4572E" ${LINHA}/>`;
    case "bone":
      return `<path d="M27 52 C26 26 94 26 93 52Z" fill="#2F5FC4" ${LINHA}/>
        <path d="M27 52 C50 46 80 46 108 56 C108 60 104 61 100 60 C76 54 50 54 27 58Z" fill="${escurecer("#2F5FC4")}" ${LINHA}/>
        <circle cx="60" cy="29" r="3" fill="${TINTA}"/>`;
    case "laco":
      return `<g transform="translate(84 34) rotate(18)">
        <path d="M0 0 L-14 -9 L-14 9Z M0 0 L14 -9 L14 9Z" fill="#EA6FA0" ${LINHA}/>
        <circle r="4" fill="#EA6FA0" ${LINHA}/></g>`;
    case "coroa":
      return `<path d="M38 30 L36 8 L48 20 L60 4 L72 20 L84 8 L82 30Z" fill="#F3C623" ${LINHA}/>
        <circle cx="60" cy="22" r="3.2" fill="#D2453B"/><circle cx="46" cy="25" r="2.4" fill="#2F5FC4"/><circle cx="74" cy="25" r="2.4" fill="#2E8B57"/>`;
    default:
      return "";
  }
}

// -------------------------------------------------------------- broches
const POSICOES_BROCHE = [
  [70, 132], [79, 132], [88, 134], [70, 141], [79, 141], [88, 143],
];

function broches(lista) {
  return lista
    .slice(-POSICOES_BROCHE.length)
    .map((cor, i) => {
      const [x, y] = POSICOES_BROCHE[i];
      return `<circle cx="${x}" cy="${y}" r="4" fill="${cor}" stroke="${TINTA}" stroke-width="1.6"/>
        <circle cx="${x - 1.2}" cy="${y - 1.2}" r="1.1" fill="#fff" opacity=".7"/>`;
    })
    .join("");
}

/**
 * Desenha o aluno.
 * @param {object} a aparência ({pele, cabelo, cor_cabelo, roupa, cor_roupa, acessorio, mochila})
 * @param {object} op {classe, broches: lista de cores, titulo}
 */
export function desenharAvatar(a, op = {}) {
  const p = { ...AVATAR_PADRAO, ...a };
  const pele = PELES[p.pele] || PELES.p3;
  const corCabelo = CORES_CABELO[p.cor_cabelo] || CORES_CABELO.castanho;
  const corRoupa = CORES_ROUPA[p.cor_roupa] || CORES_ROUPA.azul;
  const corMochila = CORES_MOCHILA[p.mochila] || null;
  const cid = `xz${++contadorId}`;
  const titulo = op.titulo ? `<title>${op.titulo}</title>` : "";

  return `<svg class="avatar ${op.classe || ""}" viewBox="0 0 120 160" ${op.titulo ? 'role="img"' : 'aria-hidden="true"'} focusable="false">
    ${titulo}
    <g class="avatar-corpo">
      ${corMochila ? mochilaAtras(corMochila) : ""}
      ${acessorioAtras(p.acessorio)}
      ${cabeloAtras(p.cabelo, corCabelo)}
      <rect x="51" y="92" width="18" height="24" rx="6" fill="${escurecer(pele, 0.9)}" ${LINHA}/>
      ${roupa(p.roupa, corRoupa, cid)}
      ${corMochila ? mochilaAlcas(corMochila) : ""}
      ${broches(op.broches || [])}
      <circle cx="27" cy="68" r="7" fill="${pele}" ${LINHA}/>
      <circle cx="93" cy="68" r="7" fill="${pele}" ${LINHA}/>
      <ellipse cx="60" cy="62" rx="33" ry="35" fill="${pele}" ${LINHA}/>
      <g class="rosto">
        <circle cx="42" cy="79" r="4.5" fill="#F08A8A" opacity=".35"/>
        <circle cx="78" cy="79" r="4.5" fill="#F08A8A" opacity=".35"/>
        <g class="olhos">
          <ellipse cx="48" cy="68" rx="3.6" ry="4.6" fill="${TINTA}"/>
          <ellipse cx="72" cy="68" rx="3.6" ry="4.6" fill="${TINTA}"/>
          <circle cx="49.3" cy="66.3" r="1.2" fill="#fff"/><circle cx="73.3" cy="66.3" r="1.2" fill="#fff"/>
        </g>
        <path d="M42 57 Q47 54 53 56 M67 56 Q73 54 78 57" fill="none" stroke="${escurecer(corCabelo, 0.85)}" stroke-width="2.6" stroke-linecap="round"/>
        <path class="boca" d="M52 81 Q60 88 68 81" fill="none" ${LINHA}/>
      </g>
      ${cabeloFrente(p.cabelo, corCabelo)}
      ${acessorioFrente(p.acessorio, corCabelo)}
    </g>
  </svg>`;
}

/** Desenho de um broche de sala (medalha redonda com o símbolo da matéria). */
export function desenharBroche(sala, ganho = true) {
  const cor = ganho ? sala.cor : "#C9CCC6";
  const texto = sala.icone;
  const tam = texto.length > 4 ? 13 : texto.length > 2 ? 16 : 20;
  return `<svg class="broche ${ganho ? "ganho" : "vazio"}" viewBox="0 0 80 80" aria-hidden="true">
    <circle cx="40" cy="40" r="34" fill="${cor}" stroke="${TINTA}" stroke-width="3" ${ganho ? "" : 'stroke-dasharray="6 5"'}/>
    <circle cx="40" cy="40" r="26" fill="none" stroke="${ganho ? "rgba(255,255,255,.55)" : "rgba(29,36,51,.25)"}" stroke-width="2"/>
    <text x="40" y="${40 + tam * 0.36}" text-anchor="middle" font-size="${tam}" font-weight="700"
      font-family="JetBrains Mono, monospace" fill="${ganho ? TINTA : "rgba(29,36,51,.45)"}">${texto.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>
  </svg>`;
}
