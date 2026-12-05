import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import AppHeader from "../components/AppHeader";
import Icone from "../components/Icone";
import { obterUsuario } from "../services/api";
import { nomeDeTratamento } from "../utils/usuario";
import "../styles/Mensagens.css";

function conversasIniciais(nomeUsuario) {
  return [
    {
      id: "cafe-delicia",
      nome: "Café Delícia",
      avatar: "Café",
      cor: "#5a3825",
      contato: "Carla Mendes",
      detalhe: "Expansão · online agora",
      naoLidas: 2,
      mensagens: [
        {
          id: 1,
          minha: false,
          texto: `Olá, ${nomeUsuario}! Vi que você salvou a nossa franquia. Posso tirar alguma dúvida?`,
        },
        {
          id: 2,
          minha: true,
          texto: "Oi, Carla! Queria entender como funciona o treinamento inicial.",
        },
        {
          id: 3,
          minha: false,
          texto:
            "Claro, posso te explicar: são duas semanas na unidade-modelo, antes da inauguração.",
        },
      ],
    },
    {
      id: "petmais",
      nome: "PetMais",
      avatar: "Pet",
      cor: "#1f5f63",
      contato: "Equipe PetMais",
      detalhe: "Comercial · visto há 1 h",
      naoLidas: 0,
      mensagens: [
        { id: 1, minha: true, texto: "Gostei bastante do modelo de vocês!" },
        { id: 2, minha: false, texto: "Obrigado pelo interesse!" },
      ],
    },
    {
      id: "rafael-souza",
      nome: "Rafael Souza",
      avatar: "RS",
      contato: "Rafael Souza",
      detalhe: "Franqueado · visto ontem",
      naoLidas: 0,
      mensagens: [{ id: 1, minha: false, texto: "Vamos marcar um café?" }],
    },
  ];
}

function Avatar({ conversa }) {
  return (
    <span
      className={`msg-avatar${conversa.cor ? " escuro" : ""}`}
      style={conversa.cor ? { background: conversa.cor } : undefined}
    >
      {conversa.avatar}
    </span>
  );
}

export default function Mensagens() {
  const usuario = obterUsuario();
  const [conversas, setConversas] = useState(() =>
    conversasIniciais(nomeDeTratamento(usuario))
  );
  // A conversa aberta fica na URL (?conversa=id): no celular, o "voltar" do aparelho fecha a conversa e volta para a lista.
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [busca, setBusca] = useState("");
  const [rascunho, setRascunho] = useState("");
  const fimRef = useRef(null);

  const ativa = conversas.find((c) => c.id === params.get("conversa")) || conversas[0];
  const ativaId = ativa.id;
  const conversaAberta = params.has("conversa");
  const filtradas = conversas.filter((c) =>
    c.nome.toLowerCase().includes(busca.trim().toLowerCase())
  );

  function abrir(id) {
    if (params.get("conversa") !== id) setParams({ conversa: id }, { state: { daLista: true } });
    setConversas((lista) =>
      lista.map((c) => (c.id === id && c.naoLidas ? { ...c, naoLidas: 0 } : c))
    );
  }

  // Quem chegou por um link direto para a conversa não tem a lista no histórico para onde voltar.
  function voltarParaLista() {
    if (location.state?.daLista) navigate(-1);
    else setParams({}, { replace: true });
  }

  useEffect(() => {
    fimRef.current?.scrollIntoView({ block: "end" });
  }, [ativaId, ativa.mensagens.length, conversaAberta]);

  function enviar(evento) {
    evento.preventDefault();
    const texto = rascunho.trim();
    if (!texto) return;

    setConversas((lista) =>
      lista.map((c) =>
        c.id === ativaId
          ? { ...c, mensagens: [...c.mensagens, { id: Date.now(), minha: true, texto }] }
          : c
      )
    );
    setRascunho("");
  }

  return (
    <div className="fq-page">
      <AppHeader ativo="mensagens" />

      <main className="msg-main">
        <div className={`fq-card msg-caixa${conversaAberta ? " conversa-aberta" : ""}`}>
          <aside className="msg-lista">
            <label className="msg-busca">
              <Icone nome="busca" tamanho={16} />
              <input
                type="search"
                placeholder="Buscar conversas"
                aria-label="Buscar conversas"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </label>

            <ul>
              {filtradas.map((c) => {
                const ultima = c.mensagens[c.mensagens.length - 1];
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      className={`msg-item${c.id === ativaId ? " ativa" : ""}`}
                      onClick={() => abrir(c.id)}
                    >
                      <Avatar conversa={c} />
                      <span className="msg-item-texto">
                        <strong>{c.nome}</strong>
                        <small>{ultima ? ultima.texto : ""}</small>
                      </span>
                      {c.naoLidas > 0 && (
                        <span className="msg-nao-lidas" aria-label={`${c.naoLidas} não lidas`}>
                          {c.naoLidas}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
              {filtradas.length === 0 && (
                <li className="msg-vazio">Nenhuma conversa encontrada.</li>
              )}
            </ul>
          </aside>

          <section className="msg-conversa" aria-label={`Conversa com ${ativa.nome}`}>
            <header className="msg-topo">
              <button
                type="button"
                className="msg-voltar"
                aria-label="Voltar para as conversas"
                onClick={voltarParaLista}
              >
                <Icone nome="voltar" />
              </button>
              <Avatar conversa={ativa} />
              <div>
                <strong>
                  {ativa.contato === ativa.nome
                    ? ativa.nome
                    : `${ativa.contato} · ${ativa.nome}`}
                </strong>
                <small>{ativa.detalhe}</small>
              </div>
              <button type="button" className="msg-mais" aria-label="Mais opções">
                <Icone nome="mais" />
              </button>
            </header>

            <div className="msg-historico" aria-live="polite">
              {ativa.mensagens.map((m) => (
                <p key={m.id} className={`msg-balao${m.minha ? " minha" : ""}`}>
                  {m.texto}
                </p>
              ))}
              <div ref={fimRef} />
            </div>

            <form className="msg-envio" onSubmit={enviar}>
              <input
                type="text"
                placeholder="Escreva uma mensagem"
                aria-label="Escreva uma mensagem"
                value={rascunho}
                onChange={(e) => setRascunho(e.target.value)}
              />
              <button type="submit" className="fq-btn fq-btn-primario">
                Enviar
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
