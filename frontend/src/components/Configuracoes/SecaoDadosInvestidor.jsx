import { useEffect, useRef, useState } from "react";
import CampoConta from "./CampoConta";
import { buscarDadosInvestidor, salvarDadosInvestidor } from "../../services/investidor";
import { enderecoDaImagem } from "../../services/posts";
import { reduzirImagem } from "../../utils/imagem";
import { atualizarDadosPendentes } from "../../hooks/useDadosPendentes";

const MAXIMO_DE_FOTOS = 5; // o mesmo limite do backend (franquia.service.js) e dos posts

// obrigatorio: sem esses campos e sem foto o franqueador continua vendo o "!". Salvar pela metade é permitido.
const GRUPOS = [
  {
    titulo: "Investimento",
    campos: [
      { id: "investimentoMinimo", rotulo: "Investimento mínimo (R$)", obrigatorio: true },
      { id: "investimentoMaximo", rotulo: "Investimento máximo (R$)", obrigatorio: true },
      { id: "taxaFranquia", rotulo: "Taxa de franquia (R$)", obrigatorio: true },
      { id: "royalties", rotulo: "Royalties (% do faturamento)", obrigatorio: true, limite: 100 },
      { id: "taxaMarketing", rotulo: "Taxa de marketing (% do faturamento)", limite: 100 },
      { id: "capitalGiro", rotulo: "Capital de giro (R$)" },
      { id: "custoInstalacao", rotulo: "Custo de instalação e reforma (R$)" },
    ],
  },
  {
    titulo: "Retorno financeiro",
    campos: [
      { id: "faturamentoMedio", rotulo: "Faturamento médio mensal por unidade (R$)", obrigatorio: true },
      { id: "paybackMeses", rotulo: "Prazo de retorno (meses)", obrigatorio: true, inteiro: true },
      { id: "margemLucro", rotulo: "Margem de lucro (%)", limite: 100 },
      { id: "ticketMedio", rotulo: "Ticket médio (R$)" },
    ],
  },
  {
    titulo: "Rede",
    campos: [
      { id: "unidadesProprias", rotulo: "Unidades próprias", obrigatorio: true, inteiro: true },
      { id: "unidadesFranqueadas", rotulo: "Unidades franqueadas", obrigatorio: true, inteiro: true },
      { id: "anoFundacao", rotulo: "Ano de fundação", inteiro: true },
    ],
  },
  {
    titulo: "Sobre a franquia",
    campos: [
      { id: "areaMinima", rotulo: "Área mínima do ponto (m²)", inteiro: true },
      { id: "prazoContrato", rotulo: "Prazo do contrato (anos)", inteiro: true },
      { id: "perfilFranqueado", rotulo: "Perfil de franqueado desejado", texto: true, maximo: 500 },
      { id: "suporte", rotulo: "Suporte e treinamento oferecidos", texto: true, maximo: 1000 },
    ],
  },
];

const CAMPOS = GRUPOS.flatMap((g) => g.campos);
const ROTULOS = Object.fromEntries(CAMPOS.map((c) => [c.id, c.rotulo.replace(/ \(.*\)$/, "")]));

// A API devolve número ou null; o formulário trabalha com texto.
function valoresDoFormulario(dados) {
  return Object.fromEntries(CAMPOS.map((c) => [c.id, String(dados[c.id] ?? "")]));
}

// Seção "Dados do investidor": os números e as fotos que os investidores veem na franquia.
export default function SecaoDadosInvestidor() {
  const [dados, setDados] = useState(null); // o que está gravado
  const [valores, setValores] = useState({});
  const [fotos, setFotos] = useState([]); // endereços já salvos ("/franquias/fotos/7") e data URLs novas
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState({ texto: "", erro: false });
  const [enviando, setEnviando] = useState(false);
  const campoArquivo = useRef(null);

  function aplicar(resposta) {
    setDados(resposta);
    setValores(valoresDoFormulario(resposta));
    setFotos(resposta.fotos);
  }

  useEffect(() => {
    buscarDadosInvestidor()
      .then(aplicar)
      .catch((e) => setMensagem({ texto: e.message, erro: true }));
  }, []);

  function mudar(e) {
    const { name, value } = e.target;
    setMensagem({ texto: "", erro: false });
    setErros({ ...erros, [name]: undefined });
    setValores({ ...valores, [name]: value });
  }

  async function escolherFotos(evento) {
    const arquivos = Array.from(evento.target.files);
    evento.target.value = ""; // permite escolher o mesmo arquivo de novo depois de removê-lo
    setMensagem({ texto: "", erro: false });

    const vagas = MAXIMO_DE_FOTOS - fotos.length;
    if (arquivos.length > vagas) {
      setMensagem({ texto: `Você pode colocar até ${MAXIMO_DE_FOTOS} fotos.`, erro: true });
    }

    try {
      const novas = await Promise.all(arquivos.slice(0, vagas).map(reduzirImagem));
      setFotos((atuais) => [...atuais, ...novas]);
    } catch (e) {
      setMensagem({ texto: e.message, erro: true });
    }
  }

  function removerFoto(posicao) {
    setFotos(fotos.filter((_, i) => i !== posicao));
  }

  function validar() {
    const novos = {};
    for (const campo of CAMPOS) {
      const texto = valores[campo.id].trim();
      if (!texto || campo.texto) continue;
      const numero = Number(texto);
      if (!Number.isFinite(numero) || numero < 0) novos[campo.id] = "Digite um número válido.";
      else if (campo.inteiro && !Number.isInteger(numero)) novos[campo.id] = "Use um número inteiro.";
      else if (campo.limite && numero > campo.limite) novos[campo.id] = `No máximo ${campo.limite}.`;
    }
    const { investimentoMinimo: minimo, investimentoMaximo: maximo } = valores;
    if (!novos.investimentoMinimo && minimo && maximo && Number(minimo) > Number(maximo)) {
      novos.investimentoMinimo = "Maior que o investimento máximo.";
    }
    return novos;
  }

  async function salvar(ev) {
    ev.preventDefault();
    const novos = validar();
    setErros(novos);
    if (Object.keys(novos).length) return;

    setEnviando(true);
    try {
      const gravados = await salvarDadosInvestidor({ ...valores, fotos });
      aplicar(gravados);
      atualizarDadosPendentes(gravados.completo);
      setMensagem({ texto: "Dados salvos.", erro: false });
    } catch (e) {
      // O backend diz qual campo errou; sem campo, a mensagem vai para o rodapé do formulário.
      if (e.campo && valores[e.campo] !== undefined) setErros({ [e.campo]: e.message });
      else setMensagem({ texto: e.message, erro: true });
    } finally {
      setEnviando(false);
    }
  }

  function cancelar() {
    aplicar(dados);
    setErros({});
    setMensagem({ texto: "", erro: false });
  }

  if (!dados) {
    return (
      <>
        <h1>Dados do investidor</h1>
        <p className="config-sub" role={mensagem.erro ? "alert" : "status"}>
          {mensagem.texto || "Carregando seus dados..."}
        </p>
      </>
    );
  }

  const faltando = dados.faltando.map((id) => (id === "fotos" ? "Fotos" : ROTULOS[id]));

  return (
    <>
      <h1>Dados do investidor</h1>
      <p className="config-sub">
        Informações financeiras e fotos da sua franquia, mostradas aos possíveis investidores. Campos com * são obrigatórios.
      </p>

      {!dados.completo && (
        <div className="config-aviso" role="status">
          <span className="config-pendente" aria-hidden="true">!</span>
          <p>Faltam: {faltando.join(", ")}.</p>
        </div>
      )}

      <form className="config-form" onSubmit={salvar} noValidate>
        {GRUPOS.map((grupo) => (
          <fieldset key={grupo.titulo} className="config-grupo">
            <legend>{grupo.titulo}</legend>
            <div className="config-grade">
              {grupo.campos.map((campo) =>
                campo.texto ? (
                  <div key={campo.id} className="config-campo config-campo-largo">
                    <label htmlFor={campo.id}>{campo.rotulo}</label>
                    <textarea id={campo.id} name={campo.id} rows={3} maxLength={campo.maximo}
                      value={valores[campo.id]} onChange={mudar} />
                  </div>
                ) : (
                  <CampoConta key={campo.id} id={campo.id} type="number" min="0"
                    step={campo.inteiro ? "1" : "0.01"} inputMode={campo.inteiro ? "numeric" : "decimal"}
                    label={campo.obrigatorio ? `${campo.rotulo} *` : campo.rotulo}
                    value={valores[campo.id]} onChange={mudar} erro={erros[campo.id]} />
                )
              )}
            </div>
          </fieldset>
        ))}

        <fieldset className="config-grupo">
          <legend>Fotos da franquia *</legend>
          <p className="config-dica">Pelo menos 1 foto, até {MAXIMO_DE_FOTOS}. Fachada, interior ou produtos.</p>

          {fotos.length > 0 && (
            <ul className="config-fotos">
              {fotos.map((foto, i) => (
                <li key={foto.slice(0, 80) + i}>
                  <img src={enderecoDaImagem(foto)} alt={`Foto ${i + 1} da franquia`} />
                  <button type="button" aria-label={`Remover foto ${i + 1}`} onClick={() => removerFoto(i)}>×</button>
                </li>
              ))}
            </ul>
          )}

          <button type="button" className="config-btn config-btn-contorno"
            onClick={() => campoArquivo.current.click()} disabled={fotos.length >= MAXIMO_DE_FOTOS || enviando}>
            Adicionar foto {fotos.length > 0 && `(${fotos.length}/${MAXIMO_DE_FOTOS})`}
          </button>
          <input ref={campoArquivo} type="file" accept="image/jpeg,image/png,image/webp,image/gif"
            multiple hidden onChange={escolherFotos} />
        </fieldset>

        <div className="config-botoes">
          <button className="config-btn config-btn-primario" type="submit" disabled={enviando}>
            {enviando ? "Salvando..." : "Salvar dados"}
          </button>
          <button className="config-btn config-btn-contorno" type="button" onClick={cancelar} disabled={enviando}>
            Cancelar
          </button>
        </div>

        <div className="config-mensagem" role="status">
          {mensagem.texto && <p className={mensagem.erro ? "erro" : ""}>{mensagem.texto}</p>}
        </div>
      </form>
    </>
  );
}
