import { requisicao } from "./api";

// Franqueadores cadastrados: [{ id, nome (razão social), segmento, cidade, estado, franqueadorId,
// investimentoMinimo, investimentoMaximo, paybackMeses, foto }]. Os quatro últimos vêm null enquanto
// o franqueador não preenche os dados do investidor.
export function listarFranquias() {
    return requisicao("/franquias");
}

// Todos os dados e fotos que o franqueador preencheu, para a janela de detalhes.
export function buscarDadosDaFranquia(franqueadorId) {
    return requisicao(`/franquias/${franqueadorId}/dados-investidor`);
}
