import { useCallback, useState } from "react";
import Icone from "./Icone";
import ComentariosPost from "./ComentariosPost";
import VisualizadorDeFoto from "./VisualizadorDeFoto";
import DetalhesPerfil from "./DetalhesPerfil";
import { enderecoDaImagem, curtirPost } from "../services/posts";
import { iniciais, rotuloTipo } from "../utils/usuario";
import "../styles/Feed.css";

// "agora", "15 min", "3h", "2d" ou a data, como nas redes sociais.
function tempoDesde(data) {
  const minutos = Math.floor((Date.now() - new Date(data)) / 60000);
  if (minutos < 1) return "agora";
  if (minutos < 60) return `${minutos} min`;
  if (minutos < 60 * 24) return `${Math.floor(minutos / 60)}h`;
  if (minutos < 60 * 24 * 7) return `${Math.floor(minutos / (60 * 24))}d`;
  return new Date(data).toLocaleDateString("pt-BR");
}

export default function PostFeed({ post, salvo, aoSalvar }) {
  const { autor } = post;
  const fotos = post.imagens.map(enderecoDaImagem);

  const [curtiu, setCurtiu] = useState(post.curtiu);
  const [curtidas, setCurtidas] = useState(post.curtidas);
  const [totalComentarios, setTotalComentarios] = useState(post.comentarios);
  const [comentariosAbertos, setComentariosAbertos] = useState(false);
  const [fotoAberta, setFotoAberta] = useState(null); // posição da foto na janela, ou null se fechada
  const [perfilAberto, setPerfilAberto] = useState(false);
  // Fica igual entre renders: a janela usa como dependência do efeito que escuta o Esc.
  const fecharPerfil = useCallback(() => setPerfilAberto(false), []);

  // Muda na tela na hora e depois confirma com o servidor. Se der erro, volta como estava.
  async function alternarCurtida() {
    const antes = { curtiu, curtidas };
    setCurtiu(!curtiu);
    setCurtidas(curtidas + (curtiu ? -1 : 1));

    try {
      const resposta = await curtirPost(post.id, !curtiu);
      setCurtidas(resposta.curtidas); // o número certo, contando curtidas de outras pessoas
    } catch {
      setCurtiu(antes.curtiu);
      setCurtidas(antes.curtidas);
    }
  }

  return (
    <article className="fd-card fq-card">
      <header className="fd-post-topo">
        <button type="button" className="fd-post-logo" aria-label={`Ver perfil de ${autor.nome}`}
          onClick={() => setPerfilAberto(true)}>
          {iniciais(autor.nome)}
        </button>
        <div className="fd-post-info">
          <div className="fd-post-nome">
            <button type="button" className="fd-post-autor" onClick={() => setPerfilAberto(true)}>
              {autor.nome}
            </button>
            <span className="fq-tag">{rotuloTipo(autor.tipo)}</span>
          </div>
          <small>
            <time dateTime={post.criadoEm}>{tempoDesde(post.criadoEm)}</time>
          </small>
        </div>
      </header>

      {post.legenda && <p className="fd-texto">{post.legenda}</p>}

      {fotos.length > 0 && (
        // A classe diz quantas fotos são, e o CSS monta a grade (1 grande, 2 lado a lado...).
        <div className={`fd-post-fotos fd-post-fotos-${fotos.length}`}>
          {fotos.map((foto, i) => (
            <button key={i} type="button" aria-label={`Ampliar foto ${i + 1}`} onClick={() => setFotoAberta(i)}>
              <img src={foto} alt={`Foto ${i + 1} de ${fotos.length}`} loading="lazy" />
            </button>
          ))}
        </div>
      )}

      <div className="fd-interacoes">
        <button
          type="button"
          className={`fd-icone-btn${curtiu ? " curtido" : ""}`}
          aria-pressed={curtiu}
          aria-label={curtiu ? "Descurtir" : "Curtir"}
          onClick={alternarCurtida}
        >
          <Icone nome="curtir" />
          {curtidas}
        </button>
        <button
          type="button"
          className="fd-icone-btn"
          aria-expanded={comentariosAbertos}
          aria-label="Comentários"
          onClick={() => setComentariosAbertos(!comentariosAbertos)}
        >
          <Icone nome="comentar" />
          {totalComentarios}
        </button>
        <button
          type="button"
          className={`fd-icone-btn fd-salvar${salvo ? " salvo" : ""}`}
          aria-pressed={salvo}
          aria-label={salvo ? "Remover das salvas" : "Salvar"}
          onClick={aoSalvar}
        >
          <Icone nome="salvar" />
        </button>
      </div>

      {comentariosAbertos && (
        <ComentariosPost postId={post.id} aoComentar={() => setTotalComentarios((n) => n + 1)} />
      )}

      {perfilAberto && <DetalhesPerfil autor={autor} aoFechar={fecharPerfil} />}

      {fotoAberta !== null && (
        <VisualizadorDeFoto fotos={fotos} inicial={fotoAberta} aoFechar={() => setFotoAberta(null)} />
      )}
    </article>
  );
}
