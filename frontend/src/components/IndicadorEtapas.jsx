import "../styles/IndicadorEtapas.css";

const NOME_DO_ESTADO = { pendente: "pendente", atual: "atual", concluida: "concluída" };

// etapas = [{ titulo, estado: "pendente" | "atual" | "concluida" }]. Só a concluída é clicável:
// a pendente ainda não pode ser aberta e a atual já está na tela.
export default function IndicadorEtapas({ etapas, onSelecionar }) {
  return (
    <nav aria-label="Etapas do cadastro">
      <ol className="etapas">
        {etapas.map(({ titulo, estado }, i) => (
          <li key={titulo} className={estado}>
            <button
              type="button"
              className={`etapa-esfera ${estado}`}
              aria-label={`Etapa ${i + 1} - ${titulo}, ${NOME_DO_ESTADO[estado]}`}
              aria-current={estado === "atual" ? "step" : undefined}
              disabled={estado !== "concluida"}
              onClick={() => onSelecionar(i)}
            >
              {i + 1}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
