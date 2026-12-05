import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import DocumentoLegal from "../components/DocumentoLegal";
import { DOCUMENTOS_LEGAIS } from "../data/documentosLegais";
import { obterToken } from "../services/api";

// Páginas públicas /termos e /privacidade, para quem quiser ler fora do cadastro (ex.: link do Feed).
export default function PaginaLegal({ documento: id }) {
  const navigate = useNavigate();
  const documento = DOCUMENTOS_LEGAIS[id];
  const outro = id === "termos" ? DOCUMENTOS_LEGAIS.privacidade : DOCUMENTOS_LEGAIS.termos;
  const inicio = obterToken() ? "/feed" : "/";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <div className="pagina-legal">
      <div className="pagina-legal-cartao">
        <nav className="pagina-legal-topo">
          <a href={inicio} onClick={(e) => {
            e.preventDefault();
            // Aberta direto numa aba nova não há para onde voltar.
            if (window.history.length > 1) navigate(-1);
            else navigate(inicio);
          }}>← Voltar</a>
          <Link to={inicio}>Ir para o início</Link>
          <Link to={`/${outro.id}`}>{outro.titulo}</Link>
        </nav>
        <DocumentoLegal documento={documento} />
      </div>
    </div>
  );
}
