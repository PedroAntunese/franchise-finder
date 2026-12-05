import "../styles/DocumentoLegal.css";

// Texto dos Termos de Uso ou da Política de Privacidade, usado na janela do cadastro e nas páginas públicas.
export default function DocumentoLegal({ documento, idTitulo, refTitulo }) {
  return (
    <article className="documento-legal">
      <h2 id={idTitulo} ref={refTitulo} tabIndex={refTitulo ? -1 : undefined}>{documento.titulo}</h2>
      <p className="documento-legal-data">Última atualização: {documento.atualizadoEm}</p>
      <p>{documento.introducao}</p>
      {documento.secoes.map((secao) => (
        <section key={secao.titulo}>
          <h3>{secao.titulo}</h3>
          {secao.paragrafos?.map((texto) => <p key={texto}>{texto}</p>)}
          {secao.itens && (
            <ul>
              {secao.itens.map((item) => <li key={item}>{item}</li>)}
            </ul>
          )}
        </section>
      ))}
    </article>
  );
}
