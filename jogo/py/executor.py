"""Executa o código do aluno controlando o robô e grava cada passo.

Este arquivo roda dentro do navegador (Pyodide), mas é Python puro: os testes
em ``jogo/testes`` o importam direto no Python do computador.

Para cada cenário da fase, o código do aluno é executado do zero e o executor
devolve uma lista de *quadros* (frames). Cada quadro guarda a linha que está
sendo executada, as variáveis do aluno e o estado do robô naquele instante, e a
interface reproduz esses quadros como uma animação passo a passo.
"""

import ast
import builtins
import json

MAX_PASSOS = 3000
ARQUIVO_ALUNO = "<aluno>"

# Direções: 0 = norte (cima), 1 = leste (direita), 2 = sul (baixo), 3 = oeste (esquerda)
DELTAS = [(0, -1), (1, 0), (0, 1), (-1, 0)]
ROBO_NO_MAPA = {"^": 0, ">": 1, "v": 2, "<": 3}

# Todos os comandos que existem no jogo (instalados ou não no robô do aluno).
COMANDOS_CONHECIDOS = [
    "andar",
    "virar_esquerda",
    "virar_direita",
    "pegar",
    "ler_painel",
    "abrir_porta",
    "parede_a_frente",
    "tem_bateria",
]

TIPOS_SIMPLES = (int, float, str, bool, list, tuple, dict, type(None))


class ErroDoRobo(Exception):
    """O robô tentou algo impossível (bater na parede, pegar o que não existe...)."""


class LimiteDePassos(Exception):
    """O programa executou linhas demais: provavelmente um laço infinito."""


class Mundo:
    def __init__(self, cenario):
        self.paredes = set()
        self.baterias = set()
        self.portas = set()
        self.saidas = set()
        self.x, self.y, self.d = 0, 0, 1
        mapa = cenario["mapa"]
        self.altura = len(mapa)
        self.largura = max(len(linha) for linha in mapa)
        for y, linha in enumerate(mapa):
            for x, c in enumerate(linha):
                if c == "#":
                    self.paredes.add((x, y))
                elif c == "B":
                    self.baterias.add((x, y))
                elif c == "D":
                    self.portas.add((x, y))
                elif c == "S":
                    self.saidas.add((x, y))
                elif c in ROBO_NO_MAPA:
                    self.x, self.y, self.d = x, y, ROBO_NO_MAPA[c]
        self.painel = cenario.get("painel")
        self.codigo_porta = cenario.get("codigo_porta")
        self.total_baterias = len(self.baterias)

    def frente(self):
        dx, dy = DELTAS[self.d]
        return self.x + dx, self.y + dy

    def parede(self, x, y):
        fora = not (0 <= x < self.largura and 0 <= y < self.altura)
        return fora or (x, y) in self.paredes


class Execucao:
    def __init__(self, cenario, permitidos):
        self.mundo = Mundo(cenario)
        self.frames = []
        self.saida = []
        self.passos = 0
        self.linha = None
        self.vars = {}
        self.namespace = {"__name__": "__main__", "__builtins__": builtins}
        self.ocultos = set()
        self._instalar(permitidos)

    # ----------------------------------------------------------------- quadros
    def registrar(self, evento=None):
        m = self.mundo
        self.frames.append(
            {
                "l": self.linha,
                "v": self.vars,
                "r": [m.x, m.y, m.d],
                "b": sorted([list(p) for p in m.baterias]),
                "p": sorted([list(p) for p in m.portas]),
                "o": "".join(self.saida),
                "e": evento,
            }
        )

    def capturar_vars(self, frame):
        fontes = [frame.f_globals]
        if frame.f_locals is not frame.f_globals:
            fontes.append(frame.f_locals)
        resultado = {}
        for fonte in fontes:
            for nome, valor in dict(fonte).items():
                if nome.startswith("_") or nome in self.ocultos:
                    continue
                if not isinstance(valor, TIPOS_SIMPLES):
                    continue
                texto = repr(valor)
                if len(texto) > 60:
                    texto = texto[:57] + "..."
                resultado[nome] = [texto, type(valor).__name__]
        return resultado

    def rastrear(self, frame, evento, arg):
        if frame.f_code.co_filename != ARQUIVO_ALUNO:
            return None
        if evento == "line":
            self.passos += 1
            if self.passos > MAX_PASSOS:
                raise LimiteDePassos()
            self.linha = frame.f_lineno
            self.vars = self.capturar_vars(frame)
            self.registrar()
        return self.rastrear

    # ---------------------------------------------------------------- comandos
    def _instalar(self, permitidos):
        m = self.mundo
        ex = self

        def andar(passos=1):
            if isinstance(passos, bool) or not isinstance(passos, int):
                raise ErroDoRobo(
                    "andar() espera um número inteiro de casas, por exemplo andar(3). "
                    f"Você passou {passos!r}."
                )
            if passos < 0:
                raise ErroDoRobo("O robô não anda de ré: use um número positivo em andar().")
            for _ in range(passos):
                nx, ny = m.frente()
                if (nx, ny) in m.portas:
                    ex.registrar("bateu")
                    raise ErroDoRobo(
                        "A porta está trancada! Use abrir_porta(codigo) antes de passar."
                    )
                if m.parede(nx, ny):
                    ex.registrar("bateu")
                    raise ErroDoRobo("O robô bateu na parede!")
                m.x, m.y = nx, ny
                ex.registrar("andar")

        def virar_esquerda():
            m.d = (m.d + 3) % 4
            ex.registrar("virar")

        def virar_direita():
            m.d = (m.d + 1) % 4
            ex.registrar("virar")

        def pegar():
            if (m.x, m.y) not in m.baterias:
                ex.registrar("vazio")
                raise ErroDoRobo("Não há bateria nesta casa para pegar.")
            m.baterias.discard((m.x, m.y))
            ex.registrar("pegar")

        def ler_painel():
            if m.painel is None:
                raise ErroDoRobo("Não há painel nesta sala para ler.")
            ex.registrar("ler")
            return m.painel

        def abrir_porta(codigo):
            if m.frente() not in m.portas:
                raise ErroDoRobo(
                    "Não há porta trancada na frente do robô. "
                    "Ande até ficar de frente para a porta antes de abrir."
                )
            if codigo != m.codigo_porta:
                ex.registrar("negado")
                raise ErroDoRobo(f"Código {codigo!r} incorreto! A porta continua trancada.")
            m.portas.discard(m.frente())
            ex.registrar("abrir")

        def parede_a_frente():
            nx, ny = m.frente()
            ex.registrar("sensor")
            return m.parede(nx, ny) or (nx, ny) in m.portas

        def tem_bateria():
            ex.registrar("sensor")
            return (m.x, m.y) in m.baterias

        def falar(*args, sep=" ", end="\n", **_):
            sep = " " if sep is None else sep
            end = "\n" if end is None else end
            ex.saida.append(sep.join(str(a) for a in args) + end)
            ex.registrar("falar")

        def sem_teclado(*_args, **_kw):
            raise ErroDoRobo("O robô não tem teclado: input() não funciona neste jogo.")

        todos = {
            "andar": andar,
            "virar_esquerda": virar_esquerda,
            "virar_direita": virar_direita,
            "pegar": pegar,
            "ler_painel": ler_painel,
            "abrir_porta": abrir_porta,
            "parede_a_frente": parede_a_frente,
            "tem_bateria": tem_bateria,
        }
        for nome in permitidos:
            if nome in todos:
                self.namespace[nome] = todos[nome]
        self.namespace["print"] = falar
        self.namespace["input"] = sem_teclado
        self.ocultos = set(self.namespace)

    # --------------------------------------------------------------- execução
    def executar(self, arvore_compilada):
        import sys

        self.registrar("inicio")
        sys.settrace(self.rastrear)
        try:
            exec(arvore_compilada, self.namespace)
        finally:
            sys.settrace(None)
        self.linha = None
        self.vars = {
            k: [repr(v) if len(repr(v)) <= 60 else repr(v)[:57] + "...", type(v).__name__]
            for k, v in self.namespace.items()
            if not k.startswith("_") and k not in self.ocultos and isinstance(v, TIPOS_SIMPLES)
        }
        self.registrar("fim")


# ----------------------------------------------------------------- verificações
def checar_sem_parenteses(arvore):
    """Acha comandos usados sem parênteses, como `andar` ou `if tem_bateria:`."""
    chamados = set()
    for no in ast.walk(arvore):
        if isinstance(no, ast.Call) and isinstance(no.func, ast.Name):
            chamados.add(id(no.func))
    for no in ast.walk(arvore):
        if (
            isinstance(no, ast.Name)
            and no.id in COMANDOS_CONHECIDOS
            and isinstance(no.ctx, ast.Load)
            and id(no) not in chamados
        ):
            return {
                "tipo": "SemParenteses",
                "msg": no.id,
                "linha": no.lineno,
                "nome": no.id,
            }
    return None


def linha_do_erro(erro, padrao=None):
    tb = erro.__traceback__
    linha = padrao
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == ARQUIVO_ALUNO:
            linha = tb.tb_lineno
        tb = tb.tb_next
    return linha


def descrever_erro(erro, execucao):
    if isinstance(erro, LimiteDePassos):
        return {"tipo": "LimiteDePassos", "msg": "", "linha": execucao.linha, "nome": None}
    return {
        "tipo": type(erro).__name__,
        "msg": str(erro),
        "linha": linha_do_erro(erro, execucao.linha),
        "nome": getattr(erro, "name", None),
    }


def linhas_da_saida(texto):
    if texto.endswith("\n"):
        texto = texto[:-1]
    if texto == "":
        return []
    return [linha.rstrip() for linha in texto.split("\n")]


def verificar_objetivo(execucao, objetivo, cenario):
    m = execucao.mundo
    if objetivo.get("baterias") and m.baterias:
        n = len(m.baterias)
        return {"motivo": f"Ainda falta coletar {n} bateria{'s' if n > 1 else ''}."}
    if objetivo.get("chegar") and (m.x, m.y) not in m.saidas:
        return {"motivo": "O programa terminou, mas o robô não está na escotilha de saída."}
    esperado = cenario.get("saida", objetivo.get("saida"))
    if esperado is not None:
        obtido = linhas_da_saida("".join(execucao.saida))
        if obtido != esperado:
            return {
                "motivo": "A mensagem exibida pelo robô não é a esperada.",
                "esperado": esperado,
                "obtido": obtido,
            }
    return None


def executar(codigo, fase):
    """Roda o código em todos os cenários da fase e devolve um dicionário."""
    permitidos = fase.get("comandos", COMANDOS_CONHECIDOS)
    objetivo = fase.get("objetivo", {})
    try:
        arvore = ast.parse(codigo, filename=ARQUIVO_ALUNO)
        compilado = compile(arvore, ARQUIVO_ALUNO, "exec")
    except SyntaxError as e:
        return {
            "sintaxe": {
                "tipo": type(e).__name__,
                "msg": e.msg,
                "linha": e.lineno,
                "nome": None,
            },
            "cenarios": [],
        }
    aviso = checar_sem_parenteses(arvore)
    if aviso:
        return {"sintaxe": aviso, "cenarios": []}

    resultados = []
    for cenario in fase["cenarios"]:
        execucao = Execucao(cenario, permitidos)
        erro = None
        falha = None
        try:
            execucao.executar(compilado)
        except Exception as e:  # noqa: BLE001 - qualquer erro do aluno vira mensagem
            erro = descrever_erro(e, execucao)
            execucao.linha = erro["linha"]
            execucao.registrar("erro")
        if erro is None:
            falha = verificar_objetivo(execucao, objetivo, cenario)
        resultados.append(
            {
                "ok": erro is None and falha is None,
                "erro": erro,
                "falha": falha,
                "frames": execucao.frames,
                "baterias_total": execucao.mundo.total_baterias,
            }
        )
    return {"sintaxe": None, "cenarios": resultados}


def executar_json(codigo, fase_json):
    return json.dumps(executar(codigo, json.loads(fase_json)), ensure_ascii=False)
