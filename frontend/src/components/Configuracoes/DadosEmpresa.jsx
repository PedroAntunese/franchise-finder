import CampoConta from "./CampoConta";
import { aplicarMascara } from "../../utils/mascaras";

// Dados da empresa informados no cadastro do franqueador (etapas 1 e 2 do "Criar conta").
// Só leitura: CNPJ e razão social identificam a marca na rede e não são trocados por esta tela.
//   empresa: { cnpj, razaoSocial, segmento } e endereco: { cep, rua, ... }, como vêm do /auth/eu.
// Contas criadas antes do cadastro com empresa podem ter só o endereço, ou nada.
export default function DadosEmpresa({ empresa, endereco }) {
  if (!empresa && !endereco) return null;

  const campo = (id, label, valor, largo = false) => (
    <div className={largo ? "config-campo-largo" : undefined}>
      <CampoConta id={`empresa-${id}`} label={label} value={valor || "—"} readOnly />
    </div>
  );

  return (
    <section className="config-empresa" aria-labelledby="config-empresa-titulo">
      <h2 id="config-empresa-titulo">Dados da empresa</h2>
      <p className="config-dica">Informados no cadastro da conta.</p>

      <div className="config-grade">
        {empresa && (
          <>
            {campo("razao-social", "Razão social", empresa.razaoSocial, true)}
            {campo("cnpj", "CNPJ", aplicarMascara("cnpj", empresa.cnpj))}
            {campo("segmento", "Segmento", empresa.segmento)}
          </>
        )}
        {endereco && (
          <>
            {campo("cep", "CEP", aplicarMascara("cep", endereco.cep))}
            {campo("cidade", "Cidade", `${endereco.cidade} - ${endereco.estado}`)}
            {campo("rua", "Rua", endereco.rua)}
            {campo("numero", "Número", endereco.numero)}
            {campo("bairro", "Bairro", endereco.bairro)}
            {campo("complemento", "Complemento", endereco.complemento)}
          </>
        )}
      </div>
    </section>
  );
}
