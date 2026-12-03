// Utilidades de texto: escapar HTML e um mini-markdown para as explicações.

export function esc(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inline(texto) {
  // Separa os trechos `código` antes, para * e ** dentro deles não virarem ênfase.
  return texto
    .split(/(`[^`]+`)/)
    .map((trecho, i) =>
      i % 2 === 1
        ? `<code>${esc(trecho.slice(1, -1))}</code>`
        : esc(trecho)
            .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
            .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    )
    .join("");
}

/** Converte o markdown simples das fases (parágrafos, listas, `código`, **negrito**). */
export function md(texto) {
  const blocos = [];
  const partes = texto.split(/```\n?/);
  partes.forEach((parte, i) => {
    if (i % 2 === 1) {
      blocos.push(`<pre class="exemplo"><code>${esc(parte.replace(/\n$/, ""))}</code></pre>`);
      return;
    }
    for (const par of parte.split(/\n{2,}/)) {
      const linhas = par.split("\n").filter((l) => l.trim());
      if (!linhas.length) continue;
      if (linhas.every((l) => l.startsWith("- "))) {
        blocos.push(`<ul>${linhas.map((l) => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>`);
      } else {
        blocos.push(`<p>${linhas.map(inline).join("<br>")}</p>`);
      }
    }
  });
  return blocos.join("");
}

export function contarLinhasUteis(codigo) {
  return codigo
    .split("\n")
    .filter((l) => l.trim() && !l.trim().startsWith("#")).length;
}
