# Escola Código

Jogo de navegador para quem está começando a programar em Python. O aluno cria
o seu personagem e anda pelo corredor de uma escola. Cada sala tem uma matéria,
do primeiro `print` aos dicionários. Lá dentro, o professor passa a aula na
lousa e há quatro exercícios com testes automáticos, mais um mini-projeto que
junta o que a sala ensinou. Concluir o projeto rende o broche da matéria e abre
a sala seguinte.

## Como rodar

O jogo é um site estático, mas precisa ser aberto por um servidor (o navegador
não carrega os módulos JavaScript direto do arquivo):

```bash
cd jogo
python3 -m http.server 8000
```

Depois abra <http://localhost:8000>. O Python roda no próprio navegador com o
[Pyodide](https://pyodide.org), baixado do CDN jsDelivr na primeira execução
(cerca de 10 MB, que ficam em cache depois). Para publicar, basta servir a pasta
`jogo/`, por exemplo pelo GitHub Pages. O progresso fica salvo no
`localStorage` do navegador.

## Como o jogo funciona

**Personagem.** No primeiro acesso o aluno escolhe nome, tom de pele, cabelo,
cor do cabelo, roupa, cor da roupa, acessório e mochila. Depois, no **armário**
(perto da entrada do corredor), ele pode mudar tudo, ver os broches e o boletim.

**Progressão.** Cada exercício vale até 50 XP (20 por concluir e 10 por
estrela) e cada mini-projeto, até 100 XP (40 + 20 por estrela). São 10 níveis,
de *Calouro* a *Lenda da escola*, e cada nível libera peças novas (camisa
xadrez, jaqueta, cabelo moicano, fone, boné, jaleco de monitor, coroa...). Os
broches das salas concluídas aparecem na roupa do personagem. Com as 10 salas
concluídas, o auditório no fim do corredor abre para a formatura, com
certificado.

**O corredor.** Setas ou W A S D andam; seta para cima (ou Enter) diante de uma
porta entra na sala. Também dá para clicar ou tocar no corredor, e no celular
aparecem botões de direção. Abaixo do corredor há a grade de aulas com links
diretos para cada sala.

| Sala | Matéria | Mini-projeto |
|---|---|---|
| 1 | Primeiros comandos: `print`, textos, comentários | Cartão de apresentação |
| 2 | Variáveis e contas: operadores, `//` e `%` | A conta da cantina |
| 3 | Entrada e tipos: `input`, `int`, `float`, f-strings | Ficha de matrícula |
| 4 | Condicionais: `if`, `elif`, `else`, `and`, `or` | Boletim escolar |
| 5 | Repetição com `while` | Jogo de adivinhação |
| 6 | Repetição com `for` e `range` | Relatório da turma |
| 7 | Listas | Placar do campeonato |
| 8 | Textos a fundo: fatias e métodos | Gerador de login |
| 9 | Funções: `def`, parâmetros, `return` | Calculadora de boletim |
| 10 | Dicionários | Sistema da biblioteca |

**Os exercícios de cada sala** seguem a ordem ler, modificar, criar:

1. **Prever:** ler um programa e escolher o que ele exibe; depois ele roda linha por linha.
2. **Montar:** colocar em ordem as linhas embaralhadas (às vezes sobra uma peça errada).
3. **Consertar:** um programa com defeitos para depurar.
4. **Escrever:** escrever do zero.
5. **Mini-projeto:** um programa maior que usa tudo o que a sala ensinou.

**Testes.** Cada exercício tem casos de teste visíveis numa tabela. Nos
programas, o teste "digita" as entradas do `input()` e às vezes já cria
variáveis prontas; a saída do `print` é comparada linha por linha. A partir da
sala de Funções, os testes chamam as funções do aluno e conferem o que elas
devolvem. Alguns exercícios exigem uma construção (por exemplo, `while`) ou
proíbem um atalho (por exemplo, `max()`).

**Estrelas.** A primeira é por concluir e a segunda por concluir sem usar
dicas. A terceira é usar até N linhas (escrever, consertar e mini-projeto) ou
acertar de primeira (montar e prever).

**O que ajuda o iniciante.**

- **Passo a passo** em qualquer teste: a linha atual fica destacada, o painel
  de variáveis mostra valor e tipo (e o que existe *dentro* da função que está
  rodando) e o console mostra o que foi digitado e exibido.
- **Erros em português**, com a linha certa: parênteses faltando, `:`
  esquecido, `=` no lugar de `==`, recuo, texto somado com número, `input()`
  a mais, função que usa `print` em vez de `return`, índice fora da lista,
  chave que não existe e nome digitado errado (com sugestão).
- **Comparação da saída** mostra o esperado ao lado do que o programa exibiu e
  aponta a primeira linha diferente.
- **Fonte de código sem ligaduras**, para o aluno ver `>=` e `==` exatamente
  como precisa digitar.

## Estrutura

```
jogo/
  index.html
  css/estilo.css
  conteudo/
    salas.py            aulas, exercícios, testes e dicas (fonte do conteúdo)
    gerar.py            gera dados/salas.json a partir de salas.py
  dados/salas.json      o conteúdo que o jogo carrega (gerado)
  py/executor.py        roda o código do aluno contra os testes e grava cada passo
  js/
    main.js             carrega os dados e escolhe a tela
    estado.js           progresso, XP, níveis, desbloqueios e broches (localStorage)
    avatar.js           catálogo de aparência e desenho do personagem em SVG
    armario.js          criação do personagem, armário, broches e boletim
    corredor.js         o corredor andável da escola
    sala.js             a sala de aula: lousa, professor e atividades
    exercicio.js        tela do exercício: código, testes, passo a passo, resultado
    editor.js           editor de código (Tab, recuo automático, destaque)
    erros.js            tradução dos erros do Python
    motor.js, worker.js Pyodide num Web Worker, com tempo limite
  testes/verificar_salas.py
```

## Criar ou mudar um exercício

O conteúdo fica em `conteudo/salas.py`, em Python, para que textos longos e
código fiquem legíveis. Cada sala tem `aula`, `exercicios` e `projeto`. Um
exercício tem `tipo`, `titulo`, `enunciado`, `dicas` e `testes`, mais:

- **prever:** `codigo`, `pergunta`, `opcoes` (cada uma com `explicacao`) e `resposta`;
- **montar:** `linhas` (na ordem certa) e `distratores`;
- **consertar, escrever, projeto:** `codigo_inicial` e `linhas_meta`.

Um caso de teste de programa usa `entrada` (o que é digitado), `variaveis`
(já criadas antes do programa) e `saida` (as linhas exatas) ou `saida_padrao`
(expressões regulares, com `saida_modelo` para mostrar ao aluno). Um teste de
função usa `chamada`, `esperado` e, se precisar, `preparo`. Opcionalmente, o
exercício pode ter `requer` (`if`, `for`, `while`, `def`, `return`, `input`,
`fstring`) e `proibido` (nomes de funções).

Depois de editar, acrescente a solução de referência em
`testes/verificar_salas.py`, gere o JSON e rode a verificação:

```bash
python3 jogo/conteudo/gerar.py
```

```bash
python3 jogo/testes/verificar_salas.py
```

A verificação usa o mesmo `executor.py` do navegador e confere que toda
solução passa nos testes dentro da meta de linhas, que o código com defeito
realmente falha, que respostas erradas comuns são pegas pelos testes, que a
resposta das fases de prever bate com a execução real e que o JSON está
atualizado.
