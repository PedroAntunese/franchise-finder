// Toda resposta de erro sai no formato { erro: "mensagem" }, que é o que o front lê.
// Erros de formulário podem trazer também { campo: "cnpj" }.
export default function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido' });
  }
  // Corpo maior que o limite do express.json() em app.js (acontece com fotos grandes demais)
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'Os arquivos enviados são grandes demais' });
  }

  const status = err.status || 500;
  if (status === 500) console.error(err);

  res.status(status).json({
    erro: status === 500 ? 'Erro interno do servidor' : err.message,
    ...(status !== 500 && err.campo ? { campo: err.campo } : {}),
  });
}
