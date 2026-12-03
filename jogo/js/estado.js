// Progresso do aluno: aparência, experiência, estrelas, broches e código salvo.
// Tudo fica no localStorage do navegador.

import { CATALOGO } from "./avatar.js";

const CHAVE = "escola-codigo-v1";

export const NIVEIS_XP = [0, 60, 160, 320, 520, 760, 1040, 1360, 1720, 2200];
export const TITULOS = [
  "Calouro",
  "Aluno aplicado",
  "Destaque da turma",
  "Monitor",
  "Representante da turma",
  "Assistente do professor",
  "Orador da turma",
  "Veterano",
  "Formando",
  "Lenda da escola",
];

const XP = {
  exercicio: { concluir: 20, estrela: 10 },
  projeto: { concluir: 40, estrela: 20 },
};

let dados = null; // salas.json
let estado = vazio();

function vazio() {
  return { aluno: null, xp: 0, ex: {}, codigos: {}, ultimaSala: null };
}

export function carregar(dadosSalas) {
  dados = dadosSalas;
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

export function definirAluno(aluno) {
  estado.aluno = { ...aluno };
  salvar();
}

export function salvarCodigo(exId, codigo) {
  estado.codigos[exId] = codigo;
  salvar();
}

export function marcarUltimaSala(n) {
  estado.ultimaSala = n;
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
    titulo: TITULOS[nivel - 1],
    atual,
    proximo,
    progresso: proximo === null ? 1 : (xp - atual) / (proximo - atual),
  };
}

export const nivelAtual = () => nivelDe(estado.xp);

export function itensDoNivel(nivel) {
  const novos = [];
  for (const [categoria, cat] of Object.entries(CATALOGO)) {
    for (const it of cat.itens) if (it.nivel === nivel) novos.push({ categoria, ...it });
  }
  return novos;
}

export const itemLiberado = (it) => nivelAtual().nivel >= it.nivel;

// ---------------------------------------------------------- salas e exercícios
export const salas = () => dados.salas;
export const acharSala = (n) => dados.salas.find((s) => s.id === Number(n)) || null;
export const atividadesDa = (sala) => [...sala.exercicios, sala.projeto];

export function acharExercicio(id) {
  for (const sala of dados.salas) {
    const lista = atividadesDa(sala);
    const i = lista.findIndex((e) => e.id === id);
    if (i !== -1) return { ex: lista[i], sala, indice: i };
  }
  return null;
}

export const exConcluido = (id) => Boolean(estado.ex[id]?.concluido);
export const estrelasDe = (id) => estado.ex[id]?.estrelas || [false, false, false];

export const salaConcluida = (n) => {
  const sala = acharSala(n);
  return Boolean(sala) && exConcluido(sala.projeto.id);
};

export function salaLiberada(n) {
  const sala = acharSala(n);
  if (!sala) return false;
  return sala.id === 1 || salaConcluida(sala.id - 1);
}

export function exLiberado(id) {
  const achado = acharExercicio(id);
  if (!achado || !salaLiberada(achado.sala.id)) return false;
  const lista = atividadesDa(achado.sala);
  if (achado.ex.tipo === "projeto") return achado.sala.exercicios.every((e) => exConcluido(e.id));
  return achado.indice === 0 || exConcluido(lista[achado.indice - 1].id);
}

/** Próxima atividade da mesma sala que está liberada e ainda não foi feita (ou a seguinte). */
export function proximaAtividade(id) {
  const { sala, indice } = acharExercicio(id);
  const lista = atividadesDa(sala);
  const prox = lista[indice + 1];
  return prox && exLiberado(prox.id) ? prox : null;
}

/** Primeira atividade pendente da escola, para o botão de continuar. */
export function atividadePendente() {
  for (const sala of dados.salas) {
    if (!salaLiberada(sala.id)) return null;
    for (const ex of atividadesDa(sala)) {
      if (!exConcluido(ex.id) && exLiberado(ex.id)) return { ex, sala };
    }
  }
  return null;
}

export function estrelasDaSala(sala) {
  return atividadesDa(sala).reduce((s, ex) => s + estrelasDe(ex.id).filter(Boolean).length, 0);
}

export function totalEstrelas() {
  return Object.values(estado.ex).reduce((s, r) => s + (r.estrelas || []).filter(Boolean).length, 0);
}

export const maxEstrelas = () => dados.salas.reduce((s, sala) => s + atividadesDa(sala).length * 3, 0);

/** Cores dos broches já ganhos, na ordem das salas. */
export const broches = () => dados.salas.filter((s) => salaConcluida(s.id)).map((s) => s.cor);

export const formado = () => dados.salas.every((s) => salaConcluida(s.id));

function valorEmXp(ex, registro) {
  if (!registro?.concluido) return 0;
  const tabela = ex.tipo === "projeto" ? XP.projeto : XP.exercicio;
  return tabela.concluir + tabela.estrela * registro.estrelas.filter(Boolean).length;
}

export function xpMaximo(ex) {
  const t = ex.tipo === "projeto" ? XP.projeto : XP.exercicio;
  return t.concluir + 3 * t.estrela;
}

/**
 * Registra um exercício concluído e devolve tudo o que mudou, para a tela de
 * resultado comemorar: XP, nível, itens novos, broche e sala liberada.
 */
export function registrarVitoria(exId, estrelas) {
  const { ex, sala } = acharExercicio(exId);
  const antes = estado.ex[exId];
  const nivelAntes = nivelAtual().nivel;
  const salaJaConcluida = salaConcluida(sala.id);

  const novo = {
    concluido: true,
    estrelas: [0, 1, 2].map((i) => Boolean(estrelas[i] || antes?.estrelas?.[i])),
  };
  const ganho = valorEmXp(ex, novo) - valorEmXp(ex, antes);
  estado.ex[exId] = novo;
  estado.xp += ganho;

  const nivelDepois = nivelAtual().nivel;
  const itensNovos = [];
  for (let n = nivelAntes + 1; n <= nivelDepois; n++) itensNovos.push(...itensDoNivel(n));
  const concluiuSala = !salaJaConcluida && salaConcluida(sala.id);

  salvar();
  return {
    primeiraVez: !antes?.concluido,
    xpGanho: ganho,
    nivelAntes,
    nivelDepois,
    itensNovos,
    broche: concluiuSala ? sala : null,
    salaNova: concluiuSala ? acharSala(sala.id + 1) : null,
    formatura: concluiuSala && formado(),
  };
}
