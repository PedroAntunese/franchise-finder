// Cadastro do franqueador (assistente de 3 etapas da tela "Criar conta").
// Repete aqui todas as regras do front: a tela ajuda quem preenche, mas quem garante é a API.
import bcrypt from 'bcryptjs';
import * as repositorio from '../repositories/franqueador.repository.js';
import * as usuarios from '../repositories/usuario.repository.js';
import AppError from '../utils/AppError.js';
import { cpfValido } from '../utils/cpf.js';
import { cnpjValido } from '../utils/cnpj.js';
import { limparDoc } from '../utils/documentos.js';
import { FORMATO_DE_EMAIL, TAMANHO_MINIMO_DA_SENHA } from './auth.service.js';

// Precisa bater com as chaves de ICONE_SEGMENTO em frontend/src/data/franquias.js,
// que é de onde a tela tira as opções.
const SEGMENTOS = ['Alimentação', 'Pets', 'Beleza', 'Saúde', 'Educação'];

// Corpo esperado: { empresa: {...}, endereco: {...}, responsavel: {...} }.
// Cada erro informa o campo, para a tela abrir a etapa certa. A ordem das checagens segue
// a das etapas, então o erro devolvido é sempre o primeiro campo inválido do formulário.
export async function cadastrar(dados) {
  const empresa = lerEmpresa(objeto(dados.empresa));
  const endereco = lerEndereco(objeto(dados.endereco));
  const responsavel = lerResponsavel(objeto(dados.responsavel));

  if (await repositorio.cnpjEmUso(empresa.cnpj)) emUso('cnpj');
  if (await usuarios.buscarPorEmail(responsavel.email)) emUso('email');

  const usuario = {
    nome: responsavel.nome,
    email: responsavel.email,
    telefone: responsavel.telefone || null,
    senhaHash: await bcrypt.hash(responsavel.senha, 10),
    // O tipo vem da rota, nunca do corpo: um "tipo": "admin" enviado pelo cliente é ignorado.
    tipo: 'franqueador',
  };

  try {
    return await repositorio.criar({ usuario, responsavel, empresa, endereco });
  } catch (erro) {
    // Duas pessoas cadastrando o mesmo CNPJ ou e-mail ao mesmo tempo passam pela checagem acima;
    // a restrição UNIQUE do banco barra a segunda, e aqui isso vira a mensagem do campo.
    if (erro.code === 'ER_DUP_ENTRY') {
      const regraQueBarrou = erro.sqlMessage.split(' for key ').pop();
      const campo = ['cnpj', 'cpf', 'email'].find((c) => regraQueBarrou.includes(c));
      if (campo) emUso(campo);
    }
    throw erro;
  }
}

// Usado pela tela ao sair do campo de CNPJ ou de e-mail, antes do envio final.
export async function verificarDisponibilidade({ cnpj, email }) {
  if (cnpj !== undefined) {
    const limpo = limparDoc(cnpj);
    if (!cnpjValido(limpo)) recusar('CNPJ inválido', 'cnpj');
    return { disponivel: !(await repositorio.cnpjEmUso(limpo)) };
  }
  if (email !== undefined) {
    const limpo = texto(email).toLowerCase();
    if (!FORMATO_DE_EMAIL.test(limpo)) recusar('Informe um e-mail válido', 'email');
    return { disponivel: !(await usuarios.buscarPorEmail(limpo)) };
  }
  recusar('Informe o cnpj ou o email a verificar');
}

// Tela "Solicitar acesso" do franqueado: o CNPJ informado é o da franqueadora da marca.
// CNPJ fora da rede não é erro: a tela mostra um aviso próprio, então volta parceira: false.
// O pedido ainda não é gravado; quando houver tabela de solicitações, ele entra aqui.
export async function solicitarAcessoDeFranqueado(dados) {
  const cnpj = limparDoc(dados.cnpj);
  const email = texto(dados.email).toLowerCase();

  if (!cnpj) recusar('Informe o CNPJ da unidade franqueadora', 'cnpj');
  if (!cnpjValido(cnpj)) recusar('CNPJ inválido', 'cnpj');
  if (!FORMATO_DE_EMAIL.test(email)) recusar('Informe um e-mail válido', 'email');

  const empresa = await repositorio.buscarEmpresaPorCnpj(cnpj);
  return empresa ? { parceira: true, marca: empresa.razaoSocial } : { parceira: false };
}

// Edição pelas Configurações (PUT /usuarios/:id/empresa): as mesmas regras do cadastro, menos o CNPJ,
// que não muda porque é por ele que o franqueado encontra a franqueadora (solicitarAcessoDeFranqueado).
// A empresa é opcional: contas criadas antes do cadastro com empresa só têm o endereço.
export function lerEdicaoDaEmpresa(dados) {
  const empresa = dados.empresa ? lerRazaoESegmento(objeto(dados.empresa)) : null;
  const endereco = lerEndereco(objeto(dados.endereco));
  return { empresa, endereco: { ...endereco, complemento: endereco.complemento || null } };
}

// ---------- Etapa 1: empresa ----------

function lerEmpresa(dados) {
  const cnpj = limparDoc(dados.cnpj);
  if (!cnpj) recusar('Informe o CNPJ', 'cnpj');
  if (!cnpjValido(cnpj)) recusar('CNPJ inválido', 'cnpj');
  return { cnpj, ...lerRazaoESegmento(dados) };
}

function lerRazaoESegmento(dados) {
  const empresa = { razaoSocial: texto(dados.razaoSocial), segmento: texto(dados.segmento) };
  if (!empresa.razaoSocial) recusar('Informe a razão social', 'razaoSocial');
  if (!SEGMENTOS.includes(empresa.segmento)) recusar('Escolha um segmento', 'segmento');
  return empresa;
}

// ---------- Etapa 2: endereço da empresa ----------

function lerEndereco(dados) {
  const endereco = {
    cep: limparDoc(dados.cep),
    rua: texto(dados.rua),
    numero: texto(dados.numero),
    complemento: texto(dados.complemento),
    bairro: texto(dados.bairro),
    cidade: texto(dados.cidade),
    estado: texto(dados.estado).toUpperCase(),
  };

  if (endereco.cep.length !== 8) recusar('CEP inválido', 'cep');
  if (!endereco.rua) recusar('Informe a rua', 'rua');
  if (!endereco.bairro) recusar('Informe o bairro', 'bairro');
  if (!endereco.numero) recusar('Informe o número', 'numero');
  if (!endereco.cidade) recusar('Informe a cidade', 'cidade');
  if (!/^[A-Z]{2}$/.test(endereco.estado)) recusar('Informe o estado com 2 letras (ex.: SP)', 'estado');

  return endereco;
}

// ---------- Etapa 3: responsável e acesso ----------

function lerResponsavel(dados) {
  const responsavel = {
    nome: texto(dados.nome),
    sobrenome: texto(dados.sobrenome),
    dataNascimento: texto(dados.dataNascimento),
    cpf: limparDoc(dados.cpf),
    telefone: limparDoc(dados.telefone),
    email: texto(dados.email).toLowerCase(),
    senha: typeof dados.senha === 'string' ? dados.senha : '',
  };

  if (!responsavel.nome) recusar('Informe o nome', 'nome');
  if (!responsavel.sobrenome) recusar('Informe o sobrenome', 'sobrenome');
  if (!responsavel.dataNascimento) recusar('Informe a data de nascimento', 'dataNascimento');
  const idade = idadeEm(responsavel.dataNascimento);
  if (idade === null || idade > 120) recusar('Data de nascimento inválida', 'dataNascimento');
  if (idade < 18) recusar('O responsável precisa ter 18 anos ou mais', 'dataNascimento');
  if (!cpfValido(responsavel.cpf)) recusar('CPF inválido', 'cpf');
  if (responsavel.telefone && ![10, 11].includes(responsavel.telefone.length)) {
    recusar('Telefone inválido: informe o DDD e o número', 'telefone');
  }
  if (!FORMATO_DE_EMAIL.test(responsavel.email)) recusar('Informe um e-mail válido', 'email');
  if (responsavel.senha.length < TAMANHO_MINIMO_DA_SENHA) {
    recusar(`A senha precisa ter pelo menos ${TAMANHO_MINIMO_DA_SENHA} caracteres`, 'senha');
  }

  return responsavel;
}

// ---------- Ajudantes ----------

// Idade completa hoje para uma data "AAAA-MM-DD", ou null se a data não existir (ex.: 2001-02-30)
// ou estiver no futuro.
function idadeEm(data) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);
  if (!partes) return null;
  const [ano, mes, dia] = partes.slice(1).map(Number);
  const nascimento = new Date(Date.UTC(ano, mes - 1, dia));
  if (nascimento.getUTCMonth() !== mes - 1 || nascimento.getUTCDate() !== dia) return null;

  const hoje = new Date();
  if (nascimento > hoje) return null;
  const jaFezAniversario = hoje.getMonth() + 1 > mes || (hoje.getMonth() + 1 === mes && hoje.getDate() >= dia);
  return hoje.getFullYear() - ano - (jaFezAniversario ? 0 : 1);
}

function objeto(valor) {
  return valor && typeof valor === 'object' && !Array.isArray(valor) ? valor : {};
}

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function recusar(mensagem, campo) {
  throw new AppError(mensagem, 400, campo);
}

function emUso(campo) {
  const nomes = { cnpj: 'CNPJ', cpf: 'CPF', email: 'E-mail' };
  throw new AppError(`${nomes[campo]} já cadastrado`, 409, campo);
}
