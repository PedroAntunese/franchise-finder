import imagemPainel from "./Assets/img-ff-tela1.png";
import logoMarca from "./Assets/logo-ff.png";
import "./Home/Tela-Inicial/Home.css";

export default function PainelMarca({ titulo, texto }) {
  return (
    <aside className="painel">
      <img className="painel-imagem" src={imagemPainel} alt="Imagem do Franchise Finder" />

      <div className="painel-conteudo">
        <div className="painel-topo">
          <div className="painel-marca">
            <img className="logo-marca" src={logoMarca} alt="Logo Franchise Finder" />
            <div className="painel-textos">
              <h2>Franchise Finder</h2>
              <p>Rede de oportunidades</p>
            </div>
          </div>
        </div>

        {titulo && (
          <div className="painel-frase">
            <h1>{titulo}</h1>
            {texto && <p>{texto}</p>}
          </div>
        )}
      </div>
    </aside>
  );
}
