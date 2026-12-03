// Tela principal: o robô na doca e a rota de capítulos e fases.

import * as E from "./estado.js";
import { desenharRobo } from "./robo.js";
import { esc } from "./texto.js";
import { iconeEstrela, iconeCadeado, barraXp, confirmar, ir } from "./ui.js";

const NOME_TIPO = { escrever: "Escrever", montar: "Montar", prever: "Prever", consertar: "Consertar" };

function proximaPendente() {
  return E.todasFases().find((f) => E.faseLiberada(f.id) && !E.faseConcluida(f.id)) || null;
}

function faseHtml(fase) {
  const liberada = E.faseLiberada(fase.id);
  const concluida = E.faseConcluida(fase.id);
  const estrelas = E.estrelasDa(fase.id);
  const fim = liberada
    ? `<span class="no-estrelas" aria-label="${estrelas.filter(Boolean).length} de 3 estrelas">${estrelas
        .map((e) => iconeEstrela(e))
        .join("")}</span>`
    : `<span class="no-trava" aria-label="Bloqueada">${iconeCadeado()}</span>`;
  const conteudo = `
    <span class="no-id">${fase.id}</span>
    <span class="no-texto"><span class="no-titulo">${esc(fase.titulo)}</span>
      <span class="no-tipo">${NOME_TIPO[fase.tipo]}</span></span>
    ${fim}`;
  if (!liberada) return `<li><span class="no bloqueado">${conteudo}</span></li>`;
  return `<li><a class="no ${concluida ? "concluida" : "aberta"}" href="#/fase/${fase.id}">${conteudo}</a></li>`;
}

function capituloHtml(cap, dados) {
  const modulos = dados.modulos.filter((m) => m.capitulo === cap.id);
  const instalado = E.capituloLiberado(cap.id);
  const seloModulos = modulos.length
    ? `<p class="cap-modulos">${instalado ? "Módulo" : "Instala o módulo"}${modulos.length > 1 ? "s" : ""}:
        ${modulos.map((m) => `<strong>${esc(m.nome)}</strong>`).join(" e ")}</p>`
    : "";
  let classe = "capitulo";
  if (cap.em_breve) classe += " em-breve";
  else if (!instalado) classe += " bloqueado";
  else if (E.capituloConcluido(cap)) classe += " concluido";

  const estrelasCap = cap.fases.reduce((s, f) => s + E.estrelasDa(f.id).filter(Boolean).length, 0);
  return `
    <li class="${classe}">
      <header class="cap-topo">
        <span class="cap-num">Capítulo ${cap.id}</span>
        <h2>${esc(cap.titulo)}</h2>
        <p class="cap-conceito">${esc(cap.conceito)}</p>
        ${cap.fases.length ? `<span class="cap-estrelas">${iconeEstrela(true)} ${estrelasCap} de ${cap.fases.length * 3}</span>` : ""}
      </header>
      <p class="cap-desc">${esc(cap.descricao)}</p>
      ${seloModulos}
      ${
        cap.em_breve
          ? `<p class="nota">Em construção.</p>`
          : instalado
            ? `<ol class="fases">${cap.fases.map(faseHtml).join("")}</ol>`
            : `<p class="nota">${iconeCadeado()} Conclua o capítulo ${cap.id - 1} para liberar.</p>`
      }
    </li>`;
}

export function telaEstacao(app) {
  const est = E.obter();
  const dados = E.dadosFases();
  const n = E.nivelDe(est.xp);
  const prox = proximaPendente();

  app.innerHTML = `
  <main class="tela tela-estacao">
    <header class="barra"><span class="marca">Estação Código</span></header>
    <div class="estacao-grid">
      <aside class="doca" aria-label="Seu robô">
        <div class="doca-robo">${desenharRobo(est.robo, { modulos: E.modulosInstalados(), titulo: est.robo.nome, classe: "grande" })}</div>
        <h1 tabindex="-1">${esc(est.robo.nome)}</h1>
        <p class="patente">${esc(n.patente)}</p>
        ${barraXp()}
        <p class="total-estrelas">${iconeEstrela(true)} ${E.totalEstrelas()} de ${E.maxEstrelas()} estrelas</p>
        <div class="doca-acoes">
          <a class="botao secundario" href="#/oficina/aparencia">Personalizar robô</a>
          <a class="botao secundario" href="#/oficina/modulos">Ver comandos</a>
        </div>
      </aside>

      <section class="rota" aria-labelledby="titulo-rota">
        ${
          prox
            ? `<a class="continuar" href="#/fase/${prox.id}">
                 <span class="continuar-rotulo">Próxima fase</span>
                 <span class="continuar-titulo">${prox.id} ${esc(prox.titulo)}</span>
               </a>`
            : `<div class="continuar feito"><span class="continuar-titulo">Todas as fases disponíveis estão concluídas.</span>
                 <span class="continuar-rotulo">Volte às fases para buscar as estrelas que faltam.</span></div>`
        }
        <h2 id="titulo-rota" class="rota-titulo">Rota da missão</h2>
        <ol class="capitulos">${dados.capitulos.map((c) => capituloHtml(c, dados)).join("")}</ol>
        <footer class="rodape">
          <button class="link-perigo" id="apagar">Apagar progresso</button>
        </footer>
      </section>
    </div>
  </main>`;

  app.querySelector("#apagar").addEventListener("click", async () => {
    const ok = await confirmar(
      "Apagar todo o progresso?",
      "O robô, a experiência, as estrelas e o código salvo neste navegador serão apagados. Isso não pode ser desfeito.",
      { sim: "Apagar progresso", perigo: true }
    );
    if (ok) {
      E.reiniciar();
      ir("/estacao");
    }
  });
  return () => {};
}
