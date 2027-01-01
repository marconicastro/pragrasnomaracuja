// Nome, CNPJ e endereço do vendedor (Decreto 7.962/2013), só no rodapé.
// O texto fica na Vercel (NEXT_PUBLIC_VENDEDOR, linhas separadas por |) para não entrar no repositório público.
const dados = process.env.NEXT_PUBLIC_VENDEDOR;

export default function Vendedor({ email }: { email?: string }) {
  if (!dados) return null;
  const linhas = [...dados.split('|'), ...(email ? [email] : [])];
  return <span style={{ display: 'block', marginTop: 8, fontSize: 12, lineHeight: 1.5 }}>{linhas.map((l) => <span key={l} style={{ display: 'block' }}>{l}</span>)}</span>;
}
