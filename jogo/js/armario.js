// Armário do aluno: criação do personagem no primeiro dia e, depois,
// troca de aparência, coleção de broches e boletim.

import * as E from "./estado.js";
import { CATALOGO, AVATAR_PADRAO, desenharAvatar, desenharBroche } from "./avatar.js";
import { esc } from "./texto.js";
import { iconeCadeado, iconeEstrela, barraXp, confirmar, ir } from "./ui.js";

const CATEGORIAS = Object.keys(CATALOGO);

export function telaArmario(app, { modo, aba = "aparencia" }) {
  const criando = modo === "criar";
  const aluno = { ...AVATAR_PADRAO, ...(E.obter().aluno || {}) };
  let categoria = "cabelo";
  let abaAtual = criando ? "aparencia" : aba === "broches" ? "broches" : "aparencia";

  app.innerHTML = `
  <main class="tela tela-armario">
    <header class="barra">
      ${criando ? `<span class="marca">Escola Código</span>` : `<a class="voltar" href="#/escola">Corredor</a>`}
    </header>
    <div class="armario-grid">
      <section class="porta-armario" aria-label="Espelho">
        <div class="ventilacao" aria-hidden="true"></div>
        <div class="espelho"></div>
        <label class="campo-nome">Seu nome
          <input id="nome" maxlength="18" autocomplete="off" spellcheck="false" value="${esc(aluno.nome)}" placeholder="Como quer ser chamado?">
        </label>
        <p class="erro-campo" id="erro-nome" hidden>Escreva um nome para o seu personagem.</p>
        ${criando ? "" : `<p class="titulo-aluno"></p>${barraXp()}`}
      </section>

      <section class="armario-conteudo">
        <h1 tabindex="-1">${criando ? "Primeiro dia de aula" : "Seu armário"}</h1>
        ${
          criando
            ? `<p class="intro">Monte o seu personagem. Cada exercício concluído dá experiência: subindo de nível você libera roupas e acessórios novos, e cada sala concluída rende um broche para a sua roupa.</p>`
            : `<div class="abas" role="tablist" aria-label="Seções do armário">
                 <button role="tab" id="aba-aparencia" aria-controls="painel" data-aba="aparencia">Aparência</button>
                 <button role="tab" id="aba-broches" aria-controls="painel" data-aba="broches">Broches e boletim</button>
               </div>`
        }
        <div id="painel" role="${criando ? "region" : "tabpanel"}"></div>
        <div class="armario-acoes">
          ${
            criando
              ? `<button class="botao primario grande" id="pronto">Entrar na escola</button>`
              : `<button class="botao primario" id="pronto">Salvar e voltar ao corredor</button>
                 <button class="link-perigo" id="reiniciar">Apagar todo o progresso</button>`
          }
        </div>
      </section>
    </div>
  </main>`;

  const $ = (s) => app.querySelector(s);

  function desenharEspelho() {
    $(".espelho").innerHTML = desenharAvatar(aluno, { broches: E.broches(), titulo: `Seu personagem${aluno.nome ? `, ${esc(aluno.nome)}` : ""}` });
    const t = $(".titulo-aluno");
    if (t) {
      const n = E.nivelAtual();
      t.textContent = `Nível ${n.nivel}: ${n.titulo}`;
    }
  }

  // ------------------------------------------------------------- aparência
  function painelAparencia() {
    const cat = CATALOGO[categoria];
    $("#painel").innerHTML = `
      <div class="categorias" role="tablist" aria-label="Parte da aparência">
        ${CATEGORIAS.map(
          (c) => `<button role="tab" data-cat="${c}" aria-selected="${c === categoria}">${esc(CATALOGO[c].titulo)}</button>`
        ).join("")}
      </div>
      <div class="opcoes ${cat.cor ? "cores" : ""}" role="group" aria-label="${esc(cat.titulo)}">
        ${cat.itens
          .map((it) => {
            const livre = E.itemLiberado(it);
            const escolhido = aluno[categoria] === it.id;
            const amostra = cat.cor
              ? `<span class="amostra-cor${it.hex ? "" : " nenhuma"}" style="--c:${it.hex || "transparent"}"></span>`
              : `<span class="amostra-avatar">${desenharAvatar({ ...aluno, [categoria]: it.id })}</span>`;
            return `<button class="opcao" data-id="${it.id}" aria-pressed="${escolhido}" ${livre ? "" : "disabled"}>
              ${amostra}<span>${esc(it.nome)}</span>
              ${livre ? "" : `<span class="opcao-trava">${iconeCadeado()} Nível ${it.nivel}</span>`}
            </button>`;
          })
          .join("")}
      </div>`;
    app.querySelectorAll("[data-cat]").forEach((b) =>
      b.addEventListener("click", () => {
        categoria = b.dataset.cat;
        painelAparencia();
        app.querySelector(`[data-cat="${categoria}"]`).focus();
      })
    );
    app.querySelectorAll(".opcao").forEach((b) =>
      b.addEventListener("click", () => {
        aluno[categoria] = b.dataset.id;
        app.querySelectorAll(".opcao").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
        desenharEspelho();
      })
    );
  }

  // ------------------------------------------------------ broches e boletim
  function painelBroches() {
    const salas = E.salas();
    const ganhos = salas.filter((s) => E.salaConcluida(s.id)).length;
    $("#painel").innerHTML = `
      <p class="nota">${ganhos} de ${salas.length} broches. Cada projeto de sala concluído rende o broche daquela matéria, que aparece na sua roupa.</p>
      <ul class="colecao">
        ${salas
          .map((s) => {
            const ganho = E.salaConcluida(s.id);
            return `<li class="${ganho ? "ganho" : ""}">
              ${desenharBroche(s, ganho)}
              <span class="colecao-nome">${esc(s.nome)}</span>
              <span class="colecao-sala">Sala ${s.id}</span>
            </li>`;
          })
          .join("")}
      </ul>
      <h2 class="boletim-titulo">Boletim</h2>
      <table class="boletim">
        <thead><tr><th scope="col">Sala</th><th scope="col">Atividades</th><th scope="col">Estrelas</th></tr></thead>
        <tbody>${salas
          .map((s) => {
            const lista = E.atividadesDa(s);
            const feitos = lista.filter((e) => E.exConcluido(e.id)).length;
            return `<tr class="${E.salaLiberada(s.id) ? "" : "trancada"}">
              <th scope="row">${s.id}. ${esc(s.nome)}</th>
              <td>${feitos} de ${lista.length}</td>
              <td><span class="estrelas-linha">${iconeEstrela(true)} ${E.estrelasDaSala(s)} de ${lista.length * 3}</span></td>
            </tr>`;
          })
          .join("")}</tbody>
      </table>`;
  }

  function mostrarAba() {
    app.querySelectorAll("[data-aba]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.aba === abaAtual)));
    if (!criando) $("#painel").setAttribute("aria-labelledby", `aba-${abaAtual}`);
    if (abaAtual === "broches") painelBroches();
    else painelAparencia();
  }
  app.querySelectorAll("[data-aba]").forEach((b) =>
    b.addEventListener("click", () => {
      abaAtual = b.dataset.aba;
      mostrarAba();
    })
  );

  // ------------------------------------------------------------------ nome
  $("#nome").addEventListener("input", (e) => {
    aluno.nome = e.target.value;
    $("#erro-nome").hidden = true;
    $("#nome").removeAttribute("aria-invalid");
  });

  $("#pronto").addEventListener("click", () => {
    aluno.nome = aluno.nome.trim();
    if (!aluno.nome) {
      $("#erro-nome").hidden = false;
      $("#nome").setAttribute("aria-invalid", "true");
      $("#nome").setAttribute("aria-describedby", "erro-nome");
      $("#nome").focus();
      return;
    }
    E.definirAluno(aluno);
    ir("/escola");
  });

  $("#reiniciar")?.addEventListener("click", async () => {
    const sim = await confirmar(
      "Apagar todo o progresso?",
      "Seu personagem, as estrelas, os broches e o código salvo serão apagados deste navegador. Não dá para desfazer.",
      { sim: "Apagar tudo", nao: "Cancelar", perigo: true }
    );
    if (sim) {
      E.reiniciar();
      ir("/escola");
    }
  });

  desenharEspelho();
  mostrarAba();
  return () => {};
}
