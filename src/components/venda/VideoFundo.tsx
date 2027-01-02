'use client';

import React, { useEffect, useRef } from 'react';

// Vídeo mudo de fundo: a foto aparece na hora, o vídeo entra quando a página termina de abrir.
export default function VideoFundo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ligar = () => { v.src = src; };
    const o = new IntersectionObserver(([i]) => { if (i.isIntersecting && v.src) void v.play().catch(() => {}); else v.pause(); });
    v.addEventListener('canplay', () => o.observe(v), { once: true });
    if (document.readyState === 'complete') ligar(); else addEventListener('load', ligar, { once: true });
    return () => { removeEventListener('load', ligar); o.disconnect(); };
  }, [src]);
  return <video ref={ref} className={className} poster={poster} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
}
