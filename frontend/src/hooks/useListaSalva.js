import { useMemo, useSyncExternalStore } from "react";
import { obterUsuario } from "../services/api";

// Listas de ids guardadas no navegador, uma por usuário (salvas, avisos lidos...).
// Todas as telas que usam a mesma lista se atualizam juntas: salvar no Feed já aparece em Salvas
// e ler um aviso já muda o número do sino no cabeçalho.
const ouvintes = new Set();

function chave(nome) {
  const usuario = obterUsuario();
  return `franchise_${nome}_${usuario?.email || usuario?.id || "anonimo"}`;
}

function assinar(ouvinte) {
  ouvintes.add(ouvinte);
  // Outra aba do navegador mudou a lista.
  window.addEventListener("storage", ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener("storage", ouvinte);
  };
}

// As listas são guardadas pelo e-mail. Quando a pessoa troca o e-mail nas Configurações,
// as salvas e os avisos lidos vão junto para a chave nova, senão sumiriam da tela.
export function trocarDonoDasListas(emailAntigo, emailNovo) {
  const sufixo = `_${emailAntigo}`;
  Object.keys(localStorage)
    .filter((k) => k.startsWith("franchise_") && k.endsWith(sufixo))
    .forEach((k) => {
      localStorage.setItem(k.slice(0, -sufixo.length) + `_${emailNovo}`, localStorage.getItem(k));
      localStorage.removeItem(k);
    });
  ouvintes.forEach((ouvinte) => ouvinte());
}

// "padrao" deve ser uma constante fora do componente, para não recriar a lista a cada render.
export default function useListaSalva(nome, padrao = []) {
  const texto = useSyncExternalStore(assinar, () => localStorage.getItem(chave(nome)));
  const ids = useMemo(() => (texto ? JSON.parse(texto) : padrao), [texto, padrao]);

  function gravar(novos) {
    localStorage.setItem(chave(nome), JSON.stringify(novos));
    ouvintes.forEach((ouvinte) => ouvinte());
  }

  return {
    ids,
    tem: (id) => ids.includes(id),
    alternar: (id) => gravar(ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]),
    adicionar: (...novos) => gravar([...new Set([...ids, ...novos])]),
  };
}
