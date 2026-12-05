import { useEffect, useRef, useState } from "react";
import DocumentoLegal from "./DocumentoLegal";
import { DOCUMENTOS_LEGAIS } from "../data/documentosLegais";

// Checkbox de aceite do cadastro. Os links abrem o texto numa janela, sem sair do formulário
// e sem perder o que já foi digitado.
export default function AceiteTermos({ marcado, onChange, erro }) {
  const [aberto, setAberto] = useState(null); // "termos" | "privacidade" | null
  const origem = useRef(null);

  function abrir(e, id) {
    // O link fica dentro do <label>: sem isso o clique também marcaria o checkbox.
    e.preventDefault();
    origem.current = e.currentTarget;
    setAberto(id);
  }

  function fechar() {
    setAberto(null);
    origem.current?.focus();
  }

  return (
    <>
      <label className="check">
        <input type="checkbox" name="termos" checked={marcado} onChange={onChange}
          aria-invalid={!!erro} aria-describedby={erro ? "termos-erro" : undefined} />
        <span>
          Li e aceito os{" "}
          <button type="button" className="link-termos" onClick={(e) => abrir(e, "termos")}>termos de uso</button>
          {" "}e a{" "}
          <button type="button" className="link-termos" onClick={(e) => abrir(e, "privacidade")}>política de privacidade</button>.
        </span>
      </label>
      {erro && <div className="erro erro-termos" id="termos-erro">{erro}</div>}

      {aberto && <JanelaDocumento documento={DOCUMENTOS_LEGAIS[aberto]} aoFechar={fechar} />}
    </>
  );
}

function JanelaDocumento({ documento, aoFechar }) {
  const titulo = useRef(null);
  const fecharAtual = useRef(aoFechar);
  fecharAtual.current = aoFechar;

  useEffect(() => {
    function teclado(evento) {
      if (evento.key === "Escape") fecharAtual.current();
    }
    document.addEventListener("keydown", teclado);
    document.body.style.overflow = "hidden";
    titulo.current.focus();
    return () => {
      document.removeEventListener("keydown", teclado);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div className="dl-fundo" onClick={aoFechar}>
      <div className="dl-janela" role="dialog" aria-modal="true" aria-labelledby="dl-titulo"
        onClick={(e) => e.stopPropagation()}>
        <div className="dl-conteudo">
          <DocumentoLegal documento={documento} idTitulo="dl-titulo" refTitulo={titulo} />
        </div>
        <div className="dl-botoes">
          <button type="button" className="dl-fechar" onClick={aoFechar}>Fechar</button>
        </div>
      </div>
    </div>
  );
}
