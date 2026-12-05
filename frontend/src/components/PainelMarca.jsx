import { Link } from "react-router-dom";
import imagemPainel from "./Assets/img-ff-tela1.png";
import logoMarca from "./Assets/logo-ff.png";
import "./Home/Tela-Inicial/Home.css";

// Painel da direita das telas de entrada (Home, Entrar, Criar conta, franqueado e Esqueci a senha).
// Fica num lugar só para a imagem não mudar ao trocar de tela. A frase aparece só na Home.
export default function PainelMarca({ comFrase = false }) {
    return (
        <aside className="painel">
            <img className="painel-imagem" src={imagemPainel} alt="Imagem do Franchise Finder" />
            <div className="painel-conteudo">
                <div className="painel-topo">
                    <Link className="painel-marca" to="/">
                        <img className="logo-marca" src={logoMarca} alt="Logo Franchise Finder" />
                        <div className="painel-textos">
                            <h2>Franchise Finder</h2>
                            <p>Rede de oportunidades</p>
                        </div>
                    </Link>
                </div>
                {comFrase && (
                    <div className="painel-frase">
                        <h1>Chegou a sua hora de crescer!</h1>
                        <p>
                            Encontre oportunidades, conecte-se a grandes marcas
                            e descubra novos caminhos para empreender.
                        </p>
                    </div>
                )}
            </div>
        </aside>
    );
}
