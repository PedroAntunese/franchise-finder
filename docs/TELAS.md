# Telas do Franchise Finder

Capturas das telas do sistema, com uma descrição breve do que cada uma faz. São as mesmas figuras do Apêndice A do relatório da N2 (Figura 1 a Figura 26).

As capturas foram feitas em 4 de dezembro de 2026, numa janela de 1440 x 900 pixels, com o frontend ligado à API e ao banco do Aiven. As franquias, publicações e comentários são os cadastrados no banco. A visão do investidor usa uma conta de teste (Investidor Teste) e a visão do franqueador usa a conta da Pizza Nonna. Mensagens e Notificações ainda mostram dados de exemplo, porque a API não tem esses recursos.

Ao mudar uma tela, troque a imagem em `docs/telas/` (WebP, mesma largura de 1440 px) e a descrição aqui.

## Sumário

- [1. Telas de acesso (públicas)](#1-telas-de-acesso-públicas)
- [2. Visão do investidor](#2-visão-do-investidor)
- [3. Visão do franqueador](#3-visão-do-franqueador)
- [4. Telas de apoio](#4-telas-de-apoio)

## 1. Telas de acesso (públicas)

Telas que qualquer pessoa vê antes de entrar no sistema: escolha de perfil, login, cadastros e recuperação de senha.

### Figura 1: Tela inicial: escolha de perfil

Rota: `/`

Primeira tela do sistema. A pessoa escolhe como quer participar (Franqueador, Franqueado ou Investidor) e segue para entrar ou criar a conta daquele perfil. O franqueado só tem o botão Entrar, porque o acesso dele é liberado pelo franqueador.

![Tela inicial: escolha de perfil](telas/01-tela-inicial.webp)

### Figura 2: Ajuda: qual perfil escolher?

Rota: `/`, botão "?" no canto da tela

Janela aberta pelo botão "?" no canto da tela. Explica com exemplos a diferença entre franqueador (a marca), franqueado (a unidade) e investidor (quem quer abrir uma franquia), e como cada um obtém acesso.

![Ajuda: qual perfil escolher?](telas/02-ajuda-perfil.webp)

### Figura 3: Login

Rota: `/login?perfil=investidor`

Formulário de entrada com e-mail e senha, opção de mostrar a senha e de manter conectado. O perfil escolhido aparece no topo (aqui, "Acesso do Investidor"). Traz atalhos para recuperar a senha, criar conta e trocar de perfil.

![Login](telas/03-login.webp)

### Figura 4: Solicitação de acesso do franqueado

Rota: `/login?perfil=franqueado`

Em vez de criar conta, o franqueado informa o CNPJ da franqueadora da sua marca e o próprio e-mail. O sistema consulta o CNPJ no banco para saber se a marca é parceira do Franchise Finder.

![Solicitação de acesso do franqueado](telas/04-solicitacao-franqueado.webp)

### Figura 5: Confirmação da solicitação

Rota: `/login?perfil=franqueado`

Resultado da consulta com o CNPJ da Pizza Nonna, franqueadora cadastrada no banco: a tela confirma que a marca é parceira e que o franqueador vai validar o acesso. Se o CNPJ não for encontrado, aparece o aviso "Franquia não encontrada".

![Confirmação da solicitação](telas/05-confirmacao-solicitacao.webp)

### Figura 6: Cadastro do investidor

Rota: `/cadastro?perfil=investidor`

Criação de conta do investidor com nome, e-mail, senha, confirmação de senha e aceite dos termos de uso. Os campos são validados na hora e, ao concluir, o usuário já entra no sistema.

![Cadastro do investidor](telas/06-cadastro-investidor.webp)

### Figura 7: Cadastro do franqueador: etapa 1 (dados da empresa)

Rota: `/cadastro?perfil=franqueador`

Primeira de três etapas do cadastro da marca: CNPJ, razão social e segmento. O CNPJ é verificado no banco para impedir que uma empresa seja cadastrada duas vezes. O botão Avançar só libera com a etapa válida.

![Cadastro do franqueador: etapa 1 (dados da empresa)](telas/07-cadastro-franqueador-empresa.webp)

### Figura 8: Cadastro do franqueador: etapa 2 (endereço)

Rota: `/cadastro?perfil=franqueador`

Endereço da empresa. Ao digitar o CEP, rua, bairro, cidade e estado são preenchidos automaticamente; a pessoa completa número e complemento. É possível voltar à etapa anterior sem perder o que foi digitado.

![Cadastro do franqueador: etapa 2 (endereço)](telas/08-cadastro-franqueador-endereco.webp)

### Figura 9: Cadastro do franqueador: etapa 3 (responsável e acesso)

Rota: `/cadastro?perfil=franqueador`

Dados do responsável pela conta (nome, sobrenome, data de nascimento, CPF e telefone) e os dados de login (e-mail e senha). O e-mail é conferido para não repetir uma conta existente.

![Cadastro do franqueador: etapa 3 (responsável e acesso)](telas/09-cadastro-franqueador-responsavel.webp)

### Figura 10: Esqueci a senha

Rota: `/esqueci-senha`

Tela para pedir a redefinição de senha: a pessoa digita o e-mail para receber um link de criação de nova senha, ou volta para o login.

![Esqueci a senha](telas/10-esqueci-senha.webp)

## 2. Visão do investidor

Telas internas vistas por quem quer abrir uma franquia. Todas compartilham o cabeçalho com a busca de marcas e o menu Início, Franquias, Salvas, Mensagens, Notificações e Eu. O investidor acompanha o feed, mas não publica.

### Figura 11: Início (Feed) do investidor

Rota: `/feed`

Página principal depois do login. No centro fica o feed com as publicações das marcas, que o investidor pode curtir, comentar e salvar. Como o investidor não publica, não aparece a caixa de nova publicação. À esquerda, um resumo do perfil e dos interesses; à direita, as franquias cadastradas mais recentemente. Ao rolar a página, só o feed se move: as duas colunas laterais ficam fixas abaixo do cabeçalho.

![Início (Feed) do investidor](telas/11-feed-investidor.webp)

### Figura 12: Comentários de uma publicação

Rota: `/feed`

Ao clicar no ícone de comentários, a publicação se expande e mostra os comentários existentes e um campo para escrever um novo.

![Comentários de uma publicação](telas/12-comentarios.webp)

### Figura 13: Perfil do autor

Rota: `/feed`

Janela aberta ao clicar no nome ou na foto de quem publicou. Mostra o tipo de perfil, a cidade, o número de publicações e desde quando a marca está no Franchise Finder.

![Perfil do autor](telas/13-perfil-autor.webp)

### Figura 14: Busca de marcas

Onde: cabeçalho de todas as telas internas

Campo de busca do cabeçalho. Enquanto a pessoa digita, aparece uma lista com as marcas encontradas, com segmento e cidade; ao escolher uma, abrem os detalhes da franquia.

![Busca de marcas](telas/14-busca-marcas.webp)

### Figura 15: Franquias

Rota: `/franquias`

Catálogo das marcas cadastradas, com foto, segmento, cidade e faixa de investimento. Permite filtrar por segmento e por região, ordenar os resultados, salvar uma marca pelo ícone de marcador e abrir os detalhes de cada uma.

![Franquias](telas/15-franquias.webp)

### Figura 16: Detalhes da franquia

Rota: `/franquias`, botão "Ver detalhes" (também abre pela busca do cabeçalho)

Janela com tudo o que o franqueador informou para os investidores: investimento, prazo de retorno, taxas, royalties, faturamento, margem, unidades, perfil de franqueado desejado, suporte oferecido e galeria de fotos. Daqui a franquia pode ser salva.

![Detalhes da franquia](telas/16-detalhes-franquia.webp)

### Figura 17: Salvas

Rota: `/salvas`

Lista do que o usuário guardou para ver depois, separada em duas abas: franquias salvas e publicações salvas.

![Salvas](telas/17-salvas.webp)

### Figura 18: Mensagens

Rota: `/mensagens`

Conversas entre o usuário e as marcas ou outros usuários. À esquerda, a lista de conversas com busca e contador de não lidas; à direita, a conversa aberta e o campo para enviar mensagens. As conversas ainda são dados de exemplo, porque a API não tem esse recurso.

![Mensagens](telas/18-mensagens.webp)

### Figura 19: Notificações

Rota: `/avisos`

Central de avisos do usuário (respostas, novas franquias compatíveis, curtidas, novidades das marcas). Tem filtros por tipo e a opção de marcar uma ou todas como lidas. Assim como as mensagens, ainda usa dados de exemplo.

![Notificações](telas/19-notificacoes.webp)

### Figura 20: Configurações: Conta do investidor

Rota: `/perfil`

Área "Eu" do investidor. Permite editar nome, telefone e senha e excluir a conta. No menu lateral ficam as demais seções e a opção Sair; as seções Minhas publicações e Dados do investidor não aparecem, porque o investidor não publica nem tem marca para apresentar.

![Configurações: Conta do investidor](telas/20-conta-investidor.webp)

## 3. Visão do franqueador

Telas que mudam para quem é dono de uma marca. As capturas usam a conta da Pizza Nonna. Franquias, Salvas, Mensagens e Notificações são iguais às do investidor.

### Figura 21: Início (Feed) do franqueador

Rota: `/feed`

O mesmo feed do investidor, com a caixa "No que você está pensando?" no topo para o franqueador publicar textos e fotos da sua marca.

![Início (Feed) do franqueador](telas/21-feed-franqueador.webp)

### Figura 22: Configurações: Conta do franqueador

Rota: `/perfil`

Além dos dados de acesso do responsável (nome, telefone e senha), o franqueador edita os dados da empresa informados no cadastro: razão social, segmento e endereço (o CEP preenche rua, bairro, cidade e estado). O CNPJ aparece só para leitura, porque é por ele que o franqueado encontra a franqueadora.

![Configurações: Conta do franqueador](telas/22-conta-franqueador.webp)

### Figura 23: Configurações: Minhas publicações

Rota: `/perfil`

Lista das publicações feitas pelo franqueador no Feed, com data, fotos, curtidas e comentários. Cada uma pode ter a legenda editada ou ser excluída.

![Configurações: Minhas publicações](telas/23-minhas-publicacoes.webp)

### Figura 24: Configurações: Dados do investidor

Rota: `/perfil`

Formulário em que o franqueador informa os números mostrados aos investidores nos detalhes da franquia: investimento, taxas, royalties, retorno financeiro, rede de unidades, informações sobre a franquia e até 5 fotos. Enquanto faltar algum campo obrigatório, um aviso lista o que falta e um alerta vermelho aparece no menu.

![Configurações: Dados do investidor](telas/24-dados-investidor.webp)

## 4. Telas de apoio

Telas exibidas em situações específicas de navegação.

### Figura 25: Página em construção

Rotas: `/sobre`, `/ajuda`, `/privacidade`, `/rede` e `/franquia`

Exibida nos links que já existem no sistema, mas cujas páginas ainda não foram feitas (Sobre, Ajuda, Privacidade e Rede). Oferece voltar à tela anterior ou ir para o início.

![Página em construção](telas/25-em-construcao.webp)

### Figura 26: Página não encontrada

Rota: qualquer endereço que não existe

Exibida quando o endereço digitado não corresponde a nenhuma tela do sistema.

![Página não encontrada](telas/26-nao-encontrada.webp)
