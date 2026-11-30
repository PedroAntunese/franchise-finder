// Fotos de celular passam fácil de 5 MB. Antes de enviar, diminuímos a foto para no máximo
// 1280 px no lado maior e salvamos em JPEG. Fica com uns 200 KB e continua nítida na tela.
const LADO_MAXIMO = 1280;
const QUALIDADE = 0.85; // 0 a 1

// Recebe o arquivo escolhido no <input type="file"> e devolve uma data URL ("data:image/jpeg;base64,...").
export function reduzirImagem(arquivo) {
    return new Promise((resolver, rejeitar) => {
        const imagem = new Image();
        const endereco = URL.createObjectURL(arquivo);

        imagem.onload = () => {
            const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height));
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(imagem.width * escala);
            canvas.height = Math.round(imagem.height * escala);

            const contexto = canvas.getContext("2d");
            contexto.fillStyle = "#ffffff"; // fundo branco onde o PNG era transparente
            contexto.fillRect(0, 0, canvas.width, canvas.height);
            contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height);

            URL.revokeObjectURL(endereco);
            resolver(canvas.toDataURL("image/jpeg", QUALIDADE));
        };
        imagem.onerror = () => {
            URL.revokeObjectURL(endereco);
            rejeitar(new Error(`Não foi possível abrir a imagem "${arquivo.name}".`));
        };

        imagem.src = endereco;
    });
}
