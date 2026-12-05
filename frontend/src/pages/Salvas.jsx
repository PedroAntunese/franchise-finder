import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppHeader from "../components/AppHeader";
import CardFranquia from "../components/CardFranquia";
import PostFeed from "../components/PostFeed";
import useListaSalva from "../hooks/useListaSalva";
import useFranquias from "../hooks/useFranquias";
import { LISTA_FRANQUIAS_SALVAS } from "../data/franquias";
import { LISTA_POSTS_SALVOS } from "../data/posts";
import { listarPosts } from "../services/posts";
import "../styles/Salvas.css";

// Reúne o que o usuário logado salvou: franquias (em /franquias) e publicações (no Feed).
export default function Salvas() {
  const [aba, setAba] = useState("franquias");
  const { franquias: todasAsFranquias } = useFranquias();
  const franquiasSalvas = useListaSalva(LISTA_FRANQUIAS_SALVAS);
  const postsSalvos = useListaSalva(LISTA_POSTS_SALVOS);
  const [todosOsPosts, setTodosOsPosts] = useState([]);

  // Os posts vêm da API; aqui ficam só os que o usuário salvou.
  useEffect(() => {
    listarPosts().then(setTodosOsPosts).catch(() => setTodosOsPosts([]));
  }, []);

  const franquias = todasAsFranquias.filter((f) => franquiasSalvas.tem(f.id));
  const posts = todosOsPosts.filter((p) => postsSalvos.tem(p.id));

  const abas = [
    { id: "franquias", rotulo: "Franquias", total: franquias.length },
    { id: "publicacoes", rotulo: "Publicações", total: posts.length },
  ];

  return (
    <div className="fq-page">
      <AppHeader ativo="salvas" />

      <main className="sv-main">
        <h1>Salvas</h1>
        <p className="sv-subtitulo">Franquias e publicações que você guardou para ver depois</p>

        <div className="sv-abas" role="tablist" aria-label="O que mostrar">
          {abas.map((a) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={aba === a.id}
              className={aba === a.id ? "ativo" : ""}
              onClick={() => setAba(a.id)}
            >
              {a.rotulo} <span className="sv-total">{a.total}</span>
            </button>
          ))}
        </div>

        {aba === "franquias" &&
          (franquias.length === 0 ? (
            <p className="sv-vazio">
              Nenhuma franquia salva ainda. <Link to="/franquias">Explorar franquias</Link>
            </p>
          ) : (
            <div className="fr-grade">
              {franquias.map((f) => (
                <CardFranquia
                  key={f.id}
                  franquia={f}
                  salva
                  aoSalvar={() => franquiasSalvas.alternar(f.id)}
                />
              ))}
            </div>
          ))}

        {aba === "publicacoes" &&
          (posts.length === 0 ? (
            <p className="sv-vazio">
              Nenhuma publicação salva ainda. <Link to="/feed">Ir para o feed</Link>
            </p>
          ) : (
            <div className="sv-posts">
              {posts.map((p) => (
                <PostFeed key={p.id} post={p} salvo aoSalvar={() => postsSalvos.alternar(p.id)} />
              ))}
            </div>
          ))}
      </main>
    </div>
  );
}
