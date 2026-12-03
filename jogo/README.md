# Estação Código

Jogo de navegador para quem está começando a programar. O aluno monta o próprio
robô e o guia por uma estação espacial escrevendo **Python de verdade**. A cada
fase vencida, o robô ganha experiência, sobe de nível e libera peças novas. A
cada capítulo concluído, ganha um módulo com comandos novos.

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
`jogo/`, por exemplo pelo GitHub Pages.

## Como o jogo funciona

**Personagem.** Na primeira visita o aluno cria o robô: nome, chassi, visor,
antena, cor do corpo e cor dos detalhes. Depois, na **Oficina**, ele pode mudar
a aparência quando quiser.

**Progressão.** Cada fase vale até 50 XP: 20 por concluir e 10 por estrela. São
8 níveis, cada um com uma patente ("Aprendiz de manutenção" até "Comandante da
estação"), e os níveis liberam peças novas. Concluir um capítulo instala um
módulo no robô. O módulo traz comandos novos e também aparece no desenho do
robô (painel de memória no peito, scanner no ombro).

| Capítulo | Conceito | Módulo instalado | Comandos novos |
|---|---|---|---|
| 1. Doca de Manutenção | Sequência | Locomoção e Garra | `andar`, `virar_esquerda`, `virar_direita`, `pegar` |
| 2. Laboratório de Dados | Variáveis | Memória e Comunicação | `print`, `ler_painel`, `abrir_porta` |
| 3. Setor de Navegação | Condicionais | Sensores | `parede_a_frente`, `tem_bateria` |
| 4. Reator Central | Laços | em breve | |
| 5. Ponte de Comando | Funções | em breve | |

**Tipos de fase.**

- **Escrever:** o aluno escreve o programa do zero.
- **Montar:** as linhas vêm prontas e embaralhadas, às vezes com peças que sobram.
- **Prever:** o aluno lê um programa, escolhe o que ele vai fazer e depois vê a execução.
- **Consertar:** um programa com defeito para depurar.

**Estrelas.** A primeira é por concluir a fase e a segunda por concluir sem usar
dicas. A terceira depende do tipo: usar até N linhas (escrever e consertar) ou
acertar de primeira (montar e prever).

**O que ajuda o iniciante.**

- **Execução passo a passo.** A linha atual fica destacada e o painel de
  variáveis mostra o valor e o tipo de cada uma, marcando o que mudou.
- **Erros em português**, com a linha certa. Exemplos: comando sem parênteses,
  falta de `:`, `=` no lugar de `==`, recuo faltando, texto somado com número,
  comando de um módulo ainda não instalado e nome digitado errado (com sugestão).
- **Vários cenários por fase.** O mesmo programa precisa funcionar em mapas ou
  painéis diferentes. Isso mostra por que usar variáveis e condicionais em vez
  de escrever valores fixos.
- **Fonte de código sem ligaduras**, para o aluno ver `>=` e `==` exatamente
  como precisa digitar.

## Estrutura

```
jogo/
  index.html
  css/estilo.css
  dados/fases.json      capítulos, fases e módulos (os comandos de cada um)
  py/executor.py        roda o código do aluno e grava cada passo
  js/
    main.js             carrega dados e escolhe a tela
    estado.js           progresso, XP, níveis e desbloqueios (localStorage)
    robo.js             catálogo de peças e desenho do robô em SVG
    oficina.js          criação do robô e oficina
    estacao.js          tela principal com a rota de capítulos
    fase.js             tela da fase: missão, mapa, código, reprodução, resultado
    mapa.js             desenho e animação do mapa
    editor.js           editor de código (Tab, recuo automático, destaque)
    erros.js            tradução dos erros do Python
    motor.js, worker.js Pyodide num Web Worker, com tempo limite
  testes/verificar_fases.py
```

## Criar uma fase nova

Acrescente um objeto em `capitulos[].fases` no arquivo `dados/fases.json`.

**Símbolos do mapa:**

| Símbolo | Significado |
|---|---|
| `#` | parede |
| `.` | piso |
| `>` `<` `^` `v` | robô e a direção para onde ele olha |
| `S` | saída |
| `B` | bateria |
| `D` | porta trancada |
| `a` a `d` | casas marcadas, para fases de prever |

**Objetivo.** Combine `chegar` (terminar na saída), `baterias` (coletar todas) e
`saida` (lista com as linhas que o robô deve exibir). Cada cenário pode ter
`painel`, `codigo_porta` e a sua própria `saida`.

Depois acrescente a solução em `testes/verificar_fases.py` e rode:

```bash
python3 jogo/testes/verificar_fases.py
```

O teste confere que toda fase tem solução dentro da meta de linhas, que o código
com defeito realmente falha e que as respostas das fases de prever batem com a
execução real.
