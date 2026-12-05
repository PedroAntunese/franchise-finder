import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { TbUserCog, TbArticle, TbLock, TbBellCog, TbAdjustments, TbHelpCircle, TbLogout } from "react-icons/tb";
import AppHeader from "../AppHeader";
import { obterUsuario, encerrarSessao } from "../../services/api";
import { buscarMinhaConta } from "../../services/usuarios";
import SecaoConta from "./SecaoConta";
import SecaoPublicacoes from "./SecaoPublicacoes";
import SecaoDadosInvestidor from "./SecaoDadosInvestidor";
import useDadosPendentes from "../../hooks/useDadosPendentes";
import { TIPOS_EMPRESA } from "../../utils/usuario";
import "./Configuracoes.css";

// Seções do menu lateral. "Conta", "Minhas publicações" e, para o franqueador, "Dados do investidor"
// estão prontas; as outras mostram "em construção".
// "tipos": a seção só aparece para esses tipos de usuário. O investidor não publica no Feed e
// não tem dados para investidores.
const SECOES = [
  { id: "conta", rotulo: "Conta", icone: TbUserCog },
  { id: "publicacoes", rotulo: "Minhas publicações", icone: TbArticle, tipos: TIPOS_EMPRESA },
  { id: "privacidade", rotulo: "Privacidade", icone: TbLock },
  { id: "notificacoes", rotulo: "Notificações", icone: TbBellCog },
  { id: "dados", rotulo: "Dados do investidor", icone: TbAdjustments, tipos: TIPOS_EMPRESA },
  { id: "ajuda", rotulo: "Ajuda", icone: TbHelpCircle },
];

export default function Configuracoes() {
  const navigate = useNavigate();
  const tipo = obterUsuario()?.tipo;
  const dadosPendentes = useDadosPendentes();
  const secoes = SECOES.filter((s) => !s.tipos || s.tipos.includes(tipo));
  const [secao, setSecao] = useState("conta");
  const atual = secoes.find((s) => s.id === secao);
  const [conta, setConta] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    buscarMinhaConta()
      .then(setConta)
      .catch((e) => setErro(e.message));
  }, []);

  // replace: o "voltar" do navegador não reabre as Configurações depois de sair.
  function sair() {
    encerrarSessao();
    navigate("/", { replace: true });
  }

  return (
    <div className="fq-page config-pagina">
      <AppHeader ativo="eu" />

      <div className="config-corpo">
        <nav className="config-menu" aria-label="Configurações">
          {secoes.map(({ id, rotulo, icone: Icone }) => (
            <button
              key={id}
              type="button"
              className={`config-menu-item${secao === id ? " ativo" : ""}`}
              aria-current={secao === id ? "page" : undefined}
              onClick={() => setSecao(id)}
            >
              <Icone aria-hidden="true" />
              {rotulo}
              {id === "dados" && dadosPendentes && (
                <span className="config-pendente" role="img" aria-label="Dados pendentes">!</span>
              )}
            </button>
          ))}

          <button type="button" className="config-menu-item config-menu-sair" onClick={sair}>
            <TbLogout aria-hidden="true" />
            Sair
          </button>
        </nav>

        <main className="config-card">
          {secao === "publicacoes" ? (
            <SecaoPublicacoes />
          ) : secao === "dados" && tipo === "franqueador" ? (
            <SecaoDadosInvestidor />
          ) : secao !== "conta" ? (
            <>
              <h1>{atual.rotulo}</h1>
              <p className="config-sub">Esta seção ainda está em construção.</p>
            </>
          ) : conta ? (
            <SecaoConta conta={conta} aoSalvar={setConta} />
          ) : (
            <p className="config-sub" role={erro ? "alert" : "status"}>
              {erro || "Carregando seus dados..."}
            </p>
          )}
        </main>
      </div>
    </div>
  );
}
