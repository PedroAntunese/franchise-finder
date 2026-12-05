import { limparDoc } from './documentos.js';

export function cnpjValido(valor) {
  const cnpj = limparDoc(valor);
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false;

  // Pesos de 2 a 9, aplicados da direita para a esquerda e reiniciando depois do 9.
  const calc = (tam) => {
    let soma = 0;
    let peso = tam - 7;
    for (let i = 0; i < tam; i++) {
      soma += Number(cnpj[i]) * peso--;
      if (peso < 2) peso = 9;
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };

  return calc(12) === Number(cnpj[12]) && calc(13) === Number(cnpj[13]);
}
