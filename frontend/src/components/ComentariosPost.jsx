import { useEffect, useState } from "react";
import { listarComentarios, comentarPost } from "../services/posts";
import { iniciais } from "../utils/usuario";
import "../styles/Feed.css";

// Lista de comentários de um post e o campo para comentar.
// Só é montado quando a pessoa clica em "Comentar", então os comentários são buscados nessa hora.
// aoComentar avisa o post para somar 1 no número de comentários.
export default function ComentariosPost({ postId, aoComentar }) {
  const [comentarios, setComentarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    listarComentarios(postId)
      .then(setComentarios)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, [postId]);

  async function enviar(evento) {
    evento.preventDefault();
    setEnviando(true);
    setErro("");

    try {
      const novo = await comentarPost(postId, texto);
      setComentarios([...comentarios, novo]);
      setTexto("");
      aoComentar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="fd-comentarios">
      {carregando && <p className="fd-comentarios-aviso">Carregando comentários...</p>}
      {!carregando && comentarios.length === 0 && !erro && (
        <p className="fd-comentarios-aviso">Seja o primeiro a comentar.</p>
      )}

      {comentarios.length > 0 && (
        <ul>
          {comentarios.map((c) => (
            <li key={c.id}>
              <span className="fq-avatar">{iniciais(c.autor.nome)}</span>
              <div>
                <strong>{c.autor.nome}</strong>
                <p>{c.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {erro && <p className="fd-novo-post-erro" role="alert">{erro}</p>}

      <form onSubmit={enviar}>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escreva um comentário..."
          aria-label="Escreva um comentário"
          maxLength={1000}
        />
        <button type="submit" className="fq-btn fq-btn-primario" disabled={!texto.trim() || enviando}>
          {enviando ? "Enviando..." : "Enviar"}
        </button>
      </form>
    </div>
  );
}
