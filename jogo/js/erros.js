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
 * @param {object} erro {tipo, msg, linha, nome, origem} vindo do executor.py
 * @param {object} ctx {variaveis: nomes vistos, chamada: texto da chamada do teste, entradas: lista}
 * @returns {{titulo: string, html: string, linha: number|null}}
 */
export function traduzirErro(erro, ctx = {}) {
  const { tipo, msg = "", linha, nome, origem } = erro;
  const R = (titulo, html) => ({ titulo, html, linha: linha ?? null });
  const conhecidos = [...(ctx.variaveis || []), "print", "input", "int", "float", "str", "len", "range", "True", "False", "None"];

  switch (tipo) {
    case "SemParenteses":
      return R(
        "Faltaram os parênteses",
        `Na linha ${linha} você escreveu ${c(nome)} sem parênteses. Sem eles, o Python só olha para o comando e não o executa. Escreva ${c(nome + "()")}.`
      );

    case "ComparacaoSolta":
      return R(
        "Comparação sem efeito",
        "Esta linha compara dois valores com <code>==</code>, mas não faz nada com o resultado. Para <em>guardar</em> um valor numa variável, use um <code>=</code> só."
      );

    case "LimiteDePassos":
      return R(
        "O programa não terminou",
        "Ele executou mais de 20 mil passos e foi interrompido. Isso acontece quando um laço repete para sempre: confira se a condição do <code>while</code> muda dentro do laço."
      );

    case "FaltouEntrada": {
      const n = (ctx.entradas || []).length;
      return R(
        "O programa pediu entrada demais",
        `O programa chamou <code>input()</code> mais vezes do que este teste digita (${n} ${n === 1 ? "valor" : "valores"}). Confira se há um <code>input()</code> sobrando ou se um laço lê mais do que devia.`
      );
    }

    case "SemEntrada":
      return R(
        "Aqui não tem teclado",
        "Neste exercício os testes chamam a sua função direto, passando os valores pelos parâmetros. Não use <code>input()</code>: use os parâmetros do <code>def</code>."
      );

    case "NameError": {
      if (origem === "teste") {
        return R(
          "Função não encontrada",
          `O teste chama ${c(ctx.chamada || nome)}, mas o seu código não criou ${c(nome || "?")}. Confira o nome na linha do <code>def</code>: tem que ser igualzinho, com as mesmas letras.`
        );
      }
      const sugestao = nome && parecido(nome, conhecidos);
      let html = `O nome ${c(nome || "?")} não existe neste ponto do programa.`;
      if (sugestao && sugestao !== nome) html += ` Você quis dizer ${c(sugestao)}? Maiúsculas, minúsculas e acentos contam.`;
      else
        html += ` Se ${c(nome || "?")} é uma variável, ela precisa receber um valor (com <code>=</code>) <em>antes</em> desta linha. Se era um texto, coloque entre aspas: ${c(`"${nome}"`)}.`;
      return R("Nome desconhecido", html);
    }

    case "UnboundLocalError":
      return R(
        "Variável usada antes de existir",
        `Dentro da função, ${c(nome || "a variável")} é usada antes de receber um valor. Crie a variável no começo da função (por exemplo, ${c((nome || "total") + " = 0")}).`
      );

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
          "O <code>+</code> não sabe juntar texto (<code>str</code>) com número. Se era para fazer conta, converta o texto com <code>int()</code> ou <code>float()</code>. Se era para montar uma frase, use vírgulas no <code>print</code> ou uma f-string."
        );
      let m = msg.match(/^(\w+)\(\) takes (\d+) positional arguments? but (\d+) (?:was|were) given/);
      if (m)
        return R(
          "Número de valores errado",
          `${c(m[1] + "()")} foi criada para receber ${m[2]} ${m[2] === "1" ? "valor" : "valores"}, mas recebeu ${m[3]}. Confira os parâmetros no <code>def</code>.`
        );
      m = msg.match(/^(\w+)\(\) missing \d+ required positional arguments?: (.*)/);
      if (m) return R("Faltou um valor", `A chamada de ${c(m[1] + "()")} não passou ${esc(m[2])}.`);
      if (/'(str|int|float)' object is not callable/.test(msg))
        return R(
          "Isso não é uma função",
          "Você colocou parênteses depois de um valor. Será que uma variável ganhou o mesmo nome de uma função (como <code>input</code>, <code>len</code> ou <code>max</code>)?"
        );
      if (/object is not callable/.test(msg))
        return R("Isso não é uma função", "Você colocou parênteses depois de algo que não é uma função.");
      if (/'(int|float)' object is not iterable/.test(msg))
        return R(
          "Não dá para percorrer um número",
          "O <code>for</code> percorre sequências (listas, textos, <code>range</code>). Para repetir N vezes, use <code>range(N)</code>."
        );
      if (/'list' object cannot be interpreted as an integer/.test(msg))
        return R(
          "range recebeu uma lista",
          "<code>range()</code> precisa de um número. Para passar por cada item da lista, escreva <code>for item in lista:</code>, sem <code>range</code>."
        );
      if (/not supported between instances of 'str' and '(int|float)'|not supported between instances of '(int|float)' and 'str'/.test(msg))
        return R(
          "Comparando texto com número",
          "Um dos lados da comparação é texto (<code>str</code>), provavelmente algo que veio do <code>input()</code>. Converta com <code>int()</code> ou <code>float()</code> antes de comparar."
        );
      if (/can't multiply sequence by non-int of type 'float'/.test(msg))
        return R("Texto vezes número quebrado", "Um texto só pode ser repetido um número inteiro de vezes. Será que faltou converter o texto com <code>float()</code>?");
      if (/unsupported operand type\(s\) for [-*\/]: 'str'|unsupported operand type\(s\) for [-*\/].*'str'/.test(msg))
        return R(
          "Conta com texto",
          "Não dá para fazer essa conta com texto (<code>str</code>). O que vem do <code>input()</code> é sempre texto: converta com <code>int()</code> ou <code>float()</code>."
        );
      if (/'NoneType'/.test(msg))
        return R(
          "Valor None",
          "Uma operação recebeu <code>None</code>, que significa \"nada\". Isso costuma acontecer quando uma função usa <code>print</code> em vez de <code>return</code>."
        );
      if (/'(builtin_function_or_method|method)' object is not subscriptable|'(builtin_function_or_method|method)' object is not iterable/.test(msg))
        return R(
          "Faltaram os parênteses do método",
          "Um método como <code>split</code> ou <code>upper</code> só executa com parênteses: <code>texto.split()</code>."
        );
      return R("Tipos que não combinam", `Uma operação recebeu um tipo de valor que não esperava (${esc(msg)}).`);
    }

    case "ZeroDivisionError":
      return R("Divisão por zero", "O programa tentou dividir um número por zero, o que não existe na matemática.");

    case "ValueError":
      if (msg.includes("invalid literal for int()")) {
        const decimal = /'\s*-?\d+[.,]\d+\s*'/.test(msg);
        return R(
          "Texto que não é número inteiro",
          decimal
            ? "<code>int()</code> não aceita números com casas decimais. Para eles, use <code>float()</code>."
            : `<code>int()</code> só converte textos que contêm um número inteiro, como <code>"42"</code>. Aqui ele recebeu ${esc(msg.split(": ").slice(1).join(": "))}.`
        );
      }
      if (msg.includes("could not convert string to float"))
        return R("Texto que não é número", "<code>float()</code> só converte textos com um número. Lembre que o Python usa ponto: <code>1.75</code>.");
      return R("Valor inválido", esc(msg));

    case "IndexError":
      return R(
        "Posição que não existe",
        "O programa pediu uma posição além do fim da lista ou do texto. As posições começam em 0, então a última é <code>len(lista) - 1</code>. Uma lista vazia não tem nenhuma."
      );

    case "KeyError":
      return R(
        "Chave que não existe",
        `O dicionário não tem a chave ${c(msg)}. Confira antes com <code>if chave in dicionario:</code> ou use <code>dicionario.get(chave, padrao)</code>.`
      );

    case "AttributeError": {
      const m = msg.match(/'(\w+)' object has no attribute '(\w+)'/);
      if (m)
        return R(
          "Método que não existe",
          `Valores do tipo ${c(m[1])} não têm ${c("." + m[2])}. Confira a escrita (maiúsculas contam) e o tipo do valor no painel de variáveis.`
        );
      return R("Método que não existe", esc(msg));
    }

    case "RecursionError":
      return R("A função chama a si mesma sem parar", "Uma função está chamando ela mesma infinitas vezes. Confira se o nome dentro dela é o certo.");

    default:
      return R(`Erro do Python (${esc(tipo)})`, esc(msg));
  }
}
