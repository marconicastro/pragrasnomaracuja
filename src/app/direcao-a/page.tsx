import type { Metadata } from 'next';
import { Archivo, Young_Serif } from 'next/font/google';
import VideoFundo from '@/components/venda/VideoFundo';
import s from './a.module.css';

export const metadata: Metadata = { title: 'Direção A', robots: { index: false, follow: false } };

const titulo = Young_Serif({ subsets: ['latin'], weight: '400', variable: '--t' });
const texto = Archivo({ subsets: ['latin'], variable: '--x' });

const Aro = ({ t, n }: { t: string; n: string }) => (
  <svg className={`${s.aro} ${s[n]}`} viewBox="0 0 200 200" aria-hidden="true">
    <defs><path id={n} d="M100 100m-92.6 0a92.6 92.6 0 1 1 185.2 0a92.6 92.6 0 1 1-185.2 0" /></defs>
    <circle cx="100" cy="100" r="95" /><circle cx="100" cy="100" r="89.4" />
    <text><textPath href={`#${n}`} textLength="576">{t}</textPath></text>
  </svg>
);

export default function DirecaoA() {
  return (
    <div className={`${titulo.variable} ${texto.variable} ${s.pagina}`}>
      <main className={s.mergulho}>
        <div className={s.palco} aria-hidden="true">
          <div className={`${s.lente} ${s.l1}`}>
            <div className={s.inv}><div className={s.foto}><VideoFundo src="/venda/lavoura-720.mp4" poster="/venda/lavoura-720.webp" /></div></div>
          </div>
          <Aro n="aro1" t="VISTO DA RUA · VISTO DA RUA · VISTO DA RUA · VISTO DA RUA · " />
          <div className={`${s.lente} ${s.l2}`}>
            { }
            <div className={s.inv}><div className={s.foto}><img src="/venda/ponteira.webp" alt="" /></div></div>
          </div>
          <Aro n="aro2" t="VISTO DA MÃO · VISTO DA MÃO · VISTO DA MÃO · VISTO DA MÃO · " />
          <div className={`${s.lente} ${s.l3}`}>
            { }
            <div className={s.inv}><div className={s.foto}><img src="/venda/botao.webp" alt="" /></div></div>
          </div>
          <Aro n="aro3" t="VISTO DE PERTO · VISTO DE PERTO · VISTO DE PERTO · " />
        </div>

        <div className={s.texto}>
          <header className={s.abre}>
            <h1>Produtor, para de gastar <em>dinheiro à toa</em> com o trips</h1>
            <div className={s.pe}>
              { }
              <img src="/venda/capa-trips-p.webp" alt="Capa do guia Controle de Trips no Maracujá" width={750} height={1045} />
              <div>
                <p>Chega mais perto. Eu te mostro por que ele volta.</p>
                <a href="/#checkout">Quero o guia por R$&nbsp;39,90</a>
              </div>
            </div>
          </header>
          <section>
            <h2>Você passa na rua, olha de longe, e tá tudo verde.</h2>
            <p>Bonito. Parece que esse ano vai.</p>
          </section>
          <section>
            <h2>Aí você bate a mão na ponteira: travada.</h2>
            <p>A folha nova vem miúda, enrolada, e o ramo não vai pra frente.</p>
            <small>Pode ser trips. Pode ser outra coisa.</small>
          </section>
        </div>
      </main>
      <footer className={s.fim}><p>A amostra da direção A termina aqui.</p></footer>
    </div>
  );
}
