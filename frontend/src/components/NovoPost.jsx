import { useRef, useState } from "react";
import { publicarPost } from "../services/posts";
import { reduzirImagem } from "../utils/imagem";
import { nomeDeTratamento, iniciais } from "../utils/usuario";
import "../styles/Feed.css";

const MAXIMO_DE_FOTOS = 5; // o mesmo limite do back-end (post.service.js)

// Caixa "No que você está pensando?" do topo do Feed.
// aoPublicar recebe o post criado, para o Feed mostrá-lo sem recarregar a página.
export default function NovoPost({ usuario, aoPublicar }) {
  const [legenda, setLegenda] = useState("");
  const [fotos, setFotos] = useState([]); // data URLs, já reduzidas
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const campoArquivo = useRef(null);

  async function escolherFotos(evento) {
    const arquivos = Array.from(evento.target.files);
    evento.target.value = ""; // permite escolher o mesmo arquivo de novo depois de removê-lo
    setErro("");

    const vagas = MAXIMO_DE_FOTOS - fotos.length;
    if (arquivos.length > vagas) {
      setErro(`Você pode colocar até ${MAXIMO_DE_FOTOS} fotos por publicação.`);
    }

    try {
      const novas = await Promise.all(arquivos.slice(0, vagas).map(reduzirImagem));
      setFotos([...fotos, ...novas]);
    } catch (e) {
      setErro(e.message);
    }
  }

  function removerFoto(posicao) {
    setFotos(fotos.filter((_, i) => i !== posicao));
  }

  async function publicar(evento) {
    evento.preventDefault();
    setEnviando(true);
    setErro("");

    try {
      const post = await publicarPost(legenda, fotos);
      setLegenda("");
      setFotos([]);
      aoPublicar(post);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  const podePublicar = (legenda.trim() || fotos.length > 0) && !enviando;

  return (
    <form className="fq-card fd-novo-post" onSubmit={publicar}>
      <div className="fd-novo-post-topo">
        <span className="fq-avatar">{iniciais(usuario.nome)}</span>
        <textarea
          value={legenda}
          onChange={(e) => setLegenda(e.target.value)}
          placeholder={`No que você está pensando, ${nomeDeTratamento(usuario)}?`}
          aria-label="Legenda da publicação"
          maxLength={2000}
          rows={legenda ? 4 : 2}
        />
      </div>

      {fotos.length > 0 && (
        <ul className="fd-novo-post-fotos">
          {fotos.map((foto, i) => (
            <li key={i}>
              <img src={foto} alt={`Foto ${i + 1} escolhida`} />
              <button type="button" aria-label={`Remover foto ${i + 1}`} onClick={() => removerFoto(i)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {erro && <p className="fd-novo-post-erro" role="alert">{erro}</p>}

      <div className="fd-novo-post-acoes">
        <button
          type="button"
          className="fq-btn fq-btn-secundario"
          onClick={() => campoArquivo.current.click()}
          disabled={fotos.length >= MAXIMO_DE_FOTOS || enviando}
        >
          Adicionar Foto {fotos.length > 0 && `(${fotos.length}/${MAXIMO_DE_FOTOS})`}
        </button>
        <input
          ref={campoArquivo}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          hidden
          onChange={escolherFotos}
        />
        <button type="submit" className="fq-btn fq-btn-primario" disabled={!podePublicar}>
          {enviando ? "Publicando..." : "Publicar"}
        </button>
      </div>
    </form>
  );
}
