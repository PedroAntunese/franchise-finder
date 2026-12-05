# Franchise Finder

Projeto integrador organizado em duas aplicações independentes:

- **`backend/`**: API REST em Node.js com Express, MySQL (hospedado no Aiven) e autenticação JWT.
- **`frontend/`**: interface em React com Create React App.

Cada aplicação tem o próprio `package.json` e é instalada e executada separadamente.

## Requisitos

- Node.js 26 (LTS)
- npm 12.2.1. Depois de instalar o Node, instale a versão exata do npm com `npm install -g npm@12.2.1`.
- Acesso ao serviço MySQL do projeto no Aiven (host, porta, usuário, senha, banco e certificado CA)

Use exatamente essas versões do Node e do npm. O CI roda com elas, e versões diferentes do npm geram um `package-lock.json` diferente, o que faz o `npm ci` falhar no GitHub Actions. Confira com `node -v` e `npm -v`.

## Configuração do backend

### 1. Crie o `.env` dentro de `backend/`

O backend só lê o arquivo `backend/.env`. Um `.env` na raiz do projeto **não** é carregado.

Copie o modelo da raiz para dentro do backend:

```powershell
Copy-Item .env.example backend\.env
```

Depois, abra `backend/.env` e preencha as variáveis abaixo.

| Variável | O que colocar |
|---|---|
| `PORT` | Porta da API. Use `3001`, porque o frontend usa a `3000`. |
| `NODE_ENV` | `development` na sua máquina. |
| `DB_HOST` | Host do MySQL no Aiven (termina em `aivencloud.com`). |
| `DB_PORT` | Porta do serviço no Aiven. Não é a 3306 padrão. |
| `DB_USER` | Usuário do banco. |
| `DB_PASSWORD` | Senha do banco. |
| `DB_NAME` | Nome do banco. |
| `DB_CA_CERT` | Certificado CA do Aiven em base64. Já vem preenchido no `.env.example` (veja o passo 2). |
| `JWT_SECRET` | Segredo para assinar os tokens (veja o passo 3). |
| `JWT_EXPIRES` | Validade do token, por exemplo `1d`. Se ficar vazio, o padrão é `1d`. |

Os dados de conexão ficam no console do Aiven, na página **Overview** do serviço MySQL, na seção **Connection information**.

### 2. Gere o `DB_CA_CERT`

O Aiven usa conexão criptografada (TLS), e a API precisa do certificado CA para validar o servidor.

O certificado CA é público e é o mesmo para todo o time. Ele não é uma senha: serve só para confirmar que a conexão é com o servidor do Aiven.

Por isso, o `.env.example` já traz o `DB_CA_CERT` preenchido em base64. Ao copiar o exemplo para `backend/.env`, esse valor já vem pronto, e não é preciso fazer mais nada.

### 3. Gere o `JWT_SECRET`

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Cole o resultado em `JWT_SECRET=`. Cada pessoa pode gerar o próprio segredo para rodar na sua máquina, e cada ambiente (homologação e produção) deve ter o seu.

### 4. Instale as dependências

```powershell
cd backend
npm ci
```

Use `npm ci` para instalar exatamente as versões do `package-lock.json`. Para **adicionar** uma dependência nova, rode `npm install --save-exact <pacote>` **dentro de `backend/`**, e nunca na raiz do projeto.

## Configuração do frontend

### 1. Crie o `.env` dentro de `frontend/`

O Create React App também só lê o `.env` da própria pasta. Crie `frontend/.env` com:

```
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_SIMULAR_API=true
```

Com `REACT_APP_SIMULAR_API=true`, o login e o cadastro respondem com dados falsos, sem chamar o back-end (veja `src/services/api_simulada.js`). Isso permite testar as telas enquanto as tabelas do banco não existem: qualquer e-mail válido com uma senha de 8 caracteres e um caractere especial entra. Para usar a API de verdade, troque para `false` e reinicie o `npm start`, porque o Create React App só lê o `.env` ao iniciar.

### 2. Instale as dependências

```powershell
cd frontend
npm ci
```

## Banco de dados (migrations)

A estrutura do banco é versionada com migrations do [Knex](https://knexjs.org/), na pasta `backend/migrations/`. O banco principal é o `FRANCHISEFINDER` no Aiven. Para criar ou atualizar as tabelas no banco configurado em `backend/.env`, rode:

```powershell
cd backend
npm run migrate
```

Num banco vazio, isso cria as tabelas `usuarios`, `franqueadores`, `empresas`, `enderecos_empresa`, `franqueados`, `posts`, `post_imagens`, `post_curtidas`, `post_comentarios`, `dados_investidor` e `franquia_fotos`. O Knex registra na tabela `knex_migrations` o que já rodou em cada banco, então rodar de novo só aplica as migrations novas.

| Comando | O que faz |
|---|---|
| `npm run migrate` | Aplica as migrations que ainda não rodaram nesse banco. |
| `npm run migrate:status` | Lista as migrations já aplicadas e as pendentes. |
| `npm run migrate:make -- nome_da_mudanca` | Cria um arquivo novo em `migrations/` com data e hora no nome. |
| `npm run migrate:rollback` | Desfaz o último lote aplicado. **Apaga tabelas e dados**: use só em banco local. |

Para mudar o banco, crie uma migration nova com `up` (aplica a mudança) e `down` (desfaz). **Nunca edite uma migration que já rodou** no Aiven: os outros bancos não vão receber a mudança. Teste antes num MySQL local e combine com o time antes de rodar no Aiven, porque o banco é compartilhado.

Para testar num MySQL local vazio, com Docker:

```powershell
docker run -d --name ff-mysql -e MYSQL_ROOT_PASSWORD=teste -e MYSQL_DATABASE=ff_local -p 3307:3306 mysql:8.4
```

Depois, no `backend/.env`, use `DB_HOST=127.0.0.1`, `DB_PORT=3307`, `DB_USER=root`, `DB_PASSWORD=teste`, `DB_NAME=ff_local` e `DB_CA_CERT=` (vazio, sem TLS) e rode `npm run migrate`. Volte os valores do Aiven quando terminar.

## Como rodar

Abra dois terminais.

**Terminal 1: API**

```powershell
cd backend
npm run dev
```

Se tudo estiver certo, aparece:

```
Conectado ao MySQL!
Backend running on port 3001
```

A API só sobe se conseguir conectar ao banco. O `npm run dev` reinicia sozinho quando um arquivo do código muda, mas **não** acompanha mudanças no `.env`: depois de editar o `.env`, pare com `Ctrl+C` e rode de novo.

**Terminal 2: frontend**

```powershell
cd frontend
npm start
```

O frontend abre em `http://localhost:3000`.

## Endpoints da API

Todos os endpoints ficam sob `http://localhost:3001/api`.

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| `POST` | `/auth/cadastro` | Não | Cria uma conta de `franqueado` ou `investidor` (veja abaixo o que cada um envia). |
| `POST` | `/auth/cadastro/franqueador` | Não | Cria a conta do franqueador com a empresa, o endereço dela e o responsável, numa transação só. O tipo é definido pela rota: um `tipo` no corpo é ignorado. |
| `GET` | `/auth/disponibilidade?cnpj=...` ou `?email=...` | Não | Devolve `{ "disponivel": true }` se ainda não houver cadastro com esse CNPJ ou e-mail. Usado pela tela ao sair do campo. |
| `POST` | `/auth/solicitacao-franqueado` | Não | Tela "Solicitar acesso" do franqueado: `{ "cnpj": "...", "email": "..." }`, com o CNPJ da franqueadora. Devolve `{ "parceira": true, "marca": "<razão social>" }` se esse CNPJ for de um franqueador cadastrado, ou `{ "parceira": false }`. O pedido ainda não é gravado. |
| `POST` | `/auth/login` | Não | Retorna o token JWT e os dados do usuário. |
| `GET` | `/auth/eu` | Sim | Dados do usuário logado, com o `telefone` (que não aparece nas outras rotas). Aqui `nome` é o do responsável, que a tela de Configurações edita, e `nomeExibicao` é o nome usado no resto do sistema (veja abaixo). Para o franqueador, traz também `empresa` (`cnpj`, `razaoSocial`, `segmento`) e `endereco` (`cep`, `rua`, `numero`, `complemento`, `bairro`, `cidade`, `estado`) do cadastro; contas criadas antes do cadastro com empresa recebem `empresa: null`. Serve para conferir se o token ainda vale. |
| `GET` | `/usuarios` | Sim | Lista os usuários. |
| `GET` | `/usuarios/:id` | Sim | Busca um usuário pelo id. |
| `GET` | `/usuarios/:id/perfil` | Sim | Perfil público: `nome`, `tipo`, `membroDesde`, `cidade` (franqueador), `unidade` (franqueado) e o número de `publicacoes`. Sem e-mail, telefone ou documentos. |
| `PUT` | `/usuarios/:id` | Sim, só a própria conta | Atualiza `nome` (do responsável), `email` e `telefone` (opcional, com DDD). Para trocar a senha, envie também `senhaAtual` e `novaSenha`. Devolve a conta atualizada, no mesmo formato do `/auth/eu`. |
| `PUT` | `/usuarios/:id/empresa` | Sim, só a própria conta de `franqueador` | Atualiza os dados da empresa: `{ "empresa": { "razaoSocial", "segmento" }, "endereco": { "cep", "rua", "numero", "complemento", "bairro", "cidade", "estado" } }`, com as mesmas regras do cadastro. O CNPJ não muda. Contas criadas antes do cadastro com empresa mandam só o `endereco`. Devolve a conta atualizada, no mesmo formato do `/auth/eu`. |
| `DELETE` | `/usuarios/:id` | Sim, só a própria conta | Remove a conta e, em cascata, o perfil, os posts, as curtidas e os comentários dela. |
| `GET` | `/franquias` | Sim | Lista as franquias da vitrine: as empresas cadastradas pelos franqueadores, das mais recentes para as mais antigas. Cada uma traz `id`, `nome` (razão social), `segmento`, `cidade`, `estado` e `franqueadorId`, mais `investimentoMinimo`, `investimentoMaximo`, `paybackMeses` e `foto` (endereço da primeira foto), que vêm `null` até o franqueador preencher os dados do investidor. |
| `GET` | `/franquias/:franqueadorId/dados-investidor` | Sim | Dados e fotos que uma franquia mostra aos investidores (mesmo formato de "Dados do investidor", sem `faltando` e `completo`). É o que a janela de detalhes da franquia exibe. |
| `GET` | `/franquias/minha/dados-investidor` | Sim, só `franqueador` | Dados que a franquia mostra aos investidores (veja abaixo). Sem nada salvo, devolve os campos vazios. |
| `PUT` | `/franquias/minha/dados-investidor` | Sim, só `franqueador` | Grava os dados e as fotos. Pode ser salvo pela metade. Devolve o mesmo formato do `GET`. |
| `GET` | `/franquias/fotos/:id` | Não | Devolve o arquivo de uma foto da franquia, para usar no `<img src>`. |
| `GET` | `/posts` | Sim | Lista os 50 posts mais recentes do Feed. |
| `POST` | `/posts` | Sim, só `franqueador` e `franqueado` | Publica um post (veja abaixo). |
| `GET` | `/posts/meus` | Sim | Lista todos os posts do usuário logado, no mesmo formato do Feed (aba "Minhas publicações"). |
| `PUT` | `/posts/:id` | Sim, só o autor | Altera a legenda: `{ "legenda": "..." }`. As fotos não mudam. Um post sem fotos não pode ficar sem legenda. Devolve o post atualizado. |
| `DELETE` | `/posts/:id` | Sim, só o autor | Exclui o post e, em cascata, as fotos, curtidas e comentários dele. |
| `GET` | `/posts/imagens/:id` | Não | Devolve o arquivo de uma foto de post, para usar no `<img src>`. |
| `PUT` | `/posts/:id/curtida` | Sim | Curte o post. Curtir de novo não soma. Devolve `{ curtiu, curtidas }`. |
| `DELETE` | `/posts/:id/curtida` | Sim | Tira a curtida. Devolve `{ curtiu, curtidas }`. |
| `GET` | `/posts/:id/comentarios` | Sim | Lista os comentários do post, do mais antigo para o mais novo. |
| `POST` | `/posts/:id/comentarios` | Sim | Comenta no post: `{ "texto": "..." }`, até 1000 caracteres. |

### Nome de exibição

Em todo lugar onde o sistema mostra um usuário (login, Feed, comentários, perfil público e lista de usuários), o campo `nome` traz o nome de exibição: a **razão social** da empresa para o franqueador, o **nome da unidade** para o franqueado e o nome da pessoa para o investidor. Franqueadores cadastrados antes do cadastro com empresa não têm razão social e continuam aparecendo pelo nome. O nome do responsável fica em `usuarios.nome` e só aparece na própria conta (`/auth/eu`). A regra fica em `backend/src/repositories/nomeDeExibicao.js`.

### O que o cadastro espera

O `POST /auth/cadastro` recebe `tipo`, `nome`, `email` e `senha` (mínimo de 8 caracteres). Cada perfil acrescenta os campos do próprio formulário:

| `tipo` | Campos a mais | Onde fica gravado |
|---|---|---|
| `franqueado` | `nomeUnidade` | `usuarios` + `franqueados` |
| `investidor` | nenhum | só `usuarios` |

As regras ficam em `backend/src/services/auth.service.js` e as gravações, em `backend/src/repositories/usuario.repository.js`. Para pedir um campo novo no cadastro, mude os dois arquivos e crie uma migration para a coluna.

O `POST /auth/cadastro/franqueador` recebe as três etapas da tela "Criar conta" do franqueador:

| Parte | Campos | Onde fica gravado |
|---|---|---|
| `empresa` | `cnpj` (válido e único), `razaoSocial`, `segmento` (Alimentação, Pets, Beleza, Saúde ou Educação) | `empresas` |
| `endereco` | `cep`, `rua`, `numero`, `complemento` (opcional), `bairro`, `cidade`, `estado` (sigla) | `enderecos_empresa` |
| `responsavel` | `nome`, `sobrenome`, `dataNascimento` (`AAAA-MM-DD`, 18 anos ou mais), `cpf`, `telefone` (opcional, com DDD), `email` (único, vira o login), `senha` (mínimo de 8) | `usuarios` + `franqueadores` |

CNPJ, CEP, CPF e telefone podem vir com ou sem máscara: a API tira a máscara antes de validar e grava só os dígitos. Os erros de validação trazem também o campo, por exemplo `{ "erro": "CNPJ já cadastrado", "campo": "cnpj" }`, para a tela abrir a etapa certa. As regras ficam em `backend/src/services/franqueador.service.js` e as gravações, em `backend/src/repositories/franqueador.repository.js`.

### Dados do investidor

O `PUT /franquias/minha/dados-investidor` recebe os campos abaixo (todos opcionais, vazio vira `null`) e `fotos`. Os campos marcados com * e pelo menos uma foto são obrigatórios para o perfil ficar completo; é isso que apaga o "!" vermelho da tela.

- Investimento: `investimentoMinimo`*, `investimentoMaximo`*, `taxaFranquia`*, `royalties`* (%), `taxaMarketing` (%), `capitalGiro`, `custoInstalacao`.
- Retorno: `faturamentoMedio`*, `paybackMeses`*, `margemLucro` (%), `ticketMedio`.
- Rede: `unidadesProprias`*, `unidadesFranqueadas`*, `anoFundacao`.
- Sobre a franquia: `areaMinima` (m²), `prazoContrato` (anos), `perfilFranqueado` (até 500 caracteres), `suporte` (até 1000).
- `fotos`: até 5, mesmas regras dos posts (2 MB cada, o front reduz antes de enviar). Cada item é o endereço de uma foto que já estava salva (`/franquias/fotos/7`) ou uma data URL nova; quem não estiver na lista é apagada. Sem o campo, as fotos ficam como estão.

A resposta traz os mesmos campos, `fotos` com os endereços, `faltando` (campos obrigatórios ainda vazios, com `"fotos"` quando não há foto) e `completo`. Erros de campo vêm como `{ "erro": "...", "campo": "royalties" }`. Os dados ficam nas tabelas `dados_investidor` e `franquia_fotos`.

### Posts do Feed

O `POST /posts` recebe `{ "legenda": "texto", "imagens": ["data:image/jpeg;base64,..."] }`. É preciso mandar a legenda, as fotos ou os dois. O limite é de 5 fotos, 2 MB por foto e 2000 caracteres na legenda (regras em `backend/src/services/post.service.js`).

Antes de enviar, o front diminui cada foto para no máximo 1280 px e converte para JPEG (`frontend/src/utils/imagem.js`), o que deixa cada uma com uns 200 KB. As fotos ficam gravadas no banco, na tabela `post_imagens`, e a lista de posts traz só o endereço de cada foto (`/posts/imagens/:id`). Essa rota não pede token porque o `<img>` do navegador não consegue enviá-lo; quem tiver o endereço vê a foto.

Cada post da lista vem com `curtidas`, `comentarios` (os totais) e `curtiu` (se quem está vendo já curtiu). Qualquer usuário logado, inclusive o investidor, pode curtir e comentar.

Nas rotas autenticadas, envie o token no cabeçalho `Authorization: Bearer <token>`. Todo erro volta como JSON no formato `{ "erro": "mensagem" }`, inclusive rota inexistente (404).

## Problemas comuns

| Mensagem | Causa provável | O que fazer |
|---|---|---|
| `Access denied for user ''@'localhost' (using password: NO)` | O `.env` não foi encontrado, então as variáveis do banco chegaram vazias. | Confira se o arquivo está em `backend/.env`, e não na raiz. |
| `Defina JWT_SECRET no .env` | O `JWT_SECRET` está vazio. | Gere um segredo (passo 3 do backend) e reinicie a API. |
| `self-signed certificate in certificate chain` | O `DB_CA_CERT` está vazio, incompleto ou é de outro projeto do Aiven. | Gere o base64 de novo a partir do `ca.pem` do serviço certo. |
| Timeout ao conectar | O IP da sua máquina não está liberado no Aiven. | Confira o **IP Filter** do serviço no console do Aiven. |
| `Table '...usuarios' doesn't exist` | As tabelas ainda não foram criadas nesse banco. | Rode `npm run migrate` em `backend/`. |
| `Cannot find package '...'` | Dependências não instaladas, ou instaladas na raiz. | Rode `npm ci` dentro de `backend/` ou `frontend/`. |

## Integração contínua (CI)

Cada pull request e cada push na `main` rodam o workflow `.github/workflows/ci.yml` no GitHub Actions:

- **Backend:** instala as dependências, verifica o código e roda `npm run migrate` num MySQL vazio criado só para o teste, conferindo que as tabelas `usuarios`, `franqueadores`, `empresas`, `enderecos_empresa`, `franqueados`, `posts`, `post_imagens`, `post_curtidas`, `post_comentarios`, `dados_investidor` e `franquia_fotos` existem no final.
- **Frontend:** instala as dependências, roda os testes e gera o build de produção.

O CI não usa o banco do Aiven nem precisa de nenhum `.env`. Se um job falhar, o resultado aparece no pull request e na aba **Actions** do repositório.

## Estrutura

### Raiz

- `.env.example`: modelo das variáveis de ambiente, sem segredos. Copie para `backend/.env` e preencha.
- `.gitignore`: exclui dependências, builds, logs e arquivos `.env`.
- `.github/workflows/`: workflows do GitHub Actions.
- `docs/TELAS.md`: capturas das telas do sistema, com a rota e o que cada uma faz. As imagens ficam em `docs/telas/`.
- `README.md`: este documento.

### `backend/`

- `src/server.js`: ponto de entrada. Confere o `JWT_SECRET`, testa a conexão com o banco e sobe a API.
- `src/app.js`: configuração do Express (CORS, JSON, rotas e tratamento de erros).
- `src/config/env.js`: porta e ambiente da aplicação.
- `src/config/db.js`: pool de conexões com o MySQL, com TLS do Aiven. A conexão só acontece quando é usada.
- `src/routes/`: definição dos endpoints.
- `src/controller/`: recebe as requisições e devolve as respostas HTTP.
- `src/services/`: regras de negócio (validação de cadastro, login, JWT).
- `src/repositories/`: consultas ao banco.
- `migrations/`: histórico da estrutura do banco, aplicado com `npm run migrate`.
- `knexfile.js`: configuração do Knex para as migrations. Usa as mesmas variáveis `DB_*` do `.env`.
- `src/middlewares/`: autenticação, autorização e tratamento de erros.
- `src/utils/`: funções auxiliares (validação de CPF e CNPJ, classe de erro da aplicação).

### `frontend/`

- `public/index.html`: documento HTML raiz.
- `public/favicon.png`: ícone da aba do navegador (cópia de `src/components/Assets/logo-ff.png`).
- `src/index.js`: ponto de entrada que monta a aplicação React.
- `src/App.js`: componente raiz e rotas.
- `src/components/Home/`: Tela-Inicial (escolha de perfil) e Esqueci-Senha, cada uma com seu CSS. A pasta `Login/` não é mais usada como tela; o `Login.css` dela ainda é importado pelo Esqueci-Senha.
- `src/pages/Login.jsx` e `src/pages/Cadastro.jsx`: telas de Entrar e Criar conta de todos os perfis. O perfil vem na URL (`/login?perfil=franqueador`, `franqueado` ou `investidor`) e é lido por `src/hooks/usePerfil.js` a partir de `src/utils/perfis.js`.
- `src/pages/CadastroFranqueador.jsx`: Criar conta do franqueador, em 3 etapas (empresa, endereço, responsável e acesso), aberta pelo `Cadastro.jsx`. O indicador de etapas é o `src/components/IndicadorEtapas.jsx`; estilos em `src/styles/CadastroFranqueador.css` e `IndicadorEtapas.css`.
- `src/layouts/AuthLayout.jsx`: layout das telas de Entrar e Criar conta. Os estilos ficam em `src/styles/global.css`, com todas as regras dentro de `.split` para não afetar as outras telas.
- `src/components/PainelMarca.jsx`: painel da direita (imagem, logo e frase) usado em todas as telas de entrada: tela inicial, Entrar, Criar conta, solicitação do franqueado e Esqueci a senha. Os estilos ficam no `Home.css` da Tela-Inicial.
- `src/components/CampoTexto.jsx` e `CamposEndereco.jsx`: campos dos formulários de Entrar e Criar conta. O endereço é preenchido pelo CEP (`src/services/cep.js`, ViaCEP).
- `src/services/auth.js`: `login()` e `cadastrar()`, que usam a `requisicao()` de `api.js`.
- `src/utils/validacao.js`, `validacaoFranquia.js` e `mascaras.js`: validação e máscaras (CPF, CNPJ, CEP, telefone) dos formulários.
- `src/components/Assets/`: imagens usadas nas telas de entrada.
- `src/components/AppHeader.jsx`, `BannerCafe.jsx`, `Icone.jsx`: componentes compartilhados das telas pós-login.
- `src/pages/Feed.jsx`: tela inicial depois do login. Lista os posts e, para franqueadores e franqueados, mostra o `NovoPost`.
- `src/components/NovoPost.jsx` e `PostFeed.jsx`: caixa "No que você está pensando?" para publicar e o cartão de cada post, com curtir e comentar.
- `src/components/ComentariosPost.jsx`: comentários de um post, abertos pelo botão de comentar.
- `src/components/VisualizadorDeFoto.jsx`: janela que mostra a foto ampliada por cima do Feed.
- `src/components/DetalhesPerfil.jsx`: janela com o perfil público de quem publicou, aberta ao clicar no nome ou na foto do autor de um post. Reaproveita a janela de `DetalhesFranquia.css`.
- `src/components/JanelaConfirmacao.jsx`: janela de confirmação usada no lugar do `window.confirm` (excluir conta, excluir publicação). Estilos em `src/styles/JanelaConfirmacao.css`.
- `src/components/DetalhesFranquia.jsx`: janela com os dados de uma franquia, aberta pela busca do cabeçalho (`AppHeader`) e pelo "Ver detalhes" do `CardFranquia`, sem sair da tela atual.
- `src/services/posts.js`: chamadas da API de posts, curtidas e comentários.
- `src/services/franquias.js` e `src/hooks/useFranquias.js`: busca as franquias cadastradas (`GET /franquias`), um pedido só por carregamento do app, compartilhado por Franquias, Salvas, a busca do cabeçalho e o bloco "Novas franquias" do Feed. As marcas de `src/data/franquias.js` só aparecem no modo simulado.
- `src/services/investidor.js`, `src/hooks/useDadosPendentes.js` e `src/components/Configuracoes/SecaoDadosInvestidor.jsx`: aba "Dados do investidor" das Configurações (só franqueador): formulário financeiro e até 5 fotos. O hook decide o "!" vermelho no avatar do cabeçalho e no item do menu enquanto faltar algum campo obrigatório.
- `src/services/usuarios.js`: busca, atualiza e exclui a conta logada (tela de Configurações) e mantém a sessão do navegador em dia.
- `src/components/Configuracoes/`: tela de configurações da conta, aberta em `/perfil` (pelo "Eu" do cabeçalho e pelo avatar do Feed). `SecaoConta.jsx` cuida dos dados de acesso e, para o franqueador, edita em `DadosEmpresa.jsx` a empresa e o endereço do cadastro (o CNPJ fica só para leitura); `SecaoPublicacoes.jsx` da aba "Minhas publicações" (editar a legenda ou excluir os próprios posts), que só aparece para franqueador e franqueado.
- `src/pages/EmConstrucao.jsx`: tela provisória dos links que ainda não têm página, e da página não encontrada.
- `src/data/documentosLegais.js`: textos dos Termos de Uso e da Política de Privacidade. São exibidos por `src/components/DocumentoLegal.jsx` (estilos em `src/styles/DocumentoLegal.css`) nas páginas públicas `/termos` e `/privacidade` (`src/pages/PaginaLegal.jsx`) e na janela aberta pelo aceite do cadastro.
- `src/components/AceiteTermos.jsx`: checkbox "Li e aceito" das telas de Criar conta. Os links abrem o texto numa janela sem sair do formulário, e o botão final de criar conta só fica habilitado com o checkbox marcado.
- `src/services/api.js`: `requisicao()` faz o `fetch`, envia JSON e o token. Também guarda e apaga a sessão no `localStorage`.
- `src/services/api_simulada.js`: respostas falsas usadas quando `REACT_APP_SIMULAR_API=true`.
- `src/utils/usuario.js`: nome, iniciais e rótulo do tipo do usuário logado.
- `src/styles/`: estilos do Feed, do cabeçalho, da tela provisória e das telas de Entrar e Criar conta.
- `src/assets/`: logo e fundo do painel das telas de Entrar e Criar conta.

## Segurança

- Nunca commite arquivos `.env` nem senhas.
- Os valores secretos são a senha do banco (`DB_PASSWORD`) e o `JWT_SECRET`. Eles ficam sempre vazios no `.env.example`. Compartilhe a senha do banco só por um canal seguro, como um gerenciador de senhas, e nunca por grupos de mensagem.
- O certificado CA (`DB_CA_CERT`) é público, por isso fica preenchido no `.env.example`.
- Use credenciais e segredos diferentes para desenvolvimento, homologação e produção.
- Os testes automatizados não devem acessar o banco de produção.
