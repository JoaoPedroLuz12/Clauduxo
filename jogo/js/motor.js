// Conversa com o worker do Python: carrega, executa e reinicia se o código
// do aluno travar (por exemplo, uma conta gigantesca).

const TEMPO_LIMITE_MS = 8000;

let worker = null;
let estado = "carregando"; // carregando | pronto | falhou
let mensagemFalha = "";
let proximoId = 1;
const pendentes = new Map();
const ouvintes = new Set();

function avisar() {
  for (const fn of ouvintes) fn(estado, mensagemFalha);
}

function criarWorker() {
  estado = "carregando";
  avisar();
  worker = new Worker(new URL("./worker.js", import.meta.url));
  worker.onmessage = ({ data }) => {
    if (data.tipo === "pronto") {
      estado = "pronto";
      avisar();
    } else if (data.tipo === "falhaCarga") {
      estado = "falhou";
      mensagemFalha = data.mensagem;
      avisar();
    } else {
      const p = pendentes.get(data.id);
      if (!p) return;
      pendentes.delete(data.id);
      clearTimeout(p.timer);
      if (data.tipo === "resultado") p.resolver(data.resultado);
      else p.rejeitar(new Error(data.mensagem));
    }
  };
  worker.onerror = (e) => {
    estado = "falhou";
    mensagemFalha = e.message || "erro ao iniciar o Python";
    avisar();
  };
}

export function iniciarMotor() {
  if (!worker) criarWorker();
}

export const estadoMotor = () => estado;

export function aoMudarEstado(fn) {
  ouvintes.add(fn);
  fn(estado, mensagemFalha);
  return () => ouvintes.delete(fn);
}

/** Executa o código do aluno. Resolve com o resultado do executor.py. */
export function executar(codigo, exercicio) {
  iniciarMotor();
  return new Promise((resolver, rejeitar) => {
    const id = proximoId++;
    const timer = setTimeout(() => {
      pendentes.delete(id);
      worker.terminate();
      worker = null;
      criarWorker();
      resolver({ tempoEsgotado: true, sintaxe: null, testes: [], requisito: null });
    }, estado === "pronto" ? TEMPO_LIMITE_MS : TEMPO_LIMITE_MS + 60000);
    pendentes.set(id, { resolver, rejeitar, timer });
    worker.postMessage({ id, codigo, exercicio });
  });
}
