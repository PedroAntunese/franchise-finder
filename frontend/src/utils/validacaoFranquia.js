import { somenteDigitos } from "./mascaras";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function cnpjValido(valor) {
  const n = somenteDigitos(valor);
  if (n.length !== 14 || /^(\d)\1+$/.test(n)) return false;
  const digito = (base) => {
    let soma = 0;
    let peso = base.length - 7;
    for (const d of base) {
      soma += Number(d) * peso--;
      if (peso < 2) peso = 9;
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  const base = n.slice(0, 12);
  const d1 = digito(base);
  const d2 = digito(base + d1);
  return n === base + d1 + d2;
}

export function cpfValido(valor) {
  const n = somenteDigitos(valor);
  if (n.length !== 11 || /^(\d)\1+$/.test(n)) return false;
  const digito = (base) => {
    let soma = 0;
    for (let i = 0; i < base.length; i++) soma += Number(base[i]) * (base.length + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  const base = n.slice(0, 9);
  const d1 = digito(base);
  const d2 = digito(base + d1);
  return n === base + d1 + d2;
}

export function validarEndereco(v) {
  const e = {};
  if (somenteDigitos(v.cep).length !== 8) e.cep = "Informe um CEP válido.";
  if (!v.rua.trim()) e.rua = "Informe a rua.";
  if (!v.bairro.trim()) e.bairro = "Informe o bairro.";
  if (!v.numero.trim()) e.numero = "Informe o número.";
  if (!v.cidade.trim()) e.cidade = "Informe a cidade.";
  if (v.estado.length !== 2) e.estado = "Use a sigla (UF).";
  return e;
}

function validarAcesso(v) {
  const e = {};
  if (!EMAIL.test(v.email.trim())) e.email = "Informe um e-mail válido.";
  if (v.senha.length < 8) e.senha = "A senha deve ter pelo menos 8 caracteres.";
  if (v.confirmar !== v.senha) e.confirmar = "As senhas não conferem.";
  return e;
}

// Idade completa hoje para uma data "AAAA-MM-DD" (formato do <input type="date">),
// ou null se a data não existir ou estiver no futuro. A API faz a mesma conta.
export function idadeEm(data) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data || "");
  if (!partes) return null;
  const [ano, mes, dia] = partes.slice(1).map(Number);
  const nascimento = new Date(ano, mes - 1, dia);
  if (nascimento.getMonth() !== mes - 1 || nascimento.getDate() !== dia) return null;

  const hoje = new Date();
  if (nascimento > hoje) return null;
  const jaFezAniversario = hoje.getMonth() + 1 > mes || (hoje.getMonth() + 1 === mes && hoje.getDate() >= dia);
  return hoje.getFullYear() - ano - (jaFezAniversario ? 0 : 1);
}

// Etapa 1 do cadastro do franqueador
export function validarEmpresa(v) {
  const e = {};
  if (!somenteDigitos(v.cnpj)) e.cnpj = "Informe o CNPJ.";
  else if (!cnpjValido(v.cnpj)) e.cnpj = "Informe um CNPJ válido.";
  if (!v.razaoSocial.trim()) e.razaoSocial = "Informe a razão social.";
  if (!v.segmento) e.segmento = "Escolha um segmento.";
  return e;
}

// Etapa 3 do cadastro do franqueador. A etapa 2 usa validarEndereco.
export function validarResponsavel(v) {
  const e = {};
  const idade = idadeEm(v.dataNascimento);
  const telefone = somenteDigitos(v.telefone).length;
  if (!v.nome.trim()) e.nome = "Informe o nome.";
  if (!v.sobrenome.trim()) e.sobrenome = "Informe o sobrenome.";
  if (!v.dataNascimento) e.dataNascimento = "Informe a data de nascimento.";
  else if (idade === null || idade > 120) e.dataNascimento = "Informe uma data válida.";
  else if (idade < 18) e.dataNascimento = "O responsável precisa ter 18 anos ou mais.";
  if (!cpfValido(v.cpf)) e.cpf = "Informe um CPF válido.";
  if (telefone && telefone !== 10 && telefone !== 11) e.telefone = "Informe o telefone com DDD.";
  Object.assign(e, validarAcesso(v));
  if (!v.termos) e.termos = "É preciso aceitar os termos para continuar.";
  return e;
}