// Roda o Python (Pyodide) fora da tela principal, para a página não travar
// enquanto o código do aluno executa.

const URL_PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.29.5/full/";

importScripts(URL_PYODIDE + "pyodide.js");

const pronto = (async () => {
  const pyodide = await loadPyodide({ indexURL: URL_PYODIDE });
  const resposta = await fetch(new URL("../py/executor.py", self.location.href));
  if (!resposta.ok) throw new Error("não foi possível carregar executor.py");
  pyodide.runPython(await resposta.text());
  return pyodide.globals.get("executar_json");
})();

pronto.then(
  () => self.postMessage({ tipo: "pronto" }),
  (erro) => self.postMessage({ tipo: "falhaCarga", mensagem: String(erro) })
);

self.onmessage = async (evento) => {
  const { id, codigo, exercicio } = evento.data;
  try {
    const executarJson = await pronto;
    const texto = executarJson(codigo, JSON.stringify(exercicio));
    self.postMessage({ tipo: "resultado", id, resultado: JSON.parse(texto) });
  } catch (erro) {
    self.postMessage({ tipo: "falhaInterna", id, mensagem: String(erro) });
  }
};
