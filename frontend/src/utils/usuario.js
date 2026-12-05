// Funções de apresentação do usuário logado, usadas no cabeçalho e no Feed.
const ROTULOS_TIPO = { franqueador: "Franqueador", franqueado: "Franqueado", investidor: "Investidor" };

export function primeiroNome(nome) { return nome.split(" ")[0]; }

// Franqueador e franqueado aparecem pela razão social ou pelo nome da unidade, que vêm da API no
// lugar do nome da pessoa. Cortar no primeiro espaço deixaria "Café" de "Café Delícia Ltda".
export const TIPOS_EMPRESA = ["franqueador", "franqueado"];

// Como chamar o usuário numa saudação: o nome inteiro da empresa, ou o primeiro nome da pessoa.
export function nomeDeTratamento(usuario) {
    return TIPOS_EMPRESA.includes(usuario.tipo) ? usuario.nome : primeiroNome(usuario.nome);
}

// "Matheus Prado" vira "MP".
export function iniciais(nome) {
    return nome.split(" ").filter(parte => parte).slice(0, 2)
        .map(parte => parte[0].toUpperCase()).join("");
}

export function rotuloTipo(tipo) { return ROTULOS_TIPO[tipo] || tipo; }
