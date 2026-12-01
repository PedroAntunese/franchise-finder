import { useEffect, useRef } from "react";
import "../styles/JanelaConfirmacao.css";

// Janela que substitui o window.confirm do navegador. Fecha no Cancelar, no Esc ou clicando fora.
//   ocupado: enquanto a ação roda, os botões ficam travados e a janela não fecha.
//   perigo: deixa o botão de confirmar vermelho (exclusões).
export default function JanelaConfirmacao({
  titulo,
  texto,
  rotuloConfirmar = "Confirmar",
  rotuloOcupado = "Aguarde...",
  perigo = false,
  ocupado = false,
  aoConfirmar,
  aoCancelar,
}) {
  const botaoCancelar = useRef(null);
  // O efeito abaixo roda só ao abrir; a ref deixa o Esc sempre com os valores atuais.
  const atual = useRef({ ocupado, aoCancelar });
  atual.current = { ocupado, aoCancelar };

  function cancelar() {
    if (!atual.current.ocupado) atual.current.aoCancelar();
  }

  useEffect(() => {
    function teclado(evento) {
      if (evento.key === "Escape" && !atual.current.ocupado) atual.current.aoCancelar();
    }
    document.addEventListener("keydown", teclado);
    document.body.style.overflow = "hidden";
    // Foco no Cancelar: um Enter sem querer não confirma uma exclusão.
    botaoCancelar.current.focus();

    return () => {
      document.removeEventListener("keydown", teclado);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div className="jc-fundo" onClick={cancelar}>
      <div
        className="jc-janela"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="jc-titulo"
        aria-describedby="jc-texto"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="jc-titulo">{titulo}</h2>
        <p id="jc-texto">{texto}</p>

        <div className="jc-botoes">
          <button ref={botaoCancelar} type="button" className="jc-btn jc-btn-cancelar"
            onClick={cancelar} disabled={ocupado}>
            Cancelar
          </button>
          <button type="button" className={`jc-btn jc-btn-confirmar${perigo ? " perigo" : ""}`}
            onClick={aoConfirmar} disabled={ocupado}>
            {ocupado ? rotuloOcupado : rotuloConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
