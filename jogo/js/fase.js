// Tela de uma fase: missão, mapa, código, execução passo a passo e resultado.

import * as E from "./estado.js";
import { executar as executarNoMotor, aoMudarEstado, estadoMotor } from "./motor.js";
import { criarEditor } from "./editor.js";
import { criarMapa } from "./mapa.js";
import { traduzirErro } from "./erros.js";
import { desenharRobo } from "./robo.js";
import { esc, md, contarLinhasUteis } from "./texto.js";
import { abrirModal, iconeEstrela, barraXp, ir } from "./ui.js";

const VELOCIDADES = [1100, 650, 380, 200, 90]; // ms por quadro
const NOME_TIPO = { escrever: "Escrever", montar: "Montar", prever: "Prever", consertar: "Consertar" };
const NOME_CATEGORIA = { chassi: "Chassi", visor: "Visor", antena: "Antena", cor: "Cor" };

function embaralhar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function telaFase(app, faseId) {
  const dados = E.dadosFases();
  const fase = E.acharFase(faseId);
  const cap = dados.capitulos.find((c) => c.id === fase.capitulo);
  const comandos = E.comandosDoCapitulo(cap.id);
  const nomesComandos = comandos.map((c) => c.nome).filter((n) => n !== "print");
  const faseExec = { cenarios: fase.cenarios, objetivo: fase.objetivo, comandos: nomesComandos };
  const robo = E.obter().robo;
  const modulos = E.modulosInstalados();
  const varios = fase.cenarios.length > 1;

  let dicasVistas = 0;
  let tentativas = 0;
  let acertouPrimeira = null;
  let respostaEscolhida = null;
  let ocupado = false;
  let velocidade = 2;
  let mapa = null;
  let editor = null;
  let play = null;
  let venceu = false;

  // Peças do modo "montar".
  let disponiveis = [];
  let programa = [];
  if (fase.tipo === "montar") {
    disponiveis = embaralhar(
      [...fase.linhas, ...(fase.distratores || [])].map((texto, i) => ({ id: i, texto }))
    );
  }

  const terceiraMeta = {
    escrever: `Usar até ${fase.linhas_meta} linhas`,
    consertar: `Usar até ${fase.linhas_meta} linhas`,
    montar: "Acertar na primeira execução",
    prever: "Acertar de primeira",
  }[fase.tipo];
  const metas = ["Concluir a fase", "Sem usar dicas", terceiraMeta];
  const estrelasAntes = E.estrelasDa(fase.id);

  // ------------------------------------------------------------- estrutura
  app.innerHTML = `
  <main class="tela tela-fase">
    <header class="barra">
      <a class="voltar" href="#/estacao">Estação</a>
      <div class="barra-titulo">
        <span class="fase-id">Fase ${fase.id} <span class="fase-tipo">${NOME_TIPO[fase.tipo]}</span></span>
        <h1 tabindex="-1">${esc(fase.titulo)}</h1>
      </div>
      <ul class="metas" aria-label="Estrelas desta fase">
        ${metas.map((m, i) => `<li class="${estrelasAntes[i] ? "obtida" : ""}">${iconeEstrela(estrelasAntes[i])}<span>${esc(m)}</span></li>`).join("")}
      </ul>
    </header>

    <div class="fase-grid">
      <section class="col-missao" aria-label="Missão">
        <p class="briefing">${esc(fase.briefing)}</p>
        <p class="objetivo"><strong>Objetivo:</strong> ${esc(fase.objetivo_texto)}</p>
        <details class="explicacao" open>
          <summary>Como funciona</summary>
          <div class="texto">${md(fase.explicacao)}</div>
        </details>
        <details class="comandos">
          <summary>Comandos do robô</summary>
          <ul class="lista-comandos">
            ${comandos
              .map(
                (c) => `<li${c.novo && cap.id > 1 ? ' class="novo"' : ""}><code>${esc(c.assinatura)}</code>
                  <span>${esc(c.descricao)}${c.novo && cap.id > 1 ? ' <em class="selo-novo">novo</em>' : ""}</span></li>`
              )
              .join("")}
          </ul>
        </details>
        <div class="dicas">
          <ol class="dicas-lista"></ol>
          <button class="botao secundario" id="dica"></button>
        </div>
      </section>

      <section class="col-mapa" aria-label="Mapa">
        ${
          varios
            ? `<div class="cenarios" role="tablist" aria-label="Cenários">${fase.cenarios
                .map((_, i) => `<button role="tab" data-cenario="${i}" aria-selected="${i === 0}">Cenário ${i + 1}</button>`)
                .join("")}</div>`
            : ""
        }
        <div class="mapa-alvo"></div>
        <div class="controles">
          <div class="controles-principais">
            ${
              fase.tipo === "prever"
                ? ""
                : `<button class="botao primario" id="executar">Executar</button>
                   <button class="botao secundario" id="passo">Passo a passo</button>`
            }
          </div>
          <div class="controles-reproducao" aria-label="Reprodução">
            <button class="botao icone" id="voltar" aria-label="Passo anterior" title="Passo anterior">
              <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
            <button class="botao icone" id="pausar" aria-label="Pausar" title="Pausar">
              <svg viewBox="0 0 24 24" class="i-pausa"><path d="M9 6v12M15 6v12"/></svg>
              <svg viewBox="0 0 24 24" class="i-play" hidden><path d="M8 5l11 7-11 7z"/></svg></button>
            <button class="botao icone" id="avancar" aria-label="Próximo passo" title="Próximo passo">
              <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
            <label class="velocidade">Velocidade
              <input type="range" id="velocidade" min="0" max="4" step="1" value="${velocidade}">
            </label>
          </div>
        </div>
        <div class="status" id="status" role="status" aria-live="polite"></div>
      </section>

      <section class="col-codigo" aria-label="Código">
        <div class="codigo-topo">
          <h2>${fase.tipo === "montar" ? "Seu programa" : fase.tipo === "prever" ? "Programa" : "Seu código"}</h2>
          ${fase.tipo === "escrever" || fase.tipo === "consertar" ? `<button class="link" id="restaurar">Restaurar código inicial</button>` : ""}
        </div>
        <div class="area-codigo"></div>
        <p class="dica-editor" id="dica-editor">${
          fase.tipo === "montar"
            ? "Clique numa peça para colocá-la no programa ou tirá-la dele. As setas mudam a ordem."
            : fase.tipo === "prever"
              ? "Leia o programa e escolha uma resposta."
              : "Ctrl+Enter executa. Tab faz o recuo. Para sair do editor com o teclado, aperte Esc e depois Tab."
        }</p>
        <div class="paineis">
          <div class="painel-vars">
            <h2>Variáveis</h2>
            <div class="vars"></div>
          </div>
          <div class="painel-console">
            <h2>Console</h2>
            <pre class="console"></pre>
          </div>
        </div>
      </section>
    </div>
  </main>`;

  const $ = (s) => app.querySelector(s);
  const statusEl = $("#status");

  // ------------------------------------------------------------------ mapa
  function trocarCenario(i) {
    mapa = criarMapa($(".mapa-alvo"), fase.cenarios[i], robo, modulos);
    app.querySelectorAll("[data-cenario]").forEach((b) => b.setAttribute("aria-selected", String(Number(b.dataset.cenario) === i)));
  }
  trocarCenario(0);
  app.querySelectorAll("[data-cenario]").forEach((b) =>
    b.addEventListener("click", () => {
      pararReproducao();
      trocarCenario(Number(b.dataset.cenario));
      limparPaineis();
    })
  );

  // ---------------------------------------------------------------- código
  const areaCodigo = $(".area-codigo");

  function montarParsons() {
    areaCodigo.innerHTML = `
      <ol class="parsons programa" aria-label="Seu programa">${
        programa.length
          ? programa
              .map(
                (p, i) => `<li class="peca" data-linha="${i + 1}">
                <button class="peca-texto" data-tirar="${i}" aria-label="Tirar do programa: ${esc(p.texto.trim())}"><code>${esc(p.texto)}</code></button>
                <span class="peca-ordem">
                  <button class="botao icone mini" data-subir="${i}" aria-label="Subir" ${i === 0 ? "disabled" : ""}><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button>
                  <button class="botao icone mini" data-descer="${i}" aria-label="Descer" ${i === programa.length - 1 ? "disabled" : ""}><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
                </span></li>`
              )
              .join("")
          : `<li class="vazio">Clique nas peças abaixo para montar o programa.</li>`
      }</ol>
      <h3 class="pecas-titulo">Peças disponíveis</h3>
      <ul class="parsons disponiveis">${
        disponiveis.length
          ? disponiveis
              .map(
                (p, i) => `<li class="peca"><button class="peca-texto" data-por="${i}" aria-label="Colocar no programa: ${esc(p.texto.trim())}"><code>${esc(p.texto)}</code></button></li>`
              )
              .join("")
          : `<li class="vazio">Todas as peças estão no programa.</li>`
      }</ul>`;
    const mexer = (fn) => (e) => {
      pararReproducao();
      fn(Number(e.currentTarget.dataset[Object.keys(e.currentTarget.dataset)[0]]));
      montarParsons();
    };
    areaCodigo.querySelectorAll("[data-por]").forEach((b) => b.addEventListener("click", mexer((i) => programa.push(...disponiveis.splice(i, 1)))));
    areaCodigo.querySelectorAll("[data-tirar]").forEach((b) => b.addEventListener("click", mexer((i) => disponiveis.push(...programa.splice(i, 1)))));
    areaCodigo.querySelectorAll("[data-subir]").forEach((b) =>
      b.addEventListener("click", mexer((i) => ([programa[i - 1], programa[i]] = [programa[i], programa[i - 1]])))
    );
    areaCodigo.querySelectorAll("[data-descer]").forEach((b) =>
      b.addEventListener("click", mexer((i) => ([programa[i + 1], programa[i]] = [programa[i], programa[i + 1]])))
    );
  }

  function montarPrever() {
    areaCodigo.innerHTML = `<div class="editor-alvo"></div>
      <fieldset class="pergunta">
        <legend>${esc(fase.pergunta)}</legend>
        <div class="opcoes-resposta">${fase.opcoes
          .map((o) => `<button class="resposta" data-resposta="${o.id}"><pre>${esc(o.texto)}</pre></button>`)
          .join("")}</div>
      </fieldset>`;
    editor = criarEditor(areaCodigo.querySelector(".editor-alvo"), { valor: fase.codigo.replace(/\n$/, ""), somenteLeitura: true, rotulo: "Programa" });
    // O programa do "prever" é curto: o editor fica do tamanho do código.
    const linhas = fase.codigo.replace(/\n$/, "").split("\n").length;
    areaCodigo.querySelector(".editor").style.height = `calc(${linhas} * var(--linha-codigo) + 30px)`;
    areaCodigo.querySelectorAll("[data-resposta]").forEach((b) =>
      b.addEventListener("click", () => {
        if (ocupado || venceu) return;
        respostaEscolhida = b.dataset.resposta;
        if (acertouPrimeira === null) acertouPrimeira = respostaEscolhida === fase.resposta;
        areaCodigo.querySelectorAll("[data-resposta]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
        rodar(false);
      })
    );
  }

  if (fase.tipo === "montar") montarParsons();
  else if (fase.tipo === "prever") montarPrever();
  else {
    const salvo = E.obter().codigos[fase.id];
    editor = criarEditor(areaCodigo, {
      valor: salvo ?? fase.codigo_inicial,
      aoMudar: (texto) => {
        E.salvarCodigo(fase.id, texto);
        if (play) pararReproducao();
      },
    });
    $("#restaurar").addEventListener("click", () => {
      pararReproducao();
      editor.definir(fase.codigo_inicial);
      E.salvarCodigo(fase.id, fase.codigo_inicial);
      editor.focar();
    });
  }

  function obterCodigo() {
    if (fase.tipo === "montar") return programa.map((p) => p.texto).join("\n") + "\n";
    if (fase.tipo === "prever") return fase.codigo;
    return editor.obter();
  }

  function destacarLinha(linha, tipo) {
    if (fase.tipo === "montar") {
      areaCodigo.querySelectorAll(".programa .peca").forEach((el) => {
        el.classList.toggle("execucao", tipo === "execucao" && Number(el.dataset.linha) === linha);
        el.classList.toggle("erro", tipo === "erro" && Number(el.dataset.linha) === linha);
      });
    } else editor?.destacar(linha, tipo);
  }

  // ----------------------------------------------------------------- dicas
  function atualizarDicas() {
    const botao = $("#dica");
    $(".dicas-lista").innerHTML = fase.dicas
      .slice(0, dicasVistas)
      .map((d) => `<li>${esc(d)}</li>`)
      .join("");
    if (dicasVistas >= fase.dicas.length) {
      botao.hidden = true;
    } else {
      botao.textContent = `Mostrar dica ${dicasVistas + 1} de ${fase.dicas.length}`;
      botao.title = dicasVistas === 0 ? "Usar uma dica tira a estrela Sem usar dicas desta tentativa" : "";
    }
  }
  $("#dica").addEventListener("click", () => {
    dicasVistas++;
    atualizarDicas();
  });
  atualizarDicas();

  // ------------------------------------------------------- painéis e status
  function limparPaineis() {
    $(".vars").innerHTML = `<p class="vazio">Quando o programa guardar um valor com <code>=</code>, a variável aparece aqui.</p>`;
    $(".console").textContent = "";
    $(".console").dataset.vazio = "O que o robô exibir com print aparece aqui.";
    destacarLinha(null);
  }
  limparPaineis();

  function mostrarVars(frame, anterior) {
    const nomes = Object.keys(frame.v);
    if (!nomes.length) {
      $(".vars").innerHTML = `<p class="vazio">Quando o programa guardar um valor com <code>=</code>, a variável aparece aqui.</p>`;
      return;
    }
    $(".vars").innerHTML = `<table><thead><tr><th>Nome</th><th>Valor</th><th>Tipo</th></tr></thead><tbody>${nomes
      .map((n) => {
        const [valor, tipo] = frame.v[n];
        const mudou = !anterior || !anterior.v[n] || anterior.v[n][0] !== valor;
        return `<tr class="${mudou ? "mudou" : ""}"><td><code>${esc(n)}</code></td><td><code>${esc(valor)}</code></td><td>${esc(tipo)}</td></tr>`;
      })
      .join("")}</tbody></table>`;
  }

  function status(tipo, html) {
    statusEl.className = `status ${tipo}`;
    statusEl.innerHTML = html;
  }

  function statusMotor(estado, msg) {
    if (ocupado || play) return;
    if (estado === "carregando")
      status("info", "Carregando o Python do robô. Na primeira vez isso pode levar alguns segundos.");
    else if (estado === "falhou")
      status("erro", `<strong>Não foi possível carregar o Python.</strong><p>Verifique a conexão com a internet e recarregue a página. (${esc(msg)})</p>`);
    else if (!statusEl.dataset.usado)
      status(
        "info",
        {
          prever: "Escolha uma resposta para ver o programa rodar.",
          montar: "Pronto. Monte o programa com as peças e clique em Executar.",
          consertar: "Pronto. Execute o programa para ver onde ele falha.",
        }[fase.tipo] || "Pronto. Escreva o programa e clique em Executar."
      );
    atualizarControles();
  }
  const desligarMotor = aoMudarEstado(statusMotor);

  // ------------------------------------------------------------ reprodução
  const intervalo = () => VELOCIDADES[velocidade];

  function framesAtuais() {
    return play.resultado.cenarios[play.indices[play.k]].frames;
  }

  function mostrarFrame(i) {
    play.i = i;
    const frames = framesAtuais();
    const frame = frames[i];
    mapa.mostrar(frame, { duracao: Math.min(intervalo() * 0.8, 320) });
    destacarLinha(frame.l, frame.e === "erro" ? "erro" : "execucao");
    mostrarVars(frame, frames[i - 1]);
    const consoleEl = $(".console");
    consoleEl.textContent = frame.o;
    consoleEl.scrollTop = consoleEl.scrollHeight;
    if (varios) {
      const n = play.indices[play.k];
      $(".mapa-alvo .mapa-moldura").dataset.cenario = `Cenário ${n + 1} de ${fase.cenarios.length}`;
    }
  }

  function avancar() {
    if (!play || play.terminou) return false;
    if (play.i < framesAtuais().length - 1) {
      mostrarFrame(play.i + 1);
      return true;
    }
    if (play.k < play.indices.length - 1) {
      play.k++;
      trocarCenario(play.indices[play.k]);
      mostrarFrame(0);
      return true;
    }
    play.terminou = true;
    clearTimeout(play.timer);
    play.aoTerminar();
    atualizarControles();
    return false;
  }

  function voltar() {
    if (!play) return;
    if (play.i > 0) mostrarFrame(play.i - 1);
    else if (play.k > 0) {
      play.k--;
      trocarCenario(play.indices[play.k]);
      mostrarFrame(framesAtuais().length - 1);
    }
  }

  function agendar() {
    clearTimeout(play.timer);
    play.timer = setTimeout(() => {
      if (play && !play.pausado && avancar()) agendar();
    }, intervalo());
  }

  function pararReproducao() {
    if (play) clearTimeout(play.timer);
    play = null;
    destacarLinha(null);
    atualizarControles();
  }

  function atualizarControles() {
    const pronto = estadoMotor() === "pronto";
    const exec = $("#executar");
    const passo = $("#passo");
    if (exec) exec.disabled = !pronto || ocupado;
    if (passo) passo.disabled = !pronto || ocupado;
    app.querySelectorAll("[data-resposta]").forEach((b) => (b.disabled = !pronto || ocupado || venceu || b.classList.contains("errada")));
    const temPlay = Boolean(play);
    $("#voltar").disabled = !temPlay;
    $("#avancar").disabled = !temPlay || play.terminou;
    $("#pausar").disabled = !temPlay || play.terminou;
    const pausado = !temPlay || play.pausado || play.terminou;
    $("#pausar .i-pausa").toggleAttribute("hidden", pausado);
    $("#pausar .i-play").toggleAttribute("hidden", !pausado);
    $("#pausar").setAttribute("aria-label", pausado ? "Continuar" : "Pausar");
    $("#pausar").title = pausado ? "Continuar" : "Pausar";
  }

  $("#pausar").addEventListener("click", () => {
    if (!play || play.terminou) return;
    play.pausado = !play.pausado;
    if (!play.pausado) agendar();
    else clearTimeout(play.timer);
    atualizarControles();
  });
  $("#avancar").addEventListener("click", () => {
    if (!play) return;
    play.pausado = true;
    clearTimeout(play.timer);
    avancar();
    atualizarControles();
  });
  $("#voltar").addEventListener("click", () => {
    if (!play) return;
    play.pausado = true;
    clearTimeout(play.timer);
    voltar();
    atualizarControles();
  });
  $("#velocidade").addEventListener("input", (e) => {
    velocidade = Number(e.target.value);
    if (play && !play.pausado && !play.terminou) agendar();
  });

  // -------------------------------------------------------------- execução
  async function rodar(modoPasso) {
    if (ocupado || estadoMotor() !== "pronto") return;
    const codigo = obterCodigo();
    if (fase.tipo === "montar" && !programa.length) {
      status("erro", "<strong>O programa está vazio.</strong><p>Clique nas peças disponíveis para colocá-las no programa.</p>");
      return;
    }
    pararReproducao();
    ocupado = true;
    statusEl.dataset.usado = "1";
    tentativas++;
    status("info", "Executando...");
    atualizarControles();
    let resultado;
    try {
      resultado = await executarNoMotor(codigo, faseExec);
    } catch (erro) {
      ocupado = false;
      status("erro", `<strong>Erro interno do jogo.</strong><p>${esc(erro.message)}</p>`);
      atualizarControles();
      return;
    }
    ocupado = false;

    if (resultado.tempoEsgotado) {
      status("erro", "<strong>O programa demorou demais.</strong><p>Ele foi interrompido depois de 8 segundos. Procure uma conta enorme ou um laço que nunca termina.</p>");
      atualizarControles();
      return;
    }
    if (resultado.sintaxe) {
      mostrarErro(resultado.sintaxe, null);
      atualizarControles();
      return;
    }
    const falhou = resultado.cenarios.findIndex((c) => !c.ok);
    const indices = falhou === -1 ? resultado.cenarios.map((_, i) => i) : [falhou];
    status("info", modoPasso ? "Modo passo a passo: use as setas para avançar e voltar." : "Executando...");
    play = {
      resultado,
      indices,
      k: 0,
      i: 0,
      timer: null,
      pausado: modoPasso,
      terminou: false,
      aoTerminar: () => concluir(resultado, falhou, codigo),
    };
    trocarCenario(indices[0]);
    mostrarFrame(0);
    if (!modoPasso) agendar();
    atualizarControles();
  }

  function rotuloCenario(i) {
    if (!varios) return "";
    const c = fase.cenarios[i];
    return `No cenário ${i + 1}${c.painel !== undefined ? ` (painel ${c.painel})` : ""}: `;
  }

  function mostrarErro(erro, cenarioIdx) {
    const ultimo = play ? framesAtuais().at(-1) : null;
    const t = traduzirErro(erro, {
      comandos: nomesComandos,
      modulos: dados.modulos,
      variaveis: ultimo ? Object.keys(ultimo.v) : [],
    });
    const onde = t.linha ? ` <span class="linha-erro">linha ${t.linha}</span>` : "";
    status("erro", `<strong>${cenarioIdx !== null ? esc(rotuloCenario(cenarioIdx)) : ""}${t.titulo}</strong>${onde}<p>${t.html}</p>`);
    if (t.linha) destacarLinha(t.linha, "erro");
  }

  function concluir(resultado, falhou, codigo) {
    if (fase.tipo === "prever") return concluirPrever();
    if (falhou === -1) return vitoria(codigo);
    const c = resultado.cenarios[falhou];
    if (c.erro) return mostrarErro(c.erro, falhou);
    let html = `<strong>${esc(rotuloCenario(falhou))}${esc(c.falha.motivo)}</strong>`;
    if (c.falha.esperado) {
      html += `<div class="comparar"><div><span>Esperado</span><pre>${esc(c.falha.esperado.join("\n"))}</pre></div>
        <div><span>Exibido</span><pre>${esc(c.falha.obtido.join("\n")) || "(nada)"}</pre></div></div>`;
    } else if (varios && falhou > 0) {
      html += "<p>Os cenários anteriores funcionaram. O programa precisa funcionar em todos.</p>";
    }
    status("erro", html);
  }

  function concluirPrever() {
    const opcao = fase.opcoes.find((o) => o.id === respostaEscolhida);
    const certa = respostaEscolhida === fase.resposta;
    if (certa) {
      status("sucesso", `<strong>Resposta certa!</strong><p>${esc(opcao.explicacao)}</p>`);
      return vitoria(fase.codigo);
    }
    app.querySelector(`[data-resposta="${respostaEscolhida}"]`)?.classList.add("errada");
    status("erro", `<strong>Não foi essa.</strong><p>${esc(opcao.explicacao)}</p><p>Veja a execução de novo com as setas e escolha outra resposta.</p>`);
    atualizarControles();
  }

  // --------------------------------------------------------------- vitória
  function vitoria(codigo) {
    const terceira =
      fase.tipo === "montar"
        ? tentativas === 1
        : fase.tipo === "prever"
          ? acertouPrimeira === true
          : contarLinhasUteis(codigo) <= fase.linhas_meta;
    const estrelas = [true, dicasVistas === 0, terceira];
    const mudou = E.registrarVitoria(fase.id, estrelas);
    venceu = fase.tipo === "prever";
    if (fase.tipo !== "prever") status("sucesso", `<strong>${esc(robo.nome)} completou a missão!</strong>`);
    atualizarControles();
    app.querySelectorAll(".metas li").forEach((li, i) => {
      const tem = E.estrelasDa(fase.id)[i];
      li.classList.toggle("obtida", tem);
      li.querySelector(".estrela").classList.toggle("cheia", tem);
      li.querySelector(".estrela").classList.toggle("vazia", !tem);
    });
    setTimeout(() => mostrarResultado(estrelas, mudou), 450);
  }

  function mostrarResultado(estrelas, mudou) {
    const prox = E.proximaFase(fase.id);
    const n = E.nivelDe(E.obter().xp);
    const subiu = mudou.nivelDepois > mudou.nivelAntes;
    const faltou = estrelas.some((e) => !e);

    const pecas = mudou.pecasNovas.length
      ? `<div class="ganho">
           <h3>Peças novas na oficina</h3>
           <ul class="pecas-novas">${mudou.pecasNovas
             .map((p) => {
               const prev =
                 p.categoria === "cor"
                   ? `<span class="amostra-cor" style="--c:${p.hex}"></span>`
                   : `<span class="amostra-robo">${desenharRobo({ ...robo, [p.categoria]: p.id }, { modulos: E.modulosInstalados() })}</span>`;
               return `<li>${prev}<span>${esc(p.nome)}<small>${NOME_CATEGORIA[p.categoria]}</small></span></li>`;
             })
             .join("")}</ul>
         </div>`
      : "";
    const mods = mudou.modulosNovos.length
      ? `<div class="ganho modulo-novo">
           <h3>Módulo instalado: ${mudou.modulosNovos.map((m) => esc(m.nome)).join(" e ")}</h3>
           <p>Capítulo ${cap.id} concluído. Seu robô agora entende:</p>
           <ul class="lista-comandos">${mudou.modulosNovos
             .flatMap((m) => m.comandos)
             .map((c) => `<li><code>${esc(c.assinatura)}</code><span>${esc(c.descricao)}</span></li>`)
             .join("")}</ul>
         </div>`
      : "";

    abrirModal(
      `<form method="dialog" class="modal-corpo resultado">
        <div class="resultado-robo ${mudou.modulosNovos.length ? "instalando" : ""}">${desenharRobo(robo, {
          modulos: E.modulosInstalados(),
          classe: "comemora",
        })}</div>
        <h2>Fase ${fase.id} concluída</h2>
        <ul class="estrelas-resultado">
          ${estrelas
            .map((e, i) => `<li class="${e ? "obtida" : ""}" style="--atraso:${i * 160}ms">${iconeEstrela(e)}<span>${esc(metas[i])}</span></li>`)
            .join("")}
        </ul>
        <p class="xp-ganho">${
          mudou.xpGanho > 0 ? `+${mudou.xpGanho} XP` : "Você já tinha essas estrelas. Nenhum XP novo desta vez."
        }</p>
        ${barraXp()}
        ${subiu ? `<div class="ganho nivel-novo"><h3>Nível ${n.nivel}: ${esc(n.patente)}</h3></div>` : ""}
        ${mods}
        ${pecas}
        <div class="modal-acoes">
          ${faltou ? `<button value="ficar" class="botao secundario">Tentar 3 estrelas</button>` : ""}
          ${pecas ? `<button value="oficina" class="botao secundario">Ir à oficina</button>` : ""}
          ${
            prox
              ? `<button value="proxima" class="botao primario" autofocus>Próxima fase</button>`
              : `<button value="estacao" class="botao primario" autofocus>Voltar à estação</button>`
          }
        </div>
      </form>`,
      {
        classe: "modal-resultado",
        aoFechar: (valor) => {
          if (valor === "proxima" && prox) ir(`/fase/${prox.id}`);
          else if (valor === "estacao") ir("/estacao");
          else if (valor === "oficina") ir("/oficina/aparencia");
          else if (valor === "ficar") reiniciarTentativa();
        },
      }
    );
  }

  function reiniciarTentativa() {
    pararReproducao();
    tentativas = 0;
    dicasVistas = 0;
    acertouPrimeira = null;
    respostaEscolhida = null;
    venceu = false;
    atualizarDicas();
    trocarCenario(0);
    limparPaineis();
    if (fase.tipo === "montar") {
      disponiveis = embaralhar([...programa, ...disponiveis]);
      programa = [];
      montarParsons();
    } else if (fase.tipo === "prever") {
      montarPrever();
    }
    status("info", "Nova tentativa. As estrelas que você já ganhou continuam salvas.");
    atualizarControles();
  }

  // --------------------------------------------------------------- atalhos
  $("#executar")?.addEventListener("click", () => rodar(false));
  $("#passo")?.addEventListener("click", () => rodar(true));
  function teclas(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && fase.tipo !== "prever") {
      e.preventDefault();
      rodar(false);
    }
  }
  document.addEventListener("keydown", teclas);
  atualizarControles();

  return () => {
    if (play) clearTimeout(play.timer);
    play = null;
    desligarMotor();
    document.removeEventListener("keydown", teclas);
  };
}
