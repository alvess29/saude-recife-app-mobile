import { useState } from "react";

export function useFeedback() {
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  async function executar(acao, mensagemSucesso) {
    setErro("");
    setSucesso("");
    try {
      const resultado = await acao();
      const mensagem = typeof mensagemSucesso === "function" ? mensagemSucesso(resultado) : mensagemSucesso;
      if (mensagem) setSucesso(mensagem);
      return true;
    } catch (erroCapturado) {
      setErro(erroCapturado.message);
      return false;
    }
  }

  return { erro, sucesso, executar, definirErro: setErro };
}
