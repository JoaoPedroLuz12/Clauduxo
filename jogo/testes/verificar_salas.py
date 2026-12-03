"""Confere todo o conteúdo das salas com o mesmo executor que roda no navegador.

    python3 jogo/testes/verificar_salas.py

Para cada exercício:
* a solução de referência passa em todos os testes, sem violar requer/proibido,
  e cabe na meta de linhas (3ª estrela);
* o código inicial dos exercícios de consertar realmente falha;
* nas fases de montar, as peças certas passam e nenhum distrator é necessário;
* nas fases de prever, a resposta marcada é exatamente o que o código exibe e
  nenhuma outra opção é.
"""

import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "py"))
sys.path.insert(0, str(RAIZ / "conteudo"))

from executor import executar  # noqa: E402
from salas import SALAS  # noqa: E402

SOLUCOES = {
    "1-3": 'print("Meu nome é Ana")\nprint("Eu estudo Python")\nprint("Tchau!")\n',
    "1-4": "print(\"Recado para a turma:\")\nprint('A professora disse: \"Hoje tem prova!\"')\nprint(\"Brincadeira :)\")\n",
    "1-p": (
        "# Meu cartão de apresentação\n"
        'print("*" * 30)\nprint("Nome: Ana Souza")\nprint("Turma: 1º ano B")\n'
        'print("Linguagem favorita: Python")\nprint("*" * 30)\n'
    ),
    "2-3": 'media = (nota1 + nota2) / 2\nprint("Média:", media)\n',
    "2-4": 'horas = minutos // 60\nresto = minutos % 60\nprint(horas, "h e", resto, "min")\n',
    "2-p": (
        "itens = qtd_salgados + qtd_sucos\n"
        "total = preco_salgado * qtd_salgados + preco_suco * qtd_sucos\n"
        "troco = valor_pago - total\n"
        'print("Itens:", itens)\nprint("Total:", total)\nprint("Troco:", troco)\n'
    ),
    "3-3": 'n1 = int(input("Primeiro número: "))\nn2 = int(input("Segundo número: "))\nprint(n1 + n2)\n',
    "3-4": (
        'preco = float(input("Preço: "))\n'
        'desconto = int(input("Desconto (%): "))\n'
        "final = preco - preco * desconto / 100\n"
        'print(f"Preço final: R$ {final:.2f}")\n'
    ),
    "3-p": (
        'nome = input("Nome: ")\n'
        'idade = int(input("Idade: "))\n'
        'altura = float(input("Altura: "))\n'
        'print(f"Ficha de {nome}")\n'
        'print(f"Idade: {idade} anos")\n'
        'print(f"Daqui a 5 anos: {idade + 5} anos")\n'
        'print(f"Altura: {altura:.2f} m")\n'
    ),
    "4-3": (
        'idade = int(input("Idade: "))\n'
        "if idade < 12 or idade >= 60:\n"
        '    print("Meia-entrada")\n'
        "else:\n"
        '    print("Inteira")\n'
    ),
    "4-4": (
        "ano = int(input())\n"
        "if ano % 4 == 0 and ano % 100 != 0 or ano % 400 == 0:\n"
        '    print("bissexto")\n'
        "else:\n"
        '    print("não bissexto")\n'
    ),
    "4-p": (
        "n1 = float(input())\nn2 = float(input())\nn3 = float(input())\n"
        "media = (n1 + n2 + n3) / 3\n"
        "if media >= 7:\n"
        '    situacao = "Aprovado"\n'
        "elif media >= 5:\n"
        '    situacao = "Recuperação"\n'
        "else:\n"
        '    situacao = "Reprovado"\n'
        'print(f"Média: {media:.1f}")\n'
        'print("Situação:", situacao)\n'
    ),
    "5-3": (
        'senha = input("Senha: ")\n'
        'while senha != "python123":\n'
        '    print("Senha incorreta")\n'
        '    senha = input("Senha: ")\n'
        'print("Acesso liberado")\n'
    ),
    "5-4": (
        "n = int(input())\n"
        "i = 1\n"
        "while i <= 10:\n"
        '    print(f"{n} x {i} = {n * i}")\n'
        "    i = i + 1\n"
    ),
    "5-p": (
        "palpite = int(input())\n"
        "tentativas = 1\n"
        "while palpite != secreto:\n"
        "    if secreto > palpite:\n"
        '        print("Maior")\n'
        "    else:\n"
        '        print("Menor")\n'
        "    palpite = int(input())\n"
        "    tentativas = tentativas + 1\n"
        'print("Acertou! Tentativas:", tentativas)\n'
    ),
    "6-3": "n = int(input())\nfat = 1\nfor i in range(1, n + 1):\n    fat = fat * i\nprint(fat)\n",
    "6-4": (
        "palavra = input()\n"
        "vogais = 0\n"
        "for letra in palavra.lower():\n"
        '    if letra in "aeiou":\n'
        "        vogais = vogais + 1\n"
        "print(vogais)\n"
    ),
    "6-p": (
        "n = int(input())\n"
        "total = 0\n"
        "maior = -1\n"
        "altas = 0\n"
        "for i in range(n):\n"
        "    nota = float(input())\n"
        "    total = total + nota\n"
        "    if nota > maior:\n"
        "        maior = nota\n"
        "    if nota >= 7:\n"
        "        altas = altas + 1\n"
        'print(f"Média: {total / n:.1f}")\n'
        'print("Maior nota:", maior)\n'
        'print("Notas 7 ou mais:", altas)\n'
    ),
    "7-3": "maior = numeros[0]\nfor n in numeros:\n    if n > maior:\n        maior = n\nprint(maior)\n",
    "7-4": "aprovadas = []\nfor nota in notas:\n    if nota >= 7:\n        aprovadas.append(nota)\nprint(aprovadas)\n",
    "7-p": (
        "media = sum(pontos) / len(pontos)\n"
        "acima = 0\n"
        "for p in pontos:\n"
        "    if p > media:\n"
        "        acima = acima + 1\n"
        'print("Partidas:", len(pontos))\n'
        'print("Total:", sum(pontos))\n'
        'print(f"Média: {media:.1f}")\n'
        'print("Melhor partida:", max(pontos))\n'
        'print("Acima da média:", acima)\n'
        'print("Ordenado:", sorted(pontos))\n'
    ),
    "8-3": (
        "nome = input()\n"
        "partes = nome.split()\n"
        'iniciais = ""\n'
        "for p in partes:\n"
        '    iniciais = iniciais + p[0].upper() + "."\n'
        "print(iniciais)\n"
    ),
    "8-4": (
        "frase = input()\n"
        "palavras = frase.split()\n"
        'maior = ""\n'
        "for p in palavras:\n"
        "    if len(p) > len(maior):\n"
        "        maior = p\n"
        'print("Palavras:", len(palavras))\n'
        'print("Maior:", maior)\n'
    ),
    "8-p": (
        'nome = input("Nome completo: ")\n'
        'ano = input("Ano de nascimento: ")\n'
        "partes = nome.lower().split()\n"
        "login = partes[0] + partes[-1][0] + ano[-2:]\n"
        'print("Login:", login)\n'
        'print("Nome em maiúsculas:", nome.upper())\n'
        'print("Letras no nome:", len(nome.replace(" ", "")))\n'
    ),
    "9-3": (
        "def media(numeros):\n"
        "    total = 0\n"
        "    for n in numeros:\n"
        "        total = total + n\n"
        "    return total / len(numeros)\n"
    ),
    "9-4": (
        "def conceito(nota):\n"
        "    if nota >= 9:\n"
        '        return "A"\n'
        "    elif nota >= 7:\n"
        '        return "B"\n'
        "    elif nota >= 5:\n"
        '        return "C"\n'
        "    else:\n"
        '        return "D"\n'
    ),
    "9-p": (
        "def media(notas):\n"
        "    return sum(notas) / len(notas)\n"
        "\n"
        "def situacao(m):\n"
        "    if m >= 7:\n"
        '        return "Aprovado"\n'
        "    elif m >= 5:\n"
        '        return "Recuperação"\n'
        '    return "Reprovado"\n'
        "\n"
        "def boletim(nome, notas):\n"
        "    m = media(notas)\n"
        '    return f"{nome}: {m:.1f} - {situacao(m)}"\n'
    ),
    "10-3": (
        "def telefone(agenda, nome):\n"
        "    if nome in agenda:\n"
        "        return agenda[nome]\n"
        '    return "não encontrado"\n'
    ),
    "10-4": (
        "def melhor_aluno(notas):\n"
        '    melhor = ""\n'
        "    maior = -1\n"
        "    for nome, nota in notas.items():\n"
        "        if nota > maior:\n"
        "            maior = nota\n"
        "            melhor = nome\n"
        "    return melhor\n"
    ),
    "10-p": (
        "def emprestar(acervo, titulo):\n"
        "    if titulo in acervo and acervo[titulo] > 0:\n"
        "        acervo[titulo] -= 1\n"
        "        return True\n"
        "    return False\n"
        "\n"
        "def devolver(acervo, titulo):\n"
        "    acervo[titulo] = acervo.get(titulo, 0) + 1\n"
        "\n"
        "def disponiveis(acervo):\n"
        "    lista = []\n"
        "    for titulo, qtd in acervo.items():\n"
        "        if qtd > 0:\n"
        "            lista.append(titulo)\n"
        "    return sorted(lista)\n"
    ),
}

# Respostas erradas comuns: precisam falhar (os testes pegam o engano).
ERRADAS = {
    "2-2": "a = b\nb = a\nprint(a, b)\n",
    "2-4": 'print(2, "h e", 5, "min")\n',
    "3-4": 'print("Preço final: R$ 53.91")\n',
    "5-p": 'print("Acertou! Tentativas:", 1)\n',
    "7-3": "print(max(numeros))\n",
    "9-3": "def media(numeros):\n    print(sum(numeros) / len(numeros))\n",
    "9-2": "def maior(a, b, c):\n    return max(a, b, c)\n",
}

TIPOS = {"prever", "montar", "consertar", "escrever", "projeto"}


def linhas_uteis(codigo):
    return sum(1 for l in codigo.split("\n") if l.strip() and not l.strip().startswith("#"))


def todos_ok(resultado):
    return (
        resultado["sintaxe"] is None
        and resultado["requisito"] is None
        and resultado["testes"]
        and all(t["ok"] for t in resultado["testes"])
    )


def resumo_falha(resultado):
    if resultado["sintaxe"]:
        return f"sintaxe {resultado['sintaxe']}"
    if resultado["requisito"]:
        return f"requisito: {resultado['requisito']}"
    for t in resultado["testes"]:
        if not t["ok"]:
            return f"teste {t.get('entrada') or t.get('chamada')}: erro={t['erro']} obtida={t['saida_obtida']} obtido={t.get('obtido')}"
    return "?"


def main():
    falhas = []
    ok = 0
    ids = set()

    def falhar(ex, msg):
        falhas.append(f"{ex['id']}: {msg}")

    for i, sala in enumerate(SALAS, 1):
        if sala["id"] != i:
            falhas.append(f"sala {sala['id']}: id fora de ordem")
        lista = sala["exercicios"] + [sala["projeto"]]
        if not 3 <= len(sala["exercicios"]) <= 5:
            falhas.append(f"sala {i}: precisa de 3 a 5 exercícios")
        for ex in lista:
            if ex["id"] in ids:
                falhar(ex, "id repetido")
            ids.add(ex["id"])
            if ex["tipo"] not in TIPOS:
                falhar(ex, f"tipo desconhecido {ex['tipo']}")
                continue
            if not ex.get("dicas"):
                falhar(ex, "sem dicas")
            json.dumps(ex)  # tudo precisa virar JSON

            if ex["tipo"] == "prever":
                r = executar(ex["codigo"], ex)
                saida = "".join(texto for tipo, texto in r["testes"][0]["console"] if tipo == "out").rstrip("\n")
                certas = [o["id"] for o in ex["opcoes"] if o["texto"] == saida]
                if certas != [ex["resposta"]]:
                    falhar(ex, f"saída real {saida!r} bate com {certas}, resposta marcada {ex['resposta']}")
                textos = [o["texto"] for o in ex["opcoes"]]
                if len(set(textos)) != len(textos):
                    falhar(ex, "opções repetidas")
                if not all(o.get("explicacao") for o in ex["opcoes"]):
                    falhar(ex, "opção sem explicação")
                ok += 1
                continue

            if ex["tipo"] == "montar":
                codigo = "\n".join(ex["linhas"]) + "\n"
                for d in ex["distratores"]:
                    if d in ex["linhas"]:
                        falhar(ex, f"distrator {d!r} também é peça certa")
                if len(set(ex["linhas"] + ex["distratores"])) != len(ex["linhas"]) + len(ex["distratores"]):
                    falhar(ex, "peças repetidas")
            else:
                if ex["id"] not in SOLUCOES:
                    falhar(ex, "sem solução de referência")
                    continue
                codigo = SOLUCOES[ex["id"]]
                meta = ex.get("linhas_meta")
                if meta is None:
                    falhar(ex, "sem linhas_meta")
                elif linhas_uteis(codigo) > meta:
                    falhar(ex, f"solução tem {linhas_uteis(codigo)} linhas, meta {meta}")

            r = executar(codigo, ex)
            if not todos_ok(r):
                falhar(ex, "solução falhou: " + resumo_falha(r))
                continue

            if ex["tipo"] == "consertar":
                r = executar(ex["codigo_inicial"], ex)
                if todos_ok(r):
                    falhar(ex, "o código com defeito passa nos testes")
            if ex["id"] in ERRADAS:
                r = executar(ERRADAS[ex["id"]], ex)
                if todos_ok(r):
                    falhar(ex, "resposta errada comum passa nos testes")
            ok += 1

    from gerar import DESTINO, conteudo_json

    try:
        atual = DESTINO.read_text(encoding="utf-8")
    except FileNotFoundError:
        atual = ""
    if atual != conteudo_json():
        falhas.append("dados/salas.json está desatualizado: rode python3 jogo/conteudo/gerar.py")

    for chave in list(SOLUCOES) + list(ERRADAS):
        if chave not in ids:
            falhas.append(f"{chave}: solução para exercício inexistente")

    total = len(ids)
    print(f"{ok}/{total} exercícios conferidos")
    for f in falhas:
        print("FALHA", f)
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    main()
