"""Conteúdo das salas da escola: aula, exercícios e mini-projeto.

Edite este arquivo e depois gere o JSON que o jogo carrega:

    python3 jogo/conteudo/gerar.py

Ordem dos exercícios em cada sala (do ler ao criar):
prever -> montar -> consertar -> escrever -> mini-projeto.
"""

from textwrap import dedent


def t(texto):
    """Texto com várias linhas, sem o recuo do código-fonte."""
    return dedent(texto).strip("\n")


def c(codigo):
    """Código com várias linhas, terminando em uma quebra de linha."""
    return dedent(codigo).strip("\n") + "\n"


def linhas(codigo):
    return dedent(codigo).strip("\n").split("\n")


SALAS = [
    # ===================================================================== 1
    {
        "id": 1,
        "nome": "Primeiros comandos",
        "resumo": "print, textos e comentários",
        "cor": "#E4572E",
        "icone": "print",
        "professor": {
            "nome": "Prof. Lúcia",
            "avatar": {"pele": "p3", "cabelo": "cacheado", "cor_cabelo": "preto", "roupa": "jaleco", "cor_roupa": "branco", "acessorio": "oculos", "mochila": "nenhuma"},
        },
        "aula": t("""
            Bem-vindos! Um **programa** é uma lista de instruções que o computador executa **de cima para baixo**, uma linha por vez.

            O primeiro comando é o `print`, que **exibe** algo na tela:

            ```
            print("Olá, turma!")
            print("Hoje começamos Python.")
            ```

            Um texto entre aspas se chama **string**. As aspas podem ser duplas `"..."` ou simples `'...'`.

            - Cada `print` termina com uma quebra de linha.
            - Com vírgulas, o `print` junta vários valores com um espaço: `print("Nota:", 10)` exibe `Nota: 10`.
            - Tudo depois de `#` é um **comentário**: o Python ignora, serve para pessoas lerem.
            - Dá para repetir texto: `print("=" * 5)` exibe `=====`.
        """),
        "exercicios": [
            {
                "id": "1-1",
                "tipo": "prever",
                "titulo": "Lendo antes de rodar",
                "enunciado": "Leia o programa com calma, uma linha por vez, e escolha o que ele vai exibir.",
                "codigo": c("""
                    print("A", "B")
                    print("C")
                    # print("D")
                    print("E")
                """),
                "pergunta": "O que aparece na tela?",
                "opcoes": [
                    {"id": "a", "texto": "AB\nC\nE", "explicacao": "Com vírgula, o print coloca um espaço entre os valores: A B."},
                    {"id": "b", "texto": "A B\nC\nE", "explicacao": "Isso! A vírgula vira espaço e a linha com # é um comentário, que o Python ignora."},
                    {"id": "c", "texto": "A B\nC\nD\nE", "explicacao": "A linha do D começa com #, então é um comentário e não é executada."},
                    {"id": "d", "texto": "A\nB\nC\nE", "explicacao": "Os dois valores estão no mesmo print, então ficam na mesma linha."},
                ],
                "resposta": "b",
                "testes": [{}],
                "dicas": [
                    "O que a vírgula dentro do print faz entre A e B?",
                    "Uma linha que começa com # é executada?",
                ],
            },
            {
                "id": "1-2",
                "tipo": "montar",
                "titulo": "O recado da manhã",
                "enunciado": t("""
                    Monte um programa que exiba exatamente:

                    ```
                    Bom dia, turma!
                    Hoje tem aula de Python.
                    Até amanhã!
                    ```

                    Uma das peças tem um erro de escrita. Ela não deve entrar no programa.
                """),
                "linhas": [
                    'print("Bom dia, turma!")',
                    'print("Hoje tem aula de Python.")',
                    'print("Até amanhã!")',
                ],
                "distratores": ["print(Hoje tem aula de Python.)"],
                "testes": [{"saida": ["Bom dia, turma!", "Hoje tem aula de Python.", "Até amanhã!"]}],
                "dicas": [
                    "O programa é executado de cima para baixo: a primeira mensagem vem primeiro.",
                    "Texto sempre fica entre aspas. Qual peça esqueceu as aspas?",
                ],
            },
            {
                "id": "1-3",
                "tipo": "consertar",
                "titulo": "A apresentação quebrada",
                "enunciado": t("""
                    Este programa deveria exibir:

                    ```
                    Meu nome é Ana
                    Eu estudo Python
                    Tchau!
                    ```

                    Ele tem **3 erros**. Execute, leia a mensagem de erro, corrija e execute de novo.
                """),
                "codigo_inicial": c("""
                    print("Meu nome é Ana)
                    Print("Eu estudo Python")
                    print("Tchau!"))
                """),
                "testes": [{"saida": ["Meu nome é Ana", "Eu estudo Python", "Tchau!"]}],
                "linhas_meta": 3,
                "dicas": [
                    "Todo texto precisa de aspas no começo e no fim.",
                    "O Python diferencia maiúsculas de minúsculas: Print e print são coisas diferentes.",
                    "Conte os parênteses da última linha: cada ( precisa de um ) e só um.",
                ],
            },
            {
                "id": "1-4",
                "tipo": "escrever",
                "titulo": "Aspas dentro do texto",
                "enunciado": t("""
                    Escreva um programa que exiba exatamente estas 3 linhas:

                    ```
                    Recado para a turma:
                    A professora disse: "Hoje tem prova!"
                    Brincadeira :)
                    ```
                """),
                "codigo_inicial": "",
                "testes": [{"saida": ["Recado para a turma:", 'A professora disse: "Hoje tem prova!"', "Brincadeira :)"]}],
                "linhas_meta": 3,
                "dicas": [
                    "Você vai precisar de 3 print.",
                    "Se o texto tem aspas duplas dentro, use aspas simples por fora: print('...\"...\"...')",
                ],
            },
        ],
        "projeto": {
            "id": "1-p",
            "tipo": "projeto",
            "titulo": "Cartão de apresentação",
            "enunciado": t("""
                Hora de juntar tudo! Faça seu **cartão de apresentação**, com o seu nome e a sua turma:

                ```
                ******************************
                Nome: Ana Souza
                Turma: 1º ano B
                Linguagem favorita: Python
                ******************************
                ```

                - As linhas de asteriscos têm exatamente **30** asteriscos. Use `"*" * 30`.
                - Troque nome e turma pelos seus. A correção aceita qualquer nome e turma.
                - Coloque pelo menos um **comentário** explicando o programa.
            """),
            "codigo_inicial": "# Meu cartão de apresentação\n",
            "testes": [
                {
                    "saida_padrao": [r"\*{30}", r"Nome: \S.*", r"Turma: \S.*", r"Linguagem favorita: Python", r"\*{30}"],
                    "saida_modelo": ["*" * 30, "Nome: (seu nome)", "Turma: (sua turma)", "Linguagem favorita: Python", "*" * 30],
                }
            ],
            "linhas_meta": 6,
            "dicas": [
                "São 5 linhas na tela, então 5 print.",
                'print("*" * 30) exibe os 30 asteriscos sem você precisar contar.',
                "Depois de Nome: e Turma: escreva os seus dados. Repare no espaço depois dos dois-pontos.",
            ],
        },
    },
    # ===================================================================== 2
    {
        "id": 2,
        "nome": "Variáveis e contas",
        "resumo": "variáveis, operadores, // e %",
        "cor": "#F2A541",
        "icone": "x = 1",
        "professor": {
            "nome": "Prof. Carlos",
            "avatar": {"pele": "p5", "cabelo": "raspado", "cor_cabelo": "preto", "roupa": "polo", "cor_roupa": "azul", "acessorio": "nenhum", "mochila": "nenhuma"},
        },
        "aula": t("""
            Uma **variável** é uma caixa com nome que guarda um valor:

            ```
            nota = 8
            bonus = 2
            total = nota + bonus
            print("Total:", total)   # Total: 10
            ```

            O `=` **não** é a igualdade da matemática. Ele quer dizer: *calcule o lado direito e guarde na caixa da esquerda*. Por isso `x = x + 1` faz sentido: aumenta `x` em 1.

            Operadores: `+` soma, `-` subtração, `*` multiplicação, `/` divisão, `**` potência.

            - `//` é a divisão inteira: `17 // 5` dá `3`.
            - `%` é o resto da divisão: `17 % 5` dá `2`.

            Nomes de variáveis não têm espaços nem começam com número. Use `_` para separar palavras: `nota_final`.

            Nesta sala, os testes já criam algumas variáveis para você. Seu programa precisa **usá-las**, porque cada teste usa valores diferentes.
        """),
        "exercicios": [
            {
                "id": "2-1",
                "tipo": "prever",
                "titulo": "A caixa não muda sozinha",
                "enunciado": "Quando o Python executa `y = x + 3`, ele faz a conta **naquele momento**. Leia e escolha o que será exibido.",
                "codigo": c("""
                    x = 5
                    y = x + 3
                    x = 10
                    print(y)
                """),
                "pergunta": "O que este programa exibe?",
                "opcoes": [
                    {"id": "a", "texto": "13", "explicacao": "Engano muito comum! y recebeu 8 na linha 2. Mudar x depois não muda y: a variável guarda o valor, não a conta."},
                    {"id": "b", "texto": "8", "explicacao": "Isso! y recebe 5 + 3 = 8 na linha 2. A linha 3 muda só x."},
                    {"id": "c", "texto": "10", "explicacao": "print(y) exibe y, não x."},
                    {"id": "d", "texto": "y", "explicacao": "Sem aspas, y é uma variável e o print mostra o valor dela. Para exibir a letra seria print(\"y\")."},
                ],
                "resposta": "b",
                "testes": [{}],
                "dicas": ["Anote num papel o valor de cada variável depois de cada linha."],
            },
            {
                "id": "2-2",
                "tipo": "montar",
                "titulo": "Troca de lugares",
                "enunciado": t("""
                    As variáveis `a` e `b` já existem. Monte um programa que **troque** os valores delas e depois exiba `a` e `b`.

                    Se `a` vale `7` e `b` vale `3`, o programa deve exibir `3 7`.

                    Dica de ouro: para trocar o conteúdo de dois copos, você precisa de um terceiro copo.
                """),
                "linhas": ["aux = a", "a = b", "b = aux", "print(a, b)"],
                "distratores": ["a = aux"],
                "testes": [
                    {"variaveis": {"a": 7, "b": 3}, "saida": ["3 7"]},
                    {"variaveis": {"a": "sol", "b": "lua"}, "saida": ["lua sol"]},
                ],
                "dicas": [
                    "Se você fizer a = b primeiro, o valor antigo de a se perde. Guarde-o antes.",
                    "Ordem: guardar a em aux, copiar b para a, copiar aux para b.",
                ],
            },
            {
                "id": "2-3",
                "tipo": "consertar",
                "titulo": "A média errada",
                "enunciado": t("""
                    As variáveis `nota1` e `nota2` já existem. O programa deveria exibir a média delas, assim:

                    ```
                    Média: 7.5
                    ```

                    Mas ele tem **2 erros**.
                """),
                "codigo_inicial": c("""
                    media = nota1 + nota2 / 2
                    print("Média:" media)
                """),
                "testes": [
                    {"variaveis": {"nota1": 7, "nota2": 8}, "saida": ["Média: 7.5"]},
                    {"variaveis": {"nota1": 6, "nota2": 10}, "saida": ["Média: 8.0"]},
                ],
                "linhas_meta": 2,
                "dicas": [
                    "No print, valores diferentes são separados por vírgula.",
                    "Na matemática e no Python, a divisão acontece antes da soma. Como forçar a soma primeiro?",
                    "Use parênteses: (nota1 + nota2) / 2",
                ],
            },
            {
                "id": "2-4",
                "tipo": "escrever",
                "titulo": "Horas de estudo",
                "enunciado": t("""
                    A variável `minutos` já existe e guarda quanto tempo você estudou. Exiba esse tempo em horas e minutos:

                    ```
                    2 h e 5 min
                    ```

                    (para `minutos = 125`). Use `//` e `%`.
                """),
                "codigo_inicial": "",
                "testes": [
                    {"variaveis": {"minutos": 125}, "saida": ["2 h e 5 min"]},
                    {"variaveis": {"minutos": 60}, "saida": ["1 h e 0 min"]},
                    {"variaveis": {"minutos": 45}, "saida": ["0 h e 45 min"]},
                ],
                "linhas_meta": 3,
                "dicas": [
                    "Uma hora tem 60 minutos. Quantas horas inteiras cabem em minutos? Use //.",
                    "O que sobra depois de tirar as horas inteiras? Use %.",
                    'print(horas, "h e", resto, "min") coloca os espaços certos.',
                ],
            },
        ],
        "projeto": {
            "id": "2-p",
            "tipo": "projeto",
            "titulo": "A conta da cantina",
            "enunciado": t("""
                Você vai fazer o caixa da cantina! Estas variáveis já existem:

                - `preco_salgado` e `preco_suco`: preço de cada item, em reais
                - `qtd_salgados` e `qtd_sucos`: quanto o aluno comprou
                - `valor_pago`: quanto ele entregou ao caixa

                Exiba a quantidade de itens, o total e o troco, assim:

                ```
                Itens: 3
                Total: 13
                Troco: 7
                ```
            """),
            "codigo_inicial": "# O caixa da cantina\n",
            "testes": [
                {"variaveis": {"preco_salgado": 5, "preco_suco": 3, "qtd_salgados": 2, "qtd_sucos": 1, "valor_pago": 20}, "saida": ["Itens: 3", "Total: 13", "Troco: 7"]},
                {"variaveis": {"preco_salgado": 6, "preco_suco": 4, "qtd_salgados": 3, "qtd_sucos": 2, "valor_pago": 30}, "saida": ["Itens: 5", "Total: 26", "Troco: 4"]},
            ],
            "linhas_meta": 6,
            "dicas": [
                "Crie uma variável para cada coisa que você calcula: itens, total e troco.",
                "total = preco_salgado * qtd_salgados + preco_suco * qtd_sucos",
                "O troco é o valor pago menos o total.",
            ],
        },
    },
    # ===================================================================== 3
    {
        "id": 3,
        "nome": "Entrada e tipos",
        "resumo": "input, int, float e f-strings",
        "cor": "#E3C567",
        "icone": "input",
        "professor": {
            "nome": "Prof. Beatriz",
            "avatar": {"pele": "p2", "cabelo": "longo", "cor_cabelo": "ruivo", "roupa": "camiseta", "cor_roupa": "verde", "acessorio": "oculos_redondos", "mochila": "nenhuma"},
        },
        "aula": t("""
            `input()` espera a pessoa digitar algo e devolve o que foi digitado:

            ```
            nome = input("Qual é o seu nome? ")
            print("Olá,", nome)
            ```

            O `input` **sempre devolve texto** (`str`), mesmo que a pessoa digite um número. Para fazer contas, converta:

            - `int("42")` vira o número inteiro `42`
            - `float("1.75")` vira o número com vírgula `1.75` (no Python, usa-se ponto)
            - `str(42)` vira o texto `"42"`

            Uma **f-string** monta textos com valores dentro, usando chaves:

            ```
            idade = 16
            print(f"Daqui a 2 anos você terá {idade + 2} anos.")
            ```

            Para mostrar 2 casas decimais: `f"{preco:.2f}"`.

            Nos testes, o jogo "digita" as entradas por você. O texto da pergunta dentro do `input("...")` aparece no console, mas não conta na correção.
        """),
        "exercicios": [
            {
                "id": "3-1",
                "tipo": "prever",
                "titulo": "Texto vezes número",
                "enunciado": "Preste atenção nas aspas: `x` é texto ou número?",
                "codigo": c("""
                    x = "7"
                    y = 3
                    print(x * y)
                """),
                "pergunta": "O que este programa exibe?",
                "opcoes": [
                    {"id": "a", "texto": "21", "explicacao": "Seria 21 se x fosse o número 7. Mas \"7\" entre aspas é texto."},
                    {"id": "b", "texto": "777", "explicacao": "Isso! Texto vezes número repete o texto: \"7\" * 3 dá \"777\"."},
                    {"id": "c", "texto": "Erro", "explicacao": "Texto vezes inteiro é permitido: repete o texto. O erro aconteceria com texto + número."},
                    {"id": "d", "texto": "10", "explicacao": "Não há soma aqui, e x é texto."},
                ],
                "resposta": "b",
                "testes": [{}],
                "dicas": ['Lembre do "=" * 5 da primeira sala.'],
            },
            {
                "id": "3-2",
                "tipo": "montar",
                "titulo": "Conversor de temperatura",
                "enunciado": t("""
                    Monte um programa que leia uma temperatura em graus Celsius e mostre em Fahrenheit:

                    ```
                    25.0 °C = 77.0 °F
                    ```

                    A fórmula é `F = C × 9 / 5 + 32`.
                """),
                "linhas": [
                    'c = float(input("Temperatura em °C: "))',
                    "f = c * 9 / 5 + 32",
                    'print(f"{c} °C = {f} °F")',
                ],
                "distratores": ['c = input("Temperatura em °C: ")', 'print("{c} °C = {f} °F")'],
                "testes": [
                    {"entrada": ["25"], "saida": ["25.0 °C = 77.0 °F"]},
                    {"entrada": ["0"], "saida": ["0.0 °C = 32.0 °F"]},
                    {"entrada": ["37.5"], "saida": ["37.5 °C = 99.5 °F"]},
                ],
                "dicas": [
                    "Para fazer conta com o que foi digitado, ele precisa virar número.",
                    "Sem a letra f antes das aspas, as chaves aparecem como texto mesmo.",
                ],
            },
            {
                "id": "3-3",
                "tipo": "consertar",
                "titulo": "A soma que gruda",
                "enunciado": t("""
                    O programa lê dois números e deveria exibir a soma. Digitando `3` e `5`, ele exibe `35` em vez de `8`. Conserte.
                """),
                "codigo_inicial": c("""
                    n1 = input("Primeiro número: ")
                    n2 = input("Segundo número: ")
                    print(n1 + n2)
                """),
                "testes": [
                    {"entrada": ["3", "5"], "saida": ["8"]},
                    {"entrada": ["10", "20"], "saida": ["30"]},
                ],
                "linhas_meta": 3,
                "dicas": [
                    "Que tipo de valor o input devolve? Execute passo a passo e olhe a coluna Tipo.",
                    "Texto + texto junta os textos. Converta com int().",
                ],
            },
            {
                "id": "3-4",
                "tipo": "escrever",
                "titulo": "Preço com desconto",
                "enunciado": t("""
                    Leia o preço de um produto (pode ter centavos) e a porcentagem de desconto (número inteiro). Exiba o preço final com 2 casas decimais:

                    ```
                    Preço final: R$ 53.91
                    ```

                    (para preço `59.90` e desconto `10`).
                """),
                "codigo_inicial": "",
                "testes": [
                    {"entrada": ["59.90", "10"], "saida": ["Preço final: R$ 53.91"]},
                    {"entrada": ["100", "25"], "saida": ["Preço final: R$ 75.00"]},
                    {"entrada": ["8.50", "0"], "saida": ["Preço final: R$ 8.50"]},
                ],
                "requer": ["input"],
                "linhas_meta": 4,
                "dicas": [
                    "O preço é float; o desconto é int.",
                    "O valor do desconto é preco * desconto / 100.",
                    'Use f"Preço final: R$ {final:.2f}" para as 2 casas.',
                ],
            },
        ],
        "projeto": {
            "id": "3-p",
            "tipo": "projeto",
            "titulo": "Ficha de matrícula",
            "enunciado": t("""
                A secretaria precisa de um programa de matrícula. Leia, nesta ordem: o **nome**, a **idade** (inteiro) e a **altura** em metros (com ponto). Depois exiba:

                ```
                Ficha de Ana
                Idade: 16 anos
                Daqui a 5 anos: 21 anos
                Altura: 1.65 m
                ```
            """),
            "codigo_inicial": "# Ficha de matrícula\n",
            "testes": [
                {"entrada": ["Ana", "16", "1.65"], "saida": ["Ficha de Ana", "Idade: 16 anos", "Daqui a 5 anos: 21 anos", "Altura: 1.65 m"]},
                {"entrada": ["Rafael", "14", "1.7"], "saida": ["Ficha de Rafael", "Idade: 14 anos", "Daqui a 5 anos: 19 anos", "Altura: 1.70 m"]},
            ],
            "requer": ["input"],
            "linhas_meta": 7,
            "dicas": [
                "Três input, cada um com a conversão certa: nada, int e float.",
                "A altura sempre aparece com 2 casas: {altura:.2f}.",
                "Para a idade daqui a 5 anos, faça a conta dentro das chaves: {idade + 5}.",
            ],
        },
    },
    # ===================================================================== 4
    {
        "id": 4,
        "nome": "Condicionais",
        "resumo": "if, elif, else, and e or",
        "cor": "#3BB273",
        "icone": "if",
        "professor": {
            "nome": "Prof. Rafael",
            "avatar": {"pele": "p4", "cabelo": "curto", "cor_cabelo": "castanho", "roupa": "xadrez", "cor_roupa": "vermelho", "acessorio": "nenhum", "mochila": "nenhuma"},
        },
        "aula": t("""
            Com `if` (*se*), o programa decide o que executar:

            ```
            nota = float(input())
            if nota >= 7:
                print("Aprovado")
            elif nota >= 5:
                print("Recuperação")
            else:
                print("Reprovado")
            ```

            - A linha do `if`, do `elif` e do `else` termina com **dois-pontos** `:`.
            - As linhas de dentro ficam **recuadas** com 4 espaços (tecla Tab).
            - O Python testa de cima para baixo e executa **só o primeiro** bloco verdadeiro.

            Comparações: `==` igual, `!=` diferente, `>`, `<`, `>=`, `<=`. Para **comparar** use `==` (dois sinais); um `=` só guarda valor.

            Combine condições com `and` (as duas verdadeiras), `or` (pelo menos uma) e `not` (inverte).

            O resto da divisão ajuda muito: `n % 2 == 0` é verdadeiro quando `n` é par.
        """),
        "exercicios": [
            {
                "id": "4-1",
                "tipo": "prever",
                "titulo": "Só o primeiro verdadeiro",
                "enunciado": "Acompanhe as condições de cima para baixo.",
                "codigo": c("""
                    nota = 5
                    if nota >= 7:
                        print("Aprovado")
                    elif nota >= 5:
                        print("Recuperação")
                    else:
                        print("Reprovado")
                    print("Fim")
                """),
                "pergunta": "O que este programa exibe?",
                "opcoes": [
                    {"id": "a", "texto": "Reprovado\nFim", "explicacao": "5 >= 5 é verdadeiro, então o elif executa antes de chegar ao else."},
                    {"id": "b", "texto": "Recuperação", "explicacao": "Quase! print(\"Fim\") está sem recuo, fora do if, então executa sempre."},
                    {"id": "c", "texto": "Recuperação\nFim", "explicacao": "Isso! 5 >= 7 é falso, 5 >= 5 é verdadeiro. Depois o Fim executa sempre."},
                    {"id": "d", "texto": "Recuperação\nReprovado\nFim", "explicacao": "Só um bloco do if/elif/else executa, nunca dois."},
                ],
                "resposta": "c",
                "testes": [{}],
                "dicas": ["5 >= 5 é verdadeiro ou falso?", "Veja o recuo da última linha."],
            },
            {
                "id": "4-2",
                "tipo": "montar",
                "titulo": "Qual é maior?",
                "enunciado": "Monte um programa que leia dois inteiros e exiba o maior. Se forem iguais, exiba `iguais`.",
                "linhas": [
                    "a = int(input())",
                    "b = int(input())",
                    "if a > b:",
                    "    print(a)",
                    "elif b > a:",
                    "    print(b)",
                    "else:",
                    '    print("iguais")',
                ],
                "distratores": ["if a > b", "    print(a, b)"],
                "testes": [
                    {"entrada": ["3", "9"], "saida": ["9"]},
                    {"entrada": ["10", "2"], "saida": ["10"]},
                    {"entrada": ["4", "4"], "saida": ["iguais"]},
                ],
                "dicas": ["Toda linha de if/elif/else termina com dois-pontos.", "Primeiro leia os dois números; depois compare."],
            },
            {
                "id": "4-3",
                "tipo": "consertar",
                "titulo": "Meia-entrada no cinema",
                "enunciado": t("""
                    O cinema da escola dá **meia-entrada** para quem tem **menos de 12** ou **60 anos ou mais**. Os outros pagam **inteira**. O programa lê a idade e deveria exibir `Meia-entrada` ou `Inteira`.

                    Ele tem **3 erros**.
                """),
                "codigo_inicial": c("""
                    idade = input("Idade: ")
                    if idade < 12 and idade >= 60:
                        print("Meia-entrada")
                    else
                        print("Inteira")
                """),
                "testes": [
                    {"entrada": ["8"], "saida": ["Meia-entrada"]},
                    {"entrada": ["30"], "saida": ["Inteira"]},
                    {"entrada": ["65"], "saida": ["Meia-entrada"]},
                    {"entrada": ["12"], "saida": ["Inteira"]},
                ],
                "linhas_meta": 5,
                "dicas": [
                    "Faltou algo no final da linha do else.",
                    "Dá para comparar o texto \"8\" com o número 12? Converta a idade.",
                    "Alguém pode ter menos de 12 E 60 ou mais ao mesmo tempo? Use or.",
                ],
            },
            {
                "id": "4-4",
                "tipo": "escrever",
                "titulo": "Ano bissexto",
                "enunciado": t("""
                    Leia um ano e exiba `bissexto` ou `não bissexto`. A regra é:

                    - é bissexto se for divisível por 4,
                    - **exceto** os divisíveis por 100, que só são bissextos se também forem divisíveis por 400.

                    Exemplos: 2024 é bissexto, 1900 não é, 2000 é.
                """),
                "codigo_inicial": "",
                "testes": [
                    {"entrada": ["2024"], "saida": ["bissexto"]},
                    {"entrada": ["1900"], "saida": ["não bissexto"]},
                    {"entrada": ["2000"], "saida": ["bissexto"]},
                    {"entrada": ["2023"], "saida": ["não bissexto"]},
                ],
                "requer": ["if"],
                "linhas_meta": 5,
                "dicas": [
                    '"Divisível por 4" em Python é ano % 4 == 0.',
                    "Uma forma: (divisível por 4 e não por 100) ou (divisível por 400).",
                    "ano % 4 == 0 and ano % 100 != 0 or ano % 400 == 0",
                ],
            },
        ],
        "projeto": {
            "id": "4-p",
            "tipo": "projeto",
            "titulo": "Boletim escolar",
            "enunciado": t("""
                Leia as **3 notas** de um aluno (podem ter casas decimais), calcule a média e exiba:

                ```
                Média: 7.3
                Situação: Aprovado
                ```

                - média com **1 casa decimal**
                - `Aprovado` se a média for 7 ou mais, `Recuperação` se for 5 ou mais, senão `Reprovado`
            """),
            "codigo_inicial": "# Boletim escolar\n",
            "testes": [
                {"entrada": ["7", "8", "7"], "saida": ["Média: 7.3", "Situação: Aprovado"]},
                {"entrada": ["5", "5", "6"], "saida": ["Média: 5.3", "Situação: Recuperação"]},
                {"entrada": ["2", "4", "3"], "saida": ["Média: 3.0", "Situação: Reprovado"]},
                {"entrada": ["10", "10", "10"], "saida": ["Média: 10.0", "Situação: Aprovado"]},
            ],
            "requer": ["if"],
            "linhas_meta": 12,
            "dicas": [
                "Leia as três notas com float(input()).",
                'Média com 1 casa: f"Média: {media:.1f}"',
                "Guarde a situação numa variável dentro do if/elif/else e exiba no final.",
            ],
        },
    },
    # ===================================================================== 5
    {
        "id": 5,
        "nome": "Repetição com while",
        "resumo": "while, contadores e acumuladores",
        "cor": "#2E86AB",
        "icone": "while",
        "professor": {
            "nome": "Prof. Helena",
            "avatar": {"pele": "p6", "cabelo": "trancas", "cor_cabelo": "preto", "roupa": "jaqueta", "cor_roupa": "roxo", "acessorio": "nenhum", "mochila": "nenhuma"},
        },
        "aula": t("""
            `while` (*enquanto*) repete um bloco **enquanto** a condição for verdadeira:

            ```
            contador = 1
            while contador <= 3:
                print(contador)
                contador = contador + 1
            print("Acabou")
            ```

            Exibe `1`, `2`, `3` e `Acabou`. Cada repetição se chama **iteração**.

            - Algo dentro do laço precisa mudar a condição, senão ele **nunca termina** (laço infinito).
            - Um **contador** conta quantas vezes algo aconteceu: `vezes = vezes + 1`.
            - Um **acumulador** soma valores: `total = total + valor`. Ambos começam antes do laço.
            - `x += 1` é um atalho para `x = x + 1`.

            O `while` é ótimo quando você **não sabe** quantas vezes vai repetir, por exemplo "leia números até a pessoa digitar 0".
        """),
        "exercicios": [
            {
                "id": "5-1",
                "tipo": "prever",
                "titulo": "Dobrando",
                "enunciado": "Acompanhe o valor de `i` em cada iteração.",
                "codigo": c("""
                    i = 1
                    while i < 10:
                        print(i)
                        i = i * 2
                """),
                "pergunta": "O que este programa exibe?",
                "opcoes": [
                    {"id": "a", "texto": "1\n2\n4\n8", "explicacao": "Isso! Quando i vira 16, a condição 16 < 10 é falsa e o laço para."},
                    {"id": "b", "texto": "1\n2\n4\n8\n16", "explicacao": "O 16 nunca é exibido: a condição é testada antes de entrar no bloco."},
                    {"id": "c", "texto": "2\n4\n8\n16", "explicacao": "O print vem antes da multiplicação, então o 1 aparece."},
                    {"id": "d", "texto": "1\n3\n5\n7\n9", "explicacao": "i é multiplicado por 2, não somado com 2."},
                ],
                "resposta": "a",
                "testes": [{}],
                "dicas": ["Faça uma tabela: valor de i, a condição é verdadeira?, o que é exibido."],
            },
            {
                "id": "5-2",
                "tipo": "montar",
                "titulo": "Somando até o zero",
                "enunciado": "Monte um programa que leia números inteiros até a pessoa digitar `0` e então exiba a soma de todos.",
                "linhas": [
                    "total = 0",
                    "n = int(input())",
                    "while n != 0:",
                    "    total = total + n",
                    "    n = int(input())",
                    "print(total)",
                ],
                "distratores": ["while n == 0:", "    total = n"],
                "testes": [
                    {"entrada": ["5", "3", "2", "0"], "saida": ["10"]},
                    {"entrada": ["0"], "saida": ["0"]},
                    {"entrada": ["7", "-2", "0"], "saida": ["5"]},
                ],
                "dicas": [
                    "O total começa em zero, antes de tudo.",
                    "Dentro do laço: some o número atual e leia o próximo.",
                ],
            },
            {
                "id": "5-3",
                "tipo": "consertar",
                "titulo": "A senha do laboratório",
                "enunciado": t("""
                    O laboratório só abre com a senha `python123`. O programa deveria pedir a senha **até** ela estar certa, exibindo `Senha incorreta` a cada erro e, no fim, `Acesso liberado`.

                    Ele tem **2 erros**, e um deles faz o laço nunca terminar.
                """),
                "codigo_inicial": c("""
                    senha = input("Senha: ")
                    while senha == "python123":
                        print("Senha incorreta")
                    print("Acesso liberado")
                """),
                "testes": [
                    {"entrada": ["abc", "123", "python123"], "saida": ["Senha incorreta", "Senha incorreta", "Acesso liberado"]},
                    {"entrada": ["python123"], "saida": ["Acesso liberado"]},
                ],
                "linhas_meta": 5,
                "dicas": [
                    "O laço deve repetir enquanto a senha estiver ERRADA. Qual comparação é essa?",
                    "Se ninguém lê a senha de novo dentro do laço, a condição nunca muda.",
                ],
            },
            {
                "id": "5-4",
                "tipo": "escrever",
                "titulo": "Tabuada",
                "enunciado": t("""
                    Leia um número e exiba a tabuada dele de 1 a 10, usando `while`. Para 3:

                    ```
                    3 x 1 = 3
                    3 x 2 = 6
                    ...
                    3 x 10 = 30
                    ```
                """),
                "codigo_inicial": "",
                "testes": [
                    {"entrada": ["3"], "saida": [f"3 x {i} = {3 * i}" for i in range(1, 11)]},
                    {"entrada": ["7"], "saida": [f"7 x {i} = {7 * i}" for i in range(1, 11)]},
                ],
                "requer": ["while"],
                "linhas_meta": 5,
                "dicas": [
                    "Você precisa de um contador que vai de 1 até 10.",
                    'f"{n} x {i} = {n * i}" monta cada linha.',
                    "Não esqueça de aumentar o contador dentro do laço.",
                ],
            },
        ],
        "projeto": {
            "id": "5-p",
            "tipo": "projeto",
            "titulo": "Jogo de adivinhação",
            "enunciado": t("""
                Faça um jogo! O número secreto já está na variável `secreto`. Leia palpites até a pessoa acertar. A cada palpite errado, exiba uma pista:

                - `Maior` se o número secreto for maior que o palpite
                - `Menor` se for menor

                Quando acertar, exiba quantas tentativas foram necessárias:

                ```
                Menor
                Maior
                Acertou! Tentativas: 3
                ```
            """),
            "codigo_inicial": "# Jogo de adivinhação\n",
            "testes": [
                {"variaveis": {"secreto": 42}, "entrada": ["50", "30", "42"], "saida": ["Menor", "Maior", "Acertou! Tentativas: 3"]},
                {"variaveis": {"secreto": 7}, "entrada": ["7"], "saida": ["Acertou! Tentativas: 1"]},
                {"variaveis": {"secreto": 15}, "entrada": ["1", "2", "20", "15"], "saida": ["Maior", "Maior", "Menor", "Acertou! Tentativas: 4"]},
            ],
            "requer": ["while", "if"],
            "linhas_meta": 11,
            "dicas": [
                "Leia o primeiro palpite antes do laço e conte 1 tentativa.",
                "Repita enquanto palpite != secreto: dê a pista, leia outro palpite, some 1 tentativa.",
                "Depois do laço, a pessoa acertou: exiba o total de tentativas.",
            ],
        },
    },
    # ===================================================================== 6
    {
        "id": 6,
        "nome": "Repetição com for",
        "resumo": "for, range e percorrer textos",
        "cor": "#5B5F97",
        "icone": "for",
        "professor": {
            "nome": "Prof. Diego",
            "avatar": {"pele": "p1", "cabelo": "rabo", "cor_cabelo": "loiro", "roupa": "moletom", "cor_roupa": "cinza", "acessorio": "fone", "mochila": "nenhuma"},
        },
        "aula": t("""
            `for` repete para **cada** item de uma sequência. Com `range`, você diz quantas vezes:

            ```
            for i in range(3):
                print(i)        # 0, 1, 2
            ```

            - `range(n)` vai de `0` até `n - 1`.
            - `range(a, b)` vai de `a` até `b - 1` (o fim **não** entra).
            - `range(a, b, passo)` pula de `passo` em `passo`: `range(0, 10, 3)` dá 0, 3, 6, 9.

            O `for` também percorre um texto, letra por letra:

            ```
            for letra in "oba":
                print(letra.upper())   # O, B, A
            ```

            Use `for` quando você **sabe** quantas vezes vai repetir; `while` quando depende de uma condição.
        """),
        "exercicios": [
            {
                "id": "6-1",
                "tipo": "prever",
                "titulo": "De três em três",
                "enunciado": "Lembre: em `range(a, b, passo)`, o `b` não entra.",
                "codigo": c("""
                    for i in range(2, 10, 3):
                        print(i)
                """),
                "pergunta": "O que este programa exibe?",
                "opcoes": [
                    {"id": "a", "texto": "2\n5\n8", "explicacao": "Isso! Começa em 2 e soma 3: 2, 5, 8. O próximo seria 11, que passa do limite."},
                    {"id": "b", "texto": "2\n5\n8\n11", "explicacao": "11 passa de 10, e o fim do range nunca entra."},
                    {"id": "c", "texto": "3\n6\n9", "explicacao": "O primeiro número é o início do range: 2."},
                    {"id": "d", "texto": "2\n3\n4\n5\n6\n7\n8\n9", "explicacao": "O terceiro número do range é o passo: pula de 3 em 3."},
                ],
                "resposta": "a",
                "testes": [{}],
                "dicas": ["Comece em 2 e vá somando 3 enquanto for menor que 10."],
            },
            {
                "id": "6-2",
                "tipo": "montar",
                "titulo": "Soma dos pares",
                "enunciado": "Monte um programa que leia `n` e exiba a soma de todos os números pares de 2 até `n` (incluindo `n`, se for par).",
                "linhas": [
                    "n = int(input())",
                    "total = 0",
                    "for i in range(2, n + 1, 2):",
                    "    total = total + i",
                    "print(total)",
                ],
                "distratores": ["for i in range(2, n, 2):", "    print(total)"],
                "testes": [
                    {"entrada": ["10"], "saida": ["30"]},
                    {"entrada": ["7"], "saida": ["12"]},
                    {"entrada": ["1"], "saida": ["0"]},
                ],
                "dicas": [
                    "Para o n entrar no range, o fim precisa ser n + 1.",
                    "O print do total vem depois do laço, sem recuo.",
                ],
            },
            {
                "id": "6-3",
                "tipo": "consertar",
                "titulo": "Fatorial",
                "enunciado": t("""
                    O fatorial de `n` é `1 × 2 × 3 × ... × n` (e o fatorial de 0 é 1). O programa lê `n` e deveria exibir o fatorial: para `5`, `120`.

                    Ele tem **2 erros**.
                """),
                "codigo_inicial": c("""
                    n = int(input())
                    fat = 0
                    for i in range(1, n):
                        fat = fat * i
                    print(fat)
                """),
                "testes": [
                    {"entrada": ["5"], "saida": ["120"]},
                    {"entrada": ["1"], "saida": ["1"]},
                    {"entrada": ["0"], "saida": ["1"]},
                ],
                "requer": ["for"],
                "linhas_meta": 5,
                "dicas": [
                    "Qualquer número vezes 0 dá 0. Com que valor uma multiplicação acumulada deve começar?",
                    "range(1, n) para antes de n. Como incluir o n?",
                ],
            },
            {
                "id": "6-4",
                "tipo": "escrever",
                "titulo": "Contando vogais",
                "enunciado": "Leia uma palavra e exiba quantas vogais (a, e, i, o, u) ela tem, sem diferenciar maiúsculas de minúsculas. Use `for` para percorrer as letras.",
                "codigo_inicial": "",
                "testes": [
                    {"entrada": ["programacao"], "saida": ["5"]},
                    {"entrada": ["Python"], "saida": ["1"]},
                    {"entrada": ["AEIOU"], "saida": ["5"]},
                ],
                "requer": ["for"],
                "linhas_meta": 6,
                "dicas": [
                    "Comece um contador em 0 e percorra a palavra com for letra in palavra.",
                    'letra in "aeiou" é verdadeiro quando a letra é vogal.',
                    "Use palavra.lower() para tratar maiúsculas.",
                ],
            },
        ],
        "projeto": {
            "id": "6-p",
            "tipo": "projeto",
            "titulo": "Relatório da turma",
            "enunciado": t("""
                Leia a quantidade de alunos `n` e depois as `n` notas (com casas decimais). Exiba:

                ```
                Média: 7.5
                Maior nota: 9.5
                Notas 7 ou mais: 2
                ```

                - média com 1 casa decimal
                - a maior nota (sem usar `max`)
                - quantas notas são maiores ou iguais a 7
            """),
            "codigo_inicial": "# Relatório da turma\n",
            "testes": [
                {"entrada": ["3", "8", "5", "9.5"], "saida": ["Média: 7.5", "Maior nota: 9.5", "Notas 7 ou mais: 2"]},
                {"entrada": ["4", "6", "7", "3", "10"], "saida": ["Média: 6.5", "Maior nota: 10.0", "Notas 7 ou mais: 2"]},
                {"entrada": ["1", "4.5"], "saida": ["Média: 4.5", "Maior nota: 4.5", "Notas 7 ou mais: 0"]},
            ],
            "requer": ["for"],
            "proibido": ["max", "sum"],
            "linhas_meta": 14,
            "dicas": [
                "Antes do laço: total = 0, maior = -1 e contador de notas altas = 0.",
                "Dentro do laço: leia a nota, some no total, compare com a maior, conte se for >= 7.",
                "Depois do laço, a média é total / n.",
            ],
        },
    },
    # ===================================================================== 7
    {
        "id": 7,
        "nome": "Listas",
        "resumo": "listas, índices, append e len",
        "cor": "#8F2D56",
        "icone": "[ ]",
        "professor": {
            "nome": "Prof. Camila",
            "avatar": {"pele": "p3", "cabelo": "coque", "cor_cabelo": "castanho", "roupa": "camiseta", "cor_roupa": "amarelo", "acessorio": "oculos", "mochila": "nenhuma"},
        },
        "aula": t("""
            Uma **lista** guarda vários valores em ordem, numa só variável:

            ```
            frutas = ["maçã", "uva", "pera"]
            print(frutas[0])     # maçã  (a contagem começa no 0!)
            print(frutas[-1])    # pera  (índice negativo conta do fim)
            print(len(frutas))   # 3
            ```

            - `lista.append(x)` coloca `x` no fim.
            - `lista[i] = x` troca o item da posição `i`.
            - `x in lista` diz se `x` está na lista.
            - `sum`, `max`, `min` e `sorted` fazem contas prontas.

            Percorrer uma lista com `for` é muito comum:

            ```
            for fruta in frutas:
                print("Eu gosto de", fruta)
            ```

            Uma lista vazia é `[]`. Dá para começar vazia e ir enchendo com `append`.
        """),
        "exercicios": [
            {
                "id": "7-1",
                "tipo": "prever",
                "titulo": "Índices",
                "enunciado": "Lembre que o primeiro item é o índice 0 e o `-1` é o último.",
                "codigo": c("""
                    lista = [10, 20, 30]
                    lista.append(40)
                    print(lista[1] + lista[-1])
                """),
                "pergunta": "O que este programa exibe?",
                "opcoes": [
                    {"id": "a", "texto": "50", "explicacao": "lista[1] é 20 (o segundo item), mas lista[-1] agora é 40, por causa do append."},
                    {"id": "b", "texto": "60", "explicacao": "Isso! lista[1] é 20 e, depois do append, lista[-1] é 40."},
                    {"id": "c", "texto": "40", "explicacao": "lista[1] é o segundo item, 20, não o primeiro."},
                    {"id": "d", "texto": "70", "explicacao": "Os índices começam em 0: lista[1] é 20, não 30."},
                ],
                "resposta": "b",
                "testes": [{}],
                "dicas": ["Escreva a lista depois do append e numere as posições a partir do 0."],
            },
            {
                "id": "7-2",
                "tipo": "montar",
                "titulo": "Lista de materiais",
                "enunciado": t("""
                    Monte um programa que leia itens até a pessoa digitar `fim`, guardando numa lista. Depois exiba cada item com um traço e o total:

                    ```
                    - caderno
                    - lápis
                    Total de itens: 2
                    ```
                """),
                "linhas": [
                    "itens = []",
                    "item = input()",
                    'while item != "fim":',
                    "    itens.append(item)",
                    "    item = input()",
                    "for i in itens:",
                    '    print("-", i)',
                    'print("Total de itens:", len(itens))',
                ],
                "distratores": ["itens = item", "    itens.append(i)"],
                "testes": [
                    {"entrada": ["caderno", "lápis", "fim"], "saida": ["- caderno", "- lápis", "Total de itens: 2"]},
                    {"entrada": ["fim"], "saida": ["Total de itens: 0"]},
                ],
                "dicas": [
                    "Primeiro junte tudo na lista com um while; depois exiba com um for.",
                    "A lista começa vazia: itens = []",
                ],
            },
            {
                "id": "7-3",
                "tipo": "consertar",
                "titulo": "O maior valor",
                "enunciado": t("""
                    A lista `numeros` já existe. O programa deveria exibir o maior número dela, **sem usar `max`**. Ele tem **2 erros**, e um deles só aparece quando todos os números são negativos.
                """),
                "codigo_inicial": c("""
                    maior = 0
                    for n in range(numeros):
                        if n > maior:
                            maior = n
                    print(maior)
                """),
                "testes": [
                    {"variaveis": {"numeros": [3, 9, 2]}, "saida": ["9"]},
                    {"variaveis": {"numeros": [-5, -2, -9]}, "saida": ["-2"]},
                    {"variaveis": {"numeros": [4]}, "saida": ["4"]},
                ],
                "proibido": ["max"],
                "linhas_meta": 5,
                "dicas": [
                    "Para percorrer os itens de uma lista, é for n in numeros, sem range.",
                    "Se todos forem negativos, nenhum é maior que 0. Comece com o primeiro item da lista: numeros[0].",
                ],
            },
            {
                "id": "7-4",
                "tipo": "escrever",
                "titulo": "Só os aprovados",
                "enunciado": t("""
                    A lista `notas` já existe. Crie uma **nova lista** só com as notas maiores ou iguais a 7, na mesma ordem, e exiba essa lista:

                    ```
                    [7.5, 9]
                    ```

                    (para `notas = [5, 7.5, 9, 6]`).
                """),
                "codigo_inicial": "",
                "testes": [
                    {"variaveis": {"notas": [5, 7.5, 9, 6]}, "saida": ["[7.5, 9]"]},
                    {"variaveis": {"notas": [1, 2]}, "saida": ["[]"]},
                    {"variaveis": {"notas": [7, 10]}, "saida": ["[7, 10]"]},
                ],
                "requer": ["for"],
                "linhas_meta": 5,
                "dicas": [
                    "Comece com uma lista vazia.",
                    "Percorra as notas e faça append só das que passam no if.",
                    "print(lista) já mostra no formato com colchetes.",
                ],
            },
        ],
        "projeto": {
            "id": "7-p",
            "tipo": "projeto",
            "titulo": "Placar do campeonato",
            "enunciado": t("""
                O time da escola jogou um campeonato. A lista `pontos` já existe, com os pontos de cada partida. Exiba o relatório:

                ```
                Partidas: 5
                Total: 52
                Média: 10.4
                Melhor partida: 18
                Acima da média: 2
                Ordenado: [4, 8, 10, 12, 18]
                ```

                Aqui você pode usar `len`, `sum`, `max` e `sorted`. A média tem 1 casa decimal.
            """),
            "codigo_inicial": "# Placar do campeonato\n",
            "testes": [
                {"variaveis": {"pontos": [10, 4, 18, 12, 8]}, "saida": ["Partidas: 5", "Total: 52", "Média: 10.4", "Melhor partida: 18", "Acima da média: 2", "Ordenado: [4, 8, 10, 12, 18]"]},
                {"variaveis": {"pontos": [3, 3]}, "saida": ["Partidas: 2", "Total: 6", "Média: 3.0", "Melhor partida: 3", "Acima da média: 0", "Ordenado: [3, 3]"]},
            ],
            "requer": ["for"],
            "linhas_meta": 12,
            "dicas": [
                "Calcule a média primeiro: sum(pontos) / len(pontos).",
                "Para contar as partidas acima da média, percorra a lista com for e use um contador.",
                "sorted(pontos) devolve uma nova lista em ordem crescente.",
            ],
        },
    },
    # ===================================================================== 8
    {
        "id": 8,
        "nome": "Textos a fundo",
        "resumo": "fatias, upper, split e replace",
        "cor": "#C0392B",
        "icone": "abc",
        "professor": {
            "nome": "Prof. Marcos",
            "avatar": {"pele": "p2", "cabelo": "crespo", "cor_cabelo": "grisalho", "roupa": "polo", "cor_roupa": "verde", "acessorio": "oculos", "mochila": "nenhuma"},
        },
        "aula": t("""
            Textos (`str`) funcionam parecido com listas de letras:

            ```
            palavra = "escola"
            print(palavra[0])      # e
            print(len(palavra))    # 6
            print(palavra[1:4])    # sco   (do índice 1 até antes do 4)
            print(palavra[::-1])   # aloce (de trás para frente)
            ```

            Métodos úteis (eles **devolvem um texto novo**, não mudam o original):

            - `.upper()` e `.lower()`: maiúsculas e minúsculas
            - `.strip()`: tira espaços das pontas
            - `.replace("a", "b")`: troca trechos
            - `.split()`: quebra o texto numa lista de palavras
            - `" ".join(lista)`: junta uma lista num texto
            - `.count("a")`: conta quantas vezes aparece

            Os métodos podem ser encadeados: `nome.strip().lower()`.
        """),
        "exercicios": [
            {
                "id": "8-1",
                "tipo": "prever",
                "titulo": "Fatiando palavras",
                "enunciado": "Numere as letras de `programar` a partir do 0 antes de responder.",
                "codigo": c("""
                    s = "programar"
                    print(s[0:4], s[-1], len(s))
                """),
                "pergunta": "O que este programa exibe?",
                "opcoes": [
                    {"id": "a", "texto": "progr r 9", "explicacao": "A fatia [0:4] para antes do índice 4: são só 4 letras."},
                    {"id": "b", "texto": "prog r 9", "explicacao": "Isso! [0:4] pega os índices 0, 1, 2 e 3; [-1] é a última letra; a palavra tem 9 letras."},
                    {"id": "c", "texto": "prog a 9", "explicacao": "[-1] é a última letra: r."},
                    {"id": "d", "texto": "prog r 8", "explicacao": "len conta todas as letras: são 9."},
                ],
                "resposta": "b",
                "testes": [{}],
                "dicas": ["p=0, r=1, o=2, g=3, r=4..."],
            },
            {
                "id": "8-2",
                "tipo": "montar",
                "titulo": "Palíndromo",
                "enunciado": "Um palíndromo se lê igual de trás para frente (ignorando espaços e maiúsculas), como `Ame a ema`. Monte um programa que leia uma frase e diga `palíndromo` ou `não é palíndromo`.",
                "linhas": [
                    'texto = input().lower().replace(" ", "")',
                    "if texto == texto[::-1]:",
                    '    print("palíndromo")',
                    "else:",
                    '    print("não é palíndromo")',
                ],
                "distratores": ["if texto = texto[::-1]:", "texto = input()"],
                "testes": [
                    {"entrada": ["Ame a ema"], "saida": ["palíndromo"]},
                    {"entrada": ["Socorram me subi no onibus em Marrocos"], "saida": ["palíndromo"]},
                    {"entrada": ["python"], "saida": ["não é palíndromo"]},
                ],
                "dicas": [
                    "Antes de comparar, deixe tudo minúsculo e sem espaços.",
                    "texto[::-1] é o texto invertido.",
                ],
            },
            {
                "id": "8-3",
                "tipo": "consertar",
                "titulo": "Iniciais do nome",
                "enunciado": "O programa lê um nome completo e deveria exibir as iniciais em maiúsculas, com ponto: `ana souza` vira `A.S.`. Ele tem **2 erros**.",
                "codigo_inicial": c("""
                    nome = input()
                    partes = nome.split
                    iniciais = ""
                    for p in partes:
                        iniciais = iniciais + p[1].upper() + "."
                    print(iniciais)
                """),
                "testes": [
                    {"entrada": ["ana souza"], "saida": ["A.S."]},
                    {"entrada": ["Maria Clara Lima"], "saida": ["M.C.L."]},
                ],
                "linhas_meta": 6,
                "dicas": [
                    "split é um método: precisa de parênteses para ser executado.",
                    "Qual é o índice da primeira letra de uma palavra?",
                ],
            },
            {
                "id": "8-4",
                "tipo": "escrever",
                "titulo": "Palavras da frase",
                "enunciado": t("""
                    Leia uma frase e exiba quantas palavras ela tem e qual é a maior (se houver empate, a primeira que aparecer):

                    ```
                    Palavras: 4
                    Maior: programar
                    ```

                    (para `eu gosto de programar`).
                """),
                "codigo_inicial": "",
                "testes": [
                    {"entrada": ["eu gosto de programar"], "saida": ["Palavras: 4", "Maior: programar"]},
                    {"entrada": ["Python é legal"], "saida": ["Palavras: 3", "Maior: Python"]},
                    {"entrada": ["sol"], "saida": ["Palavras: 1", "Maior: sol"]},
                ],
                "linhas_meta": 8,
                "dicas": [
                    "frase.split() dá a lista de palavras; len dela é a quantidade.",
                    "Para a maior, percorra as palavras guardando a que tem o maior len.",
                    "Use > (e não >=) para ficar com a primeira em caso de empate.",
                ],
            },
        ],
        "projeto": {
            "id": "8-p",
            "tipo": "projeto",
            "titulo": "Gerador de login",
            "enunciado": t("""
                A escola vai criar logins para o sistema. Leia o **nome completo** e o **ano de nascimento**. O login é:

                primeiro nome em minúsculas + inicial do último sobrenome em minúsculas + os 2 últimos dígitos do ano.

                ```
                Login: anas09
                Nome em maiúsculas: ANA CLARA SOUZA
                Letras no nome: 13
                ```

                (para `Ana Clara Souza` e `2009`). As letras não contam os espaços.
            """),
            "codigo_inicial": "# Gerador de login\n",
            "testes": [
                {"entrada": ["Ana Clara Souza", "2009"], "saida": ["Login: anas09", "Nome em maiúsculas: ANA CLARA SOUZA", "Letras no nome: 13"]},
                {"entrada": ["júlia reis", "2011"], "saida": ["Login: júliar11", "Nome em maiúsculas: JÚLIA REIS", "Letras no nome: 9"]},
                {"entrada": ["Bia Lima", "2010"], "saida": ["Login: bial10", "Nome em maiúsculas: BIA LIMA", "Letras no nome: 7"]},
            ],
            "linhas_meta": 8,
            "dicas": [
                "partes = nome.split(): o primeiro nome é partes[0] e o último sobrenome é partes[-1].",
                "Os 2 últimos dígitos do ano: ano[-2:] (leia o ano como texto).",
                'Letras sem espaços: len(nome.replace(" ", "")).',
            ],
        },
    },
    # ===================================================================== 9
    {
        "id": 9,
        "nome": "Funções",
        "resumo": "def, parâmetros e return",
        "cor": "#1B998B",
        "icone": "def",
        "professor": {
            "nome": "Prof. Tiago",
            "avatar": {"pele": "p4", "cabelo": "cacheado", "cor_cabelo": "preto", "roupa": "jaqueta", "cor_roupa": "azul", "acessorio": "bone", "mochila": "nenhuma"},
        },
        "aula": t("""
            Uma **função** é um pedaço de programa com nome, que você pode usar várias vezes:

            ```
            def area_retangulo(base, altura):
                return base * altura

            print(area_retangulo(3, 4))   # 12
            ```

            - `def` cria a função. `base` e `altura` são **parâmetros**: recebem os valores da chamada.
            - `return` **devolve** um resultado para quem chamou e encerra a função.
            - `print` só mostra na tela; quem chamou não recebe nada. Uma função sem `return` devolve `None`.
            - As variáveis criadas dentro da função só existem lá dentro.

            A partir desta sala, os testes **chamam as suas funções** com vários valores e conferem o que elas devolvem. Você não precisa ler entradas nem exibir nada: só escreva a função.

            No passo a passo, veja o painel de variáveis mostrar o que existe **dentro** da função enquanto ela roda.
        """),
        "exercicios": [
            {
                "id": "9-1",
                "tipo": "prever",
                "titulo": "O que acontece lá dentro",
                "enunciado": "Repare: a função muda o `x` dela. Isso muda o `a` de fora?",
                "codigo": c("""
                    def f(x):
                        x = x + 1
                        return x * 2

                    a = 3
                    b = f(a)
                    print(a, b)
                """),
                "pergunta": "O que este programa exibe?",
                "opcoes": [
                    {"id": "a", "texto": "3 8", "explicacao": "Isso! x recebe uma cópia do valor 3, vira 4 e a função devolve 8. O a de fora continua 3."},
                    {"id": "b", "texto": "4 8", "explicacao": "O x de dentro da função é outra variável. Mudar x não muda a."},
                    {"id": "c", "texto": "3 6", "explicacao": "A função soma 1 antes de multiplicar: (3 + 1) * 2."},
                    {"id": "d", "texto": "4 10", "explicacao": "a não muda, e a conta é (3 + 1) * 2 = 8."},
                ],
                "resposta": "a",
                "testes": [{}],
                "dicas": ["Execute passo a passo e observe as variáveis dentro da função."],
            },
            {
                "id": "9-2",
                "tipo": "montar",
                "titulo": "Maior de três",
                "enunciado": "Monte a função `maior(a, b, c)`, que **devolve** o maior dos três números, sem usar `max`.",
                "linhas": [
                    "def maior(a, b, c):",
                    "    m = a",
                    "    if b > m:",
                    "        m = b",
                    "    if c > m:",
                    "        m = c",
                    "    return m",
                ],
                "distratores": ["    print(m)", "    return a"],
                "testes": [
                    {"chamada": "maior(1, 5, 3)", "esperado": 5},
                    {"chamada": "maior(9, 2, 4)", "esperado": 9},
                    {"chamada": "maior(1, 2, 7)", "esperado": 7},
                    {"chamada": "maior(-1, -5, -3)", "esperado": -1},
                ],
                "proibido": ["max"],
                "dicas": [
                    "Comece supondo que o maior é a, e corrija se b ou c forem maiores.",
                    "Os testes precisam receber o valor: use return, não print.",
                ],
            },
            {
                "id": "9-3",
                "tipo": "consertar",
                "titulo": "Média que não volta",
                "enunciado": "A função `media(numeros)` deveria **devolver** a média de uma lista de números. Ela tem **2 erros**.",
                "codigo_inicial": c("""
                    def media(numeros):
                        total = 0
                        for n in numeros:
                            total = total + n
                        print(total / 2)
                """),
                "testes": [
                    {"chamada": "media([7, 8, 9])", "esperado": 8.0},
                    {"chamada": "media([10])", "esperado": 10.0},
                    {"chamada": "media([5, 6])", "esperado": 5.5},
                ],
                "requer": ["return"],
                "linhas_meta": 5,
                "dicas": [
                    "Os testes recebem None: a função mostra o resultado, mas não devolve.",
                    "A média divide pela quantidade de números, que nem sempre é 2: use len.",
                ],
            },
            {
                "id": "9-4",
                "tipo": "escrever",
                "titulo": "Conceito da prova",
                "enunciado": t("""
                    Escreva a função `conceito(nota)`, que devolve:

                    - `"A"` para nota 9 ou mais
                    - `"B"` para nota 7 ou mais
                    - `"C"` para nota 5 ou mais
                    - `"D"` para as outras
                """),
                "codigo_inicial": "def conceito(nota):\n    \n",
                "testes": [
                    {"chamada": "conceito(9.5)", "esperado": "A"},
                    {"chamada": "conceito(9)", "esperado": "A"},
                    {"chamada": "conceito(7.2)", "esperado": "B"},
                    {"chamada": "conceito(5)", "esperado": "C"},
                    {"chamada": "conceito(2)", "esperado": "D"},
                ],
                "requer": ["def", "return"],
                "linhas_meta": 9,
                "dicas": [
                    "Use if/elif/else dentro da função, testando da nota mais alta para a mais baixa.",
                    'Cada caso devolve uma letra: return "A".',
                ],
            },
        ],
        "projeto": {
            "id": "9-p",
            "tipo": "projeto",
            "titulo": "Calculadora de boletim",
            "enunciado": t("""
                Organize o boletim em **três funções** que trabalham juntas:

                - `media(notas)`: devolve a média de uma lista de notas
                - `situacao(m)`: devolve `"Aprovado"` (7 ou mais), `"Recuperação"` (5 ou mais) ou `"Reprovado"`
                - `boletim(nome, notas)`: **usa as duas anteriores** e devolve um texto como `"Ana: 8.0 - Aprovado"` (média com 1 casa)
            """),
            "codigo_inicial": "def media(notas):\n    \n\ndef situacao(m):\n    \n\ndef boletim(nome, notas):\n    \n",
            "testes": [
                {"chamada": "media([6, 8])", "esperado": 7.0},
                {"chamada": "media([10, 9, 8])", "esperado": 9.0},
                {"chamada": "situacao(7.0)", "esperado": "Aprovado"},
                {"chamada": "situacao(5)", "esperado": "Recuperação"},
                {"chamada": "situacao(4.9)", "esperado": "Reprovado"},
                {"chamada": 'boletim("Ana", [8, 8])', "esperado": "Ana: 8.0 - Aprovado"},
                {"chamada": 'boletim("Leo", [3, 5])', "esperado": "Leo: 4.0 - Reprovado"},
                {"chamada": 'boletim("Iara", [5.5, 6, 4])', "esperado": "Iara: 5.2 - Recuperação"},
            ],
            "requer": ["def", "return"],
            "linhas_meta": 13,
            "dicas": [
                "Comece pela media e confira os testes dela antes de seguir.",
                "Em boletim, chame as outras: m = media(notas) e s = situacao(m).",
                'Monte o texto com f"{nome}: {m:.1f} - {s}".',
            ],
        },
    },
    # ==================================================================== 10
    {
        "id": 10,
        "nome": "Dicionários",
        "resumo": "chaves, valores e contagem",
        "cor": "#F46036",
        "icone": "{ }",
        "professor": {
            "nome": "Prof. Iara",
            "avatar": {"pele": "p5", "cabelo": "crespo", "cor_cabelo": "preto", "roupa": "jaleco", "cor_roupa": "branco", "acessorio": "oculos_redondos", "mochila": "nenhuma"},
        },
        "aula": t("""
            Um **dicionário** guarda pares **chave: valor**. Você procura pela chave, como numa agenda:

            ```
            idades = {"Ana": 16, "Leo": 15}
            print(idades["Ana"])        # 16
            idades["Bia"] = 17          # cria uma chave nova
            idades["Leo"] = idades["Leo"] + 1
            print(len(idades))          # 3
            ```

            - `chave in dic` diz se a chave existe. Pedir uma chave que não existe dá `KeyError`.
            - `dic.get(chave, padrao)` devolve `padrao` se a chave não existir.
            - Percorra com `for chave, valor in dic.items():`

            Um padrão clássico é **contar** coisas:

            ```
            contagem = {}
            for cor in ["azul", "verde", "azul"]:
                if cor in contagem:
                    contagem[cor] += 1
                else:
                    contagem[cor] = 1
            # {"azul": 2, "verde": 1}
            ```
        """),
        "exercicios": [
            {
                "id": "10-1",
                "tipo": "prever",
                "titulo": "Estoque da papelaria",
                "enunciado": "Acompanhe cada chave do dicionário.",
                "codigo": c("""
                    estoque = {"lápis": 10, "caneta": 5}
                    estoque["caneta"] = estoque["caneta"] + 3
                    estoque["borracha"] = 2
                    print(len(estoque), estoque["caneta"])
                """),
                "pergunta": "O que este programa exibe?",
                "opcoes": [
                    {"id": "a", "texto": "2 8", "explicacao": "A linha 3 cria uma chave nova, borracha. Agora são 3 chaves."},
                    {"id": "b", "texto": "3 5", "explicacao": "A linha 2 soma 3 canetas: 5 + 3 = 8."},
                    {"id": "c", "texto": "3 8", "explicacao": "Isso! Três chaves (lápis, caneta, borracha) e caneta passou de 5 para 8."},
                    {"id": "d", "texto": "17 8", "explicacao": "len conta as chaves do dicionário, não soma os valores."},
                ],
                "resposta": "c",
                "testes": [{}],
                "dicas": ["Escreva o dicionário depois de cada linha."],
            },
            {
                "id": "10-2",
                "tipo": "montar",
                "titulo": "Contando letras",
                "enunciado": "Monte a função `contar(texto)`, que devolve um dicionário dizendo quantas vezes cada letra aparece. `contar(\"banana\")` devolve `{'b': 1, 'a': 3, 'n': 2}`.",
                "linhas": [
                    "def contar(texto):",
                    "    contagem = {}",
                    "    for letra in texto:",
                    "        if letra in contagem:",
                    "            contagem[letra] += 1",
                    "        else:",
                    "            contagem[letra] = 1",
                    "    return contagem",
                ],
                "distratores": ["            contagem[letra] = 0", "    return letra"],
                "testes": [
                    {"chamada": 'contar("banana")', "esperado": {"b": 1, "a": 3, "n": 2}},
                    {"chamada": 'contar("")', "esperado": {}},
                    {"chamada": 'contar("ovo")', "esperado": {"o": 2, "v": 1}},
                ],
                "dicas": [
                    "Na primeira vez que uma letra aparece, ela começa com 1.",
                    "O return fica fora do for, alinhado com ele.",
                ],
            },
            {
                "id": "10-3",
                "tipo": "consertar",
                "titulo": "Agenda de telefones",
                "enunciado": t("""
                    A função `telefone(agenda, nome)` deveria devolver o telefone da pessoa, ou `"não encontrado"` se o nome não estiver na agenda. Ela tem **2 erros**.
                """),
                "codigo_inicial": c("""
                    def telefone(agenda, nome):
                        if nome in agenda.values():
                            return agenda[nome]
                        return agenda[nome]
                """),
                "testes": [
                    {"chamada": 'telefone({"Ana": "9999-1111", "Leo": "9888-2222"}, "Leo")', "esperado": "9888-2222"},
                    {"chamada": 'telefone({"Ana": "9999-1111"}, "Bia")', "esperado": "não encontrado"},
                    {"chamada": 'telefone({}, "Ana")', "esperado": "não encontrado"},
                ],
                "linhas_meta": 4,
                "dicas": [
                    "Os nomes são as chaves da agenda. nome in agenda já procura nas chaves.",
                    "A última linha só é alcançada quando o nome não existe. O que ela deveria devolver?",
                ],
            },
            {
                "id": "10-4",
                "tipo": "escrever",
                "titulo": "Melhor da turma",
                "enunciado": t("""
                    Escreva a função `melhor_aluno(notas)`. Ela recebe um dicionário `{nome: nota}` e devolve o **nome** de quem tirou a maior nota. Não haverá empates.
                """),
                "codigo_inicial": "def melhor_aluno(notas):\n    \n",
                "testes": [
                    {"chamada": 'melhor_aluno({"Ana": 8, "Bia": 9.5, "Caio": 7})', "esperado": "Bia"},
                    {"chamada": 'melhor_aluno({"Leo": 6})', "esperado": "Leo"},
                    {"chamada": 'melhor_aluno({"Rui": 10, "Iara": 3})', "esperado": "Rui"},
                ],
                "requer": ["def", "return"],
                "linhas_meta": 8,
                "dicas": [
                    "Percorra com for nome, nota in notas.items().",
                    "Guarde o melhor nome e a melhor nota vistos até agora.",
                ],
            },
        ],
        "projeto": {
            "id": "10-p",
            "tipo": "projeto",
            "titulo": "Sistema da biblioteca",
            "enunciado": t("""
                Último projeto: o sistema da biblioteca da escola! O acervo é um dicionário `{título: exemplares disponíveis}`. Escreva:

                - `emprestar(acervo, titulo)`: se o título existe e tem exemplares, **diminui 1** no acervo e devolve `True`. Senão, devolve `False` sem mudar nada.
                - `devolver(acervo, titulo)`: **soma 1** ao título (se ele não existir, cria com 1).
                - `disponiveis(acervo)`: devolve a **lista em ordem alfabética** dos títulos com pelo menos 1 exemplar.
            """),
            "codigo_inicial": "def emprestar(acervo, titulo):\n    \n\ndef devolver(acervo, titulo):\n    \n\ndef disponiveis(acervo):\n    \n",
            "testes": [
                {"preparo": 'a = {"Dom Casmurro": 1}', "chamada": '(emprestar(a, "Dom Casmurro"), a)', "esperado": (True, {"Dom Casmurro": 0})},
                {"preparo": 'a = {"Dom Casmurro": 0}', "chamada": '(emprestar(a, "Dom Casmurro"), a)', "esperado": (False, {"Dom Casmurro": 0})},
                {"preparo": "a = {}", "chamada": '(emprestar(a, "Iracema"), a)', "esperado": (False, {})},
                {"preparo": 'a = {"Iracema": 2}', "chamada": '(devolver(a, "Iracema"), a)[1]', "esperado": {"Iracema": 3}},
                {"preparo": "a = {}", "chamada": '(devolver(a, "Iracema"), a)[1]', "esperado": {"Iracema": 1}},
                {"chamada": 'disponiveis({"O Cortiço": 0, "Capitães da Areia": 2, "A Moreninha": 1})', "esperado": ["A Moreninha", "Capitães da Areia"]},
                {"chamada": "disponiveis({})", "esperado": []},
            ],
            "requer": ["def", "return"],
            "linhas_meta": 16,
            "dicas": [
                "Em emprestar: if titulo in acervo and acervo[titulo] > 0.",
                "Em devolver: acervo.get(titulo, 0) + 1 resolve os dois casos.",
                "Em disponiveis: junte os títulos com valor > 0 numa lista e devolva sorted(lista).",
            ],
        },
    },
]
