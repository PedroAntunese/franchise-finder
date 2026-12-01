import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiHome } from "react-icons/fi";
import imagemPainel from "../components/Assets/img-ff-tela1.png";
import logoMarca from "../components/Assets/logo-ff.png";
import { aplicarMascara } from "../utils/mascaras";
import { cnpjValido } from "../utils/validacaoFranquia";
import "../components/Home/Tela-Inicial/Home.css";
import "../components/Home/Tela-Inicial/CardPerfil.css";
import "../styles/SolicitacaoFranqueado.css";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validar({ cnpj, email }) {
    const erros = {};
    if (!cnpj) erros.cnpj = "Informe o CNPJ da sua unidade.";
    else if (!cnpjValido(cnpj)) erros.cnpj = "Informe um CNPJ válido.";
    if (!email.trim()) erros.email = "Informe seu e-mail.";
    else if (!EMAIL.test(email.trim())) erros.email = "Informe um e-mail válido.";
    return erros;
}

// O franqueado não tem senha própria: quem libera o acesso é o franqueador
// dono do CNPJ, então aqui só registramos o pedido.
export default function SolicitacaoFranqueado() {
    const navigate = useNavigate();
    const [valores, setValores] = useState({ cnpj: "", email: "" });
    const [erros, setErros] = useState({});
    const [enviado, setEnviado] = useState(false);
    const [mostrarAjuda, setMostrarAjuda] = useState(false);

    function mudar(e) {
        const { name, value } = e.target;
        setValores({ ...valores, [name]: aplicarMascara(name, value) });
        if (erros[name]) setErros({ ...erros, [name]: undefined });
    }

    function enviar(e) {
        e.preventDefault();
        const novos = validar(valores);
        setErros(novos);
        if (Object.keys(novos).length) return;
        setEnviado(true);
    }

    function fecharConfirmacao() {
        setEnviado(false);
        navigate("/");
    }

    return (
        <div className="home">
            <section className="conteudo">
                <div className="conteudo-interno solicitacao">
                    <Link className="solicitacao-voltar" to="/">← Trocar perfil</Link>

                    <h1>Solicitar acesso</h1>
                    <p className="subtitulo">
                        Informe o CNPJ da sua unidade e seu e-mail. O franqueador vai validar seu acesso à rede.
                    </p>

                    <form className="card solicitacao-card" onSubmit={enviar} noValidate>
                        <div className="solicitacao-cabecalho">
                            <div className="card-icone"><FiHome /></div>
                            <div className="card-texto">
                                <h2>Franqueado</h2>
                                <p>Conecte-se à rede da sua marca.</p>
                            </div>
                        </div>

                        <div className={`solicitacao-campo${erros.cnpj ? " invalido" : ""}`}>
                            <label htmlFor="cnpj">CNPJ da unidade</label>
                            <input
                                id="cnpj"
                                name="cnpj"
                                inputMode="numeric"
                                placeholder="00.000.000/0000-00"
                                value={valores.cnpj}
                                onChange={mudar}
                                aria-invalid={!!erros.cnpj}
                                aria-describedby={erros.cnpj ? "erro-cnpj" : undefined}
                            />
                            {erros.cnpj && <p id="erro-cnpj" className="solicitacao-erro">{erros.cnpj}</p>}
                        </div>

                        <div className={`solicitacao-campo${erros.email ? " invalido" : ""}`}>
                            <label htmlFor="email">E-mail</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="voce@exemplo.com"
                                value={valores.email}
                                onChange={mudar}
                                aria-invalid={!!erros.email}
                                aria-describedby={erros.email ? "erro-email" : undefined}
                            />
                            {erros.email && <p id="erro-email" className="solicitacao-erro">{erros.email}</p>}
                        </div>

                        <button className="card-botao-entrar solicitacao-enviar" type="submit">
                            Enviar
                        </button>
                    </form>
                </div>
            </section>

            <aside className="painel">
                <img className="painel-imagem" src={imagemPainel} alt="Imagem do Franchise Finder" />
                <div className="painel-conteudo">
                    <div className="painel-topo">
                        <div className="painel-marca">
                            <img className="logo-marca" src={logoMarca} alt="Logo Franchise Finder" />
                            <div className="painel-textos">
                                <h2>Franchise Finder</h2>
                                <p>Rede de oportunidades</p>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            <button className="btn-ajuda-global" onClick={() => setMostrarAjuda(true)} aria-label="Ajuda">
                ?
            </button>

            {mostrarAjuda && (
                <div className="modal-fundo" onClick={() => setMostrarAjuda(false)}>
                    <div className="modal-ajuda" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-fechar" onClick={() => setMostrarAjuda(false)} aria-label="Fechar">×</button>
                        <h2>Como funciona?</h2>
                        <p>O acesso do franqueado é liberado pelo franqueador da marca.</p>
                        <p>Envie o CNPJ da sua unidade e seu e-mail. O franqueador responsável por esse CNPJ recebe o pedido e, depois de validar, entra em contato pelo e-mail informado.</p>
                    </div>
                </div>
            )}

            {enviado && (
                <div className="modal-fundo" onClick={fecharConfirmacao}>
                    <div
                        className="modal-ajuda solicitacao-confirmacao"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="confirmacao-titulo"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button className="modal-fechar" onClick={fecharConfirmacao} aria-label="Fechar">×</button>
                        <div className="solicitacao-confirmacao-icone">✓</div>
                        <h2 id="confirmacao-titulo">Solicitação enviada!</h2>
                        <p>
                            Suas informações foram enviadas para o franqueador do CNPJ{" "}
                            <strong>{valores.cnpj}</strong>.
                        </p>
                        <p>
                            Assim que o acesso for validado, entraremos em contato pelo e-mail{" "}
                            <strong>{valores.email.trim()}</strong>.
                        </p>
                        <button className="card-botao-entrar solicitacao-enviar" onClick={fecharConfirmacao} autoFocus>
                            Entendi
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
