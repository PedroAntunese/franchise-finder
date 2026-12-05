import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppHeader from "../components/AppHeader";
import Icone from "../components/Icone";
import PostFeed from "../components/PostFeed";
import NovoPost from "../components/NovoPost";
import DetalhesFranquia from "../components/DetalhesFranquia";
import useListaSalva from "../hooks/useListaSalva";
import { LISTA_POSTS_SALVOS } from "../data/posts";
import { FRANQUIAS, ICONE_SEGMENTO, LISTA_FRANQUIAS_SALVAS } from "../data/franquias";
import { obterUsuario, encerrarSessao } from "../services/api";
import { listarPosts } from "../services/posts";
import { nomeDeTratamento, iniciais, rotuloTipo } from "../utils/usuario";
import "../styles/Feed.css";

const perfilFixo = {
  cidade: "Sorocaba, SP",
  visitas: 32,
  interesse: { segmentos: "Alimentação e Pets", faixa: "R$ 80 a 150 mil" },
};

// Ids de data/franquias.js, para o clique abrir os dados da mesma franquia que aparece em /franquias.
const emAlta = [4, 3, 2].map((id) => FRANQUIAS.find((f) => f.id === id));

// Só quem tem marca ou unidade publica. O back-end confere a mesma regra.
const TIPOS_QUE_PUBLICAM = ["franqueador", "franqueado"];

function saudacao() {
  const hora = new Date().getHours();
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

export default function Feed() {
  const [aba, setAba] = useState("para-voce");
  const usuario = obterUsuario();
  const postsSalvos = useListaSalva(LISTA_POSTS_SALVOS);
  const franquiasSalvas = useListaSalva(LISTA_FRANQUIAS_SALVAS);
  const [posts, setPosts] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [franquiaAberta, setFranquiaAberta] = useState(null);
  // Fica igual entre renders: a janela usa como dependência do efeito que escuta o Esc.
  const fecharFranquia = useCallback(() => setFranquiaAberta(null), []);

  useEffect(() => {
    listarPosts()
      .then(setPosts)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  return (
    <div className="fq-page">
      <AppHeader ativo="inicio">
        <div className="fd-boas-vindas">
          <p>
            {saudacao()}, {nomeDeTratamento(usuario)}
          </p>
          <h1>Franquias para você em Sorocaba e região</h1>
        </div>
      </AppHeader>

      <div className="fd-abas" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={aba === "para-voce"}
          className={aba === "para-voce" ? "ativa" : ""}
          onClick={() => setAba("para-voce")}
        >
          Para Você
        </button>
        <span className="fd-abas-divisor" aria-hidden="true" />
        <button
          type="button"
          role="tab"
          aria-selected={aba === "explorar"}
          className={aba === "explorar" ? "ativa" : ""}
          onClick={() => setAba("explorar")}
        >
          Explorar
        </button>
      </div>

      <main className="fd-main">
        <aside className="fd-coluna">
          <section className="fq-card fd-perfil">
            <div className="fd-perfil-capa">
              <span aria-hidden="true">✦</span>
            </div>
            <div className="fd-perfil-corpo">
              <Link to="/perfil" className="fd-perfil-avatar" aria-label="Meu perfil">{iniciais(usuario.nome)}</Link>
              <strong>{usuario.nome}</strong>
              <small>{rotuloTipo(usuario.tipo)}</small>
              <small>{perfilFixo.cidade}</small>

              <dl className="fd-perfil-numeros">
                <div>
                  <dt>Marcas salvas</dt>
                  <dd>{franquiasSalvas.ids.length}</dd>
                </div>
                <div>
                  <dt>Visitas</dt>
                  <dd>{perfilFixo.visitas}</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="fq-card fd-box">
            <h2>Seu interesse</h2>
            <p>{perfilFixo.interesse.segmentos}</p>
            <p>{perfilFixo.interesse.faixa}</p>
          </section>
        </aside>

        <section className="fd-feed" aria-label="Publicações">
          {TIPOS_QUE_PUBLICAM.includes(usuario.tipo) && (
            <NovoPost usuario={usuario} aoPublicar={(novo) => setPosts([novo, ...posts])} />
          )}

          {carregando && <p className="fd-aviso">Carregando publicações...</p>}
          {erro && <p className="fd-aviso" role="alert">{erro}</p>}
          {!carregando && !erro && posts.length === 0 && (
            <p className="fd-aviso">Ainda não há publicações.</p>
          )}

          {posts.map((post) => (
            <PostFeed
              key={post.id}
              post={post}
              salvo={postsSalvos.tem(post.id)}
              aoSalvar={() => postsSalvos.alternar(post.id)}
            />
          ))}
        </section>

        <aside className="fd-coluna">
          <section className="fq-card fd-box">
            <h2>Franquias em alta</h2>
            <ul className="fd-em-alta">
              {emAlta.map((f) => (
                <li key={f.id}>
                  <span className="fd-em-alta-icone">
                    <Icone nome={ICONE_SEGMENTO[f.segmento]} tamanho={16} />
                  </span>
                  <div>
                    <button type="button" className="fd-em-alta-nome" onClick={() => setFranquiaAberta(f)}>
                      {f.nome}
                    </button>
                    <small>{f.segmento}</small>
                  </div>
                </li>
              ))}
            </ul>
            <Link to="/franquias" className="fd-ver-todas">
              Ver todas
            </Link>
          </section>

          {franquiaAberta && <DetalhesFranquia franquia={franquiaAberta} aoFechar={fecharFranquia} />}

          <footer className="fd-rodape">
            <nav>
              <Link to="/sobre">Sobre</Link> · <Link to="/ajuda">Ajuda</Link> ·{" "}
              <Link to="/privacidade">Privacidade</Link> ·{" "}
              <Link to="/" onClick={encerrarSessao}>Sair</Link>
            </nav>
            <p>Franchise Finder © {new Date().getFullYear()}</p>
          </footer>
        </aside>
      </main>
    </div>
  );
}
