// Textos da página em espanhol (Colômbia primeiro). Tratamento: "usted".
// Os dados de Huila e Valle del Cauca têm fonte: ver `fuentes`. Não mudar número sem conferir lá.
import type { Cena, Foto } from './pagina-longa';

export type TextosInterativos = {
  lupa: { alt: string; lente: string; de: string; todos: string; mais: string; zero: string; mostra: string; novo: string };
  conta: {
    locale: string; moeda: string; min: number; max: number; passo: number; inicio: number;
    valor: string; vezes: string; menos: string; maisUma: string; sua: string; exemplo: string; linha: string; total: string; guia: string;
  };
  bomba: { estratos: { t: string; d: string }[]; falas: { t: string; b: string }[]; nota: string };
  casos: { grupo: string; trips: string; virose: string; isto: string; cara: string; altTrips: string; altVirose: string };
};

// Preço sugerido, a confirmar. Mudou na Cakto, mude aqui: `valor` vai para a Meta.
export const preco = 'US$\u00a013,90';
export const valor = 13.9;
export const email = 'maracujalucrativo@gmail.com';
export const capa = { src: '/es/portada-trips.webp', largura: 900, altura: 1254 };

export const interativos: TextosInterativos = {
  lupa: {
    alt: 'Flor de maracuyá con trips, que parecen rayitas oscuras', lente: 'Lupa. Use las flechas del teclado o arrástrela',
    de: 'de', todos: 'Los encontró todos. Ahora piense en el lote entero.', mais: 'Siga, hay más.', zero: 'Arrastre la lupa por la flor.', mostra: 'Muéstreme uno', novo: 'Otra vez',
  },
  // Pesos colombianos. Para outro país, trocar locale, moeda e faixa (Peru: es-PE, PEN; Bolívia: es-BO, BOB).
  conta: {
    locale: 'es-CO', moeda: 'COP', min: 20000, max: 1000000, passo: 10000, inicio: 150000,
    valor: '¿Cuánto gasta en cada aplicación?', vezes: '¿Cuántas veces ha aplicado?', menos: 'Una menos', maisUma: 'Una más',
    sua: 'Su cuenta', exemplo: 'Ejemplo de cuenta', linha: 'ª aplicación', total: 'Ya salió del bolsillo', guia: 'Guía de trips',
  },
  bomba: {
    estratos: [
      { t: 'Adulto', d: 'Volando. Es el que usted ve.' },
      { t: 'Huevo', d: 'Dentro del tejido tierno. La mezcla le pasa por encima.' },
      { t: 'Larva', d: 'En el cogollo, el botón y la flor, raspando y chupando.' },
      { t: 'Pupa', d: 'Abajo, en suelo u hojarasca. Casi nadie mira ahí.' },
    ],
    falas: [
      { t: 'Las cuatro fases están en el lote al mismo tiempo. Usted solo ve la de arriba.', b: 'Aplicar' },
      { t: 'El adulto desapareció y parece resuelto. Ahora mire lo que quedó abajo.', b: 'Esperar unos días' },
      { t: 'La pupa ya es adulto y el huevo ya es larva. Está todo otra vez, y la plata ya se fue.', b: 'Ver de nuevo' },
    ],
    nota: 'Dibujo para explicar el ciclo, con un producto que solo alcanza al adulto. La cantidad cambia en cada finca.',
  },
  casos: {
    grupo: 'Escoja qué comparar', trips: 'Trips', virose: 'Virosis', isto: 'Esto es trips', cara: 'Cara de virosis',
    altTrips: 'Trips en la flor del maracuyá', altVirose: 'Hojas de maracuyá con manchas de mosaico',
  },
};

// Só a flor é trips confirmado. Nas outras imagens a causa não é conhecida: manter "incerto".
export const aviso = 'Puede ser trips. Puede ser otra cosa.';
export const historia: Cena[] = [
  { t: 'Usted mira el lote de lejos y todo está verde.', d: 'Bonito. Parece que este año sí.', img: '/venda/lavoura-720.webp', video: '/venda/lavoura-720.mp4', alt: 'Línea de maracuyá vista de lejos, con cielo azul', pos: '60% 100%' },
  { t: 'Toca el cogollo, y está sellado.', d: 'La hoja nueva sale chiquita, arrugada y torcida.', img: '/venda/ponteira.webp', alt: 'Cogollos de maracuyá con hojas nuevas amarillas y enrolladas', incerto: true, pos: '35% 40%' },
  { t: 'La rama ya no avanza.', d: 'Sin cogollo no hay flor. Sin flor no hay caja.', img: '/es/rama.webp', alt: 'Rama de maracuyá con cogollos deformados y zarcillos', incerto: true, pos: '45% 40%' },
  { t: 'Busca el botón, y se dañó.', d: 'Iba a ser flor. Iba a ser fruto.', img: '/venda/botao.webp', video: '/venda/botao.mp4', alt: 'Botón de maracuyá podrido en la punta', incerto: true, pos: '50% 75%' },
  { t: 'Entonces va al almacén y compra lo más caro.', d: 'Se echa la bomba a la espalda y aplica. A los pocos días, ahí está otra vez.', img: '/venda-rua.webp', alt: 'Calle entre dos líneas de maracuyá', escuro: true },
  { t: 'Mírelo ahí, dentro de la flor.', d: 'Esas rayitas oscuras son trips. Es tan pequeño que uno mira la flor y no lo ve.', img: '/venda/flor.webp', video: '/venda/flor.mp4', alt: 'Trips, rayitas oscuras, caminando en la flor del maracuyá', pos: '52% 62%' },
];

export const comparacion = [
  { o: 'Qué es', trips: 'Un insecto que raspa y chupa cogollo, botón y flor.', virose: 'Un virus que se mete en toda la planta.' },
  { o: 'Cómo llega', trips: 'Volando, de la maleza y del lote vecino.', virose: 'Con pulgones, mosca blanca, semilla o herramienta sucia, según el virus.' },
  { o: 'Qué ve usted', trips: 'Cogollo sellado, hoja nueva arrugada, botón dañado.', virose: 'Mosaico amarillo en la hoja, planta deformada, fruto duro o blanqueado.' },
  { o: '¿Sirve la guía?', trips: 'Sí. Se escribió para eso.', virose: 'Solo ayuda a separar uno del otro. No cura. Si es solo virosis, no la compre.' },
];

export const fuentes = [
  { t: 'AGROSAVIA, estrategia de manejo integrado para el trips del maracuyá en Huila y Valle del Cauca', u: 'https://www.agrosavia.co/productos-y-servicios/oferta-tecnol%C3%B3gica/l%C3%ADnea-agr%C3%ADcola/frutales/recomendaciones-protocolos-y-metodolog%C3%ADas/232-recomendaciones-de-manejo-integrado-para-el-trips-del-maracuy%C3%A1' },
  { t: 'Universidad Nacional de Colombia, trips del maracuyá en Suaza, Huila', u: 'https://repositorio.unal.edu.co/handle/unal/7409' },
];

// Páginas do PDF em espanhol. Não mostrar a 13 (umbrales: é o que se vende) nem a 35 (nome completo).
export const paginas: Foto[] = [
  { src: '/es/pagina-05.webp', alt: 'Página 5 de la guía: tabla con el ciclo del trips, dónde está cada fase y su punto débil', pedido: 'Dónde se esconde cada fase y su punto débil' },
  { src: '/es/pagina-11.webp', alt: 'Página 11 de la guía: el golpe sobre fondo blanco, paso a paso', pedido: 'Cómo contar golpeando el cogollo' },
  { src: '/es/pagina-30.webp', alt: 'Página 30 de la guía: plan de acción de cuatro semanas', pedido: 'El plan de cuatro semanas' },
  { src: '/es/pagina-32.webp', alt: 'Página 32 de la guía: ficha de la visita y listas para antes y después de aplicar', pedido: 'Ficha para imprimir y llevar al lote' },
];

export const capitulos = [
  { t: 'Conocer', p: '4 a 9', d: 'Qué trips se ha encontrado en Colombia y en Brasil, el ciclo, el daño en cogollo, botón y flor, y cómo separarlo de ácaros, falta de abono y virosis.' },
  { t: 'Medir', p: '10 a 14', d: 'Cuántos puntos revisar por hectárea, el golpe sobre fondo blanco, las trampas y desde qué conteo conviene actuar.' },
  { t: 'Prevenir', p: '15 a 18', d: 'Maleza que hospeda la plaga, abono, poda, agua y los enemigos naturales, como la crisopa.' },
  { t: 'Intervenir', p: '19 a 25', d: 'Los grupos de insecticida, cómo rotar sin repetir modo de acción y dónde confirmar el registro en su país.' },
  { t: 'Aplicar', p: '26 a 29', d: 'Que la mezcla llegue al cogollo, la hora que cuida al abejorro, carencia, seguridad y cómo saber si funcionó.' },
  { t: 'Ejecutar', p: '30 a 34', d: 'Plan de cuatro semanas, ajuste según la etapa del cultivo y tres fichas para imprimir.' },
];

export const sirve = [
  'El cogollo se le sella o la rama no avanza.',
  'Aplicó, mejoró unos días y volvió todo.',
  'Quiere entender el insecto antes de gastar otra vez.',
  'Está dispuesto a revisar el lote cada semana y anotar.',
];
export const noSirve = [
  'Busca un producto milagroso para aplicar una sola vez.',
  'Su problema es virosis, hongo o falta de abono.',
  'Cultiva otra cosa. La guía es solo de maracuyá.',
  'Quiere una receta con producto y dosis. Eso lo da un profesional habilitado en su país.',
];

export const trayectoria = [
  { a: '2006', t: 'Formación como técnico agropecuario, en Brasil' },
  { a: '2006 a 2012', t: 'Fincas del oeste de Bahía: monitoreo de plagas en soya, algodón y maíz, y coordinación de aplicaciones' },
  { a: '2012 a 2014', t: 'Auditoría de campo' },
  { a: '2014 a 2024', t: 'Asistencia a productores, análisis de suelo y monitoreo' },
  { a: 'Desde dic. 2024', t: 'Maracuyá, en la región donde nació' },
];

export const preguntas = [
  { p: '¿Cómo recibo la guía?', r: 'Usted paga en Cakto, la plataforma de pago. Cuando el pago se confirma, le llega el acceso al correo que escribió en la compra. No se envía nada por correo físico.' },
  { p: '¿Con qué puedo pagar?', r: 'Depende de su país. En Colombia la plataforma ofrece tarjeta, PSE y Nequi, entre otros. Usted ve las opciones y el valor final antes de pagar.' },
  { p: '¿Cuánto pago en mi moneda?', r: `El precio es ${preco}, más US$ 0,99 de tarifa de servicio de Cakto. En Colombia, Perú y otros países el pago muestra el valor convertido a su moneda. Si se suma algún impuesto, aparece ahí, antes de confirmar. En el pago también se ofrecen otras guías: son opcionales.` },
  { p: '¿Puedo leerla en el celular?', r: 'Sí. Es un PDF de 36 páginas. Puede leerlo en la pantalla, descargarlo o imprimir las fichas.' },
  { p: '¿La guía acaba con el trips?', r: 'Ninguna guía puede prometer eso. Le enseña a reconocer la plaga, medirla y decidir mejor. El resultado depende del lote, del clima y del manejo.' },
  { p: 'El autor es de Brasil. ¿Me sirve en mi país?', r: 'El método sirve: buscar, contar, ubicar la fase y decidir. Lo que cambia es la especie y dónde mirar. Por eso esta edición trae lo publicado en Colombia sobre Neohydatothrips signifer, el trips citado en Huila y Valle del Cauca, que prefiere el cogollo. En otros países, confirme la especie con su asistente técnico.' },
  { p: '¿Dice qué insecticida usar?', r: 'No trae receta, dosis ni calendario. Explica los grupos, cómo rotarlos y cómo confirmar si un producto tiene registro para maracuyá y trips en su país.' },
  { p: 'Mi fruto está manchado o duro. ¿Me sirve?', r: 'Quizás no. En el estudio de Suaza, Huila, no se encontró ataque de este trips en los frutos. El fruto duro suele ser virosis. La guía ayuda a separar las causas, pero no cura un virus.' },
  { p: '¿Y si no me gusta?', r: `Tiene 30 días para pedir la devolución de su dinero. Escriba a ${email} desde el correo con el que compró.` },
];
