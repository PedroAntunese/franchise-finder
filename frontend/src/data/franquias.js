// Marcas fictícias, usadas só pelo modo simulado (api_simulada.js). Com a API real, as franquias
// são os franqueadores cadastrados (GET /franquias), carregadas pelo hook useFranquias.
export const FRANQUIAS = [
  { id: 1, nome: "Café Delícia", segmento: "Alimentação", cidade: "Sorocaba", investimento: 95, retorno: [18, 24], compatibilidade: 92, cor: "#5b3a2b" },
  { id: 2, nome: "PetMais", segmento: "Pets", cidade: "Campinas", investimento: 78, retorno: [14, 20], compatibilidade: 88, cor: "#1f5f6b" },
  { id: 3, nome: "Barba Real", segmento: "Beleza", cidade: "Votorantim", investimento: 60, retorno: [12, 18], compatibilidade: 81, cor: "#6a407b" },
  { id: 4, nome: "Pão Dourado", segmento: "Alimentação", cidade: "Itu", investimento: 120, retorno: [20, 28], compatibilidade: 79, cor: "#b47630" },
  { id: 5, nome: "FitPoint", segmento: "Saúde", cidade: "Campinas", investimento: 140, retorno: [24, 30], compatibilidade: 74, cor: "#234b9a" },
  { id: 6, nome: "Aprender+", segmento: "Educação", cidade: "Sorocaba", investimento: 85, retorno: [16, 22], compatibilidade: 70, cor: "#2f6b50" },
  { id: 7, nome: "Açaí da Praça", segmento: "Alimentação", cidade: "Sorocaba", investimento: 45, retorno: [10, 14], compatibilidade: 68, cor: "#5a2d6b" },
  { id: 8, nome: "Bicho Feliz", segmento: "Pets", cidade: "Itu", investimento: 110, retorno: [20, 26], compatibilidade: 65, cor: "#2b6c7a" },
  { id: 9, nome: "Unhas & Cia", segmento: "Beleza", cidade: "Sorocaba", investimento: 38, retorno: [9, 12], compatibilidade: 61, cor: "#9a3d5c" },
  { id: 10, nome: "Inglês Já", segmento: "Educação", cidade: "Campinas", investimento: 70, retorno: [15, 20], compatibilidade: 58, cor: "#1d5a8f" },
  { id: 11, nome: "Vida Leve", segmento: "Saúde", cidade: "Votorantim", investimento: 130, retorno: [22, 30], compatibilidade: 55, cor: "#3d6b2f" },
  { id: 12, nome: "Doce Encanto", segmento: "Alimentação", cidade: "Votorantim", investimento: 65, retorno: [12, 16], compatibilidade: 52, cor: "#8a4a2a" },
];

export const ICONE_SEGMENTO = {
  "Alimentação": "alimentacao",
  "Pets": "pets",
  "Beleza": "beleza",
  "Saúde": "saude",
  "Educação": "educacao",
};

// Cor da capa do card, por segmento: as franquias cadastradas não têm cor própria.
export const COR_SEGMENTO = {
  "Alimentação": "#5b3a2b",
  "Pets": "#1f5f6b",
  "Beleza": "#6a407b",
  "Saúde": "#234b9a",
  "Educação": "#2f6b50",
};

// Nome novo de propósito: a lista antiga ("franquias_salvas") guardava ids das marcas fictícias,
// que coincidiriam com ids das empresas reais e marcariam como salva uma marca que ninguém salvou.
export const LISTA_FRANQUIAS_SALVAS = "marcas_salvas";
