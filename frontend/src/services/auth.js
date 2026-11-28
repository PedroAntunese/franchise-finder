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
