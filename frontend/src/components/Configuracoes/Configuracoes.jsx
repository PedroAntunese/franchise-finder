import { useState } from "react";
import { TbUserCog, TbLock, TbBellCog, TbAdjustments, TbHelpCircle } from "react-icons/tb";
import Navbar from "../../components/Navbar/Navbar";
import SecaoConta from "./SecaoConta";
import "./Configuracoes.css";

// Usuário de exemplo. Quando houver login de verdade, estes dados virão do backend.
const USUARIO_EXEMPLO = {
  nome: "Matheus Prado",
  email: "matheus@email.com",
  telefone: "(15) 99999-0000",
  avisos: 3,
};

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

  return (
    <div className="config-pagina">
      <Navbar ativo="eu" usuario={USUARIO_EXEMPLO} />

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
            <SecaoConta usuario={USUARIO_EXEMPLO} />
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
