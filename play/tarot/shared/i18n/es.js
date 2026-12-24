/* Español — Tarot Luz de Luna y Sueños (2026-12-21) */
(function (g) {
  g.TAROT_I18N = g.TAROT_I18N || {};
  g.TAROT_I18N.es = {
    lang: 'es', htmlLang: 'es', dateLocale: 'es-ES',
    meta: {
      title: 'Tarot Luz de Luna y Diccionario de sueños — Tirada gratis de 3 cartas y 36 sueños',
      desc: 'Elige un tema, toca tres cartas y obtienes al instante una lectura de una página. Consulta el sueño de anoche con un toque: 36 sueños con índice de buena o mala suerte y lectura de dinero, salud y relaciones. Gratis y sin registro.'
    },
    brand: { name: 'Tarot Luz de Luna', sub: 'Tirada de 3 cartas · Diccionario de sueños' },
    nav: { store: '📚 Librería gratis', play: '🎮 Juegos gratis', lang: 'Idioma' },
    tabs: { tarot: '🔮 Sacar 3 cartas', tarotSub: 'Elige tema y toca 3 cartas', dream: '🌙 Diccionario de sueños', dreamSub: 'Toca un icono de sueño' },
    tarot: {
      tabLabel: 'Sacar 3 cartas',
      step1Title: 'Paso 1 · ¿Sobre qué quieres saber?',
      step1Sub: 'Toca un botón grande. Después elige tres cartas y ya está.',
      topics: [
        { id: 'general', icon: '🌞', label: 'Hoy en general', hint: 'La energía de todo el día',
          verdicts: { low: 'Hoy no es día para empezar algo nuevo: ordena el rumbo y deja que tu cuerpo descanse.', mid: 'La mitad sale a tu manera y la otra depende del momento. Deja las decisiones grandes para un poco más tarde.', high: 'Hoy el impulso da resultados. Termina una cosa que lleves tiempo aplazando.' } },
        { id: 'money', icon: '💰', label: 'Dinero y finanzas', hint: 'Lo que entra y lo que sale',
          verdicts: { low: 'Hoy abrir la cartera es gastar. Espera un día antes de pagar.', mid: 'Entra dinero, pero sale igual de rápido. Revisa primero los gastos fijos.', high: 'Las finanzas están abiertas hoy. Negociar, liquidar y cobrar lo que te deben te favorece.' } },
        { id: 'love', icon: '💞', label: 'Amor y familia', hint: 'Pareja, cónyuge y familia',
          verdicts: { low: 'Una frase puede convertirse en malentendido. Si suben las emociones, deja la respuesta para después.', mid: 'Todo tranquilo, pero hoy gana quien da el primer paso. Un mensaje corto es tu mejor jugada.', high: 'Los corazones están en sintonía hoy. Buen momento para confesiones, reconciliaciones y reuniones familiares.' } },
        { id: 'health', icon: '🫀', label: 'Salud', hint: 'Cuerpo, sueño y energía',
          verdicts: { low: 'No ignores las señales de cansancio del cuerpo. Acostarte temprano es la mejor receta hoy.', mid: 'Estás bien, pero pasarte te cobrará mañana. Ten agua y estiramientos a mano.', high: 'La energía sube hoy. Buen día para empezar a caminar o hacer ejercicio suave.' } },
        { id: 'work', icon: '💼', label: 'Trabajo y negocio', hint: 'Empleo, clientes y suerte profesional',
          verdicts: { low: 'Hoy toca defender, no expandir. Revisa dos veces papeles y números y retrasa la firma.', mid: 'El trabajo avanza, pero la gente es la variable. Pon cada promesa y cita por escrito.', high: 'El trabajo y el negocio toman impulso hoy. Propuestas, reuniones y ventas dan buenos resultados.' } }
      ],
      step2Title: 'Paso 2 · Elige las tres cartas que te llamen',
      step2Sub: 'Toca tres de las cinco cartas de abajo. Cada una se da la vuelta y abre tu lectura.',
      cardSelectAria: 'Dar la vuelta a la carta {n}',
      pickCount: '{n} / 3 elegidas',
      building: 'Preparando tu lectura…',
      soundOn: '🔊 Sonido activado', soundOff: '🔇 Sonido desactivado',
      reshuffle: '🔄 Volver a mezclar', backToTopic: '← Elegir otro tema',
      upright: 'Al derecho', reversed: 'Al revés',
      reportKicker: 'Tu lectura de tarot de hoy', reportTitle: '{topic} — Tu lectura de tarot de hoy',
      overallLabel: 'Índice de suerte de hoy', overallOutOf: '/ 100', scoreAria: 'Índice de suerte de hoy: {n} de 100',
      bandLabel: { low: 'Día de precaución', mid: 'Un día tranquilo', high: 'Buen ritmo' },
      cardsDiagramTitle: 'Tus tres cartas', positions: ['Dónde estás ahora', 'Hacia dónde va', 'Consejo para hoy'], positionsShort: ['Ahora', 'Rumbo', 'Consejo'],
      aspectsTitle: 'Energía por área', aspectLabels: ['Dinero', 'Salud', 'Amor y familia', 'Trabajo y negocio'],
      interpTitle: 'Lectura carta por carta', bluntTitle: 'Las advertencias claras',
      luckyTitle: 'Suerte de hoy', luckyColor: 'Color de la suerte', luckyTime: 'Horas de la suerte', luckyNumber: 'Número de la suerte',
      avoidTitle: 'Evita hoy', doTitle: 'Prueba hoy',
      redraw: '🔄 Empezar de nuevo', print: '🖨️ Imprimir · Guardar PDF',
      topicBlunt: {
        general: ['Sin plan y a lo que salga: por la noche te arrepentirás de algo. Elige primero una sola cosa.', 'No añadas citas solo porque te sientes bien. Una cosa bien hecha basta hoy.', 'Decir sí a todos los favores empuja tu propio trabajo al final de la fila.'],
        money: ['Compras por impulso, renovaciones de suscripción y prestar a amigos son las tres fugas de hoy.', 'Promesas de gran rentabilidad sin preguntar nada: primero llega la pérdida. Comprueba antes de confiar.', 'Que se vea efectivo no significa que puedas gastarlo. No toques el fondo de emergencia.'],
        love: ['Responder con rabia a un mensaje sin leer solo daña la relación.', 'No juzgues las palabras del otro con tu propia vara. Una pregunta aclara la mayoría de los malentendidos.', 'Aunque sea en familia, habla de dinero primero con números y luego con emociones.'],
        health: ['Cafeína, picoteo y alcohol a altas horas se acumulan hoy en el cuerpo.', 'No aplaces un chequeo solo porque no te duele nada. La tensión y la glucosa merecen un vistazo ahora.', 'Caminar con constancia gana hoy a un entrenamiento brutal.'],
        work: ['Citas y tarifas acordadas de palabra se vuelven disputas después. Ponlas por escrito.', 'Nunca envíes un correo enfadado. Guarda el borrador y léelo mañana.', 'Lee el contrato que firmas hoy hasta la cláusula más pequeña.']
      },
      topicDos: {
        general: ['Elige una cosa que deba terminar hoy y hazla primero.', 'Envía un mensaje corto al contacto que más te ronda la cabeza.'],
        money: ['Dedica tres minutos a revisar gastos fijos y suscripciones. Aparecerán una o dos fugas.', 'Anota el gasto en tu presupuesto antes de decidir con la tarjeta.'],
        love: ['Di o escribe una cosa por la que estás agradecido.', 'Si un tema está caliente, no lo saques hoy. Habla de ello mañana.'],
        health: ['Bebe primero un vaso de agua y luego camina 10 minutos.', 'Deja el móvil una hora antes de dormir.'],
        work: ['Antes de una reunión importante, escribe tu objetivo del día en una frase.', 'Si tienes que decir no, dilo hoy con educación en lugar de aplazarlo.']
      },
      topicAvoid: {
        general: ['Demasiadas decisiones temprano', 'Comidas pesadas tarde', 'Meterte en asuntos ajenos'],
        money: ['Compras impulsivas', 'Renovar suscripciones', 'Responder a peticiones de aval o préstamo'],
        love: ['Respuestas enfadadas', 'Sacar viejas historias', 'Llegar tarde a la cita'],
        health: ['Demasiada cafeína', 'Picoteo nocturno', 'Ejercicio excesivo'],
        work: ['Dejar solo promesas de palabra', 'Enviar correos enfadado', 'Leer el contrato por encima']
      }
    },
    dream: {
      tabLabel: 'Diccionario de sueños', title: 'Diccionario de sueños', sub: 'Un toque en un icono y la interpretación aparece al instante. También puedes buscar.',
      searchPh: 'Buscar un sueño (ej. serpiente, cerdo, agua)', searchBtn: 'Buscar', searchAria: 'Buscar sueños',
      cats: { all: 'Todos', wealth: 'Dinero y suerte', health: 'Salud', love: 'Amor y familia', mind: 'Mente y emociones', life: 'Vida y símbolos' },
      tapHint: 'Un toque en un icono abre la interpretación.', noResult: 'Ningún sueño coincide. Prueba otra palabra o toca uno de los sueños populares de abajo.',
      resultCount: '{n} sueños', reportKicker: 'Interpretación del sueño',
      gaugeTitle: 'Índice buen sueño · sueño de precaución', goodLabel: 'Buen sueño', neutralLabel: 'Sueño mixto', cautionLabel: 'Sueño de precaución', scoreOutOf: '/ 100',
      aspectTitle: 'Índice por área', aspects: ['Dinero', 'Salud', 'Relaciones'],
      summaryTitle: 'Lectura esencial', wealthTitle: 'Dinero', healthTitle: 'Salud', relationTitle: 'Relaciones',
      bluntTitle: 'Sin rodeos', tipTitle: 'Prueba hoy', warnTitle: 'Ojo con', relatedTitle: 'Sueños relacionados',
      luckyColor: 'Color de la suerte', luckyTime: 'Horas de la suerte', luckyNumber: 'Número de la suerte', back: '← Volver a los sueños', print: '🖨️ Imprimir · Guardar PDF'
    },
    rec: {
      sectionTitle: 'Sigue — puesto 1 → 2 → 3', sectionSub: 'Primero lo que encaja exacto, luego algo parecido y después una curiosidad nueva, para que no te quedes en una sola página.',
      adLabel: 'GRATIS RECOMENDADO', affiliateLabel: 'SERVICIO ASOCIADO', subscribeBtn: '✨ Sin publicidad',
      rankLabels: ['#1 · Mejor encaje', '#2 · Opción parecida', '#3 · Curiosidad nueva'],
      pool: {
        fortune: { icon: '🔮', title: 'Tu horóscopo de Cuatro Pilares gratis', desc: 'Pon tu fecha de nacimiento y obtén la suerte de hoy, 2026–2027 y de toda la vida, más tu carta natal — gratis.', cta: 'Ver mi horóscopo →' },
        gameok: { icon: '🎮', title: '1 minuto para refrescar la mente — juegos gratis', desc: 'Deja de lado los pensamientos un momento y relájate con sudoku, ajedrez o juegos de cartas. Gratis.', cta: 'Jugar gratis →' },
        calmBoundary: { icon: '🃏', title: 'Límites serenos — 25 frases para gente difícil', desc: 'Psicología cotidiana para clientes maleducados, peticiones difíciles y desgaste emocional.', cta: 'Leer el libro →', slug: 'calm-boundary' },
        familyTalk: { icon: '💬', title: '24 formas de hablar sin pelea familiar', desc: '24 maneras de decir lo mismo sin que acabe en discusión en casa.', cta: 'Leer el libro →', slug: 'family-talk-24' },
        dream: { icon: '🌙', title: '¿Curioso por el sueño de anoche? — Diccionario de sueños', desc: '36 sueños — cerdo, serpiente, agua, fuego, antepasados y más — con índice bueno/precaución en un toque.', cta: 'Abrir el diccionario →', anchor: 'dream' },
        tarot: { icon: '🔮', title: 'La tirada de 3 cartas de hoy', desc: 'Elige un tema, toca tres cartas y obtén tu lectura de hoy al instante.', cta: 'Sacar las cartas →', anchor: 'tarot' },
        randomGame: { icon: '🎲', title: 'Juego gratis popular de hoy', desc: 'Un minuto de descanso con un juego que ahora mismo juega mucha gente en .', cta: 'Jugar →' },
        moneyLeaks: { icon: '💸', title: '33 fugas de dinero silenciosas', desc: 'Suscripciones, comisiones y gastos por costumbre: la lista práctica para encontrar y tapar el dinero que se escapa cada mes.', cta: 'Leer el libro →', slug: 'money-leaks' },
        freeMoneyLeak: { icon: '🧾', title: '[GRATIS] Revisión de gastos fijos y suscripciones en 3 minutos + calculadora de ahorro', desc: 'Revisa tus gastos fijos y suscripciones mensuales en tres minutos y mira cuánto puedes ahorrar.', cta: 'Hacer la revisión gratis →', slug: 'free-money-leak-kit' },
        comicMoney: { icon: '🗯️', title: 'Escapar del sueldo — webtoon práctico, episodios 1–10', desc: 'Un webtoon gratis (episodios 1–4 gratis) que recorre gastos fijos, suscripciones y trampas fiscales.', cta: 'Leer el webtoon →', slug: 'comic-money-escape' },
        healthAging: { icon: '🌿', title: 'Envejecer despacio — músculo, glucosa, sueño e inflamación', desc: 'Las rutinas de ejercicio, comida y sueño que frenan el envejecimiento, en una guía.', cta: 'Leer el libro →', slug: 'health-aging' },
        deepSleep: { icon: '😴', title: 'La rutina nocturna de 20 minutos para dormir profundo', desc: 'Una rutina de noche y lista de comprobación para el insomnio y los despertares tempranos.', cta: 'Leer el libro →', slug: 'deep-sleep-routine' },
        bloodTest: { icon: '🩸', title: 'Entender tu análisis de sangre — guía de 30 minutos', desc: 'Una guía de 30 minutos para saber qué significan de verdad los números de tu chequeo.', cta: 'Leer el libro →', slug: 'blood-test-decoder' },
        career40: { icon: '🧭', title: 'Carrera y patrimonio a partir de los 40', desc: 'Una guía práctica para el cambio de carrera en la mitad de la vida, volver al empleo y reconstruir el patrimonio con números reales.', cta: 'Leer el libro →', slug: 'career-40-reset' },
        zeroAd: { icon: '🏪', title: 'Clientes fieles sin publicidad — 25 reglas de psicología del comercio', desc: '25 principios con los que comercios pequeños ganan clientes fieles sin gastar en publicidad.', cta: 'Leer el libro →', slug: 'zero-ad-regulars' },
        burnoutReset: { icon: '🔋', title: 'El reset de burnout y fatiga en 21 días', desc: 'Cómo reiniciar la fatiga crónica y el burnout en 21 días cuando descansar ya no basta.', cta: 'Leer el libro →', slug: 'burnout-reset-21' }
      }
    },
    ads: { label: 'AD', note: 'Publicidad' },
    links: {
      gameok: 'https://korenart.kr/play/es/',
      fortune: 'https://korenart.kr/play/fortune/es/',
      storeHome: 'https://korenart.kr/store/en/',
      storeDetail: 'https://korenart.kr/store/p/en/{slug}.html'
    },
    pools: {
      r2: { base: ['gameok', 'calmBoundary'] },
      r3: {
        general: ['moneyLeaks', 'freeMoneyLeak', 'randomGame'],
        money: ['moneyLeaks', 'freeMoneyLeak', 'randomGame'],
        love: ['familyTalk', 'calmBoundary', 'randomGame'],
        health: ['healthAging', 'deepSleep', 'randomGame'],
        work: ['career40', 'zeroAd', 'randomGame']
      },
      dreamR2: ['gameok', 'calmBoundary'],
      dreamR3: {
        wealth: ['moneyLeaks', 'freeMoneyLeak', 'randomGame'],
        health: ['healthAging', 'deepSleep', 'randomGame'],
        love: ['familyTalk', 'calmBoundary', 'randomGame'],
        mind: ['burnoutReset', 'calmBoundary', 'randomGame'],
        life: ['moneyLeaks', 'healthAging', 'randomGame']
      }
    },
    luckyColors: ['Oro', 'Carmesí', 'Esmeralda', 'Azul noche', 'Violeta', 'Gris plata', 'Coral', 'Verde azulado', 'Ámbar', 'Rosa', 'Marfil', 'Índigo'],
    luckyHours: ['7–9 h', '9–11 h', '11–13 h', '13–15 h', '15–17 h', '19–21 h'],
    footer: {
      disclaimer: 'Esta lectura reúne simbolismo tradicional del tarot e interpretación de sueños como referencia y entretenimiento para hoy. No garantiza el futuro: para decisiones médicas, legales o financieras, consulta a un profesional cualificado.'
    }
  };
})(window);
