// Pequenas peças de interface compartilhadas pelas telas.

import { esc } from "./texto.js";
import * as E from "./estado.js";

export function ir(rota) {
  if (location.hash === "#" + rota) window.dispatchEvent(new HashChangeEvent("hashchange"));
  else location.hash = rota;
}

/** Abre um <dialog> modal. Devolve o elemento; ele se remove ao fechar. */
export function abrirModal(html, { classe = "", aoFechar } = {}) {
  const dialog = document.createElement("dialog");
  dialog.className = `modal ${classe}`;
  dialog.innerHTML = html;
  document.body.appendChild(dialog);
  dialog.addEventListener("close", () => {
    dialog.remove();
    aoFechar?.(dialog.returnValue);
  });
  dialog.showModal();
  return dialog;
}

export function confirmar(titulo, texto, { sim = "Confirmar", nao = "Cancelar", perigo = false } = {}) {
  return new Promise((resolver) => {
    abrirModal(
      `<form method="dialog" class="modal-corpo">
        <h2>${esc(titulo)}</h2>
        <p>${esc(texto)}</p>
        <div class="modal-acoes">
          <button value="nao" class="botao secundario">${esc(nao)}</button>
          <button value="sim" class="botao ${perigo ? "perigo" : "primario"}">${esc(sim)}</button>
        </div>
      </form>`,
      { aoFechar: (v) => resolver(v === "sim") }
    );
  });
}

export function iconeEstrela(cheia, titulo = "") {
  return `<svg class="estrela ${cheia ? "cheia" : "vazia"}" viewBox="0 0 24 24" aria-hidden="true"${titulo ? ` data-titulo="${esc(titulo)}"` : ""}>
    <path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5-4.9-4.6 6.6-.8z"/></svg>`;
}

export function iconeCadeado() {
  return `<svg class="cadeado" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/>
    <path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>`;
}

export function barraXp() {
  const n = E.nivelDe(E.obter().xp);
  const xp = E.obter().xp;
  const texto = n.proximo === null ? `${xp} XP, nível máximo` : `${xp} de ${n.proximo} XP`;
  return `<div class="xp">
    <div class="xp-topo"><span>Nível ${n.nivel}</span><span>${texto}</span></div>
    <div class="xp-barra" role="progressbar" aria-label="Experiência até o próximo nível"
      aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(n.progresso * 100)}">
      <span style="width:${(n.progresso * 100).toFixed(1)}%"></span></div>
  </div>`;
}
