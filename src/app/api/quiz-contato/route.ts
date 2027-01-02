import { NextRequest, NextResponse } from 'next/server';

/**
 * Repete para a Meta, pelo servidor, o "Contact" que o pixel manda no toque do WhatsApp.
 * O event_id é o mesmo do pixel, para a Meta não contar duas vezes. Não recebe respostas do quiz.
 * Serve ao quiz e à página /guia-trips.
 * O navegador só chama esta rota depois do aceite de cookies.
 */
export async function POST(req: NextRequest) {
  const nada = new NextResponse(null, { status: 204 });
  const token = process.env.META_ACCESS_TOKEN;
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  if (process.env.VERCEL_ENV !== 'production' || !token || !pixel) return nada;

  const origem = req.headers.get('origin');
  const id = (await req.text()).slice(0, 80);
  if (!origem || !URL.canParse(origem) || new URL(origem).host !== req.headers.get('host') || !/^(quiz_whatsapp|quiz_direto|pagina_whatsapp)_\d{13}_[a-z0-9]{1,10}$/.test(id)) {
    return new NextResponse(null, { status: 400 });
  }

  const evento = {
    event_name: 'Contact',
    event_time: Math.floor(Date.now() / 1000),
    event_id: id,
    action_source: 'website',
    event_source_url: req.headers.get('referer') ?? `${origem}/quiz`,
    user_data: {
      client_ip_address: req.headers.get('x-forwarded-for')?.split(',')[0].trim(),
      client_user_agent: req.headers.get('user-agent') ?? undefined,
      fbp: req.cookies.get('_fbp')?.value,
      fbc: req.cookies.get('_fbc')?.value,
    },
  };
  try {
    const r = await fetch(`https://graph.facebook.com/v24.0/${pixel}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ data: [evento] }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.error('quiz-contato: a Meta recusou', r.status, (await r.text()).slice(0, 300));
    else console.log('quiz-contato: Meta recebeu');
  } catch (e) {
    console.error('quiz-contato: sem resposta da Meta', e instanceof Error ? e.name : '');
  }
  return nada;
}
