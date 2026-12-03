// Editor de código simples: numeração de linhas, Tab com 4 espaços,
// recuo automático e destaque da linha em execução ou com erro.

const RECUO = "    ";

export function criarEditor(alvo, { valor = "", somenteLeitura = false, aoMudar = () => {}, rotulo = "Código" } = {}) {
  alvo.innerHTML = `
    <div class="editor">
      <div class="editor-gutter" aria-hidden="true"></div>
      <div class="editor-area">
        <div class="editor-destaque" hidden></div>
        <textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"
          aria-label="${rotulo}" aria-describedby="dica-editor"></textarea>
      </div>
    </div>`;
  const gutter = alvo.querySelector(".editor-gutter");
  const area = alvo.querySelector("textarea");
  const destaque = alvo.querySelector(".editor-destaque");
  let linhaDestacada = null;
  let escapar = false;

  area.value = valor;
  area.readOnly = somenteLeitura;

  function alturaLinha() {
    return parseFloat(getComputedStyle(area).lineHeight) || 24;
  }

  function atualizarGutter() {
    const n = Math.max(area.value.split("\n").length, 1);
    let html = "";
    for (let i = 1; i <= n; i++) html += `<span${i === linhaDestacada ? ' class="ativa"' : ""}>${i}</span>`;
    gutter.innerHTML = html;
    gutter.scrollTop = area.scrollTop;
  }

  function posicionarDestaque() {
    if (!linhaDestacada) return;
    const lh = alturaLinha();
    const topo = parseFloat(getComputedStyle(area).paddingTop) || 0;
    destaque.style.transform = `translateY(${topo + (linhaDestacada - 1) * lh - area.scrollTop}px)`;
    destaque.style.height = `${lh}px`;
  }

  function trocarSelecao(inicio, fim, texto, cursorIni, cursorFim) {
    area.setRangeText(texto, inicio, fim, "end");
    area.setSelectionRange(cursorIni, cursorFim ?? cursorIni);
    area.dispatchEvent(new Event("input"));
  }

  area.addEventListener("keydown", (e) => {
    if (area.readOnly) return;
    if (e.key === "Escape") {
      escapar = true; // a próxima Tab sai do editor
      return;
    }
    const { selectionStart: ini, selectionEnd: fim, value } = area;
    const inicioLinha = value.lastIndexOf("\n", ini - 1) + 1;

    if (e.key === "Tab" && !escapar) {
      e.preventDefault();
      if (e.shiftKey) {
        const linha = value.slice(inicioLinha);
        const remover = linha.match(/^ {1,4}/)?.[0].length || 0;
        if (remover) trocarSelecao(inicioLinha, inicioLinha + remover, "", Math.max(inicioLinha, ini - remover));
      } else if (ini !== fim && value.slice(ini, fim).includes("\n")) {
        const bloco = value.slice(inicioLinha, fim);
        const novo = bloco.replace(/^/gm, RECUO);
        trocarSelecao(inicioLinha, fim, novo, inicioLinha, inicioLinha + novo.length);
      } else {
        trocarSelecao(ini, fim, RECUO, ini + RECUO.length);
      }
      return;
    }
    escapar = false;

    if (e.key === "Enter") {
      e.preventDefault();
      const linha = value.slice(inicioLinha, ini);
      let recuo = linha.match(/^\s*/)[0];
      if (/:\s*$/.test(linha)) recuo += RECUO;
      const texto = "\n" + recuo;
      trocarSelecao(ini, fim, texto, ini + texto.length);
    } else if (e.key === "Backspace" && ini === fim && ini > inicioLinha) {
      const antes = value.slice(inicioLinha, ini);
      if (/^ +$/.test(antes) && antes.length % 4 === 0) {
        e.preventDefault();
        trocarSelecao(ini - 4, ini, "", ini - 4);
      }
    }
  });

  area.addEventListener("input", () => {
    atualizarGutter();
    aoMudar(area.value);
  });
  area.addEventListener("scroll", () => {
    gutter.scrollTop = area.scrollTop;
    posicionarDestaque();
  });

  atualizarGutter();

  return {
    obter: () => area.value,
    definir(texto) {
      area.value = texto;
      atualizarGutter();
    },
    somenteLeitura(sim) {
      area.readOnly = sim;
      alvo.querySelector(".editor").classList.toggle("bloqueado", sim);
    },
    destacar(linha, tipo = "execucao") {
      linhaDestacada = linha || null;
      destaque.hidden = !linhaDestacada;
      destaque.className = `editor-destaque ${tipo}`;
      atualizarGutter();
      if (!linhaDestacada) return;
      const lh = alturaLinha();
      const y = (linhaDestacada - 1) * lh;
      if (y < area.scrollTop || y > area.scrollTop + area.clientHeight - lh * 2) {
        area.scrollTop = Math.max(0, y - lh * 2);
      }
      posicionarDestaque();
    },
    focar: () => area.focus(),
  };
}
