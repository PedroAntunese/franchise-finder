import { useState } from "react";

// dica: regra do campo mostrada abaixo dele enquanto não há erro (ex.: tamanho mínimo da senha).
export default function CampoTexto({ id, label, erro, dica, senha = false, type = "text", ...resto }) {
  const [visivel, setVisivel] = useState(false);
  const descricao = erro ? `${id}-erro` : dica ? `${id}-dica` : undefined;
  const input = (
    <input
      id={id}
      name={id}
      type={senha && !visivel ? "password" : type}
      aria-invalid={!!erro}
      aria-describedby={descricao}
      {...resto}
    />
  );

  return (
    <div className={`campo${erro ? " invalido" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {senha ? (
        <div className="senha">
          {input}
          <button type="button" onClick={() => setVisivel((v) => !v)}>
            {visivel ? "Ocultar" : "Mostrar"}
          </button>
        </div>
      ) : (
        input
      )}
      {erro ? (
        <div className="erro" id={`${id}-erro`}>{erro}</div>
      ) : (
        dica && <div className="dica" id={`${id}-dica`}>{dica}</div>
      )}
    </div>
  );
}
