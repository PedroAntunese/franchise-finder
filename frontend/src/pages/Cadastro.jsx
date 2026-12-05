import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import CampoTexto from "../components/CampoTexto";
import CadastroFranqueador from "./CadastroFranqueador";
import usePerfil from "../hooks/usePerfil";
import { cadastrar, login } from "../services/auth";
import { validarCadastro } from "../utils/validacao";
import { aplicarMascara } from "../utils/mascaras";
import "../styles/global.css";

const INICIAL = { nome: "", email: "", extra: "", senha: "", confirmar: "", termos: false };

// O franqueador cadastra a empresa num assistente de 3 etapas; os outros perfis usam o formulário simples.
export default function Cadastro() {
  const perfil = usePerfil();
  if (perfil.id === "franqueador") return <CadastroFranqueador />;
  return <CadastroSimples perfil={perfil} />;
}

function CadastroSimples({ perfil }) {
  const navigate = useNavigate();
  const [valores, setValores] = useState(INICIAL);
  const [erros, setErros] = useState({});
  const [aviso, setAviso] = useState({ texto: "", ok: false });
  const [enviando, setEnviando] = useState(false);

  const mudar = (e) => {
    const { name, type, value, checked } = e.target;
    setValores((atual) => ({
      ...atual,
      [name]: type === "checkbox" ? checked : aplicarMascara(name, value),
    }));
  };

  async function enviar(e) {
    e.preventDefault();
    setAviso({ texto: "", ok: false });
    const novos = validarCadastro(valores, perfil);
    setErros(novos);
    if (Object.keys(novos).length) return;

    setEnviando(true);
    try {
      const v = valores;
      await cadastrar({ nome: v.nome, email: v.email, senha: v.senha, nomeUnidade: v.extra, perfil: perfil.id });
    } catch (err) {
      setAviso({ texto: err.message, ok: false });
      setEnviando(false);
      return;
    }

    // O cadastro não devolve token, então entramos com os dados recém-criados
    // para não obrigar a pessoa a digitar tudo de novo na tela de login.
    try {
      await login({ email: valores.email, senha: valores.senha });
      navigate("/feed");
    } catch {
      setAviso({ texto: "Conta criada! Faça login para continuar.", ok: true });
      setTimeout(() => navigate(`/login?perfil=${perfil.id}`), 1500);
    }
  }

  return (  
    <AuthLayout>
      <Link className="voltar" to="/">← Trocar perfil</Link>
      <span className="etiqueta-perfil">Acesso do {perfil.nome}</span>
      <h1>Criar conta</h1>
      <p className="sub">Preencha os dados abaixo para começar.</p>

      {aviso.texto && (
        <div className={`aviso visivel${aviso.ok ? " ok" : ""}`} role="alert">{aviso.texto}</div>
      )}
      <form onSubmit={enviar} noValidate>
        <CampoTexto id="nome" label="Nome completo" autoComplete="name"
          value={valores.nome} onChange={mudar} erro={erros.nome} />
        <CampoTexto id="email" label="E-mail" type="email" placeholder="voce@exemplo.com"
          autoComplete="email" value={valores.email} onChange={mudar} erro={erros.email} />
        {perfil.extra && (
          <CampoTexto id="extra" label={perfil.extra}
            value={valores.extra} onChange={mudar} erro={erros.extra} />
        )}
        <CampoTexto id="senha" label="Senha" senha autoComplete="new-password"
          value={valores.senha} onChange={mudar} erro={erros.senha} />
        <CampoTexto id="confirmar" label="Confirmar senha" senha autoComplete="new-password"
          value={valores.confirmar} onChange={mudar} erro={erros.confirmar} />

        <label className="check">
          <input type="checkbox" name="termos" checked={valores.termos} onChange={mudar} />
          <span>Li e aceito os <a href="#termos">termos de uso</a> e a <a href="#privacidade">política de privacidade</a>.</span>
        </label>
        {erros.termos && <div className="erro erro-termos">{erros.termos}</div>}

        <button className="btn btn-primario btn-bloco" type="submit" disabled={enviando}>
          {enviando ? "Criando..." : "Criar conta"}
        </button>
      </form>
      <p className="rodape-form">
        Já tem conta? <Link to={`/login?perfil=${perfil.id}`}>Entrar</Link>
      </p>
    </AuthLayout>
  );
}