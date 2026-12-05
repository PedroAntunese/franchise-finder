import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { obterToken, obterUsuario } from "./services/api";
import { conferirSessao } from "./services/usuarios";

// Entrada (Matheus)
import Home from "./components/Home/Tela-Inicial/Home.jsx";
import EsqueciSenha from "./components/Home/Esqueci-Senha/Esqueci.jsx";

// Entrar e Criar conta de todos os perfis (branch feature/telas-login-cadastro).
// O perfil vem na URL: /login?perfil=franqueador, /cadastro?perfil=investidor...
import Login from "./pages/Login.jsx";
import Cadastro from "./pages/Cadastro.jsx";

// Pós-login (Barbara)
import Feed from "./pages/Feed.jsx";
import Mensagens from "./pages/Mensagens.jsx";
import Avisos from "./pages/Avisos.jsx";
import Franquias from "./pages/Franquias.jsx";
import Salvas from "./pages/Salvas.jsx";
import EmConstrucao from "./pages/EmConstrucao.jsx";
import PaginaLegal from "./pages/PaginaLegal.jsx";
import Configuracoes from "./components/Configuracoes/Configuracoes.jsx";

// Telas internas só abrem com sessão. Esconder a tela não protege os dados:
// a checagem de verdade acontece no servidor, que exige o token nas rotas protegidas.
function Protegida({ children }) {
    // As telas leem a sessão ao renderizar. Se a conferência mudar a sessão, a chave nova
    // remonta a tela com o nome atualizado (ou manda para o login, se o token venceu).
    const [versao, setVersao] = useState(0);
    useEffect(() => {
        let ativo = true;
        const nomeAntes = obterUsuario()?.nome;
        if (obterToken()) {
            conferirSessao().then(() => {
                const mudou = !obterToken() || obterUsuario()?.nome !== nomeAntes;
                if (ativo && mudou) setVersao((v) => v + 1);
            });
        }
        return () => { ativo = false; };
    }, []);

    if (!obterToken()) return <Navigate to="/login" replace />;
    return <React.Fragment key={versao}>{children}</React.Fragment>;
}

// Links que já aparecem nas telas, mas cujas páginas ainda não existem.
const INTERNAS_EM_CONSTRUCAO = ["/rede", "/franquia"];
const PUBLICAS_EM_CONSTRUCAO = ["/sobre", "/ajuda"];

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/cadastro" element={<Cadastro />} />
                {/* Endereço antigo do login, mantido para links e favoritos que ainda apontem para ele. */}
                <Route path="/login-franqueador" element={<Navigate to="/login?perfil=franqueador" replace />} />
                <Route path="/esqueci-senha" element={<EsqueciSenha />} />
                <Route path="/termos" element={<PaginaLegal documento="termos" />} />
                <Route path="/privacidade" element={<PaginaLegal documento="privacidade" />} />
                <Route path="/feed" element={<Protegida><Feed /></Protegida>} />
                <Route path="/mensagens" element={<Protegida><Mensagens /></Protegida>} />
                <Route path="/avisos" element={<Protegida><Avisos /></Protegida>} />
                <Route path="/franquias" element={<Protegida><Franquias /></Protegida>} />
                <Route path="/salvas" element={<Protegida><Salvas /></Protegida>} />
                <Route path="/perfil" element={<Protegida><Configuracoes /></Protegida>} />

                {INTERNAS_EM_CONSTRUCAO.map(rota => (
                    <Route key={rota} path={rota} element={<Protegida><EmConstrucao /></Protegida>} />
                ))}
                {PUBLICAS_EM_CONSTRUCAO.map(rota => (
                    <Route key={rota} path={rota} element={<EmConstrucao />} />
                ))}

                <Route path="*" element={
                    <EmConstrucao titulo="Página não encontrada" texto="O endereço digitado não existe." />
                } />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
