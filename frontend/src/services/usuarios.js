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
    atualizarSessao(conta);
    if (conta.email !== antes.email) trocarDonoDasListas(antes.email, conta.email);
    return conta;
}

// Só o franqueador. dados: { empresa: { razaoSocial, segmento }, endereco: { cep, rua, ... } }.
// O CNPJ não muda. Contas sem empresa (criadas antes do cadastro com empresa) mandam só o endereço.
export async function atualizarEmpresa(dados) {
    const conta = await requisicao(`/usuarios/${obterUsuario().id}/empresa`, "PUT", dados);
    atualizarSessao(conta); // a razão social é o nome de exibição do franqueador
    return conta;
}

// O nome e o e-mail aparecem no cabeçalho e no Feed, que leem a sessão salva no navegador.
// Lá vai o nome de exibição (razão social para franqueador, unidade para franqueado), e não
// conta.nome, que é o nome do responsável editado em Configurações.
function atualizarSessao(conta) {
    const nome = conta.nomeExibicao ?? conta.nome;
    salvarSessao(obterToken(), { id: conta.id, nome, email: conta.email, tipo: conta.tipo });
}

// A sessão guarda o nome do momento do login. Se ele mudar depois (ex.: login feito antes de a
// razão social virar o nome de exibição), o cabeçalho e o Feed ficariam com o nome velho até sair e
// entrar de novo. Por isso a conta é conferida uma vez por carregamento do app.
let conferencia = null;
export function conferirSessao() {
    if (!conferencia) {
        conferencia = buscarMinhaConta()
            .then((conta) => {
                const antes = obterUsuario();
                const nome = conta.nomeExibicao ?? conta.nome;
                if (antes && antes.nome !== nome) salvarSessao(obterToken(), { ...antes, nome });
            })
            // 401: a requisicao() já encerrou a sessão. Outros erros (API fora) não mudam nada.
            .catch(() => {});
    }
    return conferencia;
}

export async function excluirConta() {
    await requisicao(`/usuarios/${obterUsuario().id}`, "DELETE");
    encerrarSessao();
}

// Perfil público de outro usuário, aberto ao clicar no autor de um post.
export function buscarPerfil(id) {
    return requisicao(`/usuarios/${id}/perfil`);
}
