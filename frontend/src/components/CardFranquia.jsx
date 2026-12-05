import { useCallback, useState } from "react";
import Icone from "./Icone";
import DetalhesFranquia from "./DetalhesFranquia";
import { ICONE_SEGMENTO } from "../data/franquias";
import { enderecoDaImagem } from "../services/posts";
import { faixaDeInvestimento } from "../utils/moeda";
import "../styles/Franquias.css";

export default function CardFranquia({ franquia, salva, aoSalvar }) {
  const [detalhesAbertos, setDetalhesAbertos] = useState(false);
  const fecharDetalhes = useCallback(() => setDetalhesAbertos(false), []);
  const investimento = faixaDeInvestimento(franquia.investimentoMinimo, franquia.investimentoMaximo);

  return (
    <article className="fr-card">
      <div
        className="fr-capa"
        style={franquia.foto
          ? { background: `${franquia.cor} center / cover url("${enderecoDaImagem(franquia.foto)}")` }
          : { background: franquia.cor }}
      >
        <button
          type="button"
          className={`fr-salvar${salva ? " salva" : ""}`}
          aria-pressed={salva}
          aria-label={salva ? `Remover ${franquia.nome} das salvas` : `Salvar ${franquia.nome}`}
          onClick={aoSalvar}
        >
          <Icone nome="salvar" tamanho={18} />
        </button>
        {!franquia.foto && (
          <span className="fr-capa-icone">
            <Icone nome={ICONE_SEGMENTO[franquia.segmento]} tamanho={36} />
          </span>
        )}
      </div>

      <div className="fr-corpo">
        <h2>{franquia.nome}</h2>
        <p className="fr-local">
          {franquia.segmento} · {franquia.cidade}
        </p>
        <p className="fr-numeros">
          {investimento ? `Investimento: ${investimento}` : "Investimento a informar"}
        </p>
        <button type="button" className="fr-detalhes" onClick={() => setDetalhesAbertos(true)}>
          Ver detalhes
        </button>
      </div>

      {detalhesAbertos && <DetalhesFranquia franquia={franquia} aoFechar={fecharDetalhes} />}
    </article>
  );
}
