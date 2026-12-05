import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import Icone from "./Icone";
import DetalhesFranquia from "./DetalhesFranquia";
import { obterUsuario } from "../services/api";
import { iniciais } from "../utils/usuario";
import useListaSalva from "../hooks/useListaSalva";
import useFranquias from "../hooks/useFranquias";
import useDadosPendentes from "../hooks/useDadosPendentes";
import { AVISOS, LIDOS_INICIAIS, LISTA_LIDOS } from "../data/avisos";
import { ICONE_SEGMENTO } from "../data/franquias";
import logoMarca from "./Assets/logo-ff.png";
import "../styles/AppHeader.css";

// O mesmo menu para todos os perfis.
const MENU = [
  { id: "inicio", rotulo: "Início", rota: "/feed" },
  { id: "franquias", rotulo: "Franquias", rota: "/franquias" },
  { id: "salvas", rotulo: "Salvas", rota: "/salvas", icone: "salvar" },
  { id: "mensagens", rotulo: "Mensagens", rota: "/mensagens" },
  { id: "avisos", rotulo: "Notificações", rota: "/avisos" },
];

const MAX_RESULTADOS = 6;

// Compara sem acento e sem maiúsculas: "cafe" encontra "Café Delícia".
function normalizar(texto) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export default function AppHeader({ ativo, children }) {
  const usuario = obterUsuario();
  const lidos = useListaSalva(LISTA_LIDOS, LIDOS_INICIAIS);
  const badges = { avisos: AVISOS.filter((a) => !lidos.tem(a.id)).length };
  const dadosPendentes = useDadosPendentes();

  // A busca não sai da tela atual: os resultados aparecem numa lista logo abaixo do campo
  // e a franquia escolhida abre numa janela por cima da página.
  const [busca, setBusca] = useState("");
  const [listaAberta, setListaAberta] = useState(false);
  const [destaque, setDestaque] = useState(0);
  const [franquiaAberta, setFranquiaAberta] = useState(null);
  const fecharDetalhes = useCallback(() => setFranquiaAberta(null), []);

  const { franquias } = useFranquias();
  const termo = normalizar(busca.trim());
  const resultados = termo
    ? franquias.filter((f) => normalizar(`${f.nome} ${f.segmento} ${f.cidade}`).includes(termo)).slice(0, MAX_RESULTADOS)
    : [];
  const mostrarLista = listaAberta && termo !== "";

  function digitar(texto) {
    setBusca(texto);
    setDestaque(0);
    setListaAberta(true);
  }

  function abrir(franquia) {
    setFranquiaAberta(franquia);
    setBusca("");
    setListaAberta(false);
  }

  function teclado(evento) {
    if (evento.key === "Escape") {
      setListaAberta(false);
      return;
    }
    if (!mostrarLista || resultados.length === 0) return;
    if (evento.key === "ArrowDown") {
      evento.preventDefault();
      setDestaque((d) => (d + 1) % resultados.length);
    } else if (evento.key === "ArrowUp") {
      evento.preventDefault();
      setDestaque((d) => (d - 1 + resultados.length) % resultados.length);
    } else if (evento.key === "Enter") {
      evento.preventDefault();
      abrir(resultados[destaque]);
    }
  }

  // Só a barra fica presa no topo ao rolar; o conteúdo extra (boas-vindas do Feed) rola junto com a página.
  return (
    <>
      <header className="fq-header">
        <div className="fq-header-inner">
          <Link to="/feed" className="fq-logo">
            <img className="fq-logo-img" src={logoMarca} alt="" />
            <span className="fq-logo-texto">
              Franchise<em>Finder</em>
            </span>
          </Link>

          <div className="fq-busca">
            <label className="fq-search">
              <Icone nome="busca" tamanho={16} />
              <input
                type="search"
                placeholder="Buscar marcas"
                aria-label="Buscar marcas"
                role="combobox"
                aria-expanded={mostrarLista}
                aria-controls="fq-busca-resultados"
                aria-autocomplete="list"
                aria-activedescendant={mostrarLista && resultados.length > 0 ? `fq-busca-${resultados[destaque].id}` : undefined}
                value={busca}
                onChange={(e) => digitar(e.target.value)}
                onFocus={() => setListaAberta(true)}
                onBlur={() => setListaAberta(false)}
                onKeyDown={teclado}
              />
            </label>

            {mostrarLista && (
              <ul id="fq-busca-resultados" className="fq-busca-resultados" role="listbox" aria-label="Resultados da busca">
                {resultados.length === 0 ? (
                  <li className="fq-busca-vazio">Nenhuma franquia encontrada para "{busca.trim()}".</li>
                ) : (
                  resultados.map((f, i) => (
                    <li
                      key={f.id}
                      id={`fq-busca-${f.id}`}
                      role="option"
                      aria-selected={i === destaque}
                      className={i === destaque ? "destaque" : ""}
                      // mousedown sem preventDefault tiraria o foco do campo e fecharia a lista antes do clique.
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setDestaque(i)}
                      onClick={() => abrir(f)}
                    >
                      <span className="fq-busca-icone" style={{ background: f.cor }}>
                        <Icone nome={ICONE_SEGMENTO[f.segmento]} tamanho={16} />
                      </span>
                      <span className="fq-busca-texto">
                        <strong>{f.nome}</strong>
                        <small>
                          {f.segmento} · {f.cidade}
                        </small>
                      </span>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>

          {/* No celular o "Eu" sobe para o topo e o menu vira a barra fixa embaixo, como nos apps de rede social. */}
          <Link to="/perfil" className="fq-eu-topo"
            aria-label={dadosPendentes ? "Meu perfil: preencha os dados do investidor" : "Meu perfil"}>
            <span className="fq-avatar-mini">{usuario ? iniciais(usuario.nome) : ""}</span>
            {dadosPendentes && <span className="fq-pendencia" aria-hidden="true">!</span>}
          </Link>

          <nav className="fq-nav">
            {MENU.map((item) => (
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

            <Link to="/perfil" className={`fq-nav-item fq-nav-eu${ativo === "eu" ? " ativo" : ""}`}>
              <span className="fq-nav-icon">
                <span className="fq-avatar-mini">{usuario ? iniciais(usuario.nome) : ""}</span>
                {dadosPendentes && (
                  <span className="fq-pendencia" role="img" aria-label="Preencha os dados do investidor">!</span>
                )}
              </span>
              Eu
            </Link>
          </nav>
        </div>
      </header>

      {franquiaAberta && <DetalhesFranquia franquia={franquiaAberta} aoFechar={fecharDetalhes} />}

      {children && (
        <div className="fq-header-extra">
          <div className="fq-header-extra-inner">{children}</div>
        </div>
      )}
    </>
  );
}
