import { useEffect, type RefObject } from 'react';

// Liga o movimento ao rolar a página. O HTML nasce todo visível: só o que ainda está
// abaixo da tela é escondido aqui, então sem JavaScript, ou com a animação desativada
// no aparelho, nada some.
export function useMovimento(raiz: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = raiz.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const limpar: (() => void)[] = [];

    // Item do menu que corresponde à seção na tela.
    const links = [...el.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]')];
    const menu = new IntersectionObserver((lista) => {
      for (const i of lista) {
        const link = links.find((a) => a.hash === `#${i.target.id}`);
        if (i.isIntersecting) link?.setAttribute('aria-current', 'true');
        else link?.removeAttribute('aria-current');
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((a) => { const alvo = el.querySelector(a.hash); if (alvo) menu.observe(alvo); });
    limpar.push(() => menu.disconnect());

    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const itens = [...el.querySelectorAll<HTMLElement>('[data-r]')]
        .filter((i) => i.getBoundingClientRect().top > innerHeight);
      itens.forEach((i) => { i.dataset.r = 'espera'; });
      const visto = new IntersectionObserver((lista) => {
        for (const i of lista) {
          if (!i.isIntersecting && i.boundingClientRect.top > 0) continue;
          (i.target as HTMLElement).dataset.r = 'visto';
          visto.unobserve(i.target);
        }
      }, { rootMargin: '0px 0px -12% 0px' });
      itens.forEach((i) => visto.observe(i));
      limpar.push(() => { visto.disconnect(); itens.forEach((i) => { i.dataset.r = ''; }); });
    }
    return () => limpar.forEach((f) => f());
  }, [raiz]);
}
