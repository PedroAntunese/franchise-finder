import { useEffect, useState } from "react";
import { listarFranquias } from "../services/franquias";
import { COR_SEGMENTO } from "../data/franquias";

// Cabeçalho (busca), Feed, Franquias e Salvas usam a mesma lista: um pedido só por carregamento do app.
// Uma marca cadastrada depois aparece ao recarregar a página.
let pedido = null;

function carregar() {
  if (!pedido) {
    pedido = listarFranquias()
      .then((lista) => lista.map((f) => ({ ...f, cor: COR_SEGMENTO[f.segmento] })))
      .catch((erro) => {
        pedido = null; // tenta de novo na próxima tela
        throw erro;
      });
  }
  return pedido;
}

export default function useFranquias() {
  const [estado, setEstado] = useState({ franquias: [], carregando: true, erro: "" });

  useEffect(() => {
    let ativo = true;
    carregar()
      .then((franquias) => ativo && setEstado({ franquias, carregando: false, erro: "" }))
      .catch((erro) => ativo && setEstado({ franquias: [], carregando: false, erro: erro.message }));
    return () => { ativo = false; };
  }, []);

  return estado;
}
