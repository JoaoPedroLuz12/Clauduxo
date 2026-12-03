"""Confere que todas as fases do jogo têm solução e se comportam como esperado.

Uso (na raiz do repositório):

    python3 jogo/testes/verificar_fases.py

As soluções ficam neste arquivo (e não no jogo) para o aluno não achá-las
abrindo os arquivos da página.
"""

import json
import pathlib
import sys

RAIZ = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "py"))

import executor  # noqa: E402

SOLUCOES = {
    "1-1": "andar()\nandar()\nandar()\nandar()\n",
    "1-3": "andar()\npegar()\nandar(2)\npegar()\nandar()\nvirar_direita()\nandar()\n",
    "1-5": "andar(2)\nvirar_direita()\nandar(2)\npegar()\nvirar_esquerda()\nandar(3)\n",
    "2-1": 'print("Sistema online!")\nprint("Pronto para a missão.")\n',
    "2-2": "andar()\ncodigo = ler_painel()\nabrir_porta(codigo)\nandar(3)\n",
    "2-3": "andar(3)\nvirar_direita()\nvalor = ler_painel()\ncodigo = valor * 2\nabrir_porta(codigo)\nandar(2)\n",
    "2-6": 'carga = ler_painel()\nprint("Carga: " + str(carga) + "%")\nandar(3)\n',
    "3-1": "andar(2)\nif tem_bateria():\n    pegar()\nandar(2)\n",
    "3-2": (
        "if parede_a_frente():\n    virar_direita()\n    andar()\n    virar_esquerda()\n"
        "    andar(4)\n    virar_esquerda()\n    andar()\nelse:\n    andar(4)\n"
    ),
    "3-5": (
        "andar()\nif tem_bateria():\n    pegar()\nandar()\ntemperatura = ler_painel()\n"
        "if temperatura > 30:\n    virar_direita()\nelse:\n    virar_esquerda()\nandar()\n"
    ),
}

# Respostas erradas que precisam falhar (para garantir que a fase ensina algo).
ERRADAS = {
    "2-2": "andar()\nabrir_porta(42)\nandar(3)\n",
    "3-1": "andar(2)\npegar()\nandar(2)\n",
}


def comandos_ate(dados, capitulo):
    nomes = []
    for modulo in dados["modulos"]:
        if modulo["capitulo"] <= capitulo:
            nomes += [c["nome"] for c in modulo["comandos"] if c["nome"] != "print"]
    return nomes


def rodar(codigo, fase):
    return executor.executar(codigo, fase)


def passou(resultado):
    return resultado["sintaxe"] is None and all(c["ok"] for c in resultado["cenarios"])


def linhas_uteis(codigo):
    return [l for l in codigo.splitlines() if l.strip() and not l.strip().startswith("#")]


def main():
    dados = json.loads((RAIZ / "dados" / "fases.json").read_text(encoding="utf-8"))
    problemas = []
    total = 0
    for cap in dados["capitulos"]:
        for fase in cap["fases"]:
            total += 1
            fase = dict(fase, comandos=comandos_ate(dados, cap["id"]))
            fid = fase["id"]
            tipo = fase["tipo"]

            if tipo == "montar":
                codigo = "\n".join(fase["linhas"]) + "\n"
            elif tipo == "prever":
                codigo = fase["codigo"]
            else:
                codigo = SOLUCOES[fid]

            res = rodar(codigo, fase)
            if not passou(res):
                problemas.append(f"{fid}: a solução não passou: {res['sintaxe']} "
                                 f"{[(c['erro'], c['falha']) for c in res['cenarios']]}")
                continue

            if tipo in ("escrever", "consertar"):
                n = len(linhas_uteis(codigo))
                if n > fase["linhas_meta"]:
                    problemas.append(f"{fid}: solução com {n} linhas > meta {fase['linhas_meta']}")

            if tipo == "consertar" and passou(rodar(fase["codigo_inicial"], fase)):
                problemas.append(f"{fid}: o código com defeito já passa")
            if tipo == "escrever" and passou(rodar(fase["codigo_inicial"], fase)):
                problemas.append(f"{fid}: o código inicial já resolve a fase")
            if tipo == "montar":
                for d in fase.get("distratores", []):
                    if d in fase["linhas"]:
                        problemas.append(f"{fid}: distrator repetido nas linhas: {d}")
            if tipo == "prever":
                ids = [o["id"] for o in fase["opcoes"]]
                if fase["resposta"] not in ids:
                    problemas.append(f"{fid}: resposta não está nas opções")
            if fid in ERRADAS and passou(rodar(ERRADAS[fid], fase)):
                problemas.append(f"{fid}: uma resposta errada passou")

            print(f"ok  {fid}  {fase['titulo']}")

    # Prever: confere as respostas pelas posições e saídas reais.
    fases = {f["id"]: f for c in dados["capitulos"] for f in c["fases"]}
    final = rodar(fases["1-4"]["codigo"], dict(fases["1-4"], comandos=comandos_ate(dados, 1)))
    x, y, _ = final["cenarios"][0]["frames"][-1]["r"]
    letra = fases["1-4"]["cenarios"][0]["mapa"][y][x]
    if letra != fases["1-4"]["resposta"]:
        problemas.append(f"1-4: o robô termina em {letra!r}, não na resposta")
    for fid, cap in (("2-4", 2), ("3-3", 3)):
        f = fases[fid]
        saida = rodar(f["codigo"], dict(f, comandos=comandos_ate(dados, cap)))["cenarios"][0]["frames"][-1]["o"]
        certa = next(o for o in f["opcoes"] if o["id"] == f["resposta"])["texto"]
        if saida.rstrip("\n") != certa:
            problemas.append(f"{fid}: a saída {saida!r} não bate com a resposta {certa!r}")

    # Mensagens de erro do executor.
    f11 = dict(fases["1-1"], comandos=comandos_ate(dados, 1))
    casos = {
        "andar\n": "SemParenteses",
        "andar()\nandar(\n": "SyntaxError",
        "andar(10)\n": "ErroDoRobo",
        "tem_bateria()\n": "NameError",
        "while True:\n    virar_direita()\n": "LimiteDePassos",
        "x = 'a' + 1\n": "TypeError",
    }
    for codigo, esperado in casos.items():
        r = rodar(codigo, f11)
        erro = r["sintaxe"] or r["cenarios"][0]["erro"]
        if not erro or erro["tipo"] != esperado:
            problemas.append(f"erro esperado {esperado} para {codigo!r}, veio {erro}")

    print()
    if problemas:
        print("PROBLEMAS:")
        for p in problemas:
            print(" -", p)
        sys.exit(1)
    print(f"Todas as {total} fases estão corretas.")


if __name__ == "__main__":
    main()
