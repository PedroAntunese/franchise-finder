import React, { useState } from "react";
import AppHeader from "../components/AppHeader";
import Icone from "../components/Icone";
import "../styles/Avisos.css";

// Avisos fixos por enquanto — a API ainda não tem notificações.
// `destaque` é o trecho em negrito; `antes` e `depois` são o texto em volta dele.
// `categoria` define em qual filtro o aviso aparece.
const AVISOS_INICIAIS = [
  {
    id: 1,
    grupo: "Hoje",
    categoria: "mensagens",
    icone: "mensagens",
    destaque: "Carla Mendes",
    depois: " respondeu sua mensagem no Café Delícia.",
    quando: "há 20 min",
    lido: false,
  },
  {
    id: 2,
    grupo: "Hoje",
    categoria: "marcas",
    icone: "estrela",
    antes: "Nova franquia ",
    destaque: "92% compatível",
    depois: " com o seu perfil: Café Delícia.",
    quando: "há 2 h",
    lido: false,
  },
  {
    id: 3,
    grupo: "Hoje",
    categoria: "marcas",
    icone: "curtir",
    destaque: "PetMais",
    depois: " curtiu seu comentário.",
    quando: "há 5 h",
    lido: false,
  },
  {
    id: 4,
    grupo: "Esta semana",
    categoria: "marcas",
    icone: "megafone",
    destaque: "Barba Real",
    depois: " publicou uma novidade.",
    quando: "ontem",
    lido: true,
  },
  {
    id: 5,
    grupo: "Esta semana",
    categoria: "perfil",
    icone: "olho",
    antes: "Seu perfil teve ",
    destaque: "32 visitas",
    depois: " nesta semana.",
    quando: "2 dias atrás",
    lido: true,
  },
];

const FILTROS = [
  { id: "todos", rotulo: "Todos", mostra: () => true },
  { id: "nao-lidos", rotulo: "Não lidos", mostra: (a) => !a.lido },
  { id: "marcas", rotulo: "Marcas", mostra: (a) => a.categoria === "marcas" },
  { id: "mensagens", rotulo: "Mensagens", mostra: (a) => a.categoria === "mensagens" },
];

export default function Avisos() {
  const [avisos, setAvisos] = useState(AVISOS_INICIAIS);
  const [filtro, setFiltro] = useState("todos");

  const naoLidos = avisos.filter((a) => !a.lido).length;
  const visiveis = avisos.filter(FILTROS.find((f) => f.id === filtro).mostra);
  // Mantém a ordem dos grupos como aparecem na lista ("Hoje" antes de "Esta semana").
  const grupos = [...new Set(visiveis.map((a) => a.grupo))];

  function marcarComoLido(id) {
    setAvisos((lista) => lista.map((a) => (a.id === id ? { ...a, lido: true } : a)));
  }

  function marcarTodos() {
    setAvisos((lista) => lista.map((a) => ({ ...a, lido: true })));
  }

  return (
    <div className="fq-page">
      <AppHeader ativo="avisos" />

      <main className="av-main">
        <div className="av-cabecalho">
          <div>
            <h1>Avisos</h1>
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
