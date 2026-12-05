export function reais(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function porcentagem(valor) {
    return `${valor.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;
}

// "R$ 50.000,00 a R$ 80.000,00", ou só um valor quando falta o outro ou quando são iguais.
export function faixaDeInvestimento(minimo, maximo) {
    if (minimo == null && maximo == null) return null;
    if (minimo == null || maximo == null || minimo === maximo) return reais(minimo ?? maximo);
    return `${reais(minimo)} a ${reais(maximo)}`;
}
