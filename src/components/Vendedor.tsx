// Nome, CNPJ e endereço do vendedor (Decreto 7.962/2013), só no rodapé.
// O texto fica na Vercel (NEXT_PUBLIC_VENDEDOR) para não entrar no repositório público.
const dados = process.env.NEXT_PUBLIC_VENDEDOR;

export default function Vendedor({ email }: { email?: string }) {
  if (!dados) return null;
  return <span style={{ display: 'block', marginTop: 8, fontSize: 12, lineHeight: 1.5 }}>{dados}{email && <><br />{email}</>}</span>;
}
