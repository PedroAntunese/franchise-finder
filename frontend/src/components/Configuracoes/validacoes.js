// Regras usadas só na tela de Configurações. Ficam aqui pra não depender de (nem alterar)
// os arquivos da pasta utils/ do resto do projeto.

export const somenteDigitos = (v) => (v || "").replace(/\D/g, "");

export const emailValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v || "").trim());

// (15) 99999-0000  ou  (15) 3333-4444
export function mascaraTelefone(valor) {
  const d = somenteDigitos(valor).slice(0, 11);
  const padrao = d.length > 10 ? "(##) #####-####" : "(##) ####-####";
  let i = 0;
  return padrao.replace(/#/g, () => d[i++] ?? "").replace(/[^\d]+$/, "");
}

// Retorna a mensagem de erro, ou "" se estiver ok. Regra: 8 caracteres e um caractere especial.
export function validarSenha(senha) {
  if (senha.length < 8) return "A senha precisa ter ao menos 8 caracteres.";
  if (!/[^A-Za-z0-9]/.test(senha)) return "A senha precisa ter um caractere especial (ex: @ # $ !).";
  return "";
}
