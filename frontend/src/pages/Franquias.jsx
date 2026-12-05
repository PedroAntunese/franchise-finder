import React, { useState } from "react";
import AppHeader from "../components/AppHeader";
import CardFranquia from "../components/CardFranquia";
import Icone from "../components/Icone";
import useListaSalva from "../hooks/useListaSalva";
import useFranquias from "../hooks/useFranquias";
import { ICONE_SEGMENTO, LISTA_FRANQUIAS_SALVAS } from "../data/franquias";
import "../styles/Franquias.css";

// Cidades consideradas "Sorocaba e região", a mesma região que o Feed usa.
const REGIAO = ["Sorocaba", "Votorantim", "Itu"];
const SEGMENTOS = Object.keys(ICONE_SEGMENTO);
const POR_PAGINA = 6;

// Investimento, retorno e compatibilidade ainda não são cadastrados, então não há como ordenar por eles.
// A API já devolve as mais recentes primeiro.
const ORDENACOES = {
  recentes: { rotulo: "Mais recentes", comparar: () => 0 },
  nome: { rotulo: "Nome (A a Z)", comparar: (a, b) => a.nome.localeCompare(b.nome, "pt-BR") },
};

export default function Franquias() {
  const { franquias, carregando, erro } = useFranquias();
  const [segmento, setSegmento] = useState(null);
  const [soRegiao, setSoRegiao] = useState(false);
  const [ordem, setOrdem] = useState("recentes");
  const [visiveis, setVisiveis] = useState(POR_PAGINA);
  const salvas = useListaSalva(LISTA_FRANQUIAS_SALVAS);

  const semFiltro = !segmento && !soRegiao;

  const encontradas = franquias.filter(
    (f) =>
      (!segmento || f.segmento === segmento) &&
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
          {carregando
            ? "Carregando marcas..."
            : `${encontradas.length} ${encontradas.length === 1 ? "marca encontrada" : "marcas encontradas"}`}
        </p>

        <div className="fr-barra">
          <div className="fr-filtros" role="group" aria-label="Filtrar franquias">
            {chip("Todas", semFiltro, limparFiltros)}
            {SEGMENTOS.map((s) =>
              chip(s, segmento === s, () => mudarFiltro(() => setSegmento(segmento === s ? null : s)))
            )}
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

        {carregando ? null : erro ? (
          <p className="fr-vazio" role="alert">Não foi possível carregar as franquias. {erro}</p>
        ) : franquias.length === 0 ? (
          <p className="fr-vazio">Nenhuma franquia cadastrada ainda.</p>
        ) : exibidas.length === 0 ? (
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
