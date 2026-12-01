import React, { useState } from "react";
import AppHeader from "../components/AppHeader";
import Icone from "../components/Icone";
import useListaSalva from "../hooks/useListaSalva";
import { AVISOS, LIDOS_INICIAIS, LISTA_LIDOS } from "../data/avisos";
import "../styles/Avisos.css";

const FILTROS = [
  { id: "todos", rotulo: "Todos", mostra: () => true },
  { id: "nao-lidos", rotulo: "Não lidos", mostra: (a) => !a.lido },
  { id: "marcas", rotulo: "Marcas", mostra: (a) => a.categoria === "marcas" },
  { id: "mensagens", rotulo: "Mensagens", mostra: (a) => a.categoria === "mensagens" },
];

export default function Avisos() {
  // Os lidos ficam guardados: o sino do cabeçalho lê a mesma lista e atualiza junto.
  const lidos = useListaSalva(LISTA_LIDOS, LIDOS_INICIAIS);
  const avisos = AVISOS.map((a) => ({ ...a, lido: lidos.tem(a.id) }));
  const [filtro, setFiltro] = useState("todos");

  const naoLidos = avisos.filter((a) => !a.lido).length;
  const visiveis = avisos.filter(FILTROS.find((f) => f.id === filtro).mostra);
  const grupos = [...new Set(visiveis.map((a) => a.grupo))];

  function marcarComoLido(id) {
    if (!lidos.tem(id)) lidos.adicionar(id);
  }

  function marcarTodos() {
    lidos.adicionar(...AVISOS.map((a) => a.id));
  }

  return (
    <div className="fq-page">
      <AppHeader ativo="avisos" />

      <main className="av-main">
        <div className="av-cabecalho">
          <div>
            <h1>Notificações</h1>
            <p>
              {naoLidos === 0
                ? "Tudo lido"
                : `${naoLidos} não ${naoLidos === 1 ? "lido" : "lidos"}`}
            </p>
          </div>
          <button
            type="button"
            className="av-marcar-todas"
            onClick={marcarTodos}
            disabled={naoLidos === 0}
          >
            Marcar todas como lidas
          </button>
        </div>

        <div className="av-filtros" role="group" aria-label="Filtrar avisos">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={filtro === f.id ? "ativo" : ""}
              aria-pressed={filtro === f.id}
              onClick={() => setFiltro(f.id)}
            >
              {f.rotulo}
            </button>
          ))}
        </div>

        <section className="fq-card av-lista">
          {grupos.length === 0 && <p className="av-vazio">Nenhum aviso por aqui.</p>}

          {grupos.map((grupo) => (
            <div key={grupo}>
              <h2>{grupo}</h2>
              <ul>
                {visiveis
                  .filter((a) => a.grupo === grupo)
                  .map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        className={`av-item${a.lido ? "" : " nao-lido"}`}
                        onClick={() => marcarComoLido(a.id)}
                      >
                        <span className="av-icone">
                          <Icone nome={a.icone} tamanho={18} />
                        </span>
                        <span className="av-texto">
                          <span>
                            {a.antes}
                            <strong>{a.destaque}</strong>
                            {a.depois}
                          </span>
                          <small>{a.quando}</small>
                        </span>
                        {!a.lido && <span className="av-ponto" aria-label="Não lido" />}
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
