import { useState } from "react";
import { TbUserCog, TbLock, TbBellCog, TbAdjustments, TbHelpCircle } from "react-icons/tb";
import AppHeader from "../AppHeader";
import { obterUsuario } from "../../services/api";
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
  // A sessão ainda não guarda telefone; o campo começa vazio até o backend devolvê-lo.
  const usuario = { telefone: "", ...obterUsuario() };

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
          {secao === "conta" ? (
            <SecaoConta usuario={usuario} />
          ) : (
            <>
              <h1>{atual.rotulo}</h1>
              <p className="config-sub">Esta seção ainda está em construção.</p>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
