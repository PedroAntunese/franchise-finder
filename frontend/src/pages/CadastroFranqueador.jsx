import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import CampoTexto from "../components/CampoTexto";
import CamposEndereco from "../components/CamposEndereco";
import IndicadorEtapas from "../components/IndicadorEtapas";
import { ICONE_SEGMENTO } from "../data/franquias";
import { cadastrarFranqueador, login, verificarDisponibilidade } from "../services/auth";
import { validarEmpresa, validarEndereco, validarResponsavel } from "../utils/validacaoFranquia";
import { aplicarMascara, somenteDigitos } from "../utils/mascaras";
import "../styles/global.css";
import "../styles/CadastroFranqueador.css";

// Os mesmos segmentos que o resto do app já usa. A API confere a mesma lista.
const SEGMENTOS = Object.keys(ICONE_SEGMENTO);

// unico: campo que não pode repetir no banco e é conferido na API ao sair dele.
const ETAPAS = [
  { chave: "empresa", titulo: "Empresa", cabecalho: "Dados da empresa", validar: validarEmpresa, unico: "cnpj" },
  { chave: "endereco", titulo: "Endereço", cabecalho: "Endereço da empresa", validar: validarEndereco },
  { chave: "responsavel", titulo: "Responsável", cabecalho: "Responsável e acesso", validar: validarResponsavel, unico: "email" },
];

// Um objeto só para as três etapas: voltar ou pular entre elas nunca apaga o que foi digitado.
const INICIAL = {
  empresa: { cnpj: "", razaoSocial: "", segmento: "" },
  endereco: { cep: "", rua: "", bairro: "", complemento: "", numero: "", cidade: "", estado: "" },
  responsavel: {
    nome: "", sobrenome: "", dataNascimento: "", cpf: "", telefone: "", email: "", senha: "", confirmar: "", termos: false,
  },
};

const EM_USO = { cnpj: "Este CNPJ já está cadastrado.", email: "Este e-mail já está cadastrado." };

// Último dia de nascimento de quem já tem 18 anos: limita o calendário do campo de data.
function dataMaxima() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 18);
  const doisDigitos = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;
}

const etapaDoCampo =(campo) => ETAPAS.findIndex((e) => campo in INICIAL[e.chave]);

// Compara como a API grava: CNPJ sem máscara, e-mail sem espaços e em minúsculas.
const normalizar = (campo, valor) => (campo === "cnpj" ? somenteDigitos(valor) : valor.trim().toLowerCase());

export default function CadastroFranqueador() {
  const navigate = useNavigate();
  const [dados, setDados] = useState(INICIAL);
  const [atual, setAtual] = useState(0);
  // Etapas em que a pessoa já clicou em Avançar. Concluída = marcada, válida e com a anterior concluída.
  const [marcadas, setMarcadas] = useState([false, false, false]);
  const [tocados, setTocados] = useState({});
  const [errosServidor, setErrosServidor] = useState({});
  const [verificacoes, setVerificacoes] = useState({}); // { cnpj: { valor, disponivel } }
  const consultas = useRef({}); // promessa da última consulta de cada campo, para não repetir
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const ocupado = useRef(false); // evita dois envios num clique duplo enquanto a checagem responde
  const titulo = useRef(null);
  const [foco, setFoco] = useState({ alvo: null, vez: 0 });

  // Ao trocar de etapa o foco vai para o título dela (ou para o campo com erro da API),
  // assim quem usa teclado ou leitor de tela não fica preso num botão que sumiu.
  useEffect(() => {
    if (!foco.vez) return;
    const elemento = foco.alvo ? document.getElementById(foco.alvo) : titulo.current;
    elemento?.focus();
  }, [foco]);

  const valorDe = (campo) => dados[ETAPAS[etapaDoCampo(campo)].chave][campo];

  const emUso = (campo) => {
    const v = verificacoes[campo];
    return !!v && v.disponivel === false && v.valor === normalizar(campo, valorDe(campo));
  };

  const verificando = (campo) => {
    const v = verificacoes[campo];
    return !!v && v.disponivel === undefined && v.valor === normalizar(campo, valorDe(campo));
  };

  function errosDaEtapa(i) {
    const { chave, validar } = ETAPAS[i];
    const erros = validar(dados[chave]);
    for (const campo of Object.keys(dados[chave])) {
      if (erros[campo]) continue;
      if (errosServidor[campo]) erros[campo] = errosServidor[campo];
      else if (EM_USO[campo] && emUso(campo)) erros[campo] = EM_USO[campo];
    }
    return erros;
  }

  const erros = ETAPAS.map((_, i) => errosDaEtapa(i));
  const valida = erros.map((e) => Object.keys(e).length === 0);
  const concluidas = [];
  ETAPAS.forEach((_, i) => {
    concluidas[i] = marcadas[i] && valida[i] && (i === 0 || concluidas[i - 1]);
  });
  const estadoDa = (i) => (i === atual ? "atual" : concluidas[i] ? "concluida" : "pendente");

  const etapa = ETAPAS[atual];
  const valores = dados[etapa.chave];
  const ultima = atual === ETAPAS.length - 1;
  // Os erros só aparecem depois que a pessoa sai do campo (ou tenta avançar).
  const visiveis = Object.fromEntries(Object.entries(erros[atual]).filter(([campo]) => tocados[campo]));

  function irPara(i, campo = null) {
    setAtual(i);
    setFoco((f) => ({ alvo: campo, vez: f.vez + 1 }));
  }

  function selecionarEtapa(i) {
    if (concluidas[i]) irPara(i);
  }

  function mudar(e) {
    const { name, type, value, checked } = e.target;
    const chave = etapa.chave;
    setDados((d) => ({
      ...d,
      [chave]: { ...d[chave], [name]: type === "checkbox" ? checked : aplicarMascara(name, value) },
    }));
    if (type === "checkbox") setTocados((t) => ({ ...t, [name]: true }));
    if (errosServidor[name]) setErrosServidor(({ [name]: _, ...resto }) => resto);
  }

  const preencherEndereco = (endereco) =>
    setDados((d) => ({ ...d, endereco: { ...d.endereco, ...endereco } }));

  // Um onBlur no form pega a saída de qualquer campo, inclusive os de CamposEndereco.
  function sair(e) {
    const { name } = e.target;
    if (!name || !(name in valores)) return;
    setTocados((t) => (t[name] ? t : { ...t, [name]: true }));
    if (name === etapa.unico && !etapa.validar(valores)[name]) verificar(name);
  }

  // Devolve true (livre), false (já cadastrado) ou null (a API não respondeu).
  function verificar(campo) {
    const valor = normalizar(campo, valorDe(campo));
    const anterior = consultas.current[campo];
    if (anterior?.valor === valor) return anterior.promessa;

    const promessa = verificarDisponibilidade(campo, valor)
      .catch(() => null) // sem resposta não bloqueia: a API confere de novo no envio
      .then((disponivel) => {
        if (consultas.current[campo]?.valor !== valor) return disponivel; // o campo já mudou
        if (disponivel === null) delete consultas.current[campo]; // tenta de novo na próxima saída
        setVerificacoes((v) => ({ ...v, [campo]: { valor, disponivel } }));
        return disponivel;
      });
    consultas.current[campo] = { valor, promessa };
    setVerificacoes((v) => ({ ...v, [campo]: { valor, disponivel: undefined } }));
    return promessa;
  }

  async function avancar(e) {
    e.preventDefault();
    if (ocupado.current) return;
    const i = atual;
    setTocados((t) => ({ ...t, ...Object.fromEntries(Object.keys(valores).map((c) => [c, true])) }));
    if (!valida[i]) return;

    ocupado.current = true;
    try {
      if (etapa.unico && (await verificar(etapa.unico)) === false) return;
      setMarcadas((m) => m.map((v, j) => v || j === i));
      if (ultima) await enviar();
      else irPara(i + 1);
    } finally {
      ocupado.current = false;
    }
  }

  async function enviar() {
    setEnviando(true);
    setAviso("");
    const { empresa, endereco, responsavel } = dados;
    try {
      await cadastrarFranqueador({
        empresa: { cnpj: somenteDigitos(empresa.cnpj), razaoSocial: empresa.razaoSocial.trim(), segmento: empresa.segmento },
        endereco: { ...endereco, cep: somenteDigitos(endereco.cep) },
        responsavel: {
          nome: responsavel.nome.trim(),
          sobrenome: responsavel.sobrenome.trim(),
          dataNascimento: responsavel.dataNascimento,
          cpf: somenteDigitos(responsavel.cpf),
          telefone: somenteDigitos(responsavel.telefone),
          email: responsavel.email.trim(),
          senha: responsavel.senha,
        },
      });
    } catch (err) {
      setEnviando(false);
      const i = etapaDoCampo(err.campo);
      if (i < 0) {
        setAviso(err.message);
        return;
      }
      // Leva para a etapa do campo recusado; ela deixa de contar como concluída até a correção.
      setErrosServidor({ [err.campo]: err.message });
      setTocados((t) => ({ ...t, [err.campo]: true }));
      irPara(i, err.campo);
      return;
    }
    // O cadastro não devolve token, então entramos com o e-mail e a senha recém-definidos.
    // replace: o botão Voltar do navegador não deve reabrir o assistente já concluído.
    try {
      await login({ email: responsavel.email, senha: responsavel.senha });
      navigate("/feed", { replace: true });
    } catch {
      // A conta já foi criada; se só o login falhar (rede fora, por exemplo), a pessoa entra pela tela de login.
      navigate("/login?perfil=franqueador", {
        replace: true,
        state: {
          mensagem: "Cadastro concluído! Entre com o e-mail do responsável e a senha que você definiu.",
          email: responsavel.email.trim(),
        },
      });
    }
  }

  const campo = (id) => ({ id, value: valores[id], onChange: mudar, erro: visiveis[id] });

  return (
    <AuthLayout>
      <Link className="voltar" to="/">← Trocar perfil</Link>
      <span className="etiqueta-perfil">Acesso do Franqueador</span>
      <h1>Criar conta</h1>
      <p className="sub">Cadastre sua empresa em três etapas.</p>

      <IndicadorEtapas
        etapas={ETAPAS.map((e, i) => ({ titulo: e.titulo, estado: estadoDa(i) }))}
        onSelecionar={selecionarEtapa}
      />

      {aviso && <div className="aviso visivel" role="alert">{aviso}</div>}
      <form onSubmit={avancar} onBlur={sair} noValidate>
        <h2 className="titulo-etapa" ref={titulo} tabIndex={-1}>{etapa.cabecalho}</h2>

        {atual === 0 && (
          <>
            <CampoTexto {...campo("cnpj")} label={verificando("cnpj") ? "CNPJ (verificando...)" : "CNPJ"}
              placeholder="00.000.000/0000-00" inputMode="numeric" />
            <CampoTexto {...campo("razaoSocial")} label="Razão social" autoComplete="organization" />
            <div className={`campo${visiveis.segmento ? " invalido" : ""}`}>
              <label htmlFor="segmento">Segmento</label>
              <select id="segmento" name="segmento" value={valores.segmento} onChange={mudar}
                aria-invalid={!!visiveis.segmento}
                aria-describedby={visiveis.segmento ? "segmento-erro" : undefined}>
                <option value="">Selecione</option>
                {SEGMENTOS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {visiveis.segmento && <div className="erro" id="segmento-erro">{visiveis.segmento}</div>}
            </div>
          </>
        )}

        {atual === 1 && (
          <CamposEndereco valores={valores} erros={visiveis} onChange={mudar} onPreencher={preencherEndereco} />
        )}

        {atual === 2 && (
          <>
            <div className="grupo">
              <CampoTexto {...campo("nome")} label="Nome" autoComplete="given-name" />
              <CampoTexto {...campo("sobrenome")} label="Sobrenome" autoComplete="family-name" />
            </div>
            <div className="grupo">
              <CampoTexto {...campo("dataNascimento")} label="Data de nascimento" type="date"
                autoComplete="bday" max={dataMaxima()} />
              <CampoTexto {...campo("cpf")} label="CPF" placeholder="000.000.000-00" inputMode="numeric" />
            </div>
            <CampoTexto {...campo("telefone")} label="Telefone (opcional)" type="tel" autoComplete="tel"
              placeholder="(00) 00000-0000" />
            <CampoTexto {...campo("email")} label={verificando("email") ? "E-mail (verificando...)" : "E-mail"}
              type="email" placeholder="voce@exemplo.com" autoComplete="email"
              dica="Este será o e-mail de login da conta." />
            <CampoTexto {...campo("senha")} label="Senha" senha autoComplete="new-password"
              dica="Mínimo de 8 caracteres." />
            <CampoTexto {...campo("confirmar")} label="Confirmar senha" senha autoComplete="new-password" />

            <label className="check">
              <input type="checkbox" name="termos" checked={valores.termos} onChange={mudar} />
              <span>Li e aceito os <a href="#termos">termos de uso</a> e a <a href="#privacidade">política de privacidade</a>.</span>
            </label>
            {visiveis.termos && <div className="erro erro-termos">{visiveis.termos}</div>}
          </>
        )}

        <div className="acoes-etapa">
          {atual > 0 && (
            <button className="btn btn-contorno" type="button" onClick={() => irPara(atual - 1)}>Voltar</button>
          )}
          <button className="btn btn-primario" type="submit" disabled={!valida[atual] || enviando}>
            {ultima ? (enviando ? "Concluindo..." : "Concluir cadastro") : "Avançar"}
          </button>
        </div>
      </form>
      <p className="rodape-form">
        Já tem conta? <Link to="/login?perfil=franqueador">Entrar</Link>
      </p>
    </AuthLayout>
  );
}
