// Ponto de entrada: carrega as fases, o progresso salvo e escolhe a tela.

import * as E from "./estado.js";
import { iniciarMotor } from "./motor.js";
import { telaOficina } from "./oficina.js";
import { telaEstacao } from "./estacao.js";
import { telaFase } from "./fase.js";

const app = document.getElementById("app");
let limpar = null;

function rotear() {
  if (limpar) limpar();
  limpar = null;
  const [, rota, arg] = (location.hash.slice(1) || "/estacao").split("/");

  if (!E.obter().robo) {
    limpar = telaOficina(app, { modo: "criar" });
  } else if (rota === "oficina") {
    limpar = telaOficina(app, { modo: "oficina", aba: arg });
  } else if (rota === "fase" && E.faseLiberada(arg)) {
    limpar = telaFase(app, arg);
  } else {
    limpar = telaEstacao(app);
  }
  window.scrollTo(0, 0);
  app.querySelector("h1")?.focus({ preventScroll: true });
}

async function iniciar() {
  try {
    const resposta = await fetch("dados/fases.json");
    E.carregar(await resposta.json());
  } catch {
    app.innerHTML = `<main class="tela erro-carga"><h1>Não foi possível abrir o jogo</h1>
      <p>Abra o jogo por um servidor (por exemplo <code>python3 -m http.server</code> dentro da pasta <code>jogo</code>) e não direto pelo arquivo.</p></main>`;
    return;
  }
  iniciarMotor();
  window.addEventListener("hashchange", rotear);
  rotear();
}

iniciar();
