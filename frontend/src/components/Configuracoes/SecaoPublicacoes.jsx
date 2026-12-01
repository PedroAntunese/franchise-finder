import { useEffect, useState } from "react";
import { TbHeart, TbMessageCircle, TbPencil, TbTrash } from "react-icons/tb";
import JanelaConfirmacao from "../JanelaConfirmacao";
import { listarMeusPosts, atualizarPost, excluirPost, enderecoDaImagem } from "../../services/posts";

const TAMANHO_MAXIMO_DA_LEGENDA = 2000; // o mesmo limite do backend (post.service.js)

function dataPorExtenso(data) {
  return new Date(data).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

// Seção "Minhas publicações": lista os posts do usuário logado para editar a legenda ou excluir.
export default function SecaoPublicacoes() {
  const [posts, setPosts] = useState(null);
  const [erro, setErro] = useState("");
  const [editando, setEditando] = useState(null); // { id, legenda } do post em edição
  const [ocupado, setOcupado] = useState(null); // id do post com uma chamada em andamento
  const [mensagem, setMensagem] = useState({ texto: "", erro: false });
  const [paraExcluir, setParaExcluir] = useState(null); // post esperando confirmação na janela

  useEffect(() => {
    listarMeusPosts()
      .then(setPosts)
      .catch((e) => setErro(e.message));
  }, []);

  async function salvar(post) {
    const legenda = editando.legenda.trim();
    if (!legenda && post.imagens.length === 0) {
      setMensagem({ texto: "Escreva uma legenda: este post não tem fotos.", erro: true });
      return;
    }

    setOcupado(post.id);
    try {
      const atualizado = await atualizarPost(post.id, legenda);
      setPosts(posts.map((p) => (p.id === post.id ? atualizado : p)));
      setEditando(null);
      setMensagem({ texto: "Publicação atualizada.", erro: false });
    } catch (e) {
      setMensagem({ texto: e.message, erro: true });
    } finally {
      setOcupado(null);
    }
  }

  async function excluir() {
    const post = paraExcluir;
    setOcupado(post.id);
    try {
      await excluirPost(post.id);
      setPosts(posts.filter((p) => p.id !== post.id));
      if (editando?.id === post.id) setEditando(null);
      setMensagem({ texto: "Publicação excluída.", erro: false });
    } catch (e) {
      setMensagem({ texto: e.message, erro: true });
    } finally {
      setOcupado(null);
      setParaExcluir(null);
    }
  }

  function comecarEdicao(post) {
    setMensagem({ texto: "", erro: false });
    setEditando({ id: post.id, legenda: post.legenda });
  }

  return (
    <>
      <h1>Minhas publicações</h1>
      <p className="config-sub">Edite a legenda ou exclua os posts que você publicou no Feed.</p>

      {posts === null ? (
        <p className="config-sub" role={erro ? "alert" : "status"}>
          {erro || "Carregando suas publicações..."}
        </p>
      ) : posts.length === 0 ? (
        <p className="config-vazio">Você ainda não publicou nada no Feed.</p>
      ) : (
        <>
          <div className="config-mensagem" role="status">
            {mensagem.texto && <p className={mensagem.erro ? "erro" : ""}>{mensagem.texto}</p>}
          </div>

          <ul className="config-posts">
            {posts.map((post) => {
              const emEdicao = editando?.id === post.id;
              const bloqueado = ocupado === post.id;
              return (
                <li key={post.id} className="config-post">
                  <div className="config-post-topo">
                    <time dateTime={post.criadoEm}>{dataPorExtenso(post.criadoEm)}</time>
                    <span className="config-post-numeros">
                      <span aria-label={`${post.curtidas} curtidas`}><TbHeart aria-hidden="true" />{post.curtidas}</span>
                      <span aria-label={`${post.comentarios} comentários`}><TbMessageCircle aria-hidden="true" />{post.comentarios}</span>
                    </span>
                  </div>

                  {emEdicao ? (
                    <div className="config-campo">
                      <label htmlFor={`legenda-${post.id}`}>Legenda</label>
                      <textarea
                        id={`legenda-${post.id}`}
                        rows={4}
                        maxLength={TAMANHO_MAXIMO_DA_LEGENDA}
                        value={editando.legenda}
                        onChange={(e) => setEditando({ ...editando, legenda: e.target.value })}
                        autoFocus
                      />
                    </div>
                  ) : (
                    post.legenda && <p className="config-post-legenda">{post.legenda}</p>
                  )}

                  {post.imagens.length > 0 && (
                    <div className="config-post-fotos">
                      {post.imagens.map((imagem, i) => (
                        <img key={imagem} src={enderecoDaImagem(imagem)} alt={`Foto ${i + 1} de ${post.imagens.length}`} loading="lazy" />
                      ))}
                    </div>
                  )}

                  <div className="config-botoes">
                    {emEdicao ? (
                      <>
                        <button className="config-btn config-btn-primario" type="button"
                          onClick={() => salvar(post)} disabled={bloqueado}>
                          {bloqueado ? "Salvando..." : "Salvar"}
                        </button>
                        <button className="config-btn config-btn-contorno" type="button"
                          onClick={() => setEditando(null)} disabled={bloqueado}>
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="config-btn config-btn-contorno config-btn-icone" type="button"
                          onClick={() => comecarEdicao(post)} disabled={bloqueado}>
                          <TbPencil aria-hidden="true" /> Editar
                        </button>
                        <button className="config-btn config-btn-perigo config-btn-icone" type="button"
                          onClick={() => setParaExcluir(post)} disabled={bloqueado}>
                          <TbTrash aria-hidden="true" /> Excluir
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {paraExcluir && (
        <JanelaConfirmacao
          titulo="Excluir publicação?"
          texto="As fotos, curtidas e comentários dela também serão removidos. Essa ação não pode ser desfeita."
          rotuloConfirmar="Excluir"
          rotuloOcupado="Excluindo..."
          perigo
          ocupado={ocupado === paraExcluir.id}
          aoConfirmar={excluir}
          aoCancelar={() => setParaExcluir(null)}
        />
      )}
    </>
  );
}
