import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CampoConta from "./CampoConta";
import { emailValido, mascaraTelefone, somenteDigitos, validarSenha } from "./validacoes";

// Seção "Conta": dados pessoais, troca de senha e exclusão da conta.
export default function SecaoConta({ usuario }) {
  const navigate = useNavigate();

  // "salvo" = o que está gravado; "valores" = o que a pessoa está digitando.
  // Cancelar volta "valores" para "salvo".
  const [salvo, setSalvo] = useState({ nome: usuario.nome, email: usuario.email, telefone: usuario.telefone });
  const [valores, setValores] = useState(salvo);
  const [alterandoSenha, setAlterandoSenha] = useState(false);
  const [senhas, setSenhas] = useState({ nova: "", confirmar: "" });
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState("");

  function mudar(e) {
    const { name, value } = e.target;
    setMensagem("");
    setValores({ ...valores, [name]: name === "telefone" ? mascaraTelefone(value) : value });
  }

  function mudarSenha(e) {
    setMensagem("");
    setSenhas({ ...senhas, [e.target.name]: e.target.value });
  }

  function validar() {
    const e = {};
    if (valores.nome.trim().length < 3) e.nome = "Digite seu nome completo.";
    if (!emailValido(valores.email)) e.email = "Digite um e-mail válido.";
    const digitos = somenteDigitos(valores.telefone).length;
    // Telefone é opcional, mas se for preenchido precisa ter DDD.
    if (digitos && digitos !== 10 && digitos !== 11) e.telefone = "Digite um telefone com DDD.";

    if (alterandoSenha) {
      const erroSenha = validarSenha(senhas.nova);
      if (erroSenha) e.nova = erroSenha;
      if (senhas.confirmar !== senhas.nova) e.confirmar = "As senhas não são iguais.";
    }
    return e;
  }

  function salvar(ev) {
    ev.preventDefault();
    const novos = validar();
    setErros(novos);
    if (Object.keys(novos).length) return;

    // Quando o backend existir, enviar { ...valores, novaSenha: senhas.nova } aqui.
    setSalvo(valores);
    setAlterandoSenha(false);
    setSenhas({ nova: "", confirmar: "" });
    setMensagem("Alterações salvas.");
  }

  function cancelar() {
    setValores(salvo);
    setAlterandoSenha(false);
    setSenhas({ nova: "", confirmar: "" });
    setErros({});
    setMensagem("");
  }

  function excluirConta() {
    const certeza = window.confirm("Excluir sua conta? Essa ação remove seus dados e não pode ser desfeita.");
    if (!certeza) return;
    // Quando o backend existir, chamar a exclusão aqui antes de sair.
    navigate("/");
  }

  return (
    <>
      <h1>Configurações da conta</h1>
      <p className="config-sub">Gerencie seus dados de acesso.</p>

      <form className="config-form" onSubmit={salvar} noValidate>
        <div className="config-grade">
          <CampoConta id="nome" label="Nome completo" autoComplete="name"
            value={valores.nome} onChange={mudar} erro={erros.nome} />
          <CampoConta id="email" label="Email" type="email" autoComplete="email"
            value={valores.email} onChange={mudar} erro={erros.email} />
          <CampoConta id="telefone" label="Telefone" type="tel" autoComplete="tel"
            value={valores.telefone} onChange={mudar} erro={erros.telefone} />

          {alterandoSenha ? (
            <>
              <CampoConta id="nova" label="Nova senha" senha autoComplete="new-password"
                value={senhas.nova} onChange={mudarSenha} erro={erros.nova} />
              <CampoConta id="confirmar" label="Confirmar nova senha" senha autoComplete="new-password"
                value={senhas.confirmar} onChange={mudarSenha} erro={erros.confirmar} />
            </>
          ) : (
            <CampoConta id="senha-atual" label="Senha" type="password" value="••••••••" readOnly
              acao={{ rotulo: "Alterar", aoClicar: () => setAlterandoSenha(true) }} />
          )}
        </div>

        <div className="config-botoes">
          <button className="config-btn config-btn-primario" type="submit">Salvar alterações</button>
          <button className="config-btn config-btn-contorno" type="button" onClick={cancelar}>Cancelar</button>
        </div>

        {/* espaço reservado: a mensagem aparece sem empurrar o resto da tela */}
        <div className="config-mensagem" role="status">
          {mensagem && <p>{mensagem}</p>}
        </div>
      </form>

      <section className="config-perigo">
        <button className="config-excluir" type="button" onClick={excluirConta}>Excluir conta</button>
        <p>Essa ação remove seus dados e não pode ser desfeita.</p>
      </section>
    </>
  );
}
