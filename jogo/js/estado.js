// Progresso do jogador: robô, experiência, estrelas e código salvo.
// Tudo fica no localStorage do navegador.

import { PECAS } from "./robo.js";

const CHAVE = "estacao-codigo-v1";

export const NIVEIS_XP = [0, 50, 120, 200, 300, 420, 560, 720];
export const PATENTES = [
  "Aprendiz de manutenção",
  "Técnico júnior",
  "Técnico de bordo",
  "Operador de doca",
  "Engenheiro de bordo",
  "Navegador",
  "Especialista em sistemas",
  "Comandante da estação",
];

const XP_CONCLUIR = 20;
const XP_ESTRELA = 10;

let dados = null; // fases.json
let estado = vazio();

function vazio() {
  return { robo: null, xp: 0, fases: {}, codigos: {}, modulosVistos: [] };
}

export function carregar(dadosFases) {
  dados = dadosFases;
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) estado = Object.assign(vazio(), JSON.parse(bruto));
  } catch {
    estado = vazio();
  }
  return estado;
}

export function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
  } catch {
    /* sem armazenamento: o jogo continua, só não lembra depois */
  }
}

export function reiniciar() {
  estado = vazio();
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    /* ignora */
  }
}

export const obter = () => estado;
export const dadosFases = () => dados;

export function definirRobo(robo) {
  estado.robo = { ...robo };
  salvar();
}

export function salvarCodigo(faseId, codigo) {
  estado.codigos[faseId] = codigo;
  salvar();
}

// ------------------------------------------------------------------ níveis
export function nivelDe(xp) {
  let nivel = 1;
  for (let i = 0; i < NIVEIS_XP.length; i++) if (xp >= NIVEIS_XP[i]) nivel = i + 1;
  const atual = NIVEIS_XP[nivel - 1];
  const proximo = NIVEIS_XP[nivel] ?? null;
  return {
    nivel,
    patente: PATENTES[nivel - 1],
    atual,
    proximo,
    progresso: proximo === null ? 1 : (xp - atual) / (proximo - atual),
  };
}

export function pecasDoNivel(nivel) {
  const novas = [];
  for (const [categoria, lista] of Object.entries(PECAS)) {
    for (const p of lista) if (p.nivel === nivel) novas.push({ categoria, ...p });
  }
  return novas;
}

export const pecaLiberada = (peca) => nivelDe(estado.xp).nivel >= peca.nivel;

// -------------------------------------------------------- fases e capítulos
export function todasFases() {
  return dados.capitulos.flatMap((c) => c.fases.map((f) => ({ ...f, capitulo: c.id })));
}

export function acharFase(id) {
  return todasFases().find((f) => f.id === id) || null;
}

export const faseConcluida = (id) => Boolean(estado.fases[id]?.concluida);
export const estrelasDa = (id) => estado.fases[id]?.estrelas || [false, false, false];

export function capituloConcluido(cap) {
  return cap.fases.length > 0 && cap.fases.every((f) => faseConcluida(f.id));
}

export function capituloLiberado(capId) {
  const cap = dados.capitulos.find((c) => c.id === capId);
  if (!cap || cap.em_breve) return false;
  const anterior = dados.capitulos.find((c) => c.id === capId - 1);
  return !anterior || capituloConcluido(anterior);
}

export function faseLiberada(id) {
  const fase = acharFase(id);
  if (!fase || !capituloLiberado(fase.capitulo)) return false;
  const cap = dados.capitulos.find((c) => c.id === fase.capitulo);
  const i = cap.fases.findIndex((f) => f.id === id);
  return i === 0 || faseConcluida(cap.fases[i - 1].id);
}

export function proximaFase(id) {
  const lista = todasFases();
  const i = lista.findIndex((f) => f.id === id);
  const prox = lista[i + 1];
  return prox && faseLiberada(prox.id) ? prox : null;
}

export function modulosInstalados() {
  return dados.modulos.filter((m) => capituloLiberado(m.capitulo)).map((m) => m.id);
}

/** Comandos que o robô entende numa fase do capítulo informado. */
export function comandosDoCapitulo(capId) {
  return dados.modulos
    .filter((m) => m.capitulo <= capId)
    .flatMap((m) => m.comandos.map((c) => ({ ...c, modulo: m, novo: m.capitulo === capId })));
}

export function totalEstrelas() {
  return Object.values(estado.fases).reduce(
    (soma, f) => soma + (f.estrelas || []).filter(Boolean).length,
    0
  );
}

export const maxEstrelas = () => todasFases().length * 3;

function valorEmXp(registro) {
  if (!registro?.concluida) return 0;
  return XP_CONCLUIR + XP_ESTRELA * registro.estrelas.filter(Boolean).length;
}

/**
 * Registra uma fase vencida e devolve tudo o que mudou, para a tela de
 * resultado comemorar: XP, nível, peças e módulos novos.
 */
export function registrarVitoria(faseId, estrelas) {
  const antes = estado.fases[faseId];
  const modulosAntes = modulosInstalados();
  const nivelAntes = nivelDe(estado.xp).nivel;

  const novo = {
    concluida: true,
    estrelas: [0, 1, 2].map((i) => Boolean(estrelas[i] || antes?.estrelas?.[i])),
  };
  const ganho = valorEmXp(novo) - valorEmXp(antes);
  estado.fases[faseId] = novo;
  estado.xp += ganho;

  const nivelDepois = nivelDe(estado.xp).nivel;
  const pecasNovas = [];
  for (let n = nivelAntes + 1; n <= nivelDepois; n++) pecasNovas.push(...pecasDoNivel(n));
  const modulosNovos = modulosInstalados()
    .filter((id) => !modulosAntes.includes(id))
    .map((id) => dados.modulos.find((m) => m.id === id));

  salvar();
  return {
    primeiraVez: !antes?.concluida,
    estrelasNovas: novo.estrelas.filter(Boolean).length - (antes?.estrelas || []).filter(Boolean).length,
    xpGanho: ganho,
    nivelAntes,
    nivelDepois,
    pecasNovas,
    modulosNovos,
  };
}
