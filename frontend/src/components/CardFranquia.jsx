import { useCallback, useState } from "react";
import Icone from "./Icone";
import DetalhesFranquia from "./DetalhesFranquia";
import { ICONE_SEGMENTO } from "../data/franquias";
import "../styles/Franquias.css";

export default function CardFranquia({ franquia, salva, aoSalvar }) {
  const [detalhesAbertos, setDetalhesAbertos] = useState(false);
  const fecharDetalhes = useCallback(() => setDetalhesAbertos(false), []);

  return (
    <article className="fr-card">
      <div className="fr-capa" style={{ background: franquia.cor }}>
        <span className="fr-compat" title="Compatibilidade com o seu perfil">
          {franquia.compatibilidade}%
        </span>
        <button
          type="button"
          className={`fr-salvar${salva ? " salva" : ""}`}
          aria-pressed={salva}
          aria-label={salva ? `Remover ${franquia.nome} das salvas` : `Salvar ${franquia.nome}`}
          onClick={aoSalvar}
        >
          <Icone nome="salvar" tamanho={18} />
        </button>
        <span className="fr-capa-icone">
          <Icone nome={ICONE_SEGMENTO[franquia.segmento]} tamanho={36} />
        </span>
      </div>

      <div className="fr-corpo">
        <h2>{franquia.nome}</h2>
        <p className="fr-local">
          {franquia.segmento} · {franquia.cidade}
        </p>
        <p className="fr-numeros">
          R$ {franquia.investimento} mil · {franquia.retorno[0]} a {franquia.retorno[1]} meses
        </p>
        <button type="button" className="fr-detalhes" onClick={() => setDetalhesAbertos(true)}>
          Ver detalhes
        </button>
      </div>

      {detalhesAbertos && <DetalhesFranquia franquia={franquia} aoFechar={fecharDetalhes} />}
    </article>
  );
}
