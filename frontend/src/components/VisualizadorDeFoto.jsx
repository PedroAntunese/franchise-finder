import { useEffect, useState } from "react";
import "../styles/Feed.css";

// Janela que mostra a foto grande por cima da tela, sem sair do Feed.
// Fecha no ×, na tecla Esc ou clicando fora da foto. Com mais de uma foto, mostra as setas.
export default function VisualizadorDeFoto({ fotos, inicial, aoFechar }) {
  const [atual, setAtual] = useState(inicial);

  // As setas dão a volta: depois da última vem a primeira.
  const total = fotos.length;
  const anterior = () => setAtual((a) => (a - 1 + total) % total);
  const proxima = () => setAtual((a) => (a + 1) % total);

  useEffect(() => {
    function teclado(evento) {
      if (evento.key === "Escape") aoFechar();
      if (evento.key === "ArrowLeft") setAtual((a) => (a - 1 + total) % total);
      if (evento.key === "ArrowRight") setAtual((a) => (a + 1) % total);
    }
    document.addEventListener("keydown", teclado);
    document.body.style.overflow = "hidden"; // a página de trás não rola enquanto a janela está aberta

    return () => {
      document.removeEventListener("keydown", teclado);
      document.body.style.overflow = "";
    };
  }, [total, aoFechar]);

  return (
    <div className="fd-visualizador" role="dialog" aria-modal="true" aria-label="Foto ampliada" onClick={aoFechar}>
      {/* stopPropagation: clicar na foto ou nos botões não fecha a janela */}
      <img src={fotos[atual]} alt={`Foto ${atual + 1} de ${total}`} onClick={(e) => e.stopPropagation()} />

      <button type="button" className="fd-visualizador-fechar" aria-label="Fechar" onClick={aoFechar}>
        ×
      </button>

      {total > 1 && (
        <>
          <button
            type="button"
            className="fd-visualizador-seta anterior"
            aria-label="Foto anterior"
            onClick={(e) => { e.stopPropagation(); anterior(); }}
          >
            ‹
          </button>
          <button
            type="button"
            className="fd-visualizador-seta proxima"
            aria-label="Próxima foto"
            onClick={(e) => { e.stopPropagation(); proxima(); }}
          >
            ›
          </button>
          <span className="fd-visualizador-contador">
            {atual + 1} / {total}
          </span>
        </>
      )}
    </div>
  );
}
