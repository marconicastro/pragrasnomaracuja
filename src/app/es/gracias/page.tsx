import { email } from '@/content/guia-es';

export const metadata = { title: 'Gracias por su compra', robots: { index: false } };

// Pagamento por PSE e similares pode demorar: a página não afirma que a compra já foi aprovada.
export default function Gracias() {
  return (
    <main lang="es" className="max-w-xl mx-auto px-5 py-14 space-y-5 text-lg">
      <h1 className="text-4xl font-bold">Gracias por su compra</h1>
      <p>Cuando el pago se confirme, le llega el acceso al correo que escribió en la compra. Con algunos medios de pago puede tardar un poco.</p>
      <p><strong>¿No le llegó?</strong> Revise la carpeta de correo no deseado. Si no está, escriba a <a className="underline" href={`mailto:${email}`}>{email}</a> desde el mismo correo de la compra.</p>
      <p><strong>Para empezar:</strong> abra la página 11, lleve una hoja blanca al lote y golpee unos cogollos. Con ese primer conteo la guía empieza a servirle.</p>
    </main>
  );
}
