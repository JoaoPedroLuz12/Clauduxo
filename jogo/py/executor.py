"""Executa o código do aluno contra os casos de teste de um exercício.

Este arquivo roda no navegador (Pyodide), mas é Python puro: os testes em
``jogo/testes`` o importam direto no Python do computador.

Há dois tipos de caso de teste:

* **programa**: o teste fornece as linhas digitadas (``entrada``) e, às vezes,
  variáveis já prontas (``variaveis``). O que o programa exibe com ``print`` é
  comparado com ``saida`` (texto exato) ou ``saida_padrao`` (expressões
  regulares, para saídas que o aluno personaliza).
* **função**: o código do aluno é executado e depois o teste avalia uma
  ``chamada`` (por exemplo ``dobro(3)``), comparando o retorno com ``esperado``.

Cada execução também grava *quadros* (linha atual, variáveis e console) para a
interface mostrar o programa passo a passo.
"""

import ast
import builtins
import json
import math
import re
import sys

MAX_PASSOS = 20000
MAX_QUADROS = 2500
ARQUIVO_ALUNO = "<aluno>"
ARQUIVO_TESTE = "<teste>"

TIPOS_SIMPLES = (int, float, str, bool, list, tuple, dict, set, type(None))

# Construções que um exercício pode exigir (requer) e como reconhecê-las.
CONSTRUCOES = {
    "if": (ast.If,),
    "for": (ast.For,),
    "while": (ast.While,),
    "def": (ast.FunctionDef,),
    "return": (ast.Return,),
    "fstring": (ast.JoinedStr,),
}
NOMES_CONSTRUCOES = {
    "if": "um if",
    "for": "um laço for",
    "while": "um laço while",
    "def": "uma função com def",
    "return": "return",
    "fstring": "uma f-string",
    "input": "input()",
}


class LimiteDePassos(Exception):
    """O programa executou linhas demais: provavelmente um laço infinito."""


class FaltouEntrada(Exception):
    """O programa chamou input() mais vezes do que o teste fornece."""


class SemEntrada(Exception):
    """Exercício de função: não há teclado, então input() não faz sentido."""


def resumo(valor):
    if callable(valor) and not isinstance(valor, type):
        return None
    if not isinstance(valor, TIPOS_SIMPLES):
        return None
    texto = repr(valor)
    if len(texto) > 70:
        texto = texto[:67] + "..."
    return [texto, type(valor).__name__]


def filtrar_vars(mapa, ocultos):
    resultado = {}
    for nome, valor in list(mapa.items()):
        if nome.startswith("_") or nome in ocultos:
            continue
        r = resumo(valor)
        if r is not None:
            resultado[nome] = r
    return resultado


class Execucao:
    def __init__(self, entradas=None, variaveis=None, permite_input=True):
        self.entradas = list(entradas or [])
        self.permite_input = permite_input
        self.console = []  # lista de [tipo, texto]: "out" (print), "prompt", "in" (digitado)
        self.prints = []  # só o que foi exibido com print, para comparar
        self.frames = []
        self.passos = 0
        self.truncado = False
        self.linha = None
        self.funcao = None
        self.namespace = {"__name__": "__main__", "__builtins__": builtins}
        self.namespace.update(variaveis or {})
        self.namespace["print"] = self._print
        self.namespace["input"] = self._input
        self.ocultos = {"print", "input"}

    # ------------------------------------------------------------- console
    def _print(self, *args, sep=" ", end="\n", **_):
        sep = " " if sep is None else str(sep)
        end = "\n" if end is None else str(end)
        texto = sep.join(str(a) for a in args) + end
        self.console.append(["out", texto])
        self.prints.append(texto)
        self.registrar("saida")

    def _input(self, prompt=""):
        if not self.permite_input:
            raise SemEntrada()
        if prompt:
            self.console.append(["prompt", str(prompt)])
        if not self.entradas:
            raise FaltouEntrada()
        valor = str(self.entradas.pop(0))
        self.console.append(["in", valor + "\n"])
        self.registrar("entrada")
        return valor

    # ------------------------------------------------------------- quadros
    def registrar(self, evento=None, frame=None, extra=None):
        if len(self.frames) >= MAX_QUADROS:
            self.truncado = True
            return
        quadro = {
            "l": self.linha,
            "v": self._vars_globais(),
            "f": self.funcao,
            "lv": self._vars_locais(frame),
            "c": len(self.console),
            "e": evento,
        }
        if extra:
            quadro.update(extra)
        self.frames.append(quadro)

    def _vars_globais(self):
        return filtrar_vars(self.namespace, self.ocultos)

    def _vars_locais(self, frame):
        if frame is None or frame.f_code.co_name == "<module>":
            return None
        return filtrar_vars(dict(frame.f_locals), set())

    def rastrear(self, frame, evento, arg):
        if frame.f_code.co_filename != ARQUIVO_ALUNO:
            return None
        nome = frame.f_code.co_name
        dentro = None if nome == "<module>" else nome
        if evento == "line":
            self.passos += 1
            if self.passos > MAX_PASSOS:
                raise LimiteDePassos()
            self.linha = frame.f_lineno
            self.funcao = dentro
            self.registrar(None, frame)
        elif evento == "call" and dentro:
            self.funcao = dentro
            self.linha = frame.f_lineno
            self.registrar("chamada", frame)
        elif evento == "return" and dentro:
            r = resumo(arg)
            self.registrar("retorno", frame, {"r": r[0] if r else repr(arg)[:70]})
            self.funcao = None
        return self.rastrear

    def rodar(self, compilado, preparo=None, chamada=None):
        self.registrar("inicio")
        sys.settrace(self.rastrear)
        try:
            exec(compilado, self.namespace)
            if preparo is not None:
                exec(preparo, self.namespace)
            retorno = eval(chamada, self.namespace) if chamada is not None else None
        finally:
            sys.settrace(None)
        self.linha = None
        self.funcao = None
        self.registrar("fim")
        return retorno


# ------------------------------------------------------------ verificações
def checar_avisos(arvore):
    """Erros comuns que o Python aceita mas que nunca são o que o aluno quis."""
    for no in ast.walk(arvore):
        if not isinstance(no, ast.Expr):
            continue
        valor = no.value
        if isinstance(valor, ast.Name) and valor.id in ("print", "input"):
            return {"tipo": "SemParenteses", "msg": "", "linha": no.lineno, "nome": valor.id}
        if isinstance(valor, ast.Attribute) and isinstance(valor.ctx, ast.Load):
            return {"tipo": "SemParenteses", "msg": "", "linha": no.lineno, "nome": valor.attr}
        if isinstance(valor, ast.Compare) and len(valor.ops) == 1 and isinstance(valor.ops[0], ast.Eq):
            return {"tipo": "ComparacaoSolta", "msg": "", "linha": no.lineno, "nome": None}
    return None


def checar_requisitos(arvore, requer, proibido):
    presentes = set()
    chamados = set()
    for no in ast.walk(arvore):
        for chave, tipos in CONSTRUCOES.items():
            if isinstance(no, tipos):
                presentes.add(chave)
        if isinstance(no, ast.Call) and isinstance(no.func, ast.Name):
            chamados.add(no.func.id)
    if "input" in chamados:
        presentes.add("input")
    faltando = [NOMES_CONSTRUCOES.get(r, r) for r in requer if r not in presentes]
    usados = [p for p in proibido if p in chamados]
    if faltando:
        return "Os testes podem até passar, mas este exercício pede que você use " + " e ".join(faltando) + "."
    if usados:
        return (
            "Neste exercício a ideia é fazer sem usar "
            + ", ".join(f"{u}()" for u in usados)
            + ". Escreva a lógica você mesmo."
        )
    return None


def linha_do_erro(erro, padrao=None):
    tb = erro.__traceback__
    linha = padrao
    origem = None
    while tb is not None:
        nome = tb.tb_frame.f_code.co_filename
        if nome == ARQUIVO_ALUNO:
            linha = tb.tb_lineno
            origem = "aluno"
        elif nome == ARQUIVO_TESTE and origem is None:
            origem = "teste"
        tb = tb.tb_next
    return linha, origem


def descrever_erro(erro, execucao):
    if isinstance(erro, LimiteDePassos):
        return {"tipo": "LimiteDePassos", "msg": "", "linha": execucao.linha, "nome": None}
    if isinstance(erro, FaltouEntrada):
        return {"tipo": "FaltouEntrada", "msg": "", "linha": execucao.linha, "nome": None}
    if isinstance(erro, SemEntrada):
        return {"tipo": "SemEntrada", "msg": "", "linha": execucao.linha, "nome": None}
    linha, origem = linha_do_erro(erro, execucao.linha)
    return {
        "tipo": type(erro).__name__,
        "msg": str(erro),
        "linha": linha if origem == "aluno" else None,
        "nome": getattr(erro, "name", None),
        "origem": origem,
    }


def linhas_da_saida(texto):
    if texto.endswith("\n"):
        texto = texto[:-1]
    if texto == "":
        return []
    return [linha.rstrip() for linha in texto.split("\n")]


def normalizar(valor):
    if isinstance(valor, tuple):
        return [normalizar(v) for v in valor]
    if isinstance(valor, list):
        return [normalizar(v) for v in valor]
    if isinstance(valor, dict):
        return {k: normalizar(v) for k, v in valor.items()}
    return valor


def iguais(a, b):
    a, b = normalizar(a), normalizar(b)
    if isinstance(a, bool) or isinstance(b, bool):
        return a is b or (type(a) is type(b) and a == b)
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9)
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(iguais(x, y) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(iguais(a[k], b[k]) for k in a)
    return type(a) is type(b) and a == b


def comparar_saida(obtida, teste):
    if "saida" in teste:
        return obtida == teste["saida"]
    if "saida_padrao" in teste:
        padroes = teste["saida_padrao"]
        return len(obtida) == len(padroes) and all(
            re.fullmatch(p, linha) is not None for p, linha in zip(padroes, obtida)
        )
    return True


def rodar_teste(compilado, teste):
    eh_funcao = "chamada" in teste
    execucao = Execucao(
        entradas=teste.get("entrada"),
        variaveis=json.loads(json.dumps(teste.get("variaveis", {}))),
        permite_input=not eh_funcao or bool(teste.get("entrada")),
    )
    resultado = {
        "tipo": "funcao" if eh_funcao else "programa",
        "entrada": teste.get("entrada", []),
        "variaveis": {k: repr(v) for k, v in teste.get("variaveis", {}).items()},
        "chamada": teste.get("chamada"),
        "descricao": teste.get("descricao"),
        "ok": False,
        "erro": None,
    }
    try:
        preparo = compile(teste["preparo"], ARQUIVO_TESTE, "exec") if teste.get("preparo") else None
        chamada = compile(teste["chamada"], ARQUIVO_TESTE, "eval") if eh_funcao else None
        retorno = execucao.rodar(compilado, preparo, chamada)
    except Exception as e:  # noqa: BLE001 - qualquer erro do aluno vira mensagem
        resultado["erro"] = descrever_erro(e, execucao)
        execucao.linha = resultado["erro"]["linha"]
        execucao.registrar("erro")
        retorno = None

    obtida = linhas_da_saida("".join(execucao.prints))
    resultado["saida_obtida"] = obtida
    if "saida" in teste:
        resultado["saida_esperada"] = teste["saida"]
    elif "saida_padrao" in teste:
        resultado["saida_esperada"] = teste.get("saida_modelo", teste["saida_padrao"])

    if resultado["erro"] is None:
        if eh_funcao:
            resultado["esperado"] = repr(teste["esperado"])
            resultado["obtido"] = repr(retorno)
            resultado["ok"] = iguais(retorno, teste["esperado"]) and comparar_saida(obtida, teste)
            if retorno is None and teste["esperado"] is not None:
                resultado["sem_retorno"] = True
        else:
            resultado["ok"] = comparar_saida(obtida, teste)

    resultado["frames"] = execucao.frames
    resultado["console"] = execucao.console
    resultado["truncado"] = execucao.truncado
    return resultado


def executar(codigo, exercicio):
    """Roda o código em todos os testes do exercício e devolve um dicionário."""
    try:
        arvore = ast.parse(codigo, filename=ARQUIVO_ALUNO)
        compilado = compile(arvore, ARQUIVO_ALUNO, "exec")
    except SyntaxError as e:
        return {
            "sintaxe": {"tipo": type(e).__name__, "msg": e.msg, "linha": e.lineno, "nome": None},
            "testes": [],
            "requisito": None,
        }
    aviso = checar_avisos(arvore)
    if aviso:
        return {"sintaxe": aviso, "testes": [], "requisito": None}

    testes = [rodar_teste(compilado, t) for t in exercicio.get("testes", [{}])]
    requisito = checar_requisitos(arvore, exercicio.get("requer", []), exercicio.get("proibido", []))
    return {"sintaxe": None, "testes": testes, "requisito": requisito}


def executar_json(codigo, exercicio_json):
    return json.dumps(executar(codigo, json.loads(exercicio_json)), ensure_ascii=False)
