// Textos exibidos no aceite do cadastro e nas páginas /termos e /privacidade.
// Ao mudar o conteúdo, atualize também a data de "atualizadoEm".

export const TERMOS_DE_USO = {
    id: "termos",
    titulo: "Termos de Uso",
    atualizadoEm: "04/12/2026",
    introducao:
        "Estes Termos de Uso regulam o acesso e a utilização da plataforma Franchise Finder. Ao criar uma conta, você declara que leu, entendeu e concorda com as condições abaixo.",
    secoes: [
        {
            titulo: "1. Sobre a plataforma",
            paragrafos: [
                "O Franchise Finder é uma plataforma que conecta franqueadores, franqueados e investidores, permitindo divulgar franquias, consultar informações de marcas, publicar conteúdos e trocar mensagens.",
                "A plataforma atua apenas como meio de aproximação entre os usuários. O Franchise Finder não é parte de nenhuma negociação, contrato de franquia ou investimento firmado entre eles.",
            ],
        },
        {
            titulo: "2. Cadastro e conta",
            paragrafos: [
                "Para usar a plataforma é preciso ter 18 anos ou mais e fornecer informações verdadeiras, completas e atualizadas.",
                "O franqueador declara ter poderes para representar a empresa cadastrada e que o CNPJ informado pertence a ela.",
                "Você é responsável por manter sua senha em sigilo e por todas as atividades realizadas na sua conta. Em caso de uso não autorizado, altere a senha e avise a equipe do Franchise Finder.",
            ],
        },
        {
            titulo: "3. Uso permitido",
            paragrafos: [
                "Você se compromete a usar a plataforma de forma ética e de acordo com a lei. É proibido:",
            ],
            itens: [
                "publicar informações falsas, enganosas ou que induzam outros usuários a erro, inclusive sobre faturamento, retorno ou investimento de franquias;",
                "divulgar conteúdo ofensivo, discriminatório, ilegal ou que viole direitos de terceiros, como marcas, imagens e direitos autorais;",
                "enviar spam, correntes ou propagandas não relacionadas ao mercado de franquias;",
                "tentar acessar contas de outras pessoas, explorar falhas de segurança ou prejudicar o funcionamento da plataforma;",
                "coletar dados de outros usuários para fins não autorizados.",
            ],
        },
        {
            titulo: "4. Conteúdo publicado pelos usuários",
            paragrafos: [
                "Cada usuário é responsável pelas publicações, fotos, comentários, mensagens e dados de franquia que inserir na plataforma.",
                "Ao publicar, você autoriza o Franchise Finder a exibir esse conteúdo dentro da plataforma, apenas para viabilizar o serviço.",
                "Conteúdos que violem estes Termos podem ser removidos sem aviso prévio.",
            ],
        },
        {
            titulo: "5. Informações sobre franquias e investimentos",
            paragrafos: [
                "Os dados de franquias, como valores de investimento, faturamento e prazo de retorno, são informados pelos próprios franqueadores. O Franchise Finder não garante a exatidão dessas informações nem qualquer resultado financeiro.",
                "Antes de fechar qualquer negócio, analise a Circular de Oferta de Franquia (Lei nº 13.966/2019) e, se necessário, procure orientação jurídica e financeira.",
            ],
        },
        {
            titulo: "6. Suspensão e exclusão da conta",
            paragrafos: [
                "Você pode excluir sua conta a qualquer momento pelas Configurações.",
                "O Franchise Finder pode suspender ou encerrar contas que descumpram estes Termos ou a legislação vigente.",
            ],
        },
        {
            titulo: "7. Limitação de responsabilidade",
            paragrafos: [
                "A plataforma é oferecida no estado em que se encontra. Podem ocorrer interrupções para manutenção ou por falhas técnicas.",
                "O Franchise Finder não se responsabiliza por prejuízos decorrentes de negociações entre usuários ou de informações fornecidas por eles.",
            ],
        },
        {
            titulo: "8. Alterações destes Termos",
            paragrafos: [
                "Estes Termos podem ser atualizados. Mudanças relevantes serão comunicadas na plataforma, e a data no topo deste documento indica a versão em vigor.",
            ],
        },
        {
            titulo: "9. Legislação e foro",
            paragrafos: [
                "Estes Termos são regidos pelas leis do Brasil. Eventuais conflitos serão resolvidos no foro do domicílio do usuário, conforme o Código de Defesa do Consumidor, quando aplicável.",
            ],
        },
    ],
};

export const POLITICA_DE_PRIVACIDADE = {
    id: "privacidade",
    titulo: "Política de Privacidade",
    atualizadoEm: "04/12/2026",
    introducao:
        "Esta Política explica quais dados pessoais o Franchise Finder coleta, por que os utiliza e quais são os seus direitos, de acordo com a Lei Geral de Proteção de Dados Pessoais (LGPD, Lei nº 13.709/2018).",
    secoes: [
        {
            titulo: "1. Dados que coletamos",
            paragrafos: ["Coletamos apenas os dados necessários para o funcionamento da plataforma:"],
            itens: [
                "dados de cadastro: nome, sobrenome, e-mail, senha (armazenada de forma criptografada), perfil de acesso e, conforme o perfil, nome da unidade;",
                "dados do responsável pelo franqueador: data de nascimento, CPF e telefone;",
                "dados da empresa franqueadora: CNPJ, razão social, segmento e endereço;",
                "dados de investimento informados pelo franqueador, como valores, faturamento e fotos da franquia;",
                "conteúdo que você cria: publicações, comentários, mensagens, curtidas e franquias salvas;",
                "dados técnicos: informações de sessão guardadas no seu navegador para manter você conectado.",
            ],
        },
        {
            titulo: "2. Para que usamos os dados",
            itens: [
                "criar e manter sua conta e autenticar o seu acesso;",
                "exibir seu perfil, suas publicações e as franquias cadastradas para outros usuários da plataforma;",
                "conferir a existência da empresa pelo CNPJ e preencher o endereço pelo CEP;",
                "permitir a comunicação entre franqueadores, franqueados e investidores;",
                "garantir a segurança da plataforma e prevenir fraudes;",
                "cumprir obrigações legais.",
            ],
        },
        {
            titulo: "3. Bases legais",
            paragrafos: [
                "Tratamos os dados com base na execução do contrato (estes termos de uso), no cumprimento de obrigação legal, no legítimo interesse em manter a plataforma segura e, quando necessário, no seu consentimento, que pode ser revogado a qualquer momento.",
            ],
        },
        {
            titulo: "4. Compartilhamento",
            paragrafos: [
                "Não vendemos seus dados. Eles podem ser compartilhados apenas:",
            ],
            itens: [
                "com outros usuários da plataforma, no caso das informações públicas do perfil, das publicações e das franquias;",
                "com serviços públicos de consulta de CNPJ e CEP, usados apenas para validar e preencher o cadastro;",
                "com provedores de infraestrutura que hospedam a aplicação e o banco de dados;",
                "com autoridades, quando houver obrigação legal ou ordem judicial.",
            ],
        },
        {
            titulo: "5. Armazenamento e segurança",
            paragrafos: [
                "Os dados ficam em banco de dados com conexão criptografada. As senhas são guardadas com hash e nunca em texto puro, e o acesso às áreas internas exige autenticação.",
                "Mantemos os dados enquanto a conta estiver ativa. Ao excluir a conta, os dados pessoais são apagados, exceto aqueles que precisarmos guardar por obrigação legal.",
            ],
        },
        {
            titulo: "6. Seus direitos",
            paragrafos: ["Conforme a LGPD, você pode a qualquer momento:"],
            itens: [
                "confirmar se tratamos seus dados e acessá-los;",
                "corrigir dados incompletos, inexatos ou desatualizados;",
                "pedir a anonimização, o bloqueio ou a eliminação de dados desnecessários;",
                "pedir a portabilidade dos dados;",
                "revogar o consentimento e excluir sua conta;",
                "obter informações sobre com quem seus dados são compartilhados.",
            ],
        },
        {
            titulo: "7. Cookies e armazenamento local",
            paragrafos: [
                "Usamos o armazenamento local do navegador apenas para manter sua sessão e suas preferências, como franquias salvas e avisos lidos. Não usamos cookies de publicidade.",
            ],
        },
        {
            titulo: "8. Menores de idade",
            paragrafos: [
                "A plataforma é destinada a maiores de 18 anos e não coleta intencionalmente dados de crianças ou adolescentes.",
            ],
        },
        {
            titulo: "9. Alterações e contato",
            paragrafos: [
                "Esta Política pode ser atualizada, e a data no topo indica a versão em vigor.",
                "Dúvidas ou pedidos sobre seus dados podem ser enviados à equipe do Franchise Finder pelos canais de ajuda da plataforma.",
            ],
        },
    ],
};

export const DOCUMENTOS_LEGAIS = {
    termos: TERMOS_DE_USO,
    privacidade: POLITICA_DE_PRIVACIDADE,
};
