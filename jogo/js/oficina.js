// Criação do personagem (primeira visita) e Oficina (personalizar depois).

import * as E from "./estado.js";
import { PECAS, CATEGORIAS, desenharRobo, roboPadrao } from "./robo.js";
import { esc } from "./texto.js";
import { ir, iconeCadeado, barraXp } from "./ui.js";

export function telaOficina(app, { modo, aba = "aparencia" }) {
  const criando = modo === "criar";
  let robo = E.obter().robo ? { ...E.obter().robo } : roboPadrao();
  let categoria = "chassi";
  let abaAtual = aba === "modulos" && !criando ? "modulos" : "aparencia";
  const modulos = criando ? ["locomocao", "garra"] : E.modulosInstalados();
  const nivel = E.nivelDe(E.obter().xp).nivel;

  function opcoesHtml() {
    const cat = CATEGORIAS.find((c) => c.id === categoria);
    return PECAS[cat.lista]
      .map((p) => {
        const liberada = nivel >= p.nivel;
        const ativa = robo[categoria] === p.id;
        const amostra =
          cat.lista === "cor"
            ? `<span class="amostra-cor" style="--c:${p.hex}"></span>`
            : `<span class="amostra-robo">${desenharRobo({ ...robo, [categoria]: p.id }, { modulos })}</span>`;
        return `<button type="button" class="opcao" data-id="${p.id}" aria-pressed="${ativa}" ${liberada ? "" : "disabled"}>
          ${amostra}
          <span class="opcao-nome">${esc(p.nome)}</span>
          ${liberada ? "" : `<span class="opcao-trava">${iconeCadeado()}Nível ${p.nivel}</span>`}
        </button>`;
      })
      .join("");
  }

  function modulosHtml() {
    const dados = E.dadosFases();
    return dados.modulos
      .map((m) => {
        const ok = modulos.includes(m.id);
        return `<article class="modulo ${ok ? "instalado" : "bloqueado"}">
          <header>
            <h3>${esc(m.nome)}</h3>
            <span class="selo">${ok ? "Instalado" : `${iconeCadeado()} Capítulo ${m.capitulo}`}</span>
          </header>
          <p>${esc(m.descricao)}</p>
          ${
            ok
              ? `<ul class="lista-comandos">${m.comandos
                  .map((c) => `<li><code>${esc(c.assinatura)}</code><span>${esc(c.descricao)}</span></li>`)
                  .join("")}</ul>`
              : `<p class="nota">Conclua o capítulo ${m.capitulo - 1} para instalar este módulo.</p>`
          }
        </article>`;
      })
      .join("");
  }

  function render() {
    const n = E.nivelDe(E.obter().xp);
    app.innerHTML = `
    <main class="tela tela-oficina">
      <header class="barra">
        ${criando ? `<span class="marca">Estação Código</span>` : `<a class="voltar" href="#/estacao">Voltar à estação</a>`}
      </header>
      <div class="oficina-grid">
        <section class="palco" aria-label="Seu robô">
          <div class="palco-robo">${desenharRobo(robo, { modulos, titulo: robo.nome, classe: "grande" })}</div>
          <label class="placa-nome">
            <span>Nome do robô</span>
            <input id="nome" maxlength="16" value="${esc(robo.nome)}" autocomplete="off">
          </label>
          ${criando ? "" : `<p class="patente">${esc(n.patente)}</p>${barraXp()}`}
        </section>

        <section class="bancada">
          ${
            criando
              ? `<h1 tabindex="-1">Monte seu robô</h1>
                 <p class="intro">Ele vai te acompanhar por toda a estação. Ao resolver fases, você ganha experiência, sobe de nível e libera peças novas. A cada capítulo concluído, o robô recebe um módulo com comandos novos.</p>`
              : `<h1 tabindex="-1">Oficina</h1>
                 <div class="abas" role="tablist" aria-label="Seções da oficina">
                   <button role="tab" data-aba="aparencia" aria-selected="${abaAtual === "aparencia"}">Aparência</button>
                   <button role="tab" data-aba="modulos" aria-selected="${abaAtual === "modulos"}">Módulos e comandos</button>
                 </div>`
          }
          ${
            abaAtual === "aparencia"
              ? `<div class="categorias" role="tablist" aria-label="Peças">
                   ${CATEGORIAS.map(
                     (c) => `<button role="tab" data-cat="${c.id}" aria-selected="${c.id === categoria}">${esc(c.nome)}</button>`
                   ).join("")}
                 </div>
                 <div class="opcoes ${categoria.startsWith("cor") ? "cores" : ""}" role="group" aria-label="Opções">${opcoesHtml()}</div>
                 ${
                   criando
                     ? `<p class="nota">Peças com cadeado são liberadas quando você sobe de nível.</p>
                        <button class="botao primario grande" id="ativar">Ativar ${esc(robo.nome || "robô")}</button>`
                     : `<p class="nota" id="salvo" aria-live="polite">As mudanças são salvas automaticamente.</p>`
                 }`
              : `<div class="modulos">${modulosHtml()}</div>`
          }
        </section>
      </div>
    </main>`;
    ligar();
  }

  function atualizarRobo() {
    app.querySelector(".palco-robo").innerHTML = desenharRobo(robo, { modulos, titulo: robo.nome, classe: "grande" });
    if (!criando) E.definirRobo(robo);
  }

  function ligar() {
    app.querySelectorAll("[data-aba]").forEach((b) =>
      b.addEventListener("click", () => {
        abaAtual = b.dataset.aba;
        history.replaceState(null, "", `#/oficina/${abaAtual}`);
        render();
      })
    );
    app.querySelectorAll("[data-cat]").forEach((b) =>
      b.addEventListener("click", () => {
        categoria = b.dataset.cat;
        render();
        app.querySelector(`[data-cat="${categoria}"]`).focus();
      })
    );
    app.querySelectorAll(".opcao").forEach((b) =>
      b.addEventListener("click", () => {
        robo[categoria] = b.dataset.id;
        app.querySelectorAll(".opcao").forEach((o) => o.setAttribute("aria-pressed", o === b));
        atualizarRobo();
      })
    );
    const nome = app.querySelector("#nome");
    nome.addEventListener("input", () => {
      robo.nome = nome.value.trim() || "Robô";
      const ativar = app.querySelector("#ativar");
      if (ativar) ativar.textContent = `Ativar ${robo.nome}`;
      if (!criando) E.definirRobo(robo);
    });
    app.querySelector("#ativar")?.addEventListener("click", () => {
      robo.nome = robo.nome.trim() || "Robô";
      E.definirRobo(robo);
      ir("/estacao");
    });
  }

  render();
  return () => {};
}
