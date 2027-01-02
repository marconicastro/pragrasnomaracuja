import { email, preco } from '@/content/guia-es';

export const metadata = { title: 'Términos de uso', robots: { index: false } };

export default function Terminos() {
  return (
    <main lang="es" className="max-w-2xl mx-auto px-5 py-10 space-y-4">
      <h1 className="font-serif text-3xl font-bold">Términos de uso</h1>
      <p>Última actualización: 2 de enero de 2027.</p>
      <p><strong>Producto:</strong> Guía de manejo del trips en maracuyá, material digital en PDF (36 páginas, edición en español de enero de 2027), vendido por {preco} en Cakto. Si se suma algún impuesto o cargo, aparece antes de confirmar el pago.</p>
      <p><strong>Entrega:</strong> el acceso llega al correo usado en la compra. No se envía ningún producto físico.</p>
      <p><strong>Uso:</strong> personal, del comprador. Está prohibido copiar, revender o distribuir el contenido, todo o en parte.</p>
      <p><strong>Contenido técnico:</strong> material educativo. No reemplaza la recomendación de un profesional habilitado en su país. Antes de aplicar cualquier producto, confirme su registro vigente para maracuyá y trips y siga la etiqueta. No se garantiza ningún resultado de cosecha ni de ganancia.</p>
      <p><strong>Devolución:</strong> puede pedir la devolución de su dinero dentro de los 30 días siguientes a la compra, escribiendo a {email}. Esto no limita los derechos que le da la ley de su país.</p>
      <p><strong>Soporte:</strong> {email}.</p>
      <p><a href="/es/privacidad" className="underline">Política de privacidad</a></p>
      <a href="/es/trips-maracuya" className="underline">Volver</a>
    </main>
  );
}
