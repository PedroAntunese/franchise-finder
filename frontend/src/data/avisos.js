export const AVISOS = [
  {
    id: 1,
    grupo: "Hoje",
    categoria: "mensagens",
    icone: "mensagens",
    destaque: "Carla Mendes",
    depois: " respondeu sua mensagem no Café Delícia.",
    quando: "há 20 min",
  },
  {
    id: 2,
    grupo: "Hoje",
    categoria: "marcas",
    icone: "estrela",
    antes: "Nova franquia ",
    destaque: "92% compatível",
    depois: " com o seu perfil: Café Delícia.",
    quando: "há 2 h",
  },
  {
    id: 3,
    grupo: "Hoje",
    categoria: "marcas",
    icone: "curtir",
    destaque: "PetMais",
    depois: " curtiu seu comentário.",
    quando: "há 5 h",
  },
  {
    id: 4,
    grupo: "Esta semana",
    categoria: "marcas",
    icone: "megafone",
    destaque: "Barba Real",
    depois: " publicou uma novidade.",
    quando: "ontem",
  },
  {
    id: 5,
    grupo: "Esta semana",
    categoria: "perfil",
    icone: "olho",
    antes: "Seu perfil teve ",
    destaque: "32 visitas",
    depois: " nesta semana.",
    quando: "2 dias atrás",
  },
];

// Avisos que já chegam lidos para quem nunca abriu a tela.
export const LIDOS_INICIAIS = [4, 5];

export const LISTA_LIDOS = "avisos_lidos";
