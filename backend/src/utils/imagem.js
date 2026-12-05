// A foto chega do front como "data URL": data:image/jpeg;base64,/9j/4AAQ...
import AppError from './AppError.js';

const FORMATO_DA_IMAGEM = /^data:(image\/(?:jpeg|png|webp|gif));base64,(.+)$/;
const TAMANHO_MAXIMO_DA_IMAGEM = 2 * 1024 * 1024; // 2 MB por foto, já reduzida pelo front

// Converte a data URL em { tipo, dados } para gravar no banco.
export function lerImagem(dataUrl) {
  const partes = typeof dataUrl === 'string' ? dataUrl.match(FORMATO_DA_IMAGEM) : null;
  if (!partes) throw new AppError('Envie apenas imagens JPG, PNG, WEBP ou GIF', 400);

  const dados = Buffer.from(partes[2], 'base64');
  if (dados.length > TAMANHO_MAXIMO_DA_IMAGEM) throw new AppError('Cada foto pode ter no máximo 2 MB', 400);

  return { tipo: partes[1], dados };
}
