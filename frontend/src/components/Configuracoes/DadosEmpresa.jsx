import { useState } from "react";
import CampoConta from "./CampoConta";
import { aplicarMascara, somenteDigitos } from "../../utils/mascaras";
import { buscarCep } from "../../services/cep";
import { atualizarEmpresa } from "../../services/usuarios";
import { ICONE_SEGMENTO } from "../../data/franquias";

// A mesma lista do cadastro (CadastroFranqueador.jsx). A API confere.
const SEGMENTOS = Object.keys(ICONE_SEGMENTO);
const MASCARADOS = ["cep", "estado"];

function valoresDoFormulario({ empresa, endereco }) {
  return {
    razaoSocial: empresa?.razaoSocial || "",
    segmento: empresa?.segmento || "",
    cep: aplicarMascara("cep", endereco?.cep || ""),
    rua: endereco?.rua || "",
    numero: endereco?.numero || "",
    complemento: endereco?.complemento || "",
    bairro: endereco?.bairro || "",
    cidade: endereco?.cidade || "",
    estado: endereco?.estado || "",
  };
}

// Dados da empresa informados no cadastro do franqueador (etapas 1 e 2 do "Criar conta").
// O CNPJ fica só para leitura: é por ele que o franqueado encontra a franqueadora.
// Contas criadas antes do cadastro com empresa não têm empresa: nelas só o endereço aparece.
//   conta: o que veio do /auth/eu; aoSalvar recebe a conta atualizada.
export default function DadosEmpresa({ conta, aoSalvar }) {
  const { empresa } = conta;
  const [salvo, setSalvo] = useState(() => valoresDoFormulario(conta));
  const [valores, setValores] = useState(salvo);
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState({ texto: "", erro: false });
  const [enviando, setEnviando] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);

  async function consultarCep(cep) {
    setBuscandoCep(true);
    try {
      const endereco = await buscarCep(cep);
      setValores((v) => ({ ...v, ...endereco }));
      setErros((atuais) => ({ ...atuais, cep: undefined }));
    } catch (e) {
      setErros((atuais) => ({ ...atuais, cep: e.message }));
    } finally {
      setBuscandoCep(false);
    }
  }

  function mudar(ev) {
    const { name, value } = ev.target;
    const valor = MASCARADOS.includes(name) ? aplicarMascara(name, value) : value;
    setMensagem({ texto: "", erro: false });
    setValores((v) => ({ ...v, [name]: valor }));
    // Só consulta quando o CEP completo muda: a máscara corta o 9º dígito e repetiria a busca.
    const digitos = somenteDigitos(valor);
    if (name === "cep" && digitos.length === 8 && digitos !== somenteDigitos(valores.cep)) consultarCep(valor);
  }

  function validar() {
    const e = {};
    if (empresa) {
      if (!valores.razaoSocial.trim()) e.razaoSocial = "Informe a razão social.";
      if (!SEGMENTOS.includes(valores.segmento)) e.segmento = "Escolha um segmento.";
    }
    if (somenteDigitos(valores.cep).length !== 8) e.cep = "CEP inválido.";
    if (!valores.rua.trim()) e.rua = "Informe a rua.";
    if (!valores.numero.trim()) e.numero = "Informe o número.";
    if (!valores.bairro.trim()) e.bairro = "Informe o bairro.";
    if (!valores.cidade.trim()) e.cidade = "Informe a cidade.";
    if (!/^[A-Z]{2}$/.test(valores.estado)) e.estado = "Ex.: SP";
    return e;
  }

  async function salvar(ev) {
    ev.preventDefault();
    const novos = validar();
    setErros(novos);
    if (Object.keys(novos).length) return;

    const { razaoSocial, segmento, cep, ...endereco } = valores;
    const dados = { endereco: { ...endereco, cep: somenteDigitos(cep) } };
    if (empresa) dados.empresa = { razaoSocial, segmento };

    setEnviando(true);
    try {
      const atualizada = await atualizarEmpresa(dados);
      const gravados = valoresDoFormulario(atualizada);
      setSalvo(gravados);
      setValores(gravados);
      setMensagem({ texto: "Dados da empresa salvos.", erro: false });
      aoSalvar(atualizada);
    } catch (e) {
      if (e.campo) setErros({ [e.campo]: e.message }); // a API diz qual campo barrou
      setMensagem({ texto: e.message, erro: true });
    } finally {
      setEnviando(false);
    }
  }

  function cancelar() {
    setValores(salvo);
    setErros({});
    setMensagem({ texto: "", erro: false });
  }

  // id com prefixo para não repetir os da seção de conta; o name é a chave em "valores".
  const campo = (nome, label, extras = {}) => (
    <CampoConta id={`empresa-${nome}`} name={nome} label={label} value={valores[nome]}
      onChange={mudar} erro={erros[nome]} {...extras} />
  );

  return (
    <section className="config-empresa" aria-labelledby="config-empresa-titulo">
      <h2 id="config-empresa-titulo">Dados da empresa</h2>
      <p className="config-dica">
        {empresa ? "Informados no cadastro da conta. O CNPJ não pode ser alterado." : "Endereço da empresa."}
      </p>

      <form className="config-form" onSubmit={salvar} noValidate>
        <div className="config-grade">
          {empresa && (
            <>
              <div className="config-campo-largo">{campo("razaoSocial", "Razão social")}</div>
              <CampoConta id="empresa-cnpj" label="CNPJ" value={aplicarMascara("cnpj", empresa.cnpj)} readOnly />
              <div className={`config-campo${erros.segmento ? " invalido" : ""}`}>
                <label htmlFor="empresa-segmento">Segmento</label>
                <select id="empresa-segmento" name="segmento" value={valores.segmento} onChange={mudar}
                  aria-invalid={!!erros.segmento}>
                  <option value="" disabled>Escolha</option>
                  {SEGMENTOS.map((s) => <option key={s}>{s}</option>)}
                </select>
                {erros.segmento && <div className="config-campo-erro">{erros.segmento}</div>}
              </div>
            </>
          )}
          {campo("cep", buscandoCep ? "CEP (buscando...)" : "CEP",
            { inputMode: "numeric", autoComplete: "postal-code", placeholder: "00000-000" })}
          <div className="config-cidade-uf">
            {campo("cidade", "Cidade", { autoComplete: "address-level2" })}
            {campo("estado", "UF", { autoComplete: "address-level1" })}
          </div>
          {campo("rua", "Rua", { autoComplete: "address-line1" })}
          {campo("numero", "Número")}
          {campo("bairro", "Bairro")}
          {campo("complemento", "Complemento (opcional)")}
        </div>

        <div className="config-botoes">
          <button className="config-btn config-btn-primario" type="submit" disabled={enviando}>
            {enviando ? "Salvando..." : "Salvar dados da empresa"}
          </button>
          <button className="config-btn config-btn-contorno" type="button" onClick={cancelar} disabled={enviando}>
            Cancelar
          </button>
        </div>

        <div className="config-mensagem" role="status">
          {mensagem.texto && <p className={mensagem.erro ? "erro" : ""}>{mensagem.texto}</p>}
        </div>
      </form>
    </section>
  );
}
