import * as repositorio from '../repositories/franquia.repository.js';
import AppError from '../utils/AppError.js';
import { lerImagem } from '../utils/imagem.js';

// Investimento e prazo de retorno vêm dos dados que o franqueador preencheu; sem eles a tela mostra "A informar".
// Compatibilidade ainda não existe. "foto" é a primeira foto da franquia, usada de capa nos cards.
export async function listar() {
  const franquias = await repositorio.listar();
  return franquias.map(({ fotoId, investimentoMinimo, investimentoMaximo, paybackMeses, ...franquia }) => ({
    ...franquia,
    investimentoMinimo: numeroOuNulo(investimentoMinimo),
    investimentoMaximo: numeroOuNulo(investimentoMaximo),
    paybackMeses: numeroOuNulo(paybackMeses),
    foto: fotoId ? `/franquias/fotos/${fotoId}` : null,
  }));
}

// Dados de uma franquia para qualquer usuário logado ver. Só o que é para investidor: sem "faltando" e "completo",
// que são avisos para o próprio dono.
export async function buscarDadosPublicos(franqueadorId) {
  const id = Number(franqueadorId);
  if (!Number.isInteger(id) || id < 1) throw new AppError('Franquia não encontrada', 404);

  const { faltando, completo, ...dados } = await buscarDadosInvestidor(id);
  return dados;
}

const numeroOuNulo = (valor) => (valor === null || valor === undefined ? null : Number(valor));

// ---------- Dados do investidor ----------

const MAXIMO_DE_FOTOS = 5; // o mesmo limite dos posts
const LIMITE_EM_REAIS = 9_999_999_999;
const FOTO_JA_SALVA = /^\/franquias\/fotos\/(\d+)$/;

// Cada campo do formulário: nome na API, coluna no banco, tipo e se é obrigatório para o perfil ficar completo.
// "Obrigatório" aqui só decide o aviso "!" da tela; salvar com campos vazios é permitido.
const CAMPOS = [
  { nome: 'investimentoMinimo', coluna: 'investimento_minimo', rotulo: 'Investimento mínimo', tipo: 'reais', obrigatorio: true },
  { nome: 'investimentoMaximo', coluna: 'investimento_maximo', rotulo: 'Investimento máximo', tipo: 'reais', obrigatorio: true },
  { nome: 'taxaFranquia', coluna: 'taxa_franquia', rotulo: 'Taxa de franquia', tipo: 'reais', obrigatorio: true },
  { nome: 'royalties', coluna: 'royalties', rotulo: 'Royalties', tipo: 'porcentagem', obrigatorio: true },
  { nome: 'faturamentoMedio', coluna: 'faturamento_medio', rotulo: 'Faturamento médio mensal', tipo: 'reais', obrigatorio: true },
  { nome: 'paybackMeses', coluna: 'payback_meses', rotulo: 'Prazo de retorno', tipo: 'inteiro', maximo: 600, obrigatorio: true },
  { nome: 'unidadesProprias', coluna: 'unidades_proprias', rotulo: 'Unidades próprias', tipo: 'inteiro', maximo: 100000, obrigatorio: true },
  { nome: 'unidadesFranqueadas', coluna: 'unidades_franqueadas', rotulo: 'Unidades franqueadas', tipo: 'inteiro', maximo: 100000, obrigatorio: true },
  { nome: 'taxaMarketing', coluna: 'taxa_marketing', rotulo: 'Taxa de marketing', tipo: 'porcentagem' },
  { nome: 'capitalGiro', coluna: 'capital_giro', rotulo: 'Capital de giro', tipo: 'reais' },
  { nome: 'custoInstalacao', coluna: 'custo_instalacao', rotulo: 'Custo de instalação', tipo: 'reais' },
  { nome: 'margemLucro', coluna: 'margem_lucro', rotulo: 'Margem de lucro', tipo: 'porcentagem' },
  { nome: 'ticketMedio', coluna: 'ticket_medio', rotulo: 'Ticket médio', tipo: 'reais' },
  { nome: 'anoFundacao', coluna: 'ano_fundacao', rotulo: 'Ano de fundação', tipo: 'ano' },
  { nome: 'areaMinima', coluna: 'area_minima', rotulo: 'Área mínima', tipo: 'inteiro', maximo: 65000 },
  { nome: 'prazoContrato', coluna: 'prazo_contrato', rotulo: 'Prazo do contrato', tipo: 'inteiro', maximo: 100 },
  { nome: 'perfilFranqueado', coluna: 'perfil_franqueado', rotulo: 'Perfil do franqueado', tipo: 'texto', maximo: 500 },
  { nome: 'suporte', coluna: 'suporte', rotulo: 'Suporte oferecido', tipo: 'texto', maximo: 1000 },
];

export async function buscarDadosInvestidor(usuarioId) {
  const [linha, fotos] = await Promise.all([
    repositorio.buscarDadosInvestidor(usuarioId),
    repositorio.listarIdsDasFotos(usuarioId),
  ]);
  return formatar(linha, fotos);
}

// dados: { investimentoMinimo, ..., fotos: ["/franquias/fotos/7", "data:image/jpeg;base64,..."] }
// Em "fotos" vão as que já estavam salvas (o endereço) e as novas (data URL). Quem não estiver na lista é apagada.
export async function salvarDadosInvestidor(usuarioId, dados) {
  const valores = {};
  for (const campo of CAMPOS) valores[campo.coluna] = ler(campo, dados[campo.nome]);

  const { investimento_minimo: minimo, investimento_maximo: maximo } = valores;
  if (minimo !== null && maximo !== null && minimo > maximo) {
    recusar('O investimento mínimo não pode ser maior que o máximo', 'investimentoMinimo');
  }

  const fotos = dados.fotos === undefined ? undefined : await lerFotos(usuarioId, dados.fotos);

  await repositorio.salvarDadosInvestidor(usuarioId, valores, fotos);
  return buscarDadosInvestidor(usuarioId);
}

export async function buscarFoto(id) {
  const foto = await repositorio.buscarFoto(id);
  if (!foto) throw new AppError('Foto não encontrada', 404);
  return foto;
}

// Campo vazio vira NULL; qualquer outra coisa precisa ser válida para o tipo do campo.
function ler(campo, valor) {
  if (valor === undefined || valor === null || (typeof valor === 'string' && valor.trim() === '')) return null;

  if (campo.tipo === 'texto') {
    if (typeof valor !== 'string') recusar(`${campo.rotulo} inválido`, campo.nome);
    const texto = valor.trim();
    if (texto.length > campo.maximo) recusar(`${campo.rotulo} pode ter no máximo ${campo.maximo} caracteres`, campo.nome);
    return texto;
  }

  const numero = typeof valor === 'number' ? valor : Number(valor);
  if (!Number.isFinite(numero) || numero < 0) recusar(`${campo.rotulo} precisa ser um número válido`, campo.nome);

  switch (campo.tipo) {
    case 'reais':
      if (numero > LIMITE_EM_REAIS) recusar(`${campo.rotulo} é alto demais`, campo.nome);
      return Math.round(numero * 100) / 100;
    case 'porcentagem':
      if (numero > 100) recusar(`${campo.rotulo} não pode passar de 100%`, campo.nome);
      return Math.round(numero * 100) / 100;
    case 'ano':
      if (!Number.isInteger(numero) || numero < 1800 || numero > new Date().getFullYear()) {
        recusar(`${campo.rotulo} inválido`, campo.nome);
      }
      return numero;
    default: // inteiro
      if (!Number.isInteger(numero) || numero > campo.maximo) recusar(`${campo.rotulo} inválido`, campo.nome);
      return numero;
  }
}

// Separa as fotos que já existem (só o id) das novas (arquivo), conferindo que as antigas são do próprio usuário.
async function lerFotos(usuarioId, recebidas) {
  if (!Array.isArray(recebidas)) recusar('Lista de fotos inválida', 'fotos');
  if (recebidas.length > MAXIMO_DE_FOTOS) recusar(`Escolha no máximo ${MAXIMO_DE_FOTOS} fotos`, 'fotos');

  const minhas = await repositorio.listarIdsDasFotos(usuarioId);

  return recebidas.map((foto) => {
    const id = typeof foto === 'string' ? Number(foto.match(FOTO_JA_SALVA)?.[1]) : NaN;
    if (!Number.isNaN(id)) {
      if (!minhas.includes(id)) recusar('Foto não encontrada', 'fotos');
      return { id };
    }
    return lerImagem(foto);
  });
}

// Formato que o front recebe: números de verdade (o MySQL devolve DECIMAL como texto) e as fotos como endereços.
function formatar(linha, idsDasFotos) {
  const resposta = {};
  const faltando = [];

  for (const campo of CAMPOS) {
    const valor = linha?.[campo.coluna] ?? null;
    resposta[campo.nome] = valor !== null && campo.tipo !== 'texto' ? Number(valor) : valor;
    if (campo.obrigatorio && valor === null) faltando.push(campo.nome);
  }
  if (idsDasFotos.length === 0) faltando.push('fotos');

  resposta.fotos = idsDasFotos.map((id) => `/franquias/fotos/${id}`);
  resposta.faltando = faltando; // nomes dos campos obrigatórios ainda vazios, na ordem do formulário
  resposta.completo = faltando.length === 0;
  return resposta;
}

function recusar(mensagem, campo) {
  throw new AppError(mensagem, 400, campo);
}
