import { useEffect, useState } from "react";
import { obterUsuario } from "../services/api";
import { buscarDadosInvestidor } from "../services/investidor";

// O cabeçalho e o menu das Configurações mostram o mesmo "!". Guardamos o último resultado aqui
// para as duas telas concordarem e para salvar o formulário apagar o aviso na hora.
// Fica ligado ao id do usuário: quem entra depois no mesmo navegador não herda o resultado do anterior.
let ultimo = { usuarioId: null, pendente: null }; // pendente: null = ainda não sabemos
let pedido = null;
const ouvintes = new Set();

function guardar(usuarioId, pendente) {
  ultimo = { usuarioId, pendente };
  ouvintes.forEach((avisar) => avisar());
}

// Chamada pela tela de dados depois de salvar.
export function atualizarDadosPendentes(completo) {
  guardar(obterUsuario()?.id ?? null, !completo);
}

// true só para o franqueador que ainda não preencheu o que é obrigatório.
export default function useDadosPendentes() {
  const usuario = obterUsuario();
  const usuarioId = usuario?.id;
  const franqueador = usuario?.tipo === "franqueador";
  const [, redesenhar] = useState(0);

  useEffect(() => {
    const avisar = () => redesenhar((n) => n + 1);
    ouvintes.add(avisar);

    if (franqueador && ultimo.usuarioId !== usuarioId && !pedido) {
      pedido = buscarDadosInvestidor()
        .then((dados) => guardar(usuarioId, !dados.completo))
        .catch(() => {}) // sem resposta, o aviso simplesmente não aparece
        .finally(() => { pedido = null; });
    }
    return () => { ouvintes.delete(avisar); };
  }, [usuarioId, franqueador]);

  return franqueador && ultimo.usuarioId === usuarioId && ultimo.pendente === true;
}
