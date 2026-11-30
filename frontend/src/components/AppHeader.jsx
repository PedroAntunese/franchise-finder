import { Link } from "react-router-dom";
import Icone from "./Icone";
import { obterUsuario } from "../services/api";
import { iniciais } from "../utils/usuario";
import useListaSalva from "../hooks/useListaSalva";
import { AVISOS, LIDOS_INICIAIS, LISTA_LIDOS } from "../data/avisos";
import "../styles/AppHeader.css";

// "so" limita o item a alguns perfis: investidor não tem rede, só marcas salvas.
const MENU = [
  { id: "inicio", rotulo: "Início", rota: "/feed" },
  { id: "rede", rotulo: "Rede", rota: "/rede", so: ["franqueador", "franqueado"] },
  { id: "franquias", rotulo: "Franquias", rota: "/franquias" },
  { id: "salvas", rotulo: "Salvas", rota: "/salvas", icone: "salvar", so: ["investidor"] },
  { id: "mensagens", rotulo: "Mensagens", rota: "/mensagens" },
  { id: "avisos", rotulo: "Avisos", rota: "/avisos" },
];

export default function AppHeader({ ativo, children }) {
  const usuario = obterUsuario();
  const menu = MENU.filter((item) => !item.so || item.so.includes(usuario?.tipo));
  const lidos = useListaSalva(LISTA_LIDOS, LIDOS_INICIAIS);
  const badges = { avisos: AVISOS.filter((a) => !lidos.tem(a.id)).length };

  // Só a barra fica presa no topo ao rolar; o conteúdo extra (boas-vindas do Feed) rola junto com a página.
  return (
    <>
      <header className="fq-header">
        <div className="fq-header-inner">
          <Link to="/feed" className="fq-logo">
            <span className="fq-logo-star" aria-hidden="true">✦</span>
            <span className="fq-logo-texto">
              Franchise<em>Finder</em>
            </span>
          </Link>

          <label className="fq-search">
            <Icone nome="busca" tamanho={16} />
            <input type="search" placeholder="Buscar marcas" aria-label="Buscar marcas" />
          </label>

          {/* No celular o "Eu" sobe para o topo e o menu vira a barra fixa embaixo, como nos apps de rede social. */}
          <Link to="/perfil" className="fq-eu-topo" aria-label="Meu perfil">
            <span className="fq-avatar-mini">{usuario ? iniciais(usuario.nome) : ""}</span>
          </Link>

          <nav className="fq-nav">
            {menu.map((item) => (
              <Link
                key={item.id}
                to={item.rota}
                className={`fq-nav-item${ativo === item.id ? " ativo" : ""}`}
              >
                <span className="fq-nav-icon">
                  <Icone nome={item.icone || item.id} />
                  {badges[item.id] > 0 && (
                    <span className="fq-badge" aria-label={`${badges[item.id]} não lidos`}>
                      {badges[item.id]}
                    </span>
                  )}
                </span>
                {item.rotulo}
              </Link>
            ))}

            <span className="fq-nav-divider" aria-hidden="true" />

            <Link to="/perfil" className="fq-nav-item fq-nav-eu">
              <span className="fq-avatar-mini">{usuario ? iniciais(usuario.nome) : ""}</span>
              Eu
            </Link>
          </nav>
        </div>
      </header>

      {children && (
        <div className="fq-header-extra">
          <div className="fq-header-extra-inner">{children}</div>
        </div>
      )}
    </>
  );
}
