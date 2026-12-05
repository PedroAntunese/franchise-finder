import { requisicao } from "./api";

// Dados da franquia para os investidores, do franqueador logado. A resposta traz também
// `completo` e `faltando` (campos obrigatórios vazios), que alimentam o aviso "!".
export function buscarDadosInvestidor() {
    return requisicao("/franquias/minha/dados-investidor");
}

// fotos: os endereços das fotos que ficam ("/franquias/fotos/7") e as novas como data URL.
export function salvarDadosInvestidor(dados) {
    return requisicao("/franquias/minha/dados-investidor", "PUT", dados);
}
