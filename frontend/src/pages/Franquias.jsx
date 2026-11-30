import React, { useState } from "react";
import AppHeader from "../components/AppHeader";
import CardFranquia from "../components/CardFranquia";
import Icone from "../components/Icone";
import useListaSalva from "../hooks/useListaSalva";
import { FRANQUIAS, LISTA_FRANQUIAS_SALVAS } from "../data/franquias";
import "../styles/Franquias.css";

// Cidades consideradas "Sorocaba e região", a mesma região que o Feed usa.
const REGIAO = ["Sorocaba", "Votorantim", "Itu"];
const SEGMENTOS = ["Alimentação", "Pets", "Beleza"];
const TETO_INVESTIMENTO = 100;
const POR_PAGINA = 6;

const ORDENACOES = {
  compativeis: { rotulo: "Mais compatíveis", comparar: (a, b) => b.compatibilidade - a.compatibilidade },
  investimento: { rotulo: "Menor investimento", comparar: (a, b) => a.investimento - b.investimento },
  retorno: { rotulo: "Retorno mais rápido", comparar: (a, b) => a.retorno[0] - b.retorno[0] },
};

export default function Franquias() {
  const [segmento, setSegmento] = useState(null);
  const [ateTeto, setAteTeto] = useState(false);
  const [soRegiao, setSoRegiao] = useState(false);
  const [ordem, setOrdem] = useState("compativeis");
  const [visiveis, setVisiveis] = useState(POR_PAGINA);
  const salvas = useListaSalva(LISTA_FRANQUIAS_SALVAS);

  const semFiltro = !segmento && !ateTeto && !soRegiao;

  const encontradas = FRANQUIAS.filter(
    (f) =>
      (!segmento || f.segmento === segmento) &&
      (!ateTeto || f.investimento <= TETO_INVESTIMENTO) &&
      (!soRegiao || REGIAO.includes(f.cidade))
  ).sort(ORDENACOES[ordem].comparar);

  const exibidas = encontradas.slice(0, visiveis);

  function mudarFiltro(acao) {
    acao();
    setVisiveis(POR_PAGINA);
  }

  function limparFiltros() {
    mudarFiltro(() => {
      setSegmento(null);
      setAteTeto(false);
      setSoRegiao(false);
    });
  }

  const chip = (rotulo, ativo, aoClicar) => (
    <button
      key={rotulo}
      type="button"
      className={ativo ? "ativo" : ""}
      aria-pressed={ativo}
      onClick={aoClicar}
    >
      {rotulo}
    </button>
  );

  return (
    <div className="fq-page">
      <AppHeader ativo="franquias" />

      <main className="fr-main">
        <h1>Franquias</h1>
        <p className="fr-subtitulo">
          {encontradas.length} {encontradas.length === 1 ? "marca encontrada" : "marcas encontradas"} para o seu perfil
        </p>

        <div className="fr-barra">
          <div className="fr-filtros" role="group" aria-label="Filtrar franquias">
            {chip("Todas", semFiltro, limparFiltros)}
            {SEGMENTOS.map((s) =>
              chip(s, segmento === s, () => mudarFiltro(() => setSegmento(segmento === s ? null : s)))
            )}
            {chip(`Até R$ ${TETO_INVESTIMENTO} mil`, ateTeto, () => mudarFiltro(() => setAteTeto(!ateTeto)))}
            {chip("Região", soRegiao, () => mudarFiltro(() => setSoRegiao(!soRegiao)))}
          </div>

          <label className="fr-ordem">
            <Icone nome="ordenar" tamanho={16} />
            <select
              value={ordem}
              aria-label="Ordenar franquias"
              onChange={(e) => setOrdem(e.target.value)}
            >
              {Object.entries(ORDENACOES).map(([id, o]) => (
                <option key={id} value={id}>
                  {o.rotulo}
                </option>
              ))}
            </select>
          </label>
        </div>

        {exibidas.length === 0 ? (
          <p className="fr-vazio">
            Nenhuma franquia com esses filtros.{" "}
            <button type="button" onClick={limparFiltros}>
              Ver todas
            </button>
          </p>
        ) : (
          <div className="fr-grade">
            {exibidas.map((f) => (
              <CardFranquia
                key={f.id}
                franquia={f}
                salva={salvas.tem(f.id)}
                aoSalvar={() => salvas.alternar(f.id)}
              />
            ))}
          </div>
        )}

        {visiveis < encontradas.length && (
          <div className="fr-mais">
            <button type="button" onClick={() => setVisiveis(visiveis + POR_PAGINA)}>
              Carregar mais franquias
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
