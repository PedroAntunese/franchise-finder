import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CampoConta from "./CampoConta";
import DadosEmpresa from "./DadosEmpresa";
import JanelaConfirmacao from "../JanelaConfirmacao";
import { emailValido, mascaraTelefone, somenteDigitos, validarSenha } from "./validacoes";
import { atualizarConta, excluirConta } from "../../services/usuarios";
import { TIPOS_EMPRESA } from "../../utils/usuario";

const SENHAS_VAZIAS = { atual: "", nova: "", confirmar: "" };

function valoresDoFormulario(conta) {
  return { nome: conta.nome, email: conta.email, telefone: mascaraTelefone(conta.telefone || "") };
}

// Seção "Conta": dados pessoais, troca de senha e exclusão da conta, gravados na tabela usuarios.
//   conta: o que veio da API; aoSalvar recebe a conta atualizada.
export default function SecaoConta({ conta, aoSalvar }) {
  const navigate = useNavigate();

  // "salvo" = o que está gravado; "valores" = o que a pessoa está digitando.
  // Cancelar volta "valores" para "salvo".
  const [salvo, setSalvo] = useState(() => valoresDoFormulario(conta));
  const [valores, setValores] = useState(salvo);
  const [alterandoSenha, setAlterandoSenha] = useState(false);
  const [senhas, setSenhas] = useState(SENHAS_VAZIAS);
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState({ texto: "", erro: false });
  const [enviando, setEnviando] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);

  function mudar(e) {
    const { name, value } = e.target;
    setMensagem({ texto: "", erro: false });
    setValores({ ...valores, [name]: name === "telefone" ? mascaraTelefone(value) : value });
  }

  function mudarSenha(e) {
    setMensagem({ texto: "", erro: false });
    setSenhas({ ...senhas, [e.target.name]: e.target.value });
  }

  function validar() {
    const e = {};
    if (valores.nome.trim().length < 3) e.nome = "Digite seu nome completo.";
    if (!emailValido(valores.email)) e.email = "Digite um e-mail válido.";
    // Telefone é opcional, mas se for preenchido precisa ter DDD.
    const digitos = somenteDigitos(valores.telefone).length;
    if (digitos && digitos !== 10 && digitos !== 11) e.telefone = "Digite um telefone com DDD.";

    if (alterandoSenha) {
      if (!senhas.atual) e.atual = "Digite sua senha atual.";
      const erroSenha = validarSenha(senhas.nova);
      if (erroSenha) e.nova = erroSenha;
      if (senhas.confirmar !== senhas.nova) e.confirmar = "As senhas não são iguais.";
    }
    return e;
  }

  async function salvar(ev) {
    ev.preventDefault();
    const novos = validar();
    setErros(novos);
    if (Object.keys(novos).length) return;

    const dados = { ...valores, telefone: somenteDigitos(valores.telefone) };
    if (alterandoSenha) Object.assign(dados, { senhaAtual: senhas.atual, novaSenha: senhas.nova });

    setEnviando(true);
    try {
      const atualizada = await atualizarConta(dados);
      const gravados = valoresDoFormulario(atualizada);
      setSalvo(gravados);
      setValores(gravados);
      setAlterandoSenha(false);
      setSenhas(SENHAS_VAZIAS);
      setMensagem({ texto: "Alterações salvas.", erro: false });
      aoSalvar(atualizada);
    } catch (e) {
      setMensagem({ texto: e.message, erro: true });
    } finally {
      setEnviando(false);
    }
  }

  function cancelar() {
    setValores(salvo);
    setAlterandoSenha(false);
    setSenhas(SENHAS_VAZIAS);
    setErros({});
    setMensagem({ texto: "", erro: false });
  }

  async function excluir() {
    setEnviando(true);
    try {
      await excluirConta();
      navigate("/", { replace: true });
    } catch (e) {
      setMensagem({ texto: e.message, erro: true });
      setEnviando(false);
      setConfirmandoExclusao(false);
    }
  }

  return (
    <>
      <h1>Configurações da conta</h1>
      <p className="config-sub">Gerencie seus dados de acesso.</p>

      <form className="config-form" onSubmit={salvar} noValidate>
        <div className="config-grade">
          <CampoConta id="nome" label={TIPOS_EMPRESA.includes(conta.tipo) ? "Nome do responsável" : "Nome completo"}
            autoComplete="name"
            value={valores.nome} onChange={mudar} erro={erros.nome} />
          <CampoConta id="email" label="Email" type="email" autoComplete="email"
            value={valores.email} onChange={mudar} erro={erros.email} />
          <CampoConta id="telefone" label="Telefone (opcional)" type="tel" autoComplete="tel"
            value={valores.telefone} onChange={mudar} erro={erros.telefone} />

          {alterandoSenha ? (
            <>
              <CampoConta id="atual" label="Senha atual" senha autoComplete="current-password"
                value={senhas.atual} onChange={mudarSenha} erro={erros.atual} />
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
          <button className="config-btn config-btn-primario" type="submit" disabled={enviando}>
            {enviando ? "Salvando..." : "Salvar alterações"}
          </button>
          <button className="config-btn config-btn-contorno" type="button" onClick={cancelar} disabled={enviando}>
            Cancelar
          </button>
        </div>

        {/* espaço reservado: a mensagem aparece sem empurrar o resto da tela */}
        <div className="config-mensagem" role="status">
          {mensagem.texto && <p className={mensagem.erro ? "erro" : ""}>{mensagem.texto}</p>}
        </div>
      </form>

      {conta.tipo === "franqueador" && <DadosEmpresa empresa={conta.empresa} endereco={conta.endereco} />}

      <section className="config-perigo">
        <button className="config-excluir" type="button" onClick={() => setConfirmandoExclusao(true)} disabled={enviando}>
          Excluir conta
        </button>
        <p>Essa ação remove seus dados e não pode ser desfeita.</p>
      </section>

      {confirmandoExclusao && (
        <JanelaConfirmacao
          titulo="Excluir sua conta?"
          texto="Seus dados, publicações, curtidas e comentários serão removidos. Essa ação não pode ser desfeita."
          rotuloConfirmar="Excluir conta"
          rotuloOcupado="Excluindo..."
          perigo
          ocupado={enviando}
          aoConfirmar={excluir}
          aoCancelar={() => setConfirmandoExclusao(false)}
        />
      )}
    </>
  );
}
