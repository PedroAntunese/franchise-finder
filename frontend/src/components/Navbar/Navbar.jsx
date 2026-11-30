import { Link } from "react-router-dom";
import { TbHome, TbUsers, TbBuildingStore, TbMessage, TbBell, TbSearch } from "react-icons/tb";
import "./Navbar.css";

// "Matheus Prado" -> "MP" (avatar quando o usuário não tem foto)
function iniciais(nome = "") {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return "?";
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (partes[0][0] + ultima).toUpperCase();
}

// Itens da barra. "rota" = tela que já existe; sem "rota" o item aparece, mas ainda não leva a lugar nenhum.
// Quando criar a tela, é só adicionar a rota aqui.
const ITENS = [
  { id: "inicio", rotulo: "Início", icone: TbHome, rota: "/feed" },
  { id: "rede", rotulo: "Rede", icone: TbUsers },
  { id: "franquias", rotulo: "Franquias", icone: TbBuildingStore },
  { id: "mensagens", rotulo: "Mensagens", icone: TbMessage },
  { id: "avisos", rotulo: "Avisos", icone: TbBell },
];

// Barra de navegação das telas de dentro do site (depois do login).
//   ativo: id do item que está aberto ("inicio", "rede"... ou "eu")
//   usuario: { nome, avisos }  -> nome vira as iniciais do avatar; avisos é o contador do sino
export default function Navbar({ ativo, usuario = {} }) {
  return (
    <header className="navbar">
      <Link className="navbar-logo" to="/feed" aria-label="Franchise Finder - início">
        <svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="#fff" />
          <path d="M20 2 L24 16 L20 20 L16 16 Z" fill="#6db6ff" />
        </svg>
        <span>Franchise<span className="navbar-logo-azul">Finder</span></span>
      </Link>

      <label className="navbar-busca">
        <TbSearch aria-hidden="true" />
        <input type="search" placeholder="Buscar marcas" aria-label="Buscar marcas" />
      </label>

      <nav className="navbar-itens" aria-label="Principal">
        {ITENS.map(({ id, rotulo, icone: Icone, rota }) => {
          const classe = `navbar-item${ativo === id ? " ativo" : ""}`;
          const conteudo = (
            <>
              <Icone aria-hidden="true" />
              {rotulo}
              {id === "avisos" && (usuario?.avisos ?? 0) > 0 && (
                <span className="navbar-contador">{usuario.avisos}</span>
              )}
            </>
          );
          return rota ? (
            <Link key={id} className={classe} to={rota} aria-current={ativo === id ? "page" : undefined}>
              {conteudo}
            </Link>
          ) : (
            <button key={id} className={classe} type="button" title="Em construção">
              {conteudo}
            </button>
          );
        })}
      </nav>

      <span className="navbar-divisor" aria-hidden="true" />

      <Link className={`navbar-eu${ativo === "eu" ? " ativo" : ""}`} to="/configuracoes"
        aria-current={ativo === "eu" ? "page" : undefined}>
        <span className="navbar-avatar">{iniciais(usuario?.nome)}</span>
        <span>Eu</span>
      </Link>
    </header>
  );
}