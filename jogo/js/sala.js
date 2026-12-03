// Sala de aula: o professor, a lousa com a aula e as atividades da sala.

import * as E from "./estado.js";
import { desenharAvatar, desenharBroche } from "./avatar.js";
import { esc, md } from "./texto.js";
import { iconeEstrela, iconeCadeado } from "./ui.js";

export const TIPOS = {
  prever: { nome: "Prever", desc: "Leia o código e diga o que ele faz" },
  montar: { nome: "Montar", desc: "Monte o programa com as peças" },
  consertar: { nome: "Consertar", desc: "Encontre e corrija os erros" },
  escrever: { nome: "Escrever", desc: "Escreva o programa do zero" },
  projeto: { nome: "Mini-projeto", desc: "Junta tudo o que a sala ensinou" },
};

function fala(sala, aluno) {
  if (E.salaConcluida(sala.id))
    return `Muito bem, ${aluno.nome}! Você concluiu esta sala. Pode voltar quando quiser para buscar as estrelas que faltam.`;
  const feitos = sala.exercicios.filter((e) => E.exConcluido(e.id)).length;
  if (feitos === sala.exercicios.length)
    return `Você fez todos os exercícios, ${aluno.nome}. Agora é a hora do mini-projeto: ele junta tudo o que vimos hoje.`;
  if (feitos > 0) return `Bem-vindo de volta, ${aluno.nome}. Continue de onde parou: a lousa fica aqui se precisar.`;
  return `Olá, ${aluno.nome}! Hoje a aula é sobre ${sala.resumo}. Leia a lousa com calma e depois faça as atividades na ordem.`;
}

export function telaSala(app, n) {
  const sala = E.acharSala(n);
  const aluno = E.obter().aluno;
  const lista = E.atividadesDa(sala);
  E.marcarUltimaSala(sala.id);

  const cartao = (ex, i) => {
    const livre = E.exLiberado(ex.id);
    const feito = E.exConcluido(ex.id);
    const estrelas = E.estrelasDe(ex.id);
    const t = TIPOS[ex.tipo];
    const projeto = ex.tipo === "projeto";
    const conteudo = `
      ${projeto ? `<span class="projeto-broche">${desenharBroche(sala, feito)}</span>` : `<span class="atividade-num">${i + 1}</span>`}
      <span class="atividade-texto">
        <span class="atividade-tipo">${t.nome}<span class="so-leitor">:</span> <span class="atividade-desc">${t.desc}</span></span>
        <span class="atividade-titulo">${esc(ex.titulo)}</span>
        ${projeto ? `<span class="atividade-extra">${livre ? "Vale o broche da sala e libera a próxima." : "Abre quando você concluir os 4 exercícios."}</span>` : ""}
      </span>
      <span class="atividade-estado">${
        livre
          ? `<span class="estrelas" aria-label="${estrelas.filter(Boolean).length} de 3 estrelas">${estrelas.map((e) => iconeEstrela(e)).join("")}</span>`
          : `${iconeCadeado()}<span class="so-leitor">Trancado</span>`
      }</span>`;
    const classe = `atividade${projeto ? " projeto" : ""}${feito ? " feita" : ""}`;
    return `<li>${
      livre
        ? `<a class="${classe}" href="#/sala/${sala.id}/${ex.id}">${conteudo}</a>`
        : `<div class="${classe} trancada" aria-disabled="true">${conteudo}</div>`
    }</li>`;
  };

  app.innerHTML = `
  <main class="tela tela-sala" style="--cor-sala:${sala.cor}">
    <header class="barra">
      <a class="voltar" href="#/escola">Corredor</a>
      <div class="barra-titulo">
        <span class="barra-sub">Sala ${sala.id}, com ${esc(sala.professor.nome)}</span>
        <h1 tabindex="-1">${esc(sala.nome)}</h1>
      </div>
      <span class="barra-estrelas">${iconeEstrela(true)} ${E.estrelasDaSala(sala)} de ${lista.length * 3}</span>
    </header>

    <div class="sala-grid">
      <section class="frente-sala" aria-label="Aula">
        <div class="lousa-moldura">
          <div class="lousa texto">
            <p class="lousa-data">Aula ${sala.id}: ${esc(sala.nome)}</p>
            ${md(sala.aula)}
          </div>
          <div class="lousa-apoio" aria-hidden="true"><span class="giz"></span><span class="apagador"></span></div>
        </div>
        <div class="professor">
          <div class="professor-avatar">${desenharAvatar({ ...sala.professor.avatar, mochila: "nenhuma" })}</div>
          <div class="fala">
            <span class="fala-nome">${esc(sala.professor.nome)}</span>
            <p>${esc(fala(sala, aluno))}</p>
          </div>
        </div>
      </section>

      <section class="atividades" aria-labelledby="titulo-atividades">
        <h2 id="titulo-atividades">Atividades</h2>
        <ol class="lista-atividades">${sala.exercicios.map(cartao).join("")}</ol>
        <ul class="lista-atividades lista-projeto">${cartao(sala.projeto, sala.exercicios.length)}</ul>
      </section>
    </div>
  </main>`;

  return () => {};
}
