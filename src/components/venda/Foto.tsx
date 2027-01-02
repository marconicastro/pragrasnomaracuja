'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image, { type ImageProps } from 'next/image';

// As fotos saem prontas de public/, sem passar pelo redutor de imagens da Vercel, que tem
// limite de uso e já deixou foto sem aparecer. Cada foto tem uma cópia "-p" com até 750 px.
// Ao trocar uma foto, gere também a cópia "-p".
const arquivo = ({ src, width }: { src: string; width: number }) => (width <= 828 ? src.replace(/\.webp/, '-p.webp') : src);

// Se a foto não carregar (sinal ruim, limite do servidor), tenta de novo sozinha.
const ESPERAS = [800, 2500, 6000, 15000];

export default function Foto({ src, alt, ...resto }: Omit<ImageProps, 'src'> & { src: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const relogio = useRef<number | undefined>(undefined);
  const [vez, setVez] = useState(0);
  const falhou = () => {
    if (vez >= ESPERAS.length) return;
    clearTimeout(relogio.current);
    relogio.current = window.setTimeout(() => setVez(vez + 1), ESPERAS[vez]);
  };
  useEffect(() => {
    // A falha pode acontecer antes de o React assumir a página.
    const i = ref.current;
    if (i?.complete && i.currentSrc && !i.naturalWidth) falhou();
    return () => clearTimeout(relogio.current);
     
  }, []);
  return <Image key={vez} ref={ref} loader={arquivo} src={vez ? `${src}?r=${vez}` : src} alt={alt} onError={falhou} {...resto} />;
}
