// Nome que representa o usuário em todo o sistema (Feed, comentários, perfil, cabeçalho):
//   franqueador -> razão social da empresa
//   franqueado  -> nome da unidade (é o que a tabela franqueados tem; não há razão social para ele)
//   investidor  -> nome da pessoa
// Contas de franqueador criadas antes do cadastro com empresa não têm razão social e ficam com o nome.
// O nome do responsável continua em usuarios.nome: é ele que a tela de Configurações edita.
// Os dois trechos exigem que a tabela usuarios esteja na consulta com o apelido "u".
export const NOME_DE_EXIBICAO = 'COALESCE(em_nome.razao_social, fo_nome.nome_unidade, u.nome)';

export const JUNTAR_NOME_DE_EXIBICAO = `
  LEFT JOIN empresas em_nome ON em_nome.usuario_id = u.id
  LEFT JOIN franqueados fo_nome ON fo_nome.usuario_id = u.id`;
