import React, { useState } from "react";
import CardPerfil from "./CardPerfil";
import "./Home.css"
import { FaRegBuilding } from "react-icons/fa";
import { FaRegUser } from "react-icons/fa";
import { FiHome } from "react-icons/fi";
import PainelMarca from "../../PainelMarca";
import { useNavigate } from "react-router-dom";



function Home() {

    const [mostrarAjuda, setMostrarAjuda] = useState(false);
    const navigate = useNavigate();
    return (

// alteração do componente utilizando o props, aproveitando apenas a estrutura no CardPerfil
    <div className="home">

        <section className="conteudo">
            <div className="conteudo-interno">
                    <h1>Como você quer participar?</h1>
                    <p className="subtitulo">Escolha seu perfil para entrar ou criar uma conta!</p>

    
                <CardPerfil
                    titulo="Franqueador"
                    quemE="Sou dono de uma marca"
                    descricao="Divulgue sua marca, encontre candidatos e acompanhe sua rede de unidades."
                    icone={<FaRegBuilding />}
                    onEntrar={() => navigate("/login?perfil=franqueador")}
                    onCriar={() => navigate("/cadastro?perfil=franqueador")}
                    />

                <CardPerfil
                    titulo="Franqueado"
                    quemE="Tenho uma unidade de uma marca"
                    descricao="Conecte-se à rede, acesse novidades e troque experiências com outras unidades."
                    icone={<FiHome />}
                    onEntrar={() => navigate("/login?perfil=franqueado")}
                    semCadastro
                    />

                <CardPerfil
                    titulo="Investidor"
                    quemE="Quero abrir uma franquia"
                    descricao="Explore marcas e conteúdos da comunidade e conheça o universo das franquias"
                    icone={<FaRegUser />}
                    onEntrar={() => navigate("/login?perfil=investidor")}
                    onCriar={() => navigate("/cadastro?perfil=investidor")}
                    />

            </div>

        </section>
        <PainelMarca comFrase />

          <button
                className="btn-ajuda-global"
                onClick={() => setMostrarAjuda(true)}
            >
                ?
            </button>

            {/* POP-UP */}
            {mostrarAjuda && (
                <div
                    className="modal-fundo"
                    onClick={() => setMostrarAjuda(false)}
                >

                    <div
                        className="modal-ajuda"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            className="modal-fechar"
                            onClick={() => setMostrarAjuda(false)}
                        >
                            ×
                        </button>

                        <h2>Qual perfil escolher?</h2>
                        <p className="modal-subtitulo">Escolha de acordo com o seu papel no mundo das franquias.</p>

                        <div className="perfil-explicacao">
                            <h3>Franqueador: a marca</h3>
                            <p>Você é dono ou gestor de uma marca que vende franquias.</p>
                            <p className="perfil-exemplo">Ex.: a empresa por trás de uma grande rede de hambúrgueres.</p>
                            <p>Divulgue sua franquia, receba interessados e gerencie suas unidades.</p>
                            <p className="perfil-acesso">Acesso: crie sua conta informando o nome da marca.</p>
                        </div>

                        <div className="perfil-explicacao">
                            <h3>Franqueado: a unidade</h3>
                            <p>Você já tem uma loja de uma rede franqueada.</p>
                            <p className="perfil-exemplo">Ex.: o dono de uma das lanchonetes dessa rede de hambúrgueres.</p>
                            <p>Fale com a rede da sua marca e acompanhe os avisos.</p>
                            <p className="perfil-acesso">Acesso: você não cria conta. Informe o CNPJ da unidade franqueadora e o franqueador libera seu acesso.</p>
                        </div>

                        <div className="perfil-explicacao">
                            <h3>Investidor: quem quer investir</h3>
                            <p>Você ainda não tem franquia e quer conhecer opções para investir.</p>
                            <p>Compare marcas e acompanhe os conteúdos da comunidade.</p>
                            <p className="perfil-acesso">Acesso: crie sua conta com seu e-mail.</p>
                        </div>

                    </div>

                </div>
            )}




    </div>



    );
}

export default Home;
