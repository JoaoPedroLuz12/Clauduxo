// Tela de um exercício: enunciado, código, testes, passo a passo e resultado.

import * as E from "./estado.js";
import { executar as executarNoMotor, aoMudarEstado, estadoMotor } from "./motor.js";
import { criarEditor } from "./editor.js";
import { traduzirErro } from "./erros.js";
import { desenharAvatar, desenharBroche, CATALOGO } from "./avatar.js";
import { esc, md, contarLinhasUteis } from "./texto.js";
import { abrirModal, iconeEstrela, barraXp, ir } from "./ui.js";
import { TIPOS } from "./sala.js";

const VELOCIDADES = [1100, 650, 380, 200, 90]; // ms por passo

function embaralhar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const preLinhas = (linhas) =>
  linhas.length ? `<pre>${esc(linhas.join("\n"))}</pre>` : `<span class="nada">(nada)</span>`;

export function telaExercicio(app, exId) {
  const { ex, sala, indice } = E.acharExercicio(exId);
  const aluno = E.obter().aluno;
  const tipo = ex.tipo;
  const ehFuncao = ex.testes.some((t) => "chamada" in t);
  const mostraTestes = tipo !== "prever";
  const editavel = tipo === "escrever" || tipo === "consertar" || tipo === "projeto";
  E.marcarUltimaSala(sala.id);

  let dicasVistas = 0;
  let tentativas = 0;
  let acertouPrimeira = null;
  let respostaEscolhida = null;
  let ocupado = false;
  let velocidade = 2;
  let editor = null;
  let play = null;
  let resultado = null; // última execução
  let venceu = false;

  let disponiveis = [];
  let programa = [];
  if (tipo === "montar") {
    disponiveis = embaralhar([...ex.linhas, ...(ex.distratores || [])].map((texto, i) => ({ id: i, texto })));
  }

  const terceira = {
    escrever: `Usar até ${ex.linhas_meta} linhas`,
    consertar: `Usar até ${ex.linhas_meta} linhas`,
    projeto: `Usar até ${ex.linhas_meta} linhas`,
    montar: "Passar na primeira execução",
    prever: "Acertar de primeira",
  }[tipo];
  const metas = ["Concluir", "Sem usar dicas", terceira];
  const estrelasAntes = E.estrelasDe(ex.id);
  const posicao = tipo === "projeto" ? "Mini-projeto" : `Exercício ${indice + 1} de ${sala.exercicios.length}`;

  const regras = [];
  if (ex.requer?.length)
    regras.push(
      `Use ${ex.requer
        .map((r) => ({ if: "if", for: "for", while: "while", def: "def", return: "return", input: "input()", fstring: "f-string" })[r] || r)
        .map((r) => `<code>${esc(r)}</code>`)
        .join(" e ")}.`
    );
  if (ex.proibido?.length) regras.push(`Sem usar ${ex.proibido.map((p) => `<code>${esc(p)}()</code>`).join(" nem ")}.`);

  // ------------------------------------------------------------- estrutura
  app.innerHTML = `
  <main class="tela tela-exercicio" style="--cor-sala:${sala.cor}">
    <header class="barra">
      <a class="voltar" href="#/sala/${sala.id}">Sala ${sala.id}</a>
      <div class="barra-titulo">
        <span class="barra-sub">${esc(sala.nome)}, ${posicao}</span>
        <h1 tabindex="-1">${esc(ex.titulo)}</h1>
      </div>
      <ul class="metas" aria-label="Estrelas deste exercício">
        ${metas.map((m, i) => `<li class="${estrelasAntes[i] ? "obtida" : ""}">${iconeEstrela(estrelasAntes[i])}<span>${esc(m)}</span></li>`).join("")}
      </ul>
    </header>

    <div class="ex-grid">
      <section class="col-enunciado" aria-label="Enunciado">
        <div class="folha">
          <span class="tag-tipo tipo-${tipo}">${TIPOS[tipo].nome}</span>
          <div class="texto enunciado">${md(ex.enunciado)}</div>
          ${regras.length ? `<p class="regras">${regras.join(" ")}</p>` : ""}
        </div>
        <details class="aula-lembrete">
          <summary>Rever a lousa da aula</summary>
          <div class="lousa texto">${md(sala.aula)}</div>
        </details>
        <div class="dicas">
          <ol class="dicas-lista"></ol>
          <button class="botao secundario" id="dica"></button>
        </div>
      </section>

      <section class="col-codigo" aria-label="Código e testes">
        <div class="codigo-topo">
          <h2>${tipo === "montar" ? "Seu programa" : tipo === "prever" ? "Programa" : "Seu código"}</h2>
          ${editavel ? `<span class="contador-linhas" id="contador"></span><button class="link" id="restaurar">Restaurar código inicial</button>` : ""}
        </div>
        <div class="area-codigo"></div>
        <p class="dica-editor" id="dica-editor">${
          tipo === "montar"
            ? "Clique numa peça para colocá-la no programa ou tirá-la dele. As setas mudam a ordem. Alguma peça pode sobrar."
            : tipo === "prever"
              ? "Leia o programa e escolha uma resposta. Depois você vê ele rodar, linha por linha."
              : "Ctrl+Enter executa os testes. Tab faz o recuo. Para sair do editor com o teclado, aperte Esc e depois Tab."
        }</p>
        ${
          tipo === "prever"
            ? ""
            : `<div class="acoes">
                 <button class="botao primario" id="executar">Executar testes</button>
                 <button class="botao secundario" id="passo">Passo a passo</button>
               </div>`
        }
        <div class="status" id="status" role="status" aria-live="polite"></div>

        ${
          mostraTestes
            ? `<section class="testes" aria-labelledby="titulo-testes">
                 <h2 id="titulo-testes">Testes <span class="testes-placar" id="placar"></span></h2>
                 <div class="tabela-rolagem"><table class="tabela-testes">
                   <thead><tr>
                     <th scope="col">Teste</th>
                     <th scope="col">${ehFuncao ? "Chamada" : "Entrada"}</th>
                     <th scope="col">${ehFuncao ? "Deve devolver" : "Saída esperada"}</th>
                     <th scope="col">${ehFuncao ? "Sua função devolveu" : "Sua saída"}</th>
                     <th scope="col"><span class="so-leitor">Passo a passo</span></th>
                   </tr></thead>
                   <tbody id="linhas-testes"></tbody>
                 </table></div>
               </section>`
            : ""
        }

        <section class="execucao" aria-labelledby="titulo-execucao">
          <div class="execucao-topo">
            <h2 id="titulo-execucao">Execução</h2>
            <span class="passo-atual" id="passo-atual"></span>
            <div class="controles-reproducao" aria-label="Reprodução">
              <button class="botao icone" id="voltar" aria-label="Passo anterior" title="Passo anterior">
                <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
              <button class="botao icone" id="pausar" aria-label="Continuar" title="Continuar">
                <svg viewBox="0 0 24 24" class="i-pausa" hidden><path d="M9 6v12M15 6v12"/></svg>
                <svg viewBox="0 0 24 24" class="i-play"><path d="M8 5l11 7-11 7z"/></svg></button>
              <button class="botao icone" id="avancar" aria-label="Próximo passo" title="Próximo passo">
                <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
              <label class="velocidade">Velocidade
                <input type="range" id="velocidade" min="0" max="4" step="1" value="${velocidade}">
              </label>
            </div>
          </div>
          <div class="paineis">
            <div class="painel-vars"><h3>Variáveis</h3><div class="vars"></div></div>
            <div class="painel-console"><h3>Console</h3><pre class="console"></pre></div>
          </div>
        </section>
      </section>
    </div>
  </main>`;

  const $ = (s) => app.querySelector(s);
  const statusEl = $("#status");
  const areaCodigo = $(".area-codigo");

  // ---------------------------------------------------------------- código
  function montarParsons() {
    areaCodigo.innerHTML = `
      <ol class="parsons programa" aria-label="Seu programa">${
        programa.length
          ? programa
              .map(
                (p, i) => `<li class="peca" data-linha="${i + 1}">
                <button class="peca-texto" data-tirar="${i}" aria-label="Tirar do programa: ${esc(p.texto.trim())}"><code>${esc(p.texto)}</code></button>
                <span class="peca-ordem">
                  <button class="botao icone mini" data-subir="${i}" aria-label="Subir a linha ${i + 1}" ${i === 0 ? "disabled" : ""}><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button>
                  <button class="botao icone mini" data-descer="${i}" aria-label="Descer a linha ${i + 1}" ${i === programa.length - 1 ? "disabled" : ""}><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
                </span></li>`
              )
              .join("")
          : `<li class="vazio">Clique nas peças abaixo para montar o programa.</li>`
      }</ol>
      <h3 class="pecas-titulo">Peças disponíveis</h3>
      <ul class="parsons disponiveis">${
        disponiveis.length
          ? disponiveis
              .map((p, i) => `<li class="peca"><button class="peca-texto" data-por="${i}" aria-label="Colocar no programa: ${esc(p.texto.trim())}"><code>${esc(p.texto)}</code></button></li>`)
              .join("")
          : `<li class="vazio">Todas as peças estão no programa.</li>`
      }</ul>`;
    const mexer = (chave, fn) => (e) => {
      pararReproducao();
      fn(Number(e.currentTarget.dataset[chave]));
      marcarDesatualizado();
      montarParsons();
    };
    areaCodigo.querySelectorAll("[data-por]").forEach((b) => b.addEventListener("click", mexer("por", (i) => programa.push(...disponiveis.splice(i, 1)))));
    areaCodigo.querySelectorAll("[data-tirar]").forEach((b) => b.addEventListener("click", mexer("tirar", (i) => disponiveis.push(...programa.splice(i, 1)))));
    areaCodigo.querySelectorAll("[data-subir]").forEach((b) =>
      b.addEventListener("click", mexer("subir", (i) => ([programa[i - 1], programa[i]] = [programa[i], programa[i - 1]])))
    );
    areaCodigo.querySelectorAll("[data-descer]").forEach((b) =>
      b.addEventListener("click", mexer("descer", (i) => ([programa[i + 1], programa[i]] = [programa[i], programa[i + 1]])))
    );
  }

  function montarPrever() {
    areaCodigo.innerHTML = `<div class="editor-alvo"></div>
      <fieldset class="pergunta">
        <legend>${esc(ex.pergunta)}</legend>
        <div class="opcoes-resposta">${ex.opcoes
          .map((o) => `<button class="resposta" data-resposta="${o.id}"><pre>${esc(o.texto)}</pre></button>`)
          .join("")}</div>
      </fieldset>`;
    const codigo = ex.codigo.replace(/\n$/, "");
    editor = criarEditor(areaCodigo.querySelector(".editor-alvo"), { valor: codigo, somenteLeitura: true, rotulo: "Programa" });
    areaCodigo.querySelector(".editor").style.height = `calc(${codigo.split("\n").length} * var(--linha-codigo) + 30px)`;
    areaCodigo.querySelectorAll("[data-resposta]").forEach((b) =>
      b.addEventListener("click", () => {
        if (ocupado || venceu) return;
        respostaEscolhida = b.dataset.resposta;
        if (acertouPrimeira === null) acertouPrimeira = respostaEscolhida === ex.resposta;
        areaCodigo.querySelectorAll("[data-resposta]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
        rodar("prever");
      })
    );
  }

  function atualizarContador() {
    const c = $("#contador");
    if (!c) return;
    const n = contarLinhasUteis(editor.obter());
    c.textContent = `${n} ${n === 1 ? "linha" : "linhas"} de código, meta: ${ex.linhas_meta}`;
    c.classList.toggle("acima", n > ex.linhas_meta);
  }

  if (tipo === "montar") montarParsons();
  else if (tipo === "prever") montarPrever();
  else {
    const salvo = E.obter().codigos[ex.id];
    editor = criarEditor(areaCodigo, {
      valor: salvo ?? ex.codigo_inicial,
      rotulo: "Seu código",
      aoMudar: (texto) => {
        E.salvarCodigo(ex.id, texto);
        if (play) pararReproducao();
        marcarDesatualizado();
        atualizarContador();
      },
    });
    atualizarContador();
    $("#restaurar").addEventListener("click", () => {
      pararReproducao();
      editor.definir(ex.codigo_inicial);
      E.salvarCodigo(ex.id, ex.codigo_inicial);
      atualizarContador();
      editor.focar();
    });
  }

  function obterCodigo() {
    if (tipo === "montar") return programa.map((p) => p.texto).join("\n") + "\n";
    if (tipo === "prever") return ex.codigo;
    return editor.obter();
  }

  function destacarLinha(linha, estilo) {
    if (tipo === "montar") {
      areaCodigo.querySelectorAll(".programa .peca").forEach((el) => {
        const aqui = Number(el.dataset.linha) === linha;
        el.classList.toggle("execucao", estilo === "execucao" && aqui);
        el.classList.toggle("erro", estilo === "erro" && aqui);
      });
    } else editor?.destacar(linha, estilo);
  }

  // ----------------------------------------------------------------- dicas
  function atualizarDicas() {
    const botao = $("#dica");
    $(".dicas-lista").innerHTML = ex.dicas
      .slice(0, dicasVistas)
      .map((d) => `<li>${esc(d)}</li>`)
      .join("");
    if (dicasVistas >= ex.dicas.length) botao.hidden = true;
    else {
      botao.hidden = false;
      botao.textContent = `Mostrar dica ${dicasVistas + 1} de ${ex.dicas.length}`;
      botao.title = dicasVistas === 0 ? "Usar uma dica tira a estrela Sem usar dicas desta tentativa" : "";
    }
  }
  $("#dica").addEventListener("click", () => {
    dicasVistas++;
    atualizarDicas();
  });
  atualizarDicas();

  // ------------------------------------------------------------------ testes
  function descreverEntrada(t) {
    const partes = [];
    if (t.preparo) partes.push(`<pre class="preparo">${esc(t.preparo)}</pre>`);
    if (t.chamada) partes.push(`<pre>${esc(t.chamada)}</pre>`);
    if (t.variaveis_repr)
      partes.push(
        `<pre class="vars-teste">${esc(Object.entries(t.variaveis_repr).map(([k, v]) => `${k} = ${v}`).join("\n"))}</pre>`
      );
    if (t.entrada?.length)
      partes.push(`<span class="digitado-rotulo">digita:</span><pre class="digitado">${esc(t.entrada.join("\n"))}</pre>`);
    return partes.join("") || `<span class="nada">(nenhuma)</span>`;
  }

  function esperadoDe(t) {
    if ("chamada" in t) return `<pre>${esc(t.esperado_repr)}</pre>`;
    if (t.saida) return preLinhas(t.saida);
    if (t.saida_padrao) return `${preLinhas(t.saida_modelo || t.saida_padrao)}<span class="modelo">modelo: o texto entre parênteses é livre</span>`;
    return "";
  }

  function obtidoDe(r) {
    if (r.erro) return `<span class="obtido-erro">Erro: ${esc(traduzirErro(r.erro, {}).titulo)}</span>`;
    if (r.tipo === "funcao") return `<pre>${esc(r.obtido)}</pre>`;
    return preLinhas(r.saida_obtida);
  }

  function desenharTestes() {
    if (!mostraTestes) return;
    const res = resultado?.testes || [];
    $("#linhas-testes").innerHTML = ex.testes
      .map((t, i) => {
        const r = res[i];
        const estado = r ? (r.ok ? "passou" : "falhou") : "pendente";
        const rotulo = { passou: "Passou", falhou: "Falhou", pendente: "Ainda não executado" }[estado];
        return `<tr class="${estado}${play?.teste === i ? " selecionado" : ""}">
          <th scope="row"><span class="marca-teste" aria-label="Teste ${i + 1}: ${rotulo}">
            ${estado === "passou" ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : estado === "falhou" ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>' : ""}
            <span aria-hidden="true">${i + 1}</span></span></th>
          <td>${descreverEntrada(t)}</td>
          <td>${esperadoDe(t)}</td>
          <td>${r ? obtidoDe(r) : '<span class="nada">ainda não executado</span>'}</td>
          <td>${r ? `<button class="link ver-teste" data-ver="${i}">Ver passo a passo<span class="so-leitor"> do teste ${i + 1}</span></button>` : ""}</td>
        </tr>`;
      })
      .join("");
    const placar = $("#placar");
    if (res.length) {
      const ok = res.filter((r) => r.ok).length;
      placar.textContent = `${ok} de ${res.length} passaram`;
      placar.className = `testes-placar ${ok === res.length ? "todos" : ""}`;
    } else placar.textContent = `${ex.testes.length} ${ex.testes.length === 1 ? "caso" : "casos"}`;
    app.querySelectorAll("[data-ver]").forEach((b) =>
      b.addEventListener("click", () => {
        iniciarReproducao(Number(b.dataset.ver), true);
        status("info", `Passo a passo do teste ${Number(b.dataset.ver) + 1}. Use os botões de avançar e voltar.`);
        $(".execucao").scrollIntoView({ block: "nearest", behavior: "smooth" });
      })
    );
  }

  function marcarDesatualizado() {
    if (resultado) $(".testes")?.classList.add("desatualizado");
  }

  // ------------------------------------------------------- painéis e status
  const VAZIO_VARS = `<p class="vazio">Quando o programa guardar um valor com <code>=</code>, a variável aparece aqui.</p>`;

  function limparPaineis() {
    $(".vars").innerHTML = VAZIO_VARS;
    $(".console").innerHTML = "";
    $(".console").dataset.vazio = "O que o programa exibir com print aparece aqui.";
    $("#passo-atual").textContent = "";
    destacarLinha(null);
  }
  limparPaineis();

  function tabelaVars(mapa, anterior) {
    return `<table><thead><tr><th scope="col">Nome</th><th scope="col">Valor</th><th scope="col">Tipo</th></tr></thead><tbody>${Object.keys(mapa)
      .map((n) => {
        const [valor, tp] = mapa[n];
        const mudou = anterior && (!anterior[n] || anterior[n][0] !== valor);
        return `<tr class="${mudou ? "mudou" : ""}"><td><code>${esc(n)}</code></td><td><code>${esc(valor)}</code></td><td>${esc(tp)}</td></tr>`;
      })
      .join("")}</tbody></table>`;
  }

  function mostrarVars(frame, anterior) {
    const globais = Object.keys(frame.v).length ? tabelaVars(frame.v, anterior?.v) : "";
    const locais =
      frame.f && frame.lv
        ? `<div class="vars-locais"><h4>Dentro de <code>${esc(frame.f)}()</code></h4>${
            Object.keys(frame.lv).length ? tabelaVars(frame.lv, anterior?.f === frame.f ? anterior.lv : null) : '<p class="vazio">Nenhuma variável ainda.</p>'
          }</div>`
        : "";
    $(".vars").innerHTML = locais + (globais ? (locais ? `<h4>Fora das funções</h4>` : "") + globais : locais ? "" : VAZIO_VARS);
  }

  function mostrarConsole(segmentos, ate) {
    const el = $(".console");
    el.innerHTML = segmentos
      .slice(0, ate)
      .map(([tp, txt]) => (tp === "out" ? esc(txt) : `<span class="${tp === "in" ? "digitado" : "pergunta-input"}">${esc(txt)}</span>`))
      .join("");
    el.scrollTop = el.scrollHeight;
  }

  function status(classe, html) {
    statusEl.className = `status ${classe}`;
    statusEl.innerHTML = html;
  }

  function statusMotor(estado, msg) {
    if (ocupado || play || resultado) return atualizarControles();
    if (estado === "carregando") status("info", "Carregando o Python. Na primeira vez isso pode levar alguns segundos.");
    else if (estado === "falhou")
      status("erro", `<strong>Não foi possível carregar o Python.</strong><p>Verifique a conexão com a internet e recarregue a página. (${esc(msg)})</p>`);
    else
      status(
        "info",
        {
          prever: "Escolha uma resposta para ver o programa rodar.",
          montar: "Monte o programa com as peças e execute os testes.",
          consertar: "Execute os testes para ver onde o programa falha.",
        }[tipo] || "Escreva o programa e execute os testes. A tabela abaixo mostra o que cada teste confere."
      );
    atualizarControles();
  }
  const desligarMotor = aoMudarEstado(statusMotor);

  // ------------------------------------------------------------ reprodução
  const intervalo = () => VELOCIDADES[velocidade];

  function descreverPasso(frame, i, total) {
    const onde = frame.l ? `, linha ${frame.l}` : "";
    const base = `Passo ${i + 1} de ${total}${onde}`;
    switch (frame.e) {
      case "inicio":
        return "Início do programa";
      case "chamada":
        return `${base}: entrou em ${frame.f}()`;
      case "retorno":
        return `${base}: ${frame.f}() devolveu ${frame.r}`;
      case "entrada":
        return `${base}: input() recebeu o que o teste digitou`;
      case "saida":
        return `${base}: print() exibiu no console`;
      case "erro":
        return `Erro${onde}`;
      case "fim":
        return "Fim da execução";
      default:
        return base;
    }
  }

  function mostrarFrame(i) {
    play.i = i;
    const frames = play.frames;
    const frame = frames[i];
    destacarLinha(frame.l, frame.e === "erro" ? "erro" : "execucao");
    mostrarVars(frame, frames[i - 1]);
    mostrarConsole(play.console, frame.c);
    $("#passo-atual").textContent = descreverPasso(frame, i, frames.length);
  }

  function iniciarReproducao(teste, pausado, aoTerminar = null, noFim = false) {
    pararReproducao();
    const r = resultado.testes[teste];
    play = {
      teste,
      frames: r.frames,
      console: r.console,
      i: 0,
      timer: null,
      pausado,
      terminou: false,
      aoTerminar,
    };
    $("#titulo-execucao").textContent = mostraTestes ? `Execução do teste ${teste + 1}` : "Execução";
    mostrarFrame(noFim ? r.frames.length - 1 : 0);
    if (noFim) {
      play.terminou = true;
    } else if (!pausado) agendar();
    desenharTestes();
    atualizarControles();
  }

  function avancar() {
    if (!play || play.terminou) return false;
    if (play.i < play.frames.length - 1) {
      mostrarFrame(play.i + 1);
      if (play.i === play.frames.length - 1) terminar();
      return true;
    }
    terminar();
    return false;
  }

  function terminar() {
    if (!play || play.terminou) return;
    play.terminou = true;
    clearTimeout(play.timer);
    const fn = play.aoTerminar;
    play.aoTerminar = null;
    atualizarControles();
    fn?.();
  }

  function voltar() {
    if (play && play.i > 0) {
      mostrarFrame(play.i - 1);
      play.terminou = false;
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
    $("#voltar").disabled = !temPlay || play.i === 0;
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
  async function rodar(modo) {
    if (ocupado || estadoMotor() !== "pronto") return;
    if (tipo === "montar" && !programa.length) {
      status("erro", "<strong>O programa está vazio.</strong><p>Clique nas peças disponíveis para colocá-las no programa.</p>");
      return;
    }
    const codigo = obterCodigo();
    pararReproducao();
    ocupado = true;
    if (modo !== "prever") tentativas++;
    status("info", "Executando...");
    atualizarControles();
    let r;
    try {
      r = await executarNoMotor(codigo, ex);
    } catch (erro) {
      ocupado = false;
      status("erro", `<strong>Erro interno do jogo.</strong><p>${esc(erro.message)}</p>`);
      atualizarControles();
      return;
    }
    ocupado = false;
    resultado = r;
    $(".testes")?.classList.remove("desatualizado");
    limparPaineis();

    if (r.tempoEsgotado) {
      resultado = null;
      desenharTestes();
      status("erro", "<strong>O programa demorou demais.</strong><p>Ele foi interrompido depois de 8 segundos. Procure uma conta enorme ou um laço que nunca termina.</p>");
      return atualizarControles();
    }
    if (r.sintaxe) {
      resultado = null;
      desenharTestes();
      mostrarErro(r.sintaxe, null);
      return atualizarControles();
    }

    const falhou = r.testes.findIndex((t) => !t.ok);
    desenharTestes();

    if (modo === "prever") {
      status("info", "Veja o programa rodar, linha por linha.");
      return iniciarReproducao(0, false, concluirPrever);
    }
    if (modo === "passo") {
      const alvo = falhou === -1 ? 0 : falhou;
      status(
        "info",
        `Passo a passo${mostraTestes ? ` do teste ${alvo + 1}${falhou !== -1 ? ", o primeiro que falhou" : ""}` : ""}. Use os botões de avançar e voltar, ou o de continuar para rodar sozinho.`
      );
      return iniciarReproducao(alvo, true, () => concluir(falhou, codigo));
    }
    // Executar testes: mostra o resultado na hora; se algo falhou, o painel
    // de execução fica parado no fim daquele teste.
    if (falhou !== -1) iniciarReproducao(falhou, true, null, true);
    concluir(falhou, codigo);
  }

  function rotuloTeste(i) {
    return ex.testes.length > 1 ? `Teste ${i + 1}: ` : "";
  }

  function mostrarErro(erro, idx) {
    const teste = idx !== null ? ex.testes[idx] : null;
    const ultimo = idx !== null ? resultado.testes[idx].frames.at(-1) : null;
    const t = traduzirErro(erro, {
      variaveis: ultimo ? Object.keys(ultimo.v) : [],
      chamada: teste?.chamada,
      entradas: teste?.entrada,
    });
    const onde = t.linha ? ` <span class="linha-erro">linha ${t.linha}</span>` : "";
    status("erro", `<strong>${idx !== null ? esc(rotuloTeste(idx)) : ""}${t.titulo}</strong>${onde}<p>${t.html}</p>`);
    if (t.linha) destacarLinha(t.linha, "erro");
  }

  function explicarSaida(t, r, idx) {
    const esperado = t.saida || t.saida_modelo || [];
    const obtida = r.saida_obtida;
    let titulo = "A saída está diferente da esperada";
    let dica = "";
    if (!obtida.length) {
      titulo = "O programa não exibiu nada";
      dica = "Para aparecer no console, o valor precisa passar por um <code>print</code>.";
    } else if (t.saida) {
      const k = esperado.findIndex((linha, j) => linha !== obtida[j]);
      if (k === -1 && obtida.length > esperado.length) {
        titulo = "O programa exibiu linhas a mais";
      } else if (k !== -1 && obtida[k] === undefined) {
        titulo = "Faltaram linhas na saída";
      } else if (k !== -1) {
        titulo = `A linha ${k + 1} da saída está diferente`;
        const a = esperado[k];
        const b = obtida[k];
        if (a.toLowerCase() === b.toLowerCase()) dica = "Só muda maiúscula e minúscula: confira letra por letra.";
        else if (a.replace(/\s+/g, "") === b.replace(/\s+/g, "")) dica = "Só mudam os espaços. Lembre que a vírgula no <code>print</code> já coloca um espaço.";
        else if (
          a.slice(0, a.lastIndexOf(" ") + 1) === b.slice(0, b.lastIndexOf(" ") + 1) &&
          /^-?\d+\.\d+$/.test(a.split(" ").pop()) &&
          /^-?\d+$/.test(b.split(" ").pop())
        )
          dica = "Era esperado um número com casas decimais. Confira as contas com <code>/</code> e o formato do número.";
      }
    } else {
      titulo = "A saída não segue o modelo";
      dica = "Confira cada linha com o modelo: só o que está entre parênteses pode mudar.";
    }
    const com = t.variaveis_repr
      ? `<p class="contexto">Com ${Object.entries(t.variaveis_repr).map(([k, v]) => `<code>${esc(k)} = ${esc(v)}</code>`).join(", ")}${t.entrada?.length ? ", digitando " + t.entrada.map((e) => `<code>${esc(e)}</code>`).join(", ") : ""}.</p>`
      : t.entrada?.length
        ? `<p class="contexto">Digitando ${t.entrada.map((e) => `<code>${esc(e)}</code>`).join(", ")}.</p>`
        : "";
    status(
      "erro",
      `<strong>${esc(rotuloTeste(idx))}${titulo}</strong>${com}
      <div class="comparar"><div><span>Esperado</span>${preLinhas(esperado)}</div><div><span>Seu programa exibiu</span>${preLinhas(obtida)}</div></div>
      ${dica ? `<p>${dica}</p>` : ""}`
    );
  }

  function concluir(falhou, codigo) {
    if (falhou === -1) {
      if (resultado.requisito) {
        status("info", `<strong>Todos os testes passaram, mas falta um detalhe.</strong><p>${esc(resultado.requisito)}</p>`);
        return atualizarControles();
      }
      return vitoria(codigo);
    }
    const t = ex.testes[falhou];
    const r = resultado.testes[falhou];
    if (r.erro) return mostrarErro(r.erro, falhou);
    if (r.tipo === "funcao") {
      if (r.sem_retorno)
        return status(
          "erro",
          `<strong>${esc(rotuloTeste(falhou))}A função não devolveu nada</strong><p>A chamada <code>${esc(t.chamada)}</code> recebeu <code>None</code>. Para entregar o resultado a quem chamou, use <code>return</code>. O <code>print</code> só mostra na tela.</p>`
        );
      return status(
        "erro",
        `<strong>${esc(rotuloTeste(falhou))}Resultado diferente</strong><p>A chamada <code>${esc(t.chamada)}</code> devia devolver <code>${esc(r.esperado)}</code>, mas devolveu <code>${esc(r.obtido)}</code>.</p>${
          typeof t.esperado === "string" && r.obtido?.startsWith("'") === false && r.obtido !== "None"
            ? "<p>Repare: era esperado um texto (entre aspas).</p>"
            : ""
        }`
      );
    }
    explicarSaida(t, r, falhou);
  }

  function concluirPrever() {
    const opcao = ex.opcoes.find((o) => o.id === respostaEscolhida);
    if (respostaEscolhida === ex.resposta) {
      status("sucesso", `<strong>Resposta certa!</strong><p>${esc(opcao.explicacao)}</p>`);
      return vitoria(ex.codigo);
    }
    app.querySelector(`[data-resposta="${respostaEscolhida}"]`)?.classList.add("errada");
    status("erro", `<strong>Não foi essa.</strong><p>${esc(opcao.explicacao)}</p><p>Use os botões de execução para rever o programa e escolha outra resposta.</p>`);
    atualizarControles();
  }

  // --------------------------------------------------------------- vitória
  function vitoria(codigo) {
    const ganhou3 =
      tipo === "montar" ? tentativas === 1 : tipo === "prever" ? acertouPrimeira === true : contarLinhasUteis(codigo) <= ex.linhas_meta;
    const estrelas = [true, dicasVistas === 0, ganhou3];
    const mudou = E.registrarVitoria(ex.id, estrelas);
    venceu = true;
    if (tipo !== "prever") status("sucesso", `<strong>Todos os testes passaram!</strong>`);
    atualizarControles();
    app.querySelectorAll(".metas li").forEach((li, i) => {
      const tem = E.estrelasDe(ex.id)[i];
      li.classList.toggle("obtida", tem);
      li.querySelector(".estrela").classList.toggle("cheia", tem);
      li.querySelector(".estrela").classList.toggle("vazia", !tem);
    });
    setTimeout(() => mostrarResultado(estrelas, mudou), 500);
  }

  function mostrarResultado(estrelas, mudou) {
    const prox = E.proximaAtividade(ex.id);
    const n = E.nivelAtual();
    const subiu = mudou.nivelDepois > mudou.nivelAntes;
    const faltou = estrelas.some((e) => !e);
    const alunoAgora = E.obter().aluno;

    const itens = mudou.itensNovos.length
      ? `<div class="ganho">
           <h3>Novidades no armário</h3>
           <ul class="itens-novos">${mudou.itensNovos
             .map((it) => {
               const cat = CATALOGO[it.categoria];
               const prev = cat.cor
                 ? `<span class="amostra-cor" style="--c:${it.hex}"></span>`
                 : `<span class="amostra-avatar">${desenharAvatar({ ...alunoAgora, [it.categoria]: it.id })}</span>`;
               return `<li>${prev}<span>${esc(it.nome)}<small>${esc(cat.titulo)}</small></span></li>`;
             })
             .join("")}</ul>
         </div>`
      : "";
    const broche = mudou.broche
      ? `<div class="ganho broche-novo">
           ${desenharBroche(mudou.broche, true)}
           <div><h3>Broche de ${esc(mudou.broche.nome)}</h3>
           <p>Sala ${mudou.broche.id} concluída. O broche já está na sua roupa.</p>
           ${
             mudou.formatura
               ? "<p><strong>Você concluiu todas as salas!</strong> O auditório, no fim do corredor, está aberto para a sua formatura.</p>"
               : mudou.salaNova
                 ? `<p>A <strong>Sala ${mudou.salaNova.id}, ${esc(mudou.salaNova.nome)}</strong>, abriu no corredor.</p>`
                 : ""
           }</div>
         </div>`
      : "";

    let acaoPrincipal;
    if (prox) acaoPrincipal = `<button value="proxima" class="botao primario" autofocus>Próximo: ${esc(prox.titulo)}</button>`;
    else if (tipo === "projeto") acaoPrincipal = `<button value="corredor" class="botao primario" autofocus>Voltar ao corredor</button>`;
    else acaoPrincipal = `<button value="sala" class="botao primario" autofocus>Voltar à sala</button>`;

    abrirModal(
      `<form method="dialog" class="modal-corpo resultado">
        <div class="resultado-avatar">${desenharAvatar(alunoAgora, { broches: E.broches(), classe: "comemora" })}</div>
        <h2>${tipo === "projeto" ? "Mini-projeto concluído!" : "Exercício concluído"}</h2>
        <ul class="estrelas-resultado">
          ${estrelas.map((e, i) => `<li class="${e ? "obtida" : ""}" style="--atraso:${i * 160}ms">${iconeEstrela(e)}<span>${esc(metas[i])}</span></li>`).join("")}
        </ul>
        <p class="xp-ganho">${mudou.xpGanho > 0 ? `+${mudou.xpGanho} XP` : "Você já tinha essas estrelas. Nenhum XP novo desta vez."}</p>
        ${barraXp()}
        ${subiu ? `<div class="ganho nivel-novo"><h3>Nível ${n.nivel}: ${esc(n.titulo)}</h3></div>` : ""}
        ${broche}
        ${itens}
        <div class="modal-acoes">
          ${faltou ? `<button value="ficar" class="botao secundario">Tentar 3 estrelas</button>` : ""}
          ${itens ? `<button value="armario" class="botao secundario">Ir ao armário</button>` : ""}
          ${acaoPrincipal}
        </div>
      </form>`,
      {
        classe: "modal-resultado",
        aoFechar: (valor) => {
          if (valor === "proxima" && prox) ir(`/sala/${sala.id}/${prox.id}`);
          else if (valor === "corredor") {
            if (mudou.salaNova) E.marcarUltimaSala(mudou.salaNova.id);
            ir("/escola");
          } else if (valor === "sala") ir(`/sala/${sala.id}`);
          else if (valor === "armario") ir("/armario");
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
    resultado = null;
    atualizarDicas();
    limparPaineis();
    desenharTestes();
    if (tipo === "montar") {
      disponiveis = embaralhar([...programa, ...disponiveis]);
      programa = [];
      montarParsons();
    } else if (tipo === "prever") montarPrever();
    status("info", "Nova tentativa. As estrelas que você já ganhou continuam salvas.");
    atualizarControles();
  }

  // --------------------------------------------------------------- atalhos
  $("#executar")?.addEventListener("click", () => rodar("testes"));
  $("#passo")?.addEventListener("click", () => rodar("passo"));
  function teclas(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && tipo !== "prever" && !document.querySelector("dialog[open]")) {
      e.preventDefault();
      rodar("testes");
    }
  }
  document.addEventListener("keydown", teclas);
  desenharTestes();
  atualizarControles();

  return () => {
    if (play) clearTimeout(play.timer);
    play = null;
    desligarMotor();
    document.removeEventListener("keydown", teclas);
  };
}
