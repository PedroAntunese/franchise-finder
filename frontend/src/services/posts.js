import { requisicao, URL_API } from "./api";

export function listarPosts() {
    return requisicao("/posts");
}

// imagens: lista de data URLs (veja reduzirImagem em utils/imagem.js)
export function publicarPost(legenda, imagens) {
    return requisicao("/posts", "POST", { legenda, imagens });
}

// Posts do usuário logado, para a aba "Minhas publicações" das Configurações.
export function listarMeusPosts() {
    return requisicao("/posts/meus");
}

export function atualizarPost(id, legenda) {
    return requisicao(`/posts/${id}`, "PUT", { legenda });
}

export function excluirPost(id) {
    return requisicao(`/posts/${id}`, "DELETE");
}

// A API devolve o endereço da foto sem o servidor ("/posts/imagens/7").
// No modo simulado a foto já vem pronta ("data:image/jpeg;base64,...").
export function enderecoDaImagem(imagem) {
    return imagem.startsWith("data:") ? imagem : URL_API + imagem;
}

// curtiu = true curte, false tira a curtida. A API devolve { curtiu, curtidas }.
export function curtirPost(id, curtiu) {
    return requisicao(`/posts/${id}/curtida`, curtiu ? "PUT" : "DELETE");
}

export function listarComentarios(id) {
    return requisicao(`/posts/${id}/comentarios`);
}

export function comentarPost(id, texto) {
    return requisicao(`/posts/${id}/comentarios`, "POST", { texto });
}
