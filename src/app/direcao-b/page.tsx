import type { Metadata } from 'next';
import { Anton, Archivo } from 'next/font/google';
import VideoFundo from '@/components/venda/VideoFundo';
import { letras } from './letras';
import s from './b.module.css';

export const metadata: Metadata = { title: 'Direção B', robots: { index: false, follow: false } };

const cartaz = Anton({ subsets: ['latin'], weight: '400', variable: '--t' });
const texto = Archivo({ subsets: ['latin'], variable: '--x' });

const Palavra = ({ k, className }: { k: keyof typeof letras; className?: string }) => (
  <svg className={className} viewBox={`0 0 ${letras[k].w} ${letras[k].h}`} preserveAspectRatio="none" aria-hidden="true"><path fillRule="evenodd" d={letras[k].d} /></svg>
);

export default function DirecaoB() {
  return (
    <div className={`${cartaz.variable} ${texto.variable} ${s.pagina}`}>
      <main className={s.mural}>
        <div className={s.palco}>
          {/* cena 1: a palavra nasce atrás da planta */}
          <div className={s.cena1}>
            <div className={s.ceu} />
            <Palavra k="verde" className={s.verde} />
            { }
            <div className={s.frente}><img src="/direcoes/lavoura-frente.webp" alt="" /></div>
            <h2 className={s.fala1}>Você passa na rua, olha de longe, e tá tudo <span>verde.</span></h2>
            <p className={s.sub1}>Bonito. Parece que esse ano vai.</p>
          </div>
          <div className={s.video}><VideoFundo src="/venda/lavoura-720.mp4" poster="/venda/lavoura-720.webp" /></div>

          {/* cena 2: o campo laranja sobe com a ponteira */}
          <div className={s.campo} />
          <div className={s.cena2}>
            <Palavra k="travada" className={s.travada} />
            { }
            <img className={s.ponteira} src="/direcoes/ponteira.webp" alt="" />
            <h2 className={s.fala2}>Aí você bate a mão na ponteira: <span>travada.</span></h2>
            <div className={s.sub2}><p>A folha nova vem miúda, enrolada, e o ramo não vai pra frente.</p><small>Pode ser trips. Pode ser outra coisa.</small></div>
          </div>

          {/* abertura: cartaz com as letras vazadas, a lavoura passa dentro delas */}
          <header className={s.cartaz}>
            <h1 className={s.oculto}>Produtor, para de gastar dinheiro à toa com o trips</h1>
            <div className={s.f1} aria-hidden="true">Produtor, para <br />de gastar</div>
            <Palavra k="dinheiro" className={s.f2} />
            <Palavra k="atoa" className={s.f3} />
            <div className={s.f4}>
              { }
              <img src="/venda/capa-trips-p.webp" alt="Capa do guia Controle de Trips no Maracujá" width={750} height={1045} />
              <div>
                <b aria-hidden="true">com o trips</b>
                <p>Neste guia eu mostro por que ele volta.</p>
                <a href="/#checkout">Quero o guia <span>R$&nbsp;39,90</span></a>
              </div>
            </div>
          </header>
        </div>
      </main>
      <footer className={s.fim}><p>A amostra da direção B termina aqui.</p></footer>
    </div>
  );
}
