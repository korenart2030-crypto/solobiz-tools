window.BRAIN_I18N = {
  lang: "es",
  htmlLang: "es",
  locale: "es_ES",
  meta: {
    title: "Test de edad cerebral en 1 minuto — memoria, reacción y cálculo diario (gratis)",
    desc: "Descubre tu edad cerebral en 1 minuto: memoria inmediata de 3→5 cifras, juicio de colores y test de Stroop, y 3 cálculos cotidianos. Botones grandes, sin registro, 100 % gratis, informe inmediato en una página."
  },
  brand: { name: "Laboratorio Edad Cerebral", sub: "RETO MENTAL DE 1 MINUTO" },
  top: { store: "📚 Libros", play: "🎮 Juegos", themeAria: "Cambiar pantalla clara/oscura", langAria: "Elegir idioma" },
  hero: {
    badge: "Test de edad cerebral gratis en 1 minuto",
    h1: "Tu edad cerebral en 1 minuto",
    sub: "Memoria de 3–5 cifras → trampas de color → cálculo cotidiano. Solo pulsa botones grandes. Sin registro, gratis.",
    chips: ["Unos 1 minuto", "Sin registro", "Resultado al instante", "Letra grande · botones grandes"]
  },
  landing: {
    startBtn: "🧠 Empezar mi test de edad cerebral ahora",
    startMeta: "Unos 1 minuto · botones grandes · sin registro · 100 % gratis",
    howTitle: "Así funciona",
    how: [
      { t: "① Memoria inmediata", d: "Calentamiento de 3 cifras → 5 cifras → 3 posiciones. Mira unos 4 segundos y pulsa lo que viste." },
      { t: "② Juicio de colores", d: "2 preguntas de calentamiento y luego 4 trampas donde la palabra y el color de la tinta no coinciden." },
      { t: "③ Cálculo cotidiano", d: "3 preguntas: compra, descuento y patrón de números. Un poco más difícil cada vez." }
    ],
    note: "Hecho para que las personas de más de 50 años pulsen sin pensarlo. Las cifras, colores y preguntas se generan de nuevo en cada partida. El resultado se calcula solo en este dispositivo y no se envía a ningún sitio."
  },
  s1: {
    ico: "🧠", step: "Fase 1", name: "Memoria inmediata",
    introTitle: "Fase 1 · Memoria inmediata",
    introDesc: "Memoriza las cifras y las posiciones de los símbolos que aparecen un momento y luego pulsa igual. Tres rondas: calentamiento de 3 cifras → 5 cifras → 3 posiciones. Cuando estés listo, pulsa el botón grande.",
    ready: "Empezar ronda 1 — muéstrame",
    roundTitle: ["¡Mira bien! Memoriza este número", "Esta vez 5 cifras. Memorízalas", "Memoriza las 3 casillas con símbolos"],
    roundInputTitle: ["Pulsa las cifras que acabas de ver, en orden", "Pulsa las 5 cifras que acabas de ver, en orden", "Pulsa las 3 casillas donde había símbolos"],
    roundSub: ["3 cifras · calentamiento", "5 cifras · de verdad", "3 de 6 casillas"],
    roundOf: "Ronda {i} / 3",
    watching: "Un momento… memoriza",
    clear: "Borrar", del: "Borrar una cifra",
    fbTitle: ["Resultado de la ronda 1", "Resultado de la ronda 2", "Resultado de la ronda 3"],
    fbCorrect: "{n} correctas",
    fbMem: "Respuesta {ans} · la tuya {mine}",
    fbPos: "Casillas acertadas: {n} / 3",
    next: ["A la ronda 2 →", "A la ronda 3 →", "A la fase 2 →"]
  },
  s2: {
    ico: "⚡", step: "Fase 2", name: "Juicio de colores",
    introTitle: "Fase 2 · Juicio de colores",
    introDesc: "Pulsa el color indicado lo más rápido que puedas. Primero 2 preguntas de calentamiento y luego 4 trampas donde la palabra y el color de la tinta no coinciden. En las trampas, pulsa el COLOR de la tinta, ¡no la palabra!",
    ready: "Empezamos",
    warm: "Pulsa el color indicado, rápido",
    stroop: "No leas la palabra: ¡pulsa el COLOR de la tinta!",
    prompt: "¡Pulsa {c}!",
    partWarm: "Calentamiento", partStroop: "Trampa de concentración",
    colors: { red: "rojo", blue: "azul", green: "verde", yellow: "amarillo" },
    good: "¡Correcto!", bad: "Casi",
    trialOf: "{i} / 6",
    fbTitle: "Resultado de la fase 2",
    fbLine: "Precisión {acc} % · reacción media {ms} ms",
    next: "A la fase 3 →"
  },
  s3: {
    ico: "🧮", step: "Fase 3", name: "Cálculo cotidiano",
    introTitle: "Fase 3 · Cálculo cotidiano",
    introDesc: "3 preguntas: compra, una situación real y un patrón de números. La 1 es calentamiento, la 2 es del día a día y la 3 es de patrón: algo más difícil cada vez. Calcula de cabeza, sin papel.",
    ready: "Ver las preguntas",
    kinds: ["Pregunta de calentamiento", "Pregunta cotidiana", "Pregunta de patrón"],
    qOf: "{i} / 3",
    whyLabel: "Cálculo", correct: "Correcto", wrong: "Casi",
    next: "Siguiente pregunta →", seeResult: "Ver mi resultado →",
    items: ["pan", "café", "zumo", "queso", "melón"],
    t: {
      mult: "Cada {item} cuesta {price}. Compras {n}. ¿Cuánto es en total?",
      discount: "Un {item} de {price} tiene un {pct} % de descuento. ¿Cuánto pagas?",
      time: "Un autobús sale a las {start} y tarda {mins} minutos. ¿A qué hora llega?",
      change: "Compras un {item} de {price} y pagas con {bill}. ¿Cuánto cambio recibes?",
      pattern: "{seq} — ¿qué número sigue?",
      why_mult: "{price} × {n} = {ans}",
      why_discount: "El {pct} % de {price} es {off} → {ans}",
      why_time: "{start} + {mins} min = {ans}",
      why_change: "{bill} − {price} = {ans}",
      why_arith: "La diferencia crece de {step} en {step} → {ans}",
      why_incr: "Las diferencias crecen 1, 2, 3, 4, 5 → {ans}",
      why_double: "Cada número se duplica → {ans}",
      why_minus: "La diferencia baja de {step} en {step} → {ans}",
      why_alt: "Las diferencias alternan {a}, {b}, {a}, {b} → {ans}"
    }
  },
  result: {
    kicker: "Informe de edad cerebral en 1 minuto",
    title: "Tu edad cerebral",
    unit: "años",
    topFmt: "Top {p} %",
    ageNote: "Una puntuación de juego escalada a 100 puntos frente a la media adulta.",
    summary: {
      b20: "Una mente que no envidia a la mayoría de los veinteañeros. Es poco común: mantén los hábitos de las recomendaciones de abajo.",
      b30: "Clara y despierta. Pero si dejas el punto débil que señalan las recomendaciones, lo notarás en tres años.",
      b40: "En la media. Tu día a día es demasiado cómodo para tu cerebro: este es el punto de giro.",
      b50: "Zona de atención. La memoria y la velocidad de cálculo se notan primero en la vida diaria. Empieza las recomendaciones hoy.",
      b60: "Seamos sinceros: es el momento de entrenar el cerebro y hacerse un chequeo de salud a la vez."
    },
    radarTitle: "Equilibrio de las 3 áreas",
    barsTitle: "Puntos por área (sobre 100)",
    domains: { memory: "Memoria", speed: "Reacción", logic: "Cálculo" },
    detail: {
      memory: "{mem}/11 correctas",
      speed: "Reacción media {ms} ms · precisión {acc} %",
      logic: "{log}/3 preguntas de cálculo"
    },
    weakTag: "Área más débil", strongTag: "Área más fuerte", midTag: "Área estable", balTag: "Equilibrado",
    rxTitle: "3 recomendaciones directas para tu cerebro",
    rxSub: "Sin halagos vacíos. Señalamos con precisión los puntos débiles que revelan tus cifras, el más débil primero.",
    rxNum: ["Recomendación 1", "Recomendación 2", "Recomendación 3"],
    measured: "Lo que dicen las cifras", doToday: "Hazlo hoy mismo",
    rx: {
      memory: {
        low: {
          t: "La memoria te frena: {mem} de 11 correctas",
          why: "Perdiste cifras que acababas de ver en segundos. Antes de culpar a la edad, la causa es el hábito de mirar sin guardar.",
          how: "Desde hoy, di en voz alta dos veces los teléfonos y tu lista de 4 compras, y luego escríbelos. Cada noche recuerda 3 cosas que compraste hoy («recordar tres»)."
        },
        mid: {
          t: "Memoria aceptable, pero guardas de forma pasiva: {mem} de 11 correctas",
          why: "Las 3–5 cifras aguantaron, pero en las posiciones flaqueaste. Si no conviertes lo que guardas en una imagen, se escapa rápido.",
          how: "Parte los números en dos bloques (ej. 384 / 71) y dibuja en tu cabeza un recorrido o el nombre de una tienda como un mapa. 5 minutos de sudoku al día."
        },
        high: {
          t: "Memoria en el grupo alto: {mem} de 11 correctas",
          why: "Muy despierta. Pero este nivel cae rápido en cuanto dejas de usarlo.",
          how: "Cada día elige un número nuevo de 4 a 6 cifras y recuérdalo 10 minutos después. Lo «nuevo» protege el cerebro mejor que repetir el mismo puzzle."
        }
      },
      speed: {
        low: {
          t: "La velocidad de reacción es claramente lenta: media {ms} ms · precisión {acc} %",
          why: "Dudaste sobre todo cuando la palabra y el color no coincidían. En la vida diaria eso es peligroso en decisiones rápidas como transferencias o llamadas fraudulentas.",
          how: "Camina a paso ligero 10 minutos al día (5 días por semana). Cada mañana nombra 3 colores que veas antes de tocar nada. Antes de pulsar «confirmar», cuenta siempre hasta 3."
        },
        mid: {
          t: "Velocidad de reacción en la media: media {ms} ms · precisión {acc} %",
          why: "Los colores simples fueron rápidos, pero las 4 trampas separaron velocidad y acierto. Ser rápido y tener prisa no es lo mismo.",
          how: "Una vez al día pon un temporizador de 60 segundos y juega al sudoku o al cálculo mental. Antes de conducir o sacar dinero, párate 3 segundos: «¿tengo prisa?»."
        },
        high: {
          t: "Velocidad de reacción excelente: media {ms} ms · precisión {acc} %",
          why: "Rápido y exacto incluso en las trampas. Esta velocidad depende del ejercicio y del sueño: cuida tu estado.",
          how: "3 veces por semana camina 30 minutos contando hacia atrás de 100 en 7 (100, 93, 86…). Mantén el hábito de comprobar tras una decisión rápida."
        }
      },
      logic: {
        low: {
          t: "Más de una respuesta mal en cálculo cotidiano: {log} de 3",
          why: "Descuentos, porcentajes y patrones te bloquearon sin papel. Un error de cálculo es el atajo más rápido para que se escape el dinero en compras y contratos.",
          how: "Al comprar, calcula primero el 10 % del precio (ej. 10 % de 80 € → 8 €). Contratos e impuestos nunca de cabeza: primero escríbelos."
        },
        mid: {
          t: "Cálculo cotidiano aceptable: {log} de 3",
          why: "La base está, pero porcentaje y patrón te tropezaron una vez. Faltó una línea: escribir las diferencias en orden.",
          how: "Esta noche suma a mano 3 líneas de tus gastos. En descuentos, divide: «10 % primero y luego multiplicar». Un patrón de números al día."
        },
        high: {
          t: "Cálculo cotidiano en el grupo alto: {log} de 3",
          why: "Descuento y patrón, ambos correctos. Para aprovechar esta capacidad, solo cuida el hábito de calcular bien pero no comprobar.",
          how: "Vuelve a comprobar de otra manera las cifras de documentos financieros y fiscales. Una vez por semana suma tus gastos y explica la tendencia en voz alta."
        }
      }
    },
    retake: "Volver a hacer el test",
    medNote: "Este resultado no es un diagnóstico médico. Si notas fallos de memoria en el día a día, acude al médico para una revisión."
  },
  share: {
    title: "Compartir tu resultado",
    btn: "📋 Compartir mi resultado",
    previewLabel: "Esto es lo que se copia",
    copied: "¡Copiado! Pégalo en el chat de la familia.",
    failed: "Se abrió la ventana de compartir. Si no se copió, mantén pulsado el texto de arriba.",
    again: "Copiado ✓",
    text: "🧠 Mi edad cerebral: {age} años (top {top} %)\nMemoria {m} · Reacción {s} · Cálculo diario {l}\nHaz el test gratis de 1 minuto → {url}"
  },
  challenge: {
    title: "🔥 Un nivel más: reto mental avanzado",
    desc: "Es opcional. Si tu puntuación se quedó corta, dale a tu cerebro 5 minutos más con juegos gratis de sudoku, memoria y cálculo mental.",
    btn: "Probar los juegos mentales avanzados →",
    note: "Opcional · gratis, sin registro"
  },
  ad: { topLabel: "AD · Anuncio", recLabel: "GRATIS · RECOMENDADO", topPh: "Espacio de anuncio" },
  rec: {
    title: "Para ver después",
    ranks: ["Nº 1", "Nº 2", "Nº 3"],
    games: { ico: "🧩", title: "Juegos mentales gratis", desc: "Sudoku, memoria, cálculo mental y puzles de cartas: gratis y sin registro", cta: "Jugar ahora →", bookCta: "📖 Libros de salud y longevidad →" },
    fortune: { ico: "🔮", title: "Tarot, sueños y destino de hoy", desc: "Horóscopo de hoy, diccionario de sueños y análisis astral, gratis", cta: "Ver el horóscopo de hoy →" },
    money: { ico: "💸", title: "Revisión de impuestos y dinero en 30 segundos", desc: "Dinero que se pierde por no saberlo: revísalo primero", cta: "Abrir la revisión de 30 segundos →" }
  },
  footer: {
    disclaimer: "Este test es un juego de entrenamiento mental, no un diagnóstico médico.",
    privacy: "Los resultados se calculan solo en este dispositivo y nunca se envían a un servidor."
  }
};
