import { useState } from "react";

// Campo de formulário desta tela: label + input + erro.
//   senha: true -> botão "Mostrar/Ocultar"
//   acao        -> botão próprio dentro do campo: { rotulo: "Alterar", aoClicar: () => ... }
export default function CampoConta({ id, label, erro, senha = false, acao, type = "text", ...resto }) {
  const [visivel, setVisivel] = useState(false);

  const input = (
    <input
      id={id}
      name={id}
      type={senha && !visivel ? "password" : type}
      aria-invalid={!!erro}
      {...resto}
    />
  );

  const botao = senha
    ? { rotulo: visivel ? "Ocultar" : "Mostrar", aoClicar: () => setVisivel((v) => !v) }
    : acao;

  return (
    <div className={`config-campo${erro ? " invalido" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {botao ? (
        <div className="config-campo-acao">
          {input}
          <button type="button" onClick={botao.aoClicar}>{botao.rotulo}</button>
        </div>
      ) : (
        input
      )}
      {erro && <div className="config-campo-erro">{erro}</div>}
    </div>
  );
}
