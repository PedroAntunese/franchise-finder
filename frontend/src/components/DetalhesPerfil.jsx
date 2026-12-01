import { useEffect, useRef, useState } from "react";
import { buscarPerfil } from "../services/usuarios";
import { iniciais, rotuloTipo } from "../utils/usuario";
import "../styles/DetalhesFranquia.css";
import "../styles/DetalhesPerfil.css";

// Janela com o perfil de quem publicou, aberta ao clicar no nome ou na foto do autor de um post.
// Usa a mesma janela da DetalhesFranquia: fecha no ×, na tecla Esc ou clicando fora do cartão.
//   autor: { id, nome, tipo } que já vem no post, mostrado enquanto o resto carrega.
export default function DetalhesPerfil({ autor, aoFechar }) {
  const [perfil, setPerfil] = useState(null);
  const [erro, setErro] = useState("");
  const botaoFechar = useRef(null);

  useEffect(() => {
    buscarPerfil(autor.id)
      .then(setPerfil)
      .catch((e) => setErro(e.message));
  }, [autor.id]);

  useEffect(() => {
    function teclado(evento) {
      if (evento.key === "Escape") aoFechar();
    }
    document.addEventListener("keydown", teclado);
    document.body.style.overflow = "hidden"; // a página de trás não rola enquanto a janela está aberta
    botaoFechar.current.focus();

    return () => {
      document.removeEventListener("keydown", teclado);
      document.body.style.overflow = "";
    };
  }, [aoFechar]);

  const dados = perfil
    ? [
        ["Perfil", rotuloTipo(perfil.tipo)],
        perfil.unidade && ["Unidade", perfil.unidade],
        perfil.cidade && ["Cidade", perfil.cidade],
        ["Publicações", perfil.publicacoes],
        ["No Franchise Finder desde", new Date(perfil.membroDesde).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })],
      ].filter(Boolean)
    : [];

  return (
    <div className="df-fundo" onClick={aoFechar}>
      <div
        className="df-janela"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dp-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="df-capa dp-capa">
          <button ref={botaoFechar} type="button" className="df-fechar" aria-label="Fechar" onClick={aoFechar}>
            ×
          </button>
        </div>

        <div className="df-corpo">
          <span className="dp-avatar" aria-hidden="true">{iniciais(autor.nome)}</span>
          <h2 id="dp-titulo" className="dp-nome">{autor.nome}</h2>
          <span className="fq-tag">{rotuloTipo(autor.tipo)}</span>

          {!perfil && (
            <p className="dp-aviso" role={erro ? "alert" : "status"}>
              {erro || "Carregando perfil..."}
            </p>
          )}

          {perfil && (
            <dl className="df-dados">
              {dados.map(([rotulo, valor]) => (
                <div key={rotulo}>
                  <dt>{rotulo}</dt>
                  <dd>{valor}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </div>
  );
}
