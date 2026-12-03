// Traduz os erros do Python para explicações em português, pensadas para
// quem está programando pela primeira vez.

import { esc } from "./texto.js";

function distancia(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
  return d[a.length][b.length];
}

function parecido(nome, opcoes) {
  let melhor = null;
  let menor = 3;
  for (const op of opcoes) {
    const dist = distancia(nome.toLowerCase(), op.toLowerCase());
    if (dist < menor) {
      menor = dist;
      melhor = op;
    }
  }
  return melhor;
}

const c = (t) => `<code>${esc(t)}</code>`;

/**
 * @param {object} erro {tipo, msg, linha, nome} vindo do executor.py
 * @param {object} ctx {comandos: nomes disponíveis, modulos: lista de módulos, variaveis: nomes vistos}
 * @returns {{titulo: string, html: string, linha: number|null}}
 */
export function traduzirErro(erro, ctx = {}) {
  const { tipo, msg = "", linha, nome } = erro;
  const comandos = ctx.comandos || [];
  const R = (titulo, html) => ({ titulo, html, linha: linha ?? null });

  switch (tipo) {
    case "SemParenteses":
      return R(
        "Faltaram os parênteses",
        `Na linha ${linha} você escreveu ${c(nome)} sem parênteses. Sem eles, o Python só fala o nome do comando e não o executa. Escreva ${c(nome + "()")}.`
      );

    case "ErroDoRobo":
      return R("O robô não conseguiu", esc(msg));

    case "LimiteDePassos":
      return R(
        "O programa não terminou",
        "O robô executou mais de 3000 passos. Isso acontece quando um laço repete para sempre. Confira a condição do seu <code>while</code>."
      );

    case "NameError": {
      const modulo = (ctx.modulos || []).find((m) => m.comandos.some((cmd) => cmd.nome === nome));
      if (modulo && !comandos.includes(nome)) {
        return R(
          "Comando ainda não instalado",
          `${c(nome + "()")} faz parte do módulo <strong>${esc(modulo.nome)}</strong>, que seu robô ainda não tem. Ele é instalado no capítulo ${modulo.capitulo}.`
        );
      }
      const sugestao = nome && parecido(nome, [...comandos, ...(ctx.variaveis || []), "print", "str", "int"]);
      let html = `O nome ${c(nome || "?")} não existe neste ponto do programa.`;
      if (sugestao) html += ` Você quis dizer ${c(sugestao)}? Maiúsculas, minúsculas e acentos contam.`;
      else
        html += ` Se ${c(nome || "?")} é uma variável, ela precisa receber um valor (com <code>=</code>) <em>antes</em> desta linha. Se era um texto, coloque entre aspas: ${c(`"${nome}"`)}.`;
      return R("Nome desconhecido", html);
    }

    case "IndentationError":
    case "TabError":
      if (msg.includes("expected an indented block"))
        return R(
          "Faltou o recuo",
          "Depois de uma linha que termina com <code>:</code> (como <code>if</code> e <code>else</code>), as linhas de dentro do bloco precisam de recuo de 4 espaços. Use a tecla Tab."
        );
      if (msg.includes("unexpected indent"))
        return R(
          "Recuo sobrando",
          "Esta linha começa com espaços, mas não está dentro de nenhum bloco. Apague os espaços do começo da linha."
        );
      if (msg.includes("unindent does not match"))
        return R(
          "Recuo desalinhado",
          "O recuo desta linha não bate com o das linhas de cima. Use sempre 4 espaços por nível."
        );
      return R("Problema de recuo", "Os espaços no começo das linhas estão inconsistentes. Use 4 espaços por nível.");

    case "SyntaxError": {
      if (msg.includes("expected ':'"))
        return R(
          "Faltaram os dois-pontos",
          "Linhas que abrem um bloco (<code>if</code>, <code>elif</code>, <code>else</code>, <code>for</code>, <code>while</code>, <code>def</code>) precisam terminar com <code>:</code>."
        );
      if (msg.includes("Maybe you meant '==' or ':=' instead of '='") || msg.includes("cannot assign"))
        return R(
          "= no lugar de comparação",
          "Um <code>=</code> sozinho <em>guarda</em> um valor numa variável. Para comparar, use <code>==</code> (igual), <code>!=</code>, <code>&gt;</code>, <code>&lt;</code>, <code>&gt;=</code> ou <code>&lt;=</code>."
        );
      if (msg.includes("unterminated string") || msg.includes("EOL while scanning"))
        return R("Faltou fechar as aspas", "Um texto foi aberto com aspas, mas não foi fechado. Todo texto precisa de aspas no começo e no fim.");
      if (msg.includes("was never closed"))
        return R("Parêntese aberto", "Um parêntese (ou colchete) foi aberto nesta linha e não foi fechado.");
      if (msg.includes("unmatched"))
        return R("Parêntese sobrando", "Esta linha fecha um parêntese que nunca foi aberto.");
      if (msg.includes("forgot a comma"))
        return R("Falta uma vírgula?", "Parece que faltou uma vírgula entre dois valores.");
      if (msg.includes("invalid character"))
        return R("Caractere estranho", "Há um caractere que o Python não reconhece. Aspas curvas (“ ”) copiadas de outro lugar costumam causar isso: use aspas retas (\").");
      if (msg.includes("expected 'else' after 'if' expression") || msg.includes("invalid syntax"))
        return R(
          "O Python não entendeu esta linha",
          "Confira com calma: os parênteses, as aspas, os dois-pontos no fim de <code>if</code>/<code>else</code> e a escrita dos comandos."
        );
      return R("Erro de escrita", `O Python não entendeu esta linha (${esc(msg)}).`);
    }

    case "TypeError": {
      if (/can only concatenate str/.test(msg) || /unsupported operand type\(s\) for \+: 'int' and 'str'/.test(msg))
        return R(
          "Texto + número",
          "O <code>+</code> não sabe juntar texto (<code>str</code>) com número (<code>int</code>). Transforme o número em texto com <code>str(numero)</code>."
        );
      let m = msg.match(/^(\w+)\(\) takes (\d+) positional arguments? but (\d+) (?:was|were) given/);
      if (m && m[2] === "0")
        return R("Valor sobrando", `O comando ${c(m[1] + "()")} não recebe nada entre os parênteses.`);
      m = msg.match(/^(\w+)\(\) missing \d+ required positional argument/);
      if (m) return R("Faltou um valor", `O comando ${c(m[1] + "()")} precisa de um valor entre os parênteses.`);
      if (/object is not callable/.test(msg))
        return R("Isso não é um comando", "Você colocou parênteses depois de algo que não é um comando (por exemplo, uma variável).");
      return R("Tipos que não combinam", `Uma operação recebeu um tipo de valor que não esperava (${esc(msg)}).`);
    }

    case "ZeroDivisionError":
      return R("Divisão por zero", "O programa tentou dividir um número por zero, o que não existe na matemática.");

    case "ValueError":
      if (msg.includes("invalid literal for int()"))
        return R("Texto que não é número", "<code>int()</code> só converte textos que contêm um número, como <code>\"42\"</code>.");
      return R("Valor inválido", esc(msg));

    default:
      return R(`Erro do Python (${esc(tipo)})`, esc(msg));
  }
}
