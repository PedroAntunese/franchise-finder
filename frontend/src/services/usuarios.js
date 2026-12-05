import { requisicao, obterToken, obterUsuario, salvarSessao, encerrarSessao } from "./api";
import { trocarDonoDasListas } from "../hooks/useListaSalva";

// Dados da própria conta, com o telefone (a sessão guarda só id, nome, e-mail e tipo).
export function buscarMinhaConta() {
    return requisicao("/auth/eu");
}

// dados: { nome, email, telefone } e, para trocar a senha, também { senhaAtual, novaSenha }.
export async function atualizarConta(dados) {
    const antes = obterUsuario();
    const conta = await requisicao(`/usuarios/${antes.id}`, "PUT", dados);

    // O nome e o e-mail aparecem no cabeçalho e no Feed, que leem a sessão salva no navegador.
    // Lá vai o nome de exibição (razão social para franqueador, unidade para franqueado), e não
    // conta.nome, que é o nome do responsável editado em Configurações.
    const nome = conta.nomeExibicao ?? conta.nome;
    salvarSessao(obterToken(), { id: conta.id, nome, email: conta.email, tipo: conta.tipo });
    if (conta.email !== antes.email) trocarDonoDasListas(antes.email, conta.email);
    return conta;
}

export async function excluirConta() {
    await requisicao(`/usuarios/${obterUsuario().id}`, "DELETE");
    encerrarSessao();
}

// Perfil público de outro usuário, aberto ao clicar no autor de um post.
export function buscarPerfil(id) {
    return requisicao(`/usuarios/${id}/perfil`);
}
