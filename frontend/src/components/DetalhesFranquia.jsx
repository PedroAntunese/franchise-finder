import { useEffect, useRef, useState } from "react";
import Icone from "./Icone";
import useListaSalva from "../hooks/useListaSalva";
import { ICONE_SEGMENTO, LISTA_FRANQUIAS_SALVAS } from "../data/franquias";
import { buscarDadosDaFranquia } from "../services/franquias";
import { enderecoDaImagem } from "../services/posts";
import { faixaDeInvestimento, reais, porcentagem } from "../utils/moeda";
import "../styles/DetalhesFranquia.css";

// Linhas extras da grade: só aparecem quando o franqueador preencheu o campo.
function linhasExtras(d) {
  const linhas = [
    ["Taxa de franquia", d.taxaFranquia != null && reais(d.taxaFranquia)],
    ["Royalties", d.royalties != null && porcentagem(d.royalties)],
    ["Taxa de marketing", d.taxaMarketing != null && porcentagem(d.taxaMarketing)],
    ["Capital de giro", d.capitalGiro != null && reais(d.capitalGiro)],
    ["Custo de instalação", d.custoInstalacao != null && reais(d.custoInstalacao)],
    ["Faturamento médio mensal", d.faturamentoMedio != null && reais(d.faturamentoMedio)],
    ["Margem de lucro", d.margemLucro != null && porcentagem(d.margemLucro)],
    ["Ticket médio", d.ticketMedio != null && reais(d.ticketMedio)],
    ["Unidades", d.unidadesProprias != null && d.unidadesFranqueadas != null
      && `${d.unidadesProprias + d.unidadesFranqueadas} (${d.unidadesProprias} próprias, ${d.unidadesFranqueadas} franqueadas)`],
    ["Fundação", d.anoFundacao != null && String(d.anoFundacao)],
    ["Área mínima", d.areaMinima != null && `${d.areaMinima} m²`],
    ["Prazo do contrato", d.prazoContrato != null && `${d.prazoContrato} ${d.prazoContrato === 1 ? "ano" : "anos"}`],
  ];
  return linhas.filter(([, valor]) => valor);
}

// Janela com os dados da franquia por cima da tela atual, aberta pela busca do cabeçalho e pelo "Ver detalhes" dos cards.
// Fecha no ×, na tecla Esc ou clicando fora do cartão.
export default function DetalhesFranquia({ franquia, aoFechar }) {
  const salvas = useListaSalva(LISTA_FRANQUIAS_SALVAS);
  const salva = salvas.tem(franquia.id);
  const botaoFechar = useRef(null);

  useEffect(() => {
    function teclado(evento) {
      if (evento.key === "Escape") aoFechar();
    }
    document.addEventListener("keydown", teclado);
    document.body.style.overflow = "hidden"; // a página de trás não rola enquanto a janela está aberta
    botaoFechar.current.focus();

    return () => {
      document.removeEventListener("keydown", teclado);
      document.body.style.overflow = "";
    };
  }, [aoFechar]);

  // Os dados do investidor são pedidos à parte: a janela abre na hora com o que a lista já trouxe.
  // Sem franqueadorId (modo simulado) ou se a chamada falhar, fica só o resumo da lista.
  const [extras, setExtras] = useState(null);
  const [fotoAtiva, setFotoAtiva] = useState(0);

  useEffect(() => {
    if (!franquia.franqueadorId) return undefined;
    let ativo = true;
    buscarDadosDaFranquia(franquia.franqueadorId)
      .then((d) => ativo && setExtras(d))
      .catch(() => {});
    return () => { ativo = false; };
  }, [franquia.franqueadorId]);

  const fotos = extras?.fotos ?? (franquia.foto ? [franquia.foto] : []);
  const investimento = faixaDeInvestimento(
    extras ? extras.investimentoMinimo : franquia.investimentoMinimo,
    extras ? extras.investimentoMaximo : franquia.investimentoMaximo
  );
  const payback = extras ? extras.paybackMeses : franquia.paybackMeses;

  const dados = [
    ["Investimento inicial", investimento || "A informar"],
    ["Retorno estimado", payback != null ? `${payback} ${payback === 1 ? "mês" : "meses"}` : "A informar"],
    ["Segmento", franquia.segmento],
    ["Cidade", franquia.estado ? `${franquia.cidade}, ${franquia.estado}` : franquia.cidade],
    ...(extras ? linhasExtras(extras) : []),
  ];
  const textos = extras
    ? [["Perfil do franqueado", extras.perfilFranqueado], ["Suporte e treinamento", extras.suporte]].filter(([, t]) => t)
    : [];

  return (
    <div className="df-fundo" onClick={aoFechar}>
      <div
        className={`df-janela${fotos.length > 0 ? " com-fotos" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="df-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={botaoFechar} type="button" className="df-fechar" aria-label="Fechar" onClick={aoFechar}>
          ×
        </button>

        {/* Sem fotos, a faixa colorida com o ícone do segmento; com fotos, a galeria fica ao lado dos dados. */}
        {fotos.length === 0 && (
          <div className="df-capa" style={{ background: franquia.cor }}>
            <span className="df-capa-icone">
              <Icone nome={ICONE_SEGMENTO[franquia.segmento]} tamanho={40} />
            </span>
          </div>
        )}

        <div className="df-corpo">
          <div className="df-titulo">
            <h2 id="df-titulo">{franquia.nome}</h2>
          </div>

          <dl className="df-dados">
            {dados.map(([rotulo, valor]) => (
              <div key={rotulo}>
                <dt>{rotulo}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>

          {textos.map(([rotulo, texto]) => (
            <section key={rotulo} className="df-texto">
              <h3>{rotulo}</h3>
              <p>{texto}</p>
            </section>
          ))}

          <button
            type="button"
            className={`df-salvar${salva ? " salva" : ""}`}
            aria-pressed={salva}
            onClick={() => salvas.alternar(franquia.id)}
          >
            <Icone nome="salvar" tamanho={18} />
            {salva ? "Salva" : "Salvar franquia"}
          </button>
        </div>

        {fotos.length > 0 && (
          <div className="df-galeria">
            <img className="df-foto-principal" src={enderecoDaImagem(fotos[fotoAtiva] ?? fotos[0])}
              alt={`Foto ${fotoAtiva + 1} de ${franquia.nome}`} />
            {fotos.length > 1 && (
              <ul className="df-fotos">
                {fotos.map((foto, i) => (
                  <li key={foto}>
                    <button type="button" className={i === fotoAtiva ? "ativa" : ""} aria-label={`Ver foto ${i + 1}`}
                      aria-pressed={i === fotoAtiva} onClick={() => setFotoAtiva(i)}>
                      <img src={enderecoDaImagem(foto)} alt="" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
