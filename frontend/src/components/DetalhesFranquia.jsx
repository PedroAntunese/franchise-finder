import { useEffect, useRef } from "react";
import Icone from "./Icone";
import useListaSalva from "../hooks/useListaSalva";
import { ICONE_SEGMENTO, LISTA_FRANQUIAS_SALVAS } from "../data/franquias";
import "../styles/DetalhesFranquia.css";

// Janela com os dados da franquia por cima da tela atual, aberta pela busca do cabeçalho e pelo "Ver detalhes" dos cards.
// Fecha no ×, na tecla Esc ou clicando fora do cartão.
export default function DetalhesFranquia({ franquia, aoFechar }) {
  const salvas = useListaSalva(LISTA_FRANQUIAS_SALVAS);
  const salva = salvas.tem(franquia.id);
  const botaoFechar = useRef(null);

  useEffect(() => {
    function teclado(evento) {
      if (evento.key === "Escape") aoFechar();
    }
    document.addEventListener("keydown", teclado);
    document.body.style.overflow = "hidden"; // a página de trás não rola enquanto a janela está aberta
    botaoFechar.current.focus();

    return () => {
      document.removeEventListener("keydown", teclado);
      document.body.style.overflow = "";
    };
  }, [aoFechar]);

  const dados = [
    ["Investimento inicial", `R$ ${franquia.investimento} mil`],
    ["Retorno estimado", `${franquia.retorno[0]} a ${franquia.retorno[1]} meses`],
    ["Segmento", franquia.segmento],
    ["Cidade", franquia.cidade],
  ];

  return (
    <div className="df-fundo" onClick={aoFechar}>
      <div
        className="df-janela"
        role="dialog"
        aria-modal="true"
        aria-labelledby="df-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="df-capa" style={{ background: franquia.cor }}>
          <span className="df-capa-icone">
            <Icone nome={ICONE_SEGMENTO[franquia.segmento]} tamanho={40} />
          </span>
          <button ref={botaoFechar} type="button" className="df-fechar" aria-label="Fechar" onClick={aoFechar}>
            ×
          </button>
        </div>

        <div className="df-corpo">
          <div className="df-titulo">
            <h2 id="df-titulo">{franquia.nome}</h2>
            <span className="df-compat" title="Compatibilidade com o seu perfil">
              {franquia.compatibilidade}% compatível
            </span>
          </div>

          <dl className="df-dados">
            {dados.map(([rotulo, valor]) => (
              <div key={rotulo}>
                <dt>{rotulo}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>

          <button
            type="button"
            className={`df-salvar${salva ? " salva" : ""}`}
            aria-pressed={salva}
            onClick={() => salvas.alternar(franquia.id)}
          >
            <Icone nome="salvar" tamanho={18} />
            {salva ? "Salva" : "Salvar franquia"}
          </button>
        </div>
      </div>
    </div>
  );
}
