// Respostas falsas usadas enquanto o banco de dados não está pronto.
// Liga com REACT_APP_SIMULAR_API=true no frontend/.env. Nada aqui é gravado.
// O formato imita o do back-end, assim as telas não mudam quando a API real entrar.

// Posts e comentários do modo simulado. Somem ao recarregar a página.
const postsSimulados = [];
const comentariosSimulados = {}; // { idDoPost: [comentários] }
let ultimoIdDePost = 0; // contador, e não o tamanho da lista, para não repetir id depois de uma exclusão

function usuarioLogado() {
    return JSON.parse(localStorage.getItem("franchise_usuario"));
}

export async function respostaSimulada(url, metodo, dados) {
    if (url === "/auth/login" && metodo === "POST") {
        return {
            token: "token-simulado",
            usuario: { id: 1, nome: "Usuário Teste", email: dados.email, tipo: "franqueador" }
        };
    }
    if (url === "/auth/cadastro" && metodo === "POST") {
        return { id: 1, nome: dados.nome, email: dados.email, tipo: dados.tipo };
    }
    if (url === "/auth/cadastro/franqueador" && metodo === "POST") {
        const { nome, email } = dados.responsavel;
        return { id: 1, nome, email, tipo: "franqueador" };
    }
    if (url.startsWith("/auth/disponibilidade") && metodo === "GET") {
        return { disponivel: true };
    }
    if (url === "/auth/solicitacao-franqueado" && metodo === "POST") {
        return { parceira: true, marca: "Franquia Simulada" };
    }
    if (url === "/auth/eu" && metodo === "GET") {
        return { telefone: null, ...usuarioLogado() };
    }
    if (/^\/usuarios\/\d+$/.test(url) && metodo === "PUT") {
        const { senhaAtual, novaSenha, ...resto } = dados;
        return { ...usuarioLogado(), ...resto, telefone: resto.telefone || null };
    }
    if (/^\/usuarios\/\d+$/.test(url) && metodo === "DELETE") {
        return null;
    }
    const [, idDoPerfil] = url.match(/^\/usuarios\/(\d+)\/perfil$/) || [];
    if (idDoPerfil && metodo === "GET") {
        const autor = postsSimulados.find((p) => p.autor.id === Number(idDoPerfil))?.autor || usuarioLogado();
        return {
            ...autor,
            membroDesde: new Date().toISOString(),
            cidade: null,
            unidade: null,
            publicacoes: postsSimulados.filter((p) => p.autor.id === autor.id).length,
        };
    }
    if (url === "/posts" && metodo === "GET") {
        return [...postsSimulados];
    }
    if (url === "/posts" && metodo === "POST") {
        const usuario = usuarioLogado();
        const post = {
            id: ++ultimoIdDePost,
            legenda: dados.legenda.trim(),
            criadoEm: new Date().toISOString(),
            autor: { id: usuario.id, nome: usuario.nome, tipo: usuario.tipo },
            imagens: dados.imagens, // aqui a foto fica como data URL, sem passar por servidor
            curtidas: 0,
            comentarios: 0,
            curtiu: false,
        };
        postsSimulados.unshift(post);
        return post;
    }
    if (url === "/posts/meus" && metodo === "GET") {
        return postsSimulados.filter((p) => p.autor.id === usuarioLogado().id);
    }
    const [, idEditado] = url.match(/^\/posts\/(\d+)$/) || [];
    const indice = postsSimulados.findIndex((p) => p.id === Number(idEditado));
    if (indice >= 0 && metodo === "PUT") {
        postsSimulados[indice].legenda = dados.legenda.trim();
        return { ...postsSimulados[indice] };
    }
    if (indice >= 0 && metodo === "DELETE") {
        postsSimulados.splice(indice, 1);
        return null;
    }

    // /posts/7/curtida e /posts/7/comentarios
    const [, idDoPost, acao] = url.match(/^\/posts\/(\d+)\/(curtida|comentarios)$/) || [];
    const post = postsSimulados.find((p) => p.id === Number(idDoPost));
    if (post && acao === "curtida") {
        const curtiu = metodo === "PUT";
        if (curtiu !== post.curtiu) post.curtidas += curtiu ? 1 : -1;
        post.curtiu = curtiu;
        return { curtiu, curtidas: post.curtidas };
    }
    if (post && acao === "comentarios") {
        const lista = comentariosSimulados[post.id] || [];
        comentariosSimulados[post.id] = lista;
        if (metodo === "GET") return [...lista];

        const usuario = usuarioLogado();
        const comentario = {
            id: lista.length + 1,
            texto: dados.texto.trim(),
            criadoEm: new Date().toISOString(),
            autor: { id: usuario.id, nome: usuario.nome, tipo: usuario.tipo },
        };
        lista.push(comentario);
        post.comentarios = lista.length;
        return comentario;
    }
    throw new Error("A rota " + metodo + " " + url + " ainda não existe no modo simulado.");
}
