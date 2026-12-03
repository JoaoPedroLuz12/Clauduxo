// Ponto de entrada: carrega as salas, o progresso salvo e escolhe a tela.
//
// Rotas:  #/escola (corredor)  #/armario  #/sala/3  #/sala/3/3-2

import * as E from "./estado.js";
import { iniciarMotor } from "./motor.js";
import { telaArmario } from "./armario.js";
import { telaCorredor } from "./corredor.js";
import { telaSala } from "./sala.js";
import { telaExercicio } from "./exercicio.js";

const app = document.getElementById("app");
let limpar = null;

function rotear() {
  if (limpar) limpar();
  limpar = null;
  document.querySelectorAll("dialog").forEach((d) => d.remove());
  const [, rota, arg, arg2] = (location.hash.slice(1) || "/escola").split("/");

  if (!E.obter().aluno) {
    limpar = telaArmario(app, { modo: "criar" });
  } else if (rota === "armario") {
    limpar = telaArmario(app, { modo: "armario", aba: arg });
  } else if (rota === "sala" && arg2 && E.exLiberado(arg2) && E.acharExercicio(arg2)?.sala.id === Number(arg)) {
    limpar = telaExercicio(app, arg2);
  } else if (rota === "sala" && !arg2 && E.salaLiberada(arg)) {
    limpar = telaSala(app, Number(arg));
  } else {
    limpar = telaCorredor(app);
  }
  document.title = tituloDaPagina();
  window.scrollTo(0, 0);
  (app.querySelector("[data-foco]") || app.querySelector("h1"))?.focus({ preventScroll: true });
}

function tituloDaPagina() {
  const h1 = app.querySelector("h1")?.textContent.trim();
  return h1 && h1 !== "Corredor da escola" ? `${h1} | Escola Código` : "Escola Código";
}

async function iniciar() {
  try {
    const resposta = await fetch("dados/salas.json");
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
