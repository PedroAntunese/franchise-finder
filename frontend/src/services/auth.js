import { requisicao, salvarSessao } from "./api";

export async function login(dados) {
    const resposta = await requisicao("/auth/login", "POST", { email: dados.email.trim(), senha: dados.senha });
    salvarSessao(resposta.token, resposta.usuario);
    return resposta;
}

export async function cadastrar(dados) {
    const { perfil, ...resto } = dados;
    return requisicao("/auth/cadastro", "POST", { ...resto, tipo: perfil });
}

// dados = { empresa, endereco, responsavel }. Não leva tipo: a rota já define que é franqueador.
export async function cadastrarFranqueador(dados) {
    return requisicao("/auth/cadastro/franqueador", "POST", dados);
}

// campo é "cnpj" ou "email". Devolve true se ainda não houver cadastro com esse valor.
export async function verificarDisponibilidade(campo, valor) {
    const resposta = await requisicao(`/auth/disponibilidade?${campo}=${encodeURIComponent(valor)}`);
    return resposta.disponivel;
}
