import { useEffect, useState } from "react";
import { TbUserCog, TbLock, TbBellCog, TbAdjustments, TbHelpCircle } from "react-icons/tb";
import AppHeader from "../AppHeader";
import { buscarMinhaConta } from "../../services/usuarios";
import SecaoConta from "./SecaoConta";
import "./Configuracoes.css";

// Seções do menu lateral. Só "Conta" está pronta; as outras mostram "em construção".
const SECOES = [
  { id: "conta", rotulo: "Conta", icone: TbUserCog },
  { id: "privacidade", rotulo: "Privacidade", icone: TbLock },
  { id: "notificacoes", rotulo: "Notificações", icone: TbBellCog },
  { id: "dados", rotulo: "Dados do investidor", icone: TbAdjustments },
  { id: "ajuda", rotulo: "Ajuda", icone: TbHelpCircle },
];

export default function Configuracoes() {
  const [secao, setSecao] = useState("conta");
  const atual = SECOES.find((s) => s.id === secao);
  const [conta, setConta] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    buscarMinhaConta()
      .then(setConta)
      .catch((e) => setErro(e.message));
  }, []);

  return (
    <div className="fq-page config-pagina">
      <AppHeader ativo="eu" />

      <div className="config-corpo">
        <nav className="config-menu" aria-label="Configurações">
          {SECOES.map(({ id, rotulo, icone: Icone }) => (
            <button
              key={id}
              type="button"
              className={`config-menu-item${secao === id ? " ativo" : ""}`}
              aria-current={secao === id ? "page" : undefined}
              onClick={() => setSecao(id)}
            >
              <Icone aria-hidden="true" />
              {rotulo}
            </button>
          ))}
        </nav>

        <main className="config-card">
          {secao !== "conta" ? (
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
