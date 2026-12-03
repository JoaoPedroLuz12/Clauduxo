"""Gera jogo/dados/salas.json a partir de conteudo/salas.py.

    python3 jogo/conteudo/gerar.py

Além de copiar o conteúdo, grava como o Python escreveria cada valor esperado
(``esperado_repr``) e cada variável pronta (``variaveis_repr``). Assim a tabela
de testes mostra ``8.0``, ``True`` e ``(1, 2)`` exatamente como o aluno vai ver
no próprio Python, coisa que o JSON sozinho não preserva.
"""

import copy
import json
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))

from salas import SALAS  # noqa: E402

DESTINO = AQUI.parent / "dados" / "salas.json"


def preparar(salas):
    salas = copy.deepcopy(salas)
    for sala in salas:
        for ex in sala["exercicios"] + [sala["projeto"]]:
            for teste in ex.get("testes", []):
                if "chamada" in teste:
                    teste["esperado_repr"] = repr(teste["esperado"])
                if "variaveis" in teste:
                    teste["variaveis_repr"] = {k: repr(v) for k, v in teste["variaveis"].items()}
    return salas


def conteudo_json():
    return json.dumps({"salas": preparar(SALAS)}, ensure_ascii=False, indent=1) + "\n"


def main():
    DESTINO.parent.mkdir(exist_ok=True)
    DESTINO.write_text(conteudo_json(), encoding="utf-8")
    total = sum(len(s["exercicios"]) + 1 for s in SALAS)
    print(f"{DESTINO.relative_to(AQUI.parent.parent)}: {len(SALAS)} salas, {total} exercícios")


if __name__ == "__main__":
    main()
