export const metadata = { title: 'Política de Privacidade' };

export default function Privacidade() {
  return (
    <main className="max-w-2xl mx-auto px-5 py-10 space-y-4">
      <h1 className="font-serif text-3xl font-bold">Política de Privacidade</h1>
      <p><strong>Responsável:</strong> Marconi Castro. Contato: maracujalucrativo@gmail.com</p>
      <p><strong>O que coletamos:</strong> nome, e-mail e telefone informados no formulário; cidade, estado e CEP aproximados pelo endereço de internet; dados do navegador, cookies e a origem da visita.</p>
      <p><strong>Para quê:</strong> processar a compra, entregar o material, entrar em contato sobre o produto e o acompanhamento, e medir e direcionar anúncios.</p>
      <p><strong>Com quem compartilhamos:</strong> Cakto (pagamento), Meta (medição de anúncios), Google Tag Manager, Stape, Vercel e serviços de localização por IP.</p>
      <p><strong>Seus direitos (LGPD):</strong> você pode pedir acesso, correção ou exclusão dos seus dados pelo e-mail acima.</p>
      <a href="/" className="underline">Voltar</a>
    </main>
  );
}
