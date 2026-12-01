import PainelMarca from "../components/PainelMarca";

export default function AuthLayout({ children }) {
  return (
    <div className="split">
      <main className="conteudo">{children}</main>
      <PainelMarca />
    </div>
  );
}
