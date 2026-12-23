/* Español — Cuatro Pilares (BaZi) & carta astral occidental (2026-12-22) */
(function (g) {
  g.FORTUNE_I18N = g.FORTUNE_I18N || {};
  g.FORTUNE_I18N.es = {
    loc: 'es', htmlLang: 'es', dateLocale: 'es-ES',
    dateFormat: '{d} de {month} de {y}', dateFormatShort: '{d} {month}',
    meta: {
      title: 'Horóscopo de nacimiento (BaZi) y horóscopo diario gratis — Hoy · 2026 · 2027 · Lectura de por vida',
      desc: 'Introduce tu fecha y hora de nacimiento para obtener una carta real de los Cuatro Pilares (BaZi) junto con tu signo zodiacal occidental: equilibrio de los cinco elementos, tu elemento útil, ciclos de suerte de 10 años y 8 áreas de la vida — dinero, negocios, carrera, estudios, matrimonio, amor, salud y contactos afortunados — para hoy, 2026, 2027 y toda tu vida. Gratis, sin registro.'
    },
    brand: { name: 'Brújula Astral', sub: 'Astrología · Horóscopo · BaZi', heroTitle: 'Horóscopo diario y carta de nacimiento oriental-occidental', heroSub: 'Tu carta real de los Cuatro Pilares (BaZi) se calcula con los 24 términos solares exactos del calendario de Asia Oriental y se combina con tu signo solar occidental: equilibrio de elementos, elemento útil, ciclos de 10 años y ocho áreas de la vida, explicado con palabras claras.' },
    heroChips: ['100 % gratis · sin registro', 'Tres Pilares (三柱) y Cuatro Pilares (四柱)', '8 áreas de la vida · 4 periodos', 'Correo guardado solo con tu permiso'],
    nav: { chart: 'Tu carta', today: 'Hoy', thisYear: '2026', nextYear: '2027', life: 'Toda la vida', related: 'Libros para cultivar tu suerte', zodiac: 'Gráficos', partner: 'Consulta' },
    langLabel: 'Idioma', themeToggle: 'Cambiar claro / oscuro', topbar: { store: '📚 Librería', play: '🎮 Juegos' },
    ui: {
      formTitle: 'Tu carta de nacimiento y tu fortuna',
      formSub: 'Solo elige año, mes y día y la lectura gratuita aparece al instante. La hora de nacimiento y el género son opcionales.',
      labelBirth: 'Fecha de nacimiento',
      birthHint: 'Elige año, mes y día (calendario solar): no hace falta más. Para el calendario lunar, abre «Para una carta más precisa» abajo.',
      optSummary: 'Para una carta más precisa — calendario lunar · zona horaria del lugar de nacimiento · intereses (opcional)',
      sijinSelect: 'Elegir una hora (déjala como está si no estás seguro)',
      tocLabel: 'Contenido — toca para saltar',
      labelCalendar: 'Calendario solar / lunar',
      optSolar: 'Solar', optLunar: 'Lunar',
      labelLeap: 'Es un mes bisiesto',
      labelYear: 'Año de nacimiento', labelMonth: 'Mes', labelDay: 'Día',
      labelTimeMode: 'Hora de nacimiento (opcional)',
      optTimeUnknown: 'Hora desconocida (tres Pilares · 三柱)',
      optTimeKnown: 'Introducir hora (cuatro Pilares · 四柱)',
      labelTime: 'Hora de nacimiento',
      timeHint: '¿No estás seguro al minuto? Elige abajo la franja de dos horas más cercana. 23:00–01:00 es la hora Zi.',
      quickSijin: 'Selección rápida por doble hora',
      labelTz: 'Zona horaria del lugar de nacimiento',
      tzKst: 'Corea / Japón (UTC+9)',
      labelGender: 'Género (opcional · determina la dirección de los ciclos de suerte)',
      optMale: 'Masculino', optFemale: 'Femenino',
      labelInterest: 'Intereses principales (los elegidos suben arriba)',
      interestHint: 'Hasta tres. Las ocho áreas de la vida se leen completas de todos modos.',
      labelEmail: 'Correo electrónico (opcional)',
      emailPh: 'p. ej. nombre@ejemplo.es',
      labelConsent: 'Acepto que mi fecha de nacimiento, hora y correo se guarden para enviarme horóscopos personalizados diarios/anuales y boletines por grupo de edad (opcional)',
      consentNote: 'Puedes leer cada horóscopo gratis sin aceptar. Si no marcas esta casilla, nada de lo que escribas se guarda en ningún servidor: se calcula solo en esta pantalla.',
      btnSubmit: 'Ver mi lectura gratis',
      btnReset: 'Volver a introducir',
      errDate: 'Introduce una fecha de nacimiento válida entre 1919 y 2026.',
      errLunarDay: 'Ese día no existe en este mes lunar. Revisa la fecha.',
      errEmail: 'Has aceptado: añade también tu dirección de correo.',
      errEmailBad: 'Revisa el formato de tu dirección de correo.',
      errTime: 'Introduce tu hora de nacimiento (hora : minuto).',
      errYear: 'Elige un año entre 1919 y 2026.',
      toastNeedInput: 'Primero introduce tu fecha de nacimiento.',
      calculating: 'Construyendo tu carta desde el calendario solar…',
      privacyLink: 'Leer nuestro aviso de privacidad',
      hasResult: 'Tu lectura está lista — desliza hacia abajo.'
    },
    labels: {
      gan: ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'],
      zhi: ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'],
      animal: ['Rata', 'Buey', 'Tigre', 'Conejo', 'Dragón', 'Serpiente', 'Caballo', 'Cabra', 'Mono', 'Gallo', 'Perro', 'Cerdo'],
      ganElem: ['Madera Yang', 'Madera Yin', 'Fuego Yang', 'Fuego Yin', 'Tierra Yang', 'Tierra Yin', 'Metal Yang', 'Metal Yin', 'Agua Yang', 'Agua Yin'],
      zhiAnimal: ['Rata', 'Buey', 'Tigre', 'Conejo', 'Dragón', 'Serpiente', 'Caballo', 'Cabra', 'Mono', 'Gallo', 'Perro', 'Cerdo'],
      pillar: { year: 'Pilar del año', month: 'Pilar del mes', day: 'Pilar del día', hour: 'Pilar de la hora' },
      pillarShort: { year: 'A', month: 'M', day: 'D', hour: 'H' },
      pillarMeaning: { year: 'Antepasados · juventud', month: 'Padres · inicio', day: 'Uno mismo · pareja', hour: 'Hijos · vejez' },
      daymaster: 'Amo del Día',
      dayWord: ' día', yearGzWord: '', dayPillarWord: 'pilar del día',
      avoidDaySuffix: ' día',
      sijinSuffix: ' h',
      fourLabel: 'Cuatro Pilares · 8 caracteres', threeLabel: 'Tres Pilares · 6 caracteres',
      leapFormat: '{y} mes bisiesto {m}',
      compassDirs: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
      emptyHour: 'Hora de nacimiento desconocida',
      emptyHourSub: 'Añade la hora para más precisión',
      timeUnknownLabel: 'Hora de nacimiento desconocida',
      solarStr: 'Solar', lunarStr: 'Lunar', leapTag: '(mes bisiesto)',
      hourText: '{sijin} h ({range})',
      sijinNames: ['Hora Zi (23:00–00:59)', 'Hora Chou (01:00–02:59)', 'Hora Yin (03:00–04:59)', 'Hora Mao (05:00–06:59)', 'Hora Chen (07:00–08:59)', 'Hora Si (09:00–10:59)', 'Hora Wu (11:00–12:59)', 'Hora Wei (13:00–14:59)', 'Hora Shen (15:00–16:59)', 'Hora You (17:00–18:59)', 'Hora Xu (19:00–20:59)', 'Hora Hai (21:00–22:59)'],
      sijinShort: ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'],
      hourRanges: ['23–01', '01–03', '03–05', '05–07', '07–09', '09–11', '11–13', '13–15', '15–17', '17–19', '19–21', '21–23'],
      monthShort: 'mes',
      tzOffsets: [-8, -7, -6, -5, 0, 1, 8, 9, 10],
      tzNames: ['Costa oeste de EE. UU. (UTC−8)', 'Montañas Rocosas de EE. UU. (UTC−7)', 'Centro de EE. UU. (UTC−6)', 'Costa este de EE. UU. (UTC−5)', 'Reino Unido · Portugal (UTC+0)', 'Europa central (UTC+1)', 'China · Taiwán · Hong Kong (UTC+8)', 'Corea · Japón (UTC+9)', 'Este de Australia (UTC+10)']
    },
    monthNamesLong: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    monthNamesShort: ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'],
    threeBadge: 'Lectura de Tres Pilares (三柱)', fourBadge: 'Lectura completa de Cuatro Pilares (四柱)',
    threeNote: 'Como la hora de nacimiento es desconocida, esta lectura usa los seis caracteres de los pilares del año, del mes y del día. Añade tu hora de nacimiento para afinar la lectura de la vejez, la línea de los hijos, las horas de suerte diarias y el equilibrio de elementos.',
    fourNote: 'Lectura completa de los ocho caracteres: tu pilar de la hora entra en el equilibrio de elementos, el elemento útil, los ciclos de suerte y el capítulo de la vejez.',
    termDayNote: 'Naciste en un día de término solar. Según la hora exacta, el pilar del mes puede cambiar: comprueba tu hora de nacimiento.',
    sections: {
      chartTitle: 'Tu carta de los Cuatro Pilares (BaZi)', chartSub: '{pillars} · cada carácter coloreado según su elemento',
      elemTitle: 'Equilibrio de los cinco elementos', elemSub: 'El elemento que más te falta (tu elemento útil) está marcado en oro',
      strengthTitle: 'Fuerte / débil', strengthSub: '¿Tu energía rebosa o necesita apoyo?',
      yongTitle: 'Útil · favorable · a evitar', yongSub: 'El elemento que eleva tu carta, el que la apoya y aquel con el que conviene tener cuidado',
      summaryTitle: 'Tu carta de un vistazo',
      scoreboardTitle: 'Marcador de las 8 áreas de la vida',
      focusTag: 'Interés principal',
      overallLabel: 'global',
      todayTitle: 'Horóscopo de hoy', todaySub: '{date} · pilar de hoy {gz}',
      monthsTitle: '{year} — mes a mes', monthsSub: '12 barras mensuales: los mejores meses y los más delicados van resaltados',
      bestMonths: 'Meses de suerte', careMonths: 'Meses de precaución',
      luckyHoursTitle: 'Horas de suerte de hoy', luckyHoursSub: 'Las mejores de las doce dobles horas del día para tu carta',
      avoidTitle: 'Próximos 14 días — fechas a cuidar', avoidSub: 'Días que chocan con tu rama del día y días en que tu energía baja',
      compassTitle: 'Dirección de suerte', clockTitle: 'Horas de suerte',
      lifeTitle: 'Toda la vida — carácter innato y ciclos de 10 años', lifeSub: 'Niñez · madurez · últimos años en una curva de suerte',
      daewoonTitle: 'Curva de los ciclos de suerte de 10 años', daewoonSub: 'Puntos más altos significan que esa década te impulsa',
      chapterTitle: 'Niñez · madurez · últimos años', chapterSub: 'Tres capítulos de vida agrupados a partir de las puntuaciones de tus ciclos',
      childTitle: 'Palacio de los hijos y de la vejez',
      zodiacTitle: 'Bonus: signo zodiacal occidental', zodiacSub: 'Tu signo solar según la fecha, con una previsión para 2027',
      wheelTitle: 'Rueda natal oriental-occidental', wheelSub: 'Los 12 signos zodiacales y tus Cuatro Pilares en un solo círculo',
      relatedTitle: 'Libros y juegos gratis para cultivar tu suerte', relatedSub: 'Guías prácticas de y un patio de juegos gratis relacionados con tu lectura',
      methodTitle: 'Cómo se calcula esta carta', methodBody: 'Tus pilares se construyen con los tiempos calculados astronómicamente de los 24 términos solares (hora normal de Asia Oriental) y los datos del calendario lunar del Instituto de Astronomía de Corea. El pilar del año cambia en el inicio de la primavera (Lichun) y el pilar del día cambia a las 23:00 (hora Zi nocturna). Los porcentajes de elementos suman los troncos ocultos de cada rama para seis caracteres (tres pilares) u ocho (cuatro pilares). El elemento útil se elige según el equilibrio fuerte/débil y la estación. Los ciclos de suerte comienzan con la regla 3 días = 1 año.',
      disclaimer: 'Las lecturas de fortuna son orientaciones interpretativas tradicionales para reflexionar y disfrutar. Toma las grandes decisiones con los hechos del mundo real en la mano.',
      backTop: 'Volver arriba', adLabel: 'Publicidad',
      relatedFree: 'Recursos gratis', relatedStore: 'Ver la librería', relatedPlay: 'Patio de juegos gratis',
      lockedTitle: 'Añade tu hora de nacimiento para desbloquear más',
      lockedDesc: 'El pilar de la hora rige tus últimos años y el palacio de los hijos. Introduce tu hora de nacimiento para un capítulo de vejez preciso, la lectura de los hijos y la suerte hora a hora.',
      btnLock: 'Añadir mi hora de nacimiento',
      runAgain: 'Probar otra fecha de nacimiento',
      consentOkTitle: 'Tu boletín horoscópico personalizado está reservado',
      consentOkBody: 'Gracias por aceptar. Te enviaremos por correo tus lecturas personales diarias y anuales, además de boletines por grupo de edad. Puedes detenerlos cuando quieras.',
      consentPreviewTitle: 'Modo vista previa — el servidor de almacenamiento aún no está conectado',
      consentPreviewBody: 'Tu lectura se muestra solo en este dispositivo. Cuando el servicio en vivo esté conectado, los boletines irán al correo con el que aceptaste.',
      consentFailTitle: 'No pudimos enviar tu solicitud',
      consentFailBody: 'Inténtalo de nuevo en un momento. Tu lectura sigue aquí mismo.',
      consentUnchecked: 'Consentimiento sin marcar: calculado solo en esta pantalla, nada guardado.',
      privacyNote: 'Tus datos solo se guardan si das tu consentimiento; sin consentimiento no se guarda nada en ningún sitio.',
      telDesktopNotice: 'Usa un dispositivo móvil para las llamadas telefónicas. En ordenador puedes usar la lectura web en su lugar.',
      toastClose: 'OK',
      none: 'ninguno'
    },
    elements: {
      wood: { name: 'Madera (木)', short: 'Madera', colorName: 'Verde', hex: '#2E8B57', dir: 'Este', dirKey: 'E', nums: '3 · 8', season: 'Primavera', organ: 'Hígado · vesícula · ojos', industry: 'Educación, editorial, diseño, moda', trait: 'Crecimiento y comienzos, impulso suave' },
      fire: { name: 'Fuego (火)', short: 'Fuego', colorName: 'Rojo', hex: '#C8452C', dir: 'Sur', dirKey: 'S', nums: '2 · 7', season: 'Verano', organ: 'Corazón · vasos · intestino delgado', industry: 'Medios, alimentación, energía, electrónica', trait: 'Pasión y expresión, reputación radiante' },
      earth: { name: 'Tierra (土)', short: 'Tierra', colorName: 'Amarillo', hex: '#B98A2F', dir: 'Centro', dirKey: 'C', nums: '5 · 0', season: 'Cambios de estación', organ: 'Digestión · estómago · bazo', industry: 'Inmobiliaria, construcción, agricultura, corretaje', trait: 'Mediación y estabilidad, base de confianza' },
      metal: { name: 'Metal (金)', short: 'Metal', colorName: 'Blanco / Plata', hex: '#7C8A96', dir: 'Oeste', dirKey: 'O', nums: '4 · 9', season: 'Otoño', organ: 'Pulmones · colon · piel', industry: 'Finanzas, maquinaria, derecho, seguridad', trait: 'Decisión y orden, principios firmes' },
      water: { name: 'Agua (水)', short: 'Agua', colorName: 'Negro / Marino', hex: '#1F4E79', dir: 'Norte', dirKey: 'N', nums: '1 · 6', season: 'Invierno', organ: 'Riñones · vejiga · huesos · oídos', industry: 'Comercio, logística, viajes, transporte marítimo, telecomunicaciones', trait: 'Sabiduría y flexibilidad, flujo profundo' }
    },
    elementShort: ['Madera', 'Fuego', 'Tierra', 'Metal', 'Agua'],
    tenGods: {
      bijian: { name: 'Compañero (比肩)', short: 'Compañero', line: 'Confianza en ti y convicción — te acompaña, pero también trae competencia' },
      jiecai: { name: 'Robo de riqueza (劫財)', short: 'Robo de riqueza', line: 'Empuje y audacia — valiente, aunque el dinero se escapa fácil' },
      shishen: { name: 'Dios nutridor (食神)', short: 'Dios nutridor', line: 'Bendiciones y talento — oficio estable, disfrute sano' },
      shangguan: { name: 'Oficial hiriente (傷官)', short: 'Oficial hiriente', line: 'Ingenio y expresión — creatividad original que brilla con palabras y habilidad' },
      piancai: { name: 'Riqueza indirecta (偏財)', short: 'Riqueza indirecta', line: 'Dinero grande y oportunidades — riqueza líquida, a gran escala, e instinto comercial' },
      zhengcai: { name: 'Riqueza directa (正財)', short: 'Riqueza directa', line: 'Ahorro constante — ingresos honestos y estables, buen manejo del hogar' },
      pianguan: { name: 'Siete muertes (偏官)', short: 'Siete muertes', line: 'Decisión en la crisis — fuerte responsabilidad y espíritu competitivo' },
      zhengguan: { name: 'Oficial directo (正官)', short: 'Oficial directo', line: 'Honor y orden — cargo, titulación, responsabilidad y causa justa' },
      pianyin: { name: 'Recurso indirecto (偏印)', short: 'Recurso indirecto', line: 'Sabiduría e intuición poco comunes — dones especiales, pensamiento profundo' },
      zhengyin: { name: 'Recurso directo (正印)', short: 'Recurso directo', line: 'Protección y aprendizaje — ayuda de mentores, titulaciones, honor y estabilidad' }
    },
    groups: { bigyeop: 'Compañeros (比劫)', siksang: 'Producción (食傷)', jaeseong: 'Riqueza (財星)', gwanseong: 'Oficial (官星)', inseong: 'Recurso (印星)' },
    stages: {
      jangseng: { name: 'Nacimiento', line: 'Nuevo brote — comienzos, crecimiento, ayuda de bienhechores' },
      mokyok: { name: 'Baño', line: 'Lavado y recién nacido — cambio, sensualidad, una fase algo inquieta' },
      gwandae: { name: 'Corona', line: 'Ponerse la corona — responsabilidad, crecimiento, un nombre en alza' },
      geonrok: { name: 'Prosperidad', line: 'Estipendio ganado — independencia, estabilidad, resultados constantes' },
      jewang: { name: 'Plenitud', line: 'El cenit de la energía — liderazgo, pero cuidado con la terquedad' },
      soe: { name: 'Declive', line: 'La tarde declina — remate con experiencia, sin prisa' },
      byeong: { name: 'Enfermedad', line: 'Energía frágil — cuidado y descanso, mira por el cuerpo' },
      sa: { name: 'Muerte', line: 'La energía se detiene — ordenar, soltar, preparar una nueva vuelta' },
      myo: { name: 'Tumba', line: 'Recoger — ahorro, secretos, atender el tesoro interior' },
      jeol: { name: 'Corte', line: 'Una ruptura — finales y giros; soltar abre la puerta siguiente' },
      tae: { name: 'Concepción', line: 'Aún en la cuna — posibilidad y preparación, espera' },
      yang: { name: 'Crianza', line: 'A punto de salir al mundo — esperanza y vida nueva mañana' }
    },
    strength: {
      taegang: { name: 'Muy fuerte', line: 'Energía desbordante — necesita una salida' },
      singang: { name: 'Fuerte', line: 'Una carta que avanza con su propia fuerza' },
      junghwa: { name: 'Equilibrado', line: 'Una carta de cinco elementos rara y bien equilibrada' },
      sinnyak: { name: 'Suave', line: 'Energía más blanda — necesita apoyo y alimento' },
      taeyak: { name: 'Muy suave', line: 'Energía débil — el descanso y la ayuda son imprescindibles' }
    },
    yongRules: {
      strong_gwan: 'Con energía fuerte, una pizca del elemento Oficial (deber, disciplina) mantiene esa fuerza en el mejor orden.',
      strong_sik: 'Con energía fuerte, dejar que fluya hacia fuera por la Producción (talento, expresión, actividad) abre de par en par tu suerte.',
      strong_jae: 'Con energía fuerte, el elemento Riqueza (resultados prácticos, dinero) trae la cosecha a casa.',
      weak_in: 'Con energía suave, apóyate en el Recurso (aprendizaje, protección, mentores) para llenar cuerpo y mente.',
      weak_bi: 'Con energía suave, la energía Compañero (pares, voluntad, confianza en ti) añade el apoyo necesario.',
      balance_low: 'Tus elementos están igualados; añadir el más pequeño completa el equilibrio.',
      johoo: 'La estación de tu nacimiento está desequilibrada, así que el elemento que restaura el equilibrio estacional es tu medicina.'
    },
    yong: { title: 'Elemento útil', hisin: 'Elemento favorable', gisin: 'A evitar', hsuchin: 'Carga', johoo: 'Equilibrio estacional', yongHint: 'Eleva tu carta', hisinHint: 'Apoya al elemento útil', gisinHint: 'El elemento con el que conviene tener cuidado', johooHint: 'Equilibra la estación de nacimiento' },
    dayMasters: [
      { title: 'Madera Jia (甲木) · El árbol alto', trait: 'Como un árbol que crece hacia el cielo, tienes convicciones firmes y liderazgo natural. Generoso, muy unido a mentores y mayores — y cuando falta flexibilidad, puede parecer terquedad.', keyword: 'Convicción · Liderazgo · Generosidad' },
      { title: 'Madera Yi (乙木) · Hierba y enredadera', trait: 'Una energía blanda y flexible que se enrosca en lo que encuentra. Persistencia notable, sentido práctico y trato amable: te adaptas bien en cualquier parte.', keyword: 'Persistencia · Adaptación · Gracia' },
      { title: 'Fuego Bing (丙火) · El sol', trait: 'Luminoso, cálido y abierto como el sol de mediodía. Expresivo y popular, sin nada escondido — aunque de vez en cuando puedes encenderte rápido.', keyword: 'Pasión · Expresión · Brillo' },
      { title: 'Fuego Ding (丁火) · La vela', trait: 'Fino y tierno como una vela que ilumina una habitación oscura. Intuición aguda y sentido artístico; lees las profundidades de los corazones.', keyword: 'Delicadeza · Intuición · Ternura' },
      { title: 'Tierra Wu (戊土) · La montaña', trait: 'Sólida y generosa como una gran montaña. La gente confía en ti y se apoya en ti; una vez que decides, es difícil moverte.', keyword: 'Firmeza · Amplitud · Confianza' },
      { title: 'Tierra Ji (己土) · El campo', trait: 'Ahorradora y práctica como un campo fértil que alimenta la cosecha. Muy considerada, cuidadosa en el trabajo y reservada con lo que lleva dentro.', keyword: 'Ahorro · Práctica · Cuidado' },
      { title: 'Metal Geng (庚金) · La hoja', trait: 'Rápido para decidir y leal como el acero duro. Fuerte sentido de la justicia y enorme impulso — aunque las palabras directas pueden chocar.', keyword: 'Decisión · Lealtad · Impulso' },
      { title: 'Metal Xin (辛金) · La joya', trait: 'Pulida y refinada como una gema tallada. Ojo estético agudo, gusto por la perfección y clara autoestima.', keyword: 'Gusto · Elegancia · Pulido' },
      { title: 'Agua Ren (壬水) · El océano', trait: 'De gran escala y sabia como el mar abierto. Flexible y acogedora, hecha para lo grande — una vez que atrapas la corriente, nada te detiene.', keyword: 'Escala · Sabiduría · Flujo' },
      { title: 'Agua Gui (癸水) · El rocío', trait: 'Fina e inteligente como la lluvia silenciosa. Intuición clara, corazón cuidadoso y planes trazados con esmero.', keyword: 'Sutileza · Ingenio · Planificación' }
    ],
    pillars60Titles: [
      'Árbol alto junto al agua de invierno', 'Brote en tierra congelada', 'Sol de la mañana sobre el bosque', 'Vela en la luz de la primavera', 'Gran montaña que forma un dique',
      'Grano en el campo de verano', 'Acero duro en el fuego', 'Joya del campo abierto', 'Río de otoño', 'Joya tocada por el rocío',
      'Árbol en la colina de otoño', 'Hierba junto al arroyo de otoño', 'Faro en una noche de invierno', 'Fuego en el hogar de invierno', 'Gran montaña que guarda la primavera',
      'Campo de primavera', 'Acero en el horno', 'Joya de un día de verano', 'Oleaje de mar de verano', 'Rocío en una tarde de verano',
      'El árbol encuentra el otoño', 'Hierba en el viento de otoño', 'Sol poniente', 'Vela a la luz de las estrellas', 'Gran montaña junto al agua',
      'Campo de invierno', 'Acero en la montaña de primavera', 'Joya que pule la primavera', 'Donde se reúnen los grandes ríos', 'Rocío de una mañana de verano',
      'Árbol alto a la luz del fuego', 'Hierba en el campo de verano', 'Sol que se inclina al otoño', 'Vela a la luz de la luna de otoño', 'Montaña de otoño',
      'Campo de otoño junto al arroyo', 'Acero en el agua de invierno', 'Joya cubierta de nieve', 'Gran río de un día de primavera', 'Rocío de primavera',
      'Árbol alto donde se alza el dragón', 'Enredadera de verano', 'Sol de mediodía', 'Vela de finales de verano', 'Gran montaña de principios de otoño',
      'Campo de otoño', 'Acero que guarda el otoño', 'Joya junto al agua de otoño', 'Océano en pleno invierno', 'Rocío sobre tierra helada',
      'Árbol alto de la montaña primaveral', 'Hierba del campo de primavera', 'Sol donde se alza el dragón', 'Vela de verano', 'Gran montaña al mediodía',
      'Campo de finales de verano', 'Acero duro del otoño', 'Joya del otoño', 'Desembocadura de otoño', 'Llovizna de pleno invierno'
    ],
    pillars60Lines: [
      'La sabiduría llega temprano y tu mente es clara. En cuanto llega un poco de calor (Fuego), floreces.', 'Paciente y metódico — lo que construyes más tarde es rico.', 'Empuje y brillo fuertes — tu nombre se conoce muy pronto.', 'Rico sentimiento y encanto fácil; hecho para el arte y las palabras.', 'Gran ambición y responsabilidad excepcional.',
      'Diligente y ahorrador; un buen matrimonio trae fuerza extra.', 'Voluntad firme y pasión a la vez — descansa cuando las emociones se calienten.', 'Fino y ordenado — el esfuerzo constante gana confianza y brillo.', 'Mente rápida y gran ingenio; llevas tareas grandes.', 'Sensible y refinado; te gustan las cosas limpias y exactas.',
      'Voluntad firme y sentido práctico; guardas bien tu riqueza.', 'Corazón profundo y flexible que cobija a los demás; bueno para el estudio y el arte.', 'Claro y alerta — iluminas el camino en la noche.', 'Corazón cálido y persistencia; el esfuerzo silencioso brilla al fin.', 'Gran visión e impulso — empiezas bien las cosas nuevas.',
      'Amable y gentil, por eso la gente se reúne a tu alrededor; evita dar de más.', 'Audaz y de gran escala; lees la gran corriente.', 'Sentido agudo y encanto limpio; brillas con palabras y papeles.', 'Vivaz y popular, rápido para atrapar el momento.', 'Fino y práctico — construyes la fuerza interior paso a paso.',
      'Decisiones rápidas y acción firme; sabes cuándo moverte.', 'Gusto refinado y sensible; con principios nunca vacilas.', 'Abrazo cálido y responsabilidad; iluminas a mucha gente.', 'Intuición clara y gran empatía; lees bien los corazones.', 'Fuerte autoestima y muchos talentos — el equilibrio trae grandeza.',
      'Honesto y ahorrador; la constancia es tu arma más fuerte.', 'Empuje e impulso fuertes — un líder que abre terreno nuevo.', 'Gusto agudo y encanto; reconoces las cosas buenas.', 'Gran ambición y escala — como un dragón que alcanza el agua.', 'Listo y de rápida adaptación; las palabras con gracia son tu don.',
      'Lleno de pasión y expresión; talento para iluminar el camino.', 'Suave pero con agallas; manejas la realidad con cuidado.', 'Decisiones y acciones rápidas; bueno para cambiar el rumbo.', 'Sentido artístico y gusto refinado; los acabados limpios son tu oficio.', 'Voluntad firme y confianza profunda; guardas lo que debe guardarse.',
      'Amplitud y sentido práctico juntos; cuidas de la gente.', 'Mente clara e ingenio; atrapas las oportunidades al vuelo.', 'Fuerza interior profunda y aguante; la paciencia trae gran brillo.', 'Gran visión y vitalidad luminosa; haces feliz a la gente.', 'Fino y amable; haces que la gente se sienta a gusto.',
      'Gran ambición y el poder de atrapar la oportunidad.', 'Persistencia y flexibilidad; unes a la gente con suavidad.', 'Ímpetu altísimo y pasión — cuida de los demás y brillas más.', 'Cálido y estable; la profundidad interior brilla mucho tiempo.', 'Decidido y práctico; emprendes cosas grandes y las terminas.',
      'Cuidadoso y ahorrador; recoges la cosecha y terminas limpio.', 'Principio y lealtad; llevas la responsabilidad hasta el final.', 'Claro y penetrante — una frase puede conmover.', 'Sabiduría profunda y amplitud; domina tus olas emocionales y asciende.', 'Paciente y profundo; lo que reúnes esperando brilla.',
      'Alto, recto y autónomo — un líder natural.', 'Lleno de vida y dulce — ayudas a los demás a crecer.', 'Gran visión y brillo; cargas con lo grande.', 'Pasión y delicadeza — un don para el arte y el plan.', 'Empuje fuerte y liderazgo; templa tu poder y logra mucho.',
      'Ahorrador, práctico y bien arraigado; cosechas bien.', 'Decisiones rápidas y lealtad; los principios ganan confianza.', 'Agudo y refinado; un encanto limpio ilumina la sala.', 'Gran ambición y amplitud; completas el gran flujo.', 'Flexible y sabio; el pensamiento profundo devuelve la vida a la gente.'
    ],
    domains: {
      wealth: { name: 'Dinero', short: 'Dinero', icon: '💰', q: '¿Por dónde entra el dinero y por dónde se escapa?' },
      business: { name: 'Negocios', short: 'Negocios', icon: '🏢', q: '¿Abrir terreno nuevo o consolidar?' },
      career: { name: 'Carrera', short: 'Carrera', icon: '💼', q: '¿Hacia dónde van tu puesto y tu nombre?' },
      study: { name: 'Estudios y exámenes', short: 'Estudios', icon: '🎓', q: 'Estudios, exámenes y la puerta de aprobar' },
      marriage: { name: 'Matrimonio', short: 'Matrimonio', icon: '💍', q: 'Pareja, hogar y vida matrimonial' },
      love: { name: 'Amor', short: 'Amor', icon: '💗', q: 'A dónde va el corazón, cómo fluye el romance' },
      health: { name: 'Salud', short: 'Salud', icon: '🫀', q: 'Cuerpo y mente — de qué cuidarte' },
      noble: { name: 'Contactos afortunados', short: 'Bienhechores', icon: '🤝', q: '¿Quién te tenderá la mano?' }
    },
    periods: {
      today: { name: 'Hoy', short: 'Hoy', lead: 'Hoy, ' },
      y2026: { name: '2026 (año Bing-Wu)', short: '2026', lead: 'En 2026, ' },
      y2027: { name: '2027 (año Ding-Wei)', short: '2027', lead: 'En 2027, ' },
      life: { name: 'Toda la vida', short: 'Vida', lead: 'A lo largo de toda una vida, ' }
    },
    tierNames: ['Cuidado', 'Estable', 'En alza', 'Excelente'],
    tierHints: ['Mejor parar un momento', 'Fluya sin forzar', 'La corriente está contigo', 'Una ventana preciosa — no la dejes pasar'],
    tierSeparator: ' pts · ',
    oneLine: {
      wealth: ['Momento de tapar fugas — revisa primero tus gastos', 'Estable como siempre — para antes de las compras grandes', 'Los ingresos suben — ordena tus cuentas', 'El dinero te sigue — la oportunidad llama dos veces'],
      business: ['Proteger va antes que expandir', 'Va bien — cuida a los habituales', 'Los tratos crecen — llegan buenas ofertas', 'Momento de crecer — presenta tu propuesta con confianza'],
      career: ['No apresures decisiones — refuerza tu posición', 'Buen momento para construir capacidades en silencio', 'Tu nombre sube — la oportunidad es visible', 'Tu trabajo brilla — da un paso al frente'],
      study: ['La concentración fluctúa — estudia en bloques cortos', 'Día tranquilo para construir las bases', 'Mente aguda — fuerte en preguntas aplicadas', 'Suerte en exámenes — ideal para pruebas y charlas'],
      marriage: ['Las palabras pueden fallar — para un momento', 'Como siempre, un poco de atención basta', 'Los corazones están en sintonía — comparte gratitud', 'Buenas noticias para el hogar'],
      love: ['El corazón se deja llevar fácil — no te apresures', 'Día tranquilo para conocerse despacio', 'Las mariposas maduran — acércate', 'Un vínculo se profundiza — una confesión sale bien'],
      health: ['Escucha las señales de tu cuerpo', 'Descanso y cuidado como siempre — estable', 'La forma mejora — el ejercicio suave va bien', 'Energía llena — gran día para estar activo'],
      noble: ['Hoy apóyate más en ti que en los demás', 'Di un saludo a alguien cercano', 'Te llega la ayuda de un bienhechor', 'Llega gran ayuda — día perfecto para pedir']
    },
    tips: {
      wealth: [
        ['Cierra la cartera y solo anota tus gastos hoy', 'Sin avales, préstamos ni compras impulsivas', 'Recorta un gasto fijo y la suerte se abre'],
        ['Revisa la relación entre gasto y ahorro', 'Para un momento ante nuevas inversiones o préstamos', 'Un plan ahorrador gana a un pequeño descuento'],
        ['Anota tus ingresos en una página', 'Buen momento para recoger reembolsos pendientes', 'Compara un día más antes de una compra grande'],
        ['Acepta con gusto hasta las ofertas pequeñas', 'Aparta primero el 10 % de lo que entra', 'Revisa hoy contratos y facturas con cuidado']
      ],
      business: [
        ['Aplaza al mes que viene las grandes inversiones o la expansión', 'Rechaza con educación las promesas sin sustancia', 'Revisa una vez tu hoja de flujo de caja'],
        ['Céntrate en los clientes actuales antes de buscar nuevos', 'Revisa gastos y existencias en números', 'Mantén las promesas cortas y claras'],
        ['Céntrate en el producto que funciona', 'Deja por escrito los acuerdos con socios', 'Está bien pedir ayuda primero a otros'],
        ['Da un paso al frente en presentaciones y reuniones que abren puertas', 'Anota un comentario de cliente y actúa', 'Prueba el mercado primero con un ensayo pequeño']
      ],
      career: [
        ['Retén la decisión y habla con un senior', 'Reconoce rápido los errores y corrígelos', 'Revisa antes de cualquier cambio de empleo o contrato'],
        ['Termina bien y en silencio lo habitual', 'Piénsalo un día más antes de una dimisión en caliente', 'Acepta peticiones de colegas con límites claros'],
        ['Buen momento para formarte — invierte en aprendizaje', 'Organiza las tareas para que se vean tus resultados', 'Atiende noticias de RR. HH. y evaluaciones'],
        ['Una ocasión para firmar tu trabajo con tu nombre', 'Contacta primero a mayores y colegas', 'Para entrevistas o charlas, avanza con confianza']
      ],
      study: [
        ['En vez de empollar, divide en bloques de 10 minutos', 'Revisa ahora tu calendario de exámenes y materiales', 'Si estás cansado, descansa primero 15 minutos'],
        ['Construye bases releyendo más que memorizando', 'Aparta el móvil un momento antes de estudiar', '¿Atascado memorizando? Empieza con preguntas de práctica'],
        ['Un cuaderno de errores bien llevado sube la nota rápido', 'Mantén los mismos 30 minutos cada día', 'Divide el temario en tres partes'],
        ['Momento perfecto para empezar un capítulo nuevo o un certificado', 'Resume enseguida lo aprendido en una página', 'Usa un grupo de estudio o la ayuda de un profesor']
      ],
      marriage: [
        ['Si te enojas, piénsalo un día más antes de hablar', 'Pregunta directamente en vez de adivinar', 'No saques los asuntos de familia fuera'],
        ['No retengas la herida — dilo con suavidad', 'Respeta el tiempo propio de cada uno', 'Revisen juntos las decisiones grandes'],
        ['Escuchar hasta el final les acerca', 'Haz primero una tarea sin que te la pidan', 'Marca un pequeño aniversario y la suerte mejora'],
        ['Di a tu pareja una palabra de agradecimiento', 'Reserva tiempo para comer o pasear juntos', 'Buen día para decidir juntos los asuntos de familia']
      ],
      love: [
        ['Retén las palabras emocionales — para un momento', 'No dejes que la velocidad de respuesta guíe tu corazón', 'Primero serena tu corazón antes de nuevos encuentros'],
        ['No te apresures — conoce despacio', 'Pregunta con honestidad en vez de tener celos o adivinar', 'Guarda también algo de tiempo para ti'],
        ['Mantén el contacto a menudo y construye el vínculo', 'Aprende uno de sus gustos', 'Un plan ligero calienta la relación'],
        ['Saluda primero a quien atrae tu corazón', 'Las palabras honestas y las confesiones caen bien', 'Planeen hacer algo juntos']
      ],
      health: [
        ['Descansa bien hoy y vigila las señales del cuerpo', 'Aleja las pantallas antes de dormir', 'Si el dolor o el mareo persiste, ve al médico'],
        ['Un paseo suave te sienta mejor que un entrenamiento duro', 'Mantén horarios regulares de comida', 'Bebe a menudo agua tibia o del tiempo'],
        ['Mantén tus horas de sueño habituales', 'La comida casera gana a lo grasiento', 'Estira hombros y zona lumbar'],
        ['Camina 20 minutos aunque sea suave y bebe agua', 'Pide revisión mientras te encuentras bien', 'Una buena risa es la medicina de hoy']
      ],
      noble: [
        ['No cuentes con otros — ocúpate hoy de tu propio trabajo', 'Formula con claridad el alcance de tus peticiones', 'Comparte brevemente una preocupación con alguien de confianza'],
        ['En vez de darle vueltas solo, pregunta una vez', 'Rechaza con educación peticiones sin causa justa', 'Acércate primero a alguien cercano'],
        ['Felicita a un colega en una frase', 'No dudes en las peticiones pequeñas', 'Pasa siempre el agradecimiento por la ayuda recibida'],
        ['Pregunta primero y un bienhechor responde con gusto', 'Envía un saludo a un viejo mentor o amigo', 'Ten una conversación profunda en una reunión']
      ]
    },
    caution: {
      wealth: 'Evita compras impulsivas, avales y préstamos.',
      business: 'Cuidado con la expansión apresurada y las promesas vacías.',
      career: 'Espera un día más antes de una dimisión o cambio de empleo en caliente.',
      study: 'La repetición diaria de 30 minutos vence al empollar la última noche.',
      marriage: 'Escucha a tu pareja hasta el final antes de juzgar.',
      love: 'Elige una frase honesta en vez de celos y suposiciones.',
      health: 'No dejes que se tambaleen las horas de sueño y comida.',
      noble: 'Rechaza con educación las peticiones sin causa justa.'
    },
    why: {
      today: 'Hoy es día {gz} — la energía {tg} llega para tu Amo del Día {dm}{rel}. {tierLine}',
      year: '{year} es un año {gz} — la energía {tg} llega para tu Amo del Día {dm}{rel}. {tierLine}',
      life: 'En tu carta natal, la energía {group} representa el {share} % del total{extra}. {tierLine}',
      rel: { clash: ', que choca con tu rama del día — un día de gran cambio', combine: ', que se combina con tu rama del día — te llegan contactos valiosos', samhap: ', que forma una media combinación con tu rama del día — las energías se reúnen', hyeong: ', que roza un castigo con tu rama del día — un día sensible', wonjin: ', que forma un conflicto de rencor wonjin con tu rama del día — el rencor se acumula fácil', same: ', que duplica la energía de tu rama del día', hgap: ', los troncos se combinan — se forman lazos', hclash: ', los troncos chocan — las opiniones rozan' },
      relShort: { clash: 'choque de ramas', combine: 'combinación de ramas', samhap: 'media combinación', hyeong: 'castigo', wonjin: 'conflicto wonjin', hgap: 'combinación de troncos', hclash: 'choque de troncos' },
      tierLine: ['La energía está baja ahora — parar un momento es sabio.', 'Fluye cómodo si no te excedes.', 'Apoya tu elemento útil — una corriente agradable te lleva.', 'Alineado con tu elemento útil — la suerte de hoy despierta.'],
      johooExtra: ' (añadir energía {el} equilibra aún mejor la estación)'
    },
    annual: {
      thisYearNote: 'Solo quedan unos diez días de 2026. El cierre de año (diciembre, mes Zi) va incluido abajo.',
      nextYearNote: '2027 es el año Ding-Wei — las energías de Fuego y Tierra llegan juntas.',
      bestMonths: 'Meses de suerte', careMonths: 'Meses de precaución',
      monthNames: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
      monthNote: 'Planea los movimientos clave en los meses de puntuación alta y para un momento en los bajos.'
    },
    life: {
      chapters: { early: 'Niñez (0–20)', mid: 'Madurez (20–40)', prime: 'Mejores años (40–60)', late: 'Últimos años (60+)' },
      chapterLine: {
        early: ['Un comienzo temprano o irregular, pero encuentras pronto tu propio camino.', 'Una niñez estable que pone una base sólida.', 'Años tempranos luminosos — el talento se muestra joven.'],
        mid: ['Al principio de la madurez, parar para construir tu base rinde.', 'La madurez es cuando el esfuerzo constante se convierte en cosecha.', 'El impulso de la madurez se dispara — se hacen cosas grandes.'],
        prime: ['En tus mejores años crecen las cargas — gestiona juntos energía y dinero.', 'Los mejores años convierten la experiencia acumulada en posición social.', 'Los mejores años se abren con fuerza — aquí se hace la mayor cosecha.'],
        late: ['En los últimos años, cuidar la salud y el ritmo facilita la vida.', 'Los últimos años devuelven el calor que diste — un capítulo estable.', 'Los últimos años se abren amplios — hijos y menores prestan un apoyo generoso.']
      },
      daewoonNote: 'La edad de inicio de tus ciclos de suerte se cuenta desde los días entre tu nacimiento y el término solar más cercano (3 días = 1 año).',
      startAge: 'Los ciclos comienzan', ageUnit: ' años', from: 'desde', yearUnit: '',
      peak: 'En alza', turn: 'Punto de giro', caution: 'Cuidado',
      childTpl4: 'Tu pilar de la hora {gz} ({tg}) está en la etapa {stage}. {childLine}',
      childLine: ['Lazos profundos con hijos y menores; el apoyo crece con los años.', 'Una distancia respetuosa con hijos y menores hace cómoda la vejez.', 'Planea tu propio cuidado para la vejez y mantén el contacto con tus hijos.'],
      childLocked: 'Introduce tu hora de nacimiento para fijar el pilar de la hora (palacio de los hijos y de la vejez) y leer tu línea de hijos y el capítulo del final de la vida.',
      lateLockedLine: 'Sin la hora solo leemos la corriente general de los últimos años. Con ella, los Diez Dioses y las doce etapas de tu palacio tardío son precisos.',
      summarize: 'Vida global'
    },
    lucky: {
      color: 'Color de suerte', number: 'Número de suerte', direction: 'Dirección de suerte', item: 'Objeto de suerte',
      luckyHours: 'Horas de suerte', careHours: 'Horas de cuidado',
      noHourData: 'Añade tu hora de nacimiento para más precisión',
      threeHourNote: 'Base de tres pilares — añade tu hora de nacimiento para puntuaciones horarias más finas.',
      fourHourNote: 'Base de cuatro pilares — horas precisas con tu pilar de la hora.',
      avoidNone: 'Ningún día de los próximos 14 choca de frente con tu rama del día. Solo ve con calma los días de poca energía.',
      avoidTpl: '{date} ({wd}) — {why}',
      avoidWhyClash: 'Choque con tu rama del día — evita grandes decisiones, contratos y viajes largos',
      avoidWhyWeak: 'Día de poca energía — mantén la agenda ligera',
      avoidWhyGood: 'Buen día — agradable para asuntos importantes',
      weekdays: ['dom.', 'lun.', 'mar.', 'mié.', 'jue.', 'vie.', 'sáb.'],
      today: 'Hoy', tomorrow: 'Mañana'
    },
    zodiac: {
      title: 'Signo solar occidental', signs: ['Aries', 'Tauro', 'Géminis', 'Cáncer', 'Leo', 'Virgo', 'Libra', 'Escorpio', 'Sagitario', 'Capricornio', 'Acuario', 'Piscis'],
      elNames: { fire: 'Fuego', earth: 'Tierra', air: 'Aire', water: 'Agua' },
      line: ['Un signo que avanza como una chispa', 'Un signo que construye piedra a piedra', 'Un signo que lee el mundo con palabras y curiosidad', 'Un signo que siente las mareas profundas del corazón', 'Un signo que brilla en el escenario', 'Un signo que completa con fina precisión', 'Un signo que ama el equilibrio y la armonía', 'Un signo que, una vez decidido, llega hasta el final', 'Un signo orientado a la libertad y los grandes horizontes', 'Un signo que asciende hacia las alturas', 'Un signo que lidera con ideas originales', 'Un signo que nada en la imaginación y el sentimiento'],
      y2027: 'En 2027, amplía tu mirada un paso y aparecen buenas oportunidades.',
      wheelNote: 'Anillo exterior: los 12 signos occidentales. Centro: tus cuatro pilares.'
    },
    partnerUi: {
      title: 'Asesores de verdad — lectura profunda 1:1',
      more: '🔄 Ver otros asesores (actualizar)',
      all: 'Ver todos los asesores en su web →',
      count: 'Mostrando {a}–{b} de {n}',
      ctaDefault: 'Empezar una lectura →'
    },
    blunt: {
      title: 'La parte sincera — no solo decimos lo bueno',
      sub: 'Tu carta natal y tus ciclos de suerte muestran puntos débiles reales y épocas inestables. Los nombramos con honestidad para que puedas prepararte: para eso sirve una lectura.',
      consult: 'Esta parte es fácil de juzgar mal por tu cuenta. Continúa con una lectura personal más profunda desde la tarjeta de consulta de abajo.',
      boxTitle: 'Sin rodeos — lo que conviene vigilar',
      tags: { rel: 'Choques natales', yong: 'Elemento útil débil', gis: 'Exceso del elemento a evitar', excess: 'Desequilibrio de elementos', period: 'Época inestable', year: 'Año débil', weak: 'Área más débil' },
      relName: { clash: 'choque de ramas (冲)', hyeong: 'castigo (刑)', wonjin: 'conflicto de rencor wonjin', hclash: 'choque de troncos (沖)' },
      relMeaning: {
        clash: 'Un choque en tu carta anuncia cambios bruscos en posiciones clave (pareja, hogar, empleo). Con prisa, las relaciones pueden romperse: duerme una noche antes de las decisiones grandes.',
        hyeong: 'Una estructura de castigo hace probables roces con gente cercana y un estrés que te consume. Cuando sube la terquedad, las palabras se afilan: retrasa tu respuesta un momento.',
        wonjin: 'Cuanto más estrecho el vínculo, más rencor oculto puede acumularse. Si las expectativas no se dicen, los malentendidos duran años.',
        hclash: 'Un choque de troncos pone tus pensamientos contra tus actos, y las disputas con mayores o pareja pueden repetirse. Duda de tu propia causa antes de convencer a otros.'
      },
      tpl: {
        rel: 'En tu carta natal, {pair} está en un {rel}. {meaning}',
        yongWeak: 'Tu elemento útil, {el}, supone solo el {pct} % de la carta. El impulso se agota pronto: las oportunidades se nublan al final y las épocas bloqueadas giran en el mismo punto.',
        gisStrong: 'El elemento a evitar, {el}, ocupa el {pct} % de la carta — más de lo que te conviene. Cuando se fortalece, la codicia y la prisa nublan el juicio: revisa dos veces dinero, contratos y relaciones.',
        excess: 'El elemento más fuerte, {el}, domina con el {pct} %. Una carta desequilibrada convierte fortalezas en terquedad, desconfianza o impaciencia, y debilita el lado {organ} del cuerpo.',
        daewoonLow: 'Entre los {ageStart} y los {ageEnd} años, el ciclo {gz} puntúa {score}: tu década más inestable. No apresures entonces grandes inversiones, cambios de trabajo ni contratos; atiende primero la salud y la familia.',
        yearLow: '{year}, año {gz}, puntúa {score} — un año débil. Proteger lo que tienes gana a expandirse; {elNote}',
        yearGis: 'con exceso de energía {el}, apresurar los resultados invita a errores.',
        yearNorel: 'divide los planes en pasos pequeños y duplica la revisión.',
        lowDomain: 'De las ocho áreas de la vida, {domain} tiene la puntuación más baja, {score}. {caution} Notar este error repetido es el primer paso de una consulta de verdad.',
        todayRel: 'Hoy, el día {gz} toca tu pilar del día con un {rel}. Evita discusiones acaloradas, contratos impulsivos y viajes innecesarios: pasa las decisiones a mañana.',
        todayWeak: 'La puntuación global de hoy es {score} — un día de poca energía. Úsalo para ordenar y revisar en vez de forzar grandes pasos.',
        yearRel: '{year}, año {gz}, toca tu pilar del día con un {rel} — {meaning}'
      }
    },
    related: {
      freeLabel: 'Gratis', storeName: 'Librería ', storeDesc: 'Ebooks, kits prácticos y guías de examen en cuatro idiomas',
      guidesName: 'Guías gratis 2027', guidesDesc: 'Guías gratuitas sobre exámenes, impuestos, salud y derecho cotidiano',
      playName: 'Patio de juegos gratis ', playDesc: '100 juegos — cartas, ajedrez, go, sudoku, palabras — gratis y sin registro',
      guidesGo: 'Guías →',
      titles: {
        'money-leaks': '33 fugas silenciosas de dinero', 'etf-dividend-start': 'Primer ETF y primeros dividendos', 'bizcalc-kit': 'Calculadoras para autónomos y microempresas', 'one-line-biz': 'La palanca de una frase', 'career-40-reset': 'Reiniciar carrera y patrimonio a los 40+', 'job-interview-kit': 'Kit de entrevista y negociación salarial', 'ai-workflow': 'Automatizar el trabajo con IA — 12 flujos', 'creator-kit': 'Monetización de creador y calendario de contenido', 'calm-boundary': 'Límites serenos: 25 frases', 'burnout-reset-21': 'El reinicio de burnout de 21 días', 'healthy-meeting-guide': 'Guía de reuniones sanas', 'health-aging': 'Envejecer despacio: músculo, glucosa, sueño', 'deep-sleep-routine': 'Rutina nocturna de 20 minutos para dormir profundo', 'blood-test-decoder': 'Leer tu análisis de sangre', 'comic-money-escape': 'Escapar del sueldo — webtoon'
      }
    },
    wheel: { center: 'MI CARTA', dayMaster: 'Amo del Día', elements: 'Elementos' },
    /* 2026-12-22 — caja naranja de publicidad/recomendación + rotación 1-2-3 */
    spider: {
      label: 'GRATIS RECOMENDADO',
      title: 'Lecturas y herramientas gratis para explorar luego',
      sub: 'Los tres enlaces de abajo son otros servicios gratuitos recomendados por el operador: un espacio de recomendación separado de tu lectura.',
      ranks: ['N.º 1', 'N.º 2', 'N.º 3'],
      go: 'Abrir ahora',
      items: [
        { key: 'brain', icon: '🧠', title: 'Test de edad cerebral', desc: 'Tu edad cerebral en 3 minutos — memoria, reacción y lógica, gratis y sin registro.', url: 'https://korenart.kr/play/brain/es/' },
        { key: 'benefit', icon: '💸', title: 'Ayudas y devoluciones ocultas en 30 segundos', desc: 'Elige tu grupo de edad, hogar y situación para encontrar ayudas a las que podrías tener derecho.', url: 'https://korenart.kr/play/benefit/es/' },
        { key: 'tarot', icon: '🔮', title: 'Tarot y diccionario de sueños gratis', desc: 'Elige un tema, toca tres cartas — la lectura de hoy y 36 significados de sueños, gratis.', url: 'https://korenart.kr/play/tarot/es/' },
        { key: 'games', icon: '🎮', title: 'Juegos y acertijos gratis GAMEOK', desc: '100 juegos gratis — cartas, ajedrez, go, sudoku, palabras — sin registro.', url: 'https://korenart.kr/play/es/' }
      ]
    },
    subFree: '✨ Sin publicidad desde 2,99 €/mes',
    /* 2026-12-22 — ofertas de socios CJ (publicidad) para es */
    cj: {
      label: 'SERVICIO ASOCIADO',
      title: 'Recomendaciones para el día a día',
      sub: 'Estos enlaces son enlaces de socio (publicidad). Si compras a través de ellos recibimos una pequeña comisión; para ti el precio no cambia.',
      note: 'Publicidad · comisión posible por compra válida. Ofertas y precios según los muestra el socio.',
      items: [
        { id: 'nordvpn', icon: '🛡️', title: 'NordVPN — 40 % de descuento en VPN', desc: 'Navegación rápida y segura · garantía de 30 días', cta: 'Ver la oferta →', url: 'https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=314&url_id=9349' },
        { id: 'corel', icon: '🎨', title: 'CorelDRAW Graphics Suite 2026', desc: 'Software de diseño profesional para Windows, Mac y Web', cta: 'Saber más →', url: 'https://www.tkqlhce.com/click-{PID}-17254962' },
        { id: 'rocket', icon: '🗣️', title: 'Rocket Languages — 20 % de descuento en cursos premiados', desc: 'Coreano, japonés, español y más · cursos de idiomas en línea', cta: 'Ver cursos →', url: 'https://www.dpbolvw.net/click-{PID}-15467038', urlGameok: 'https://www.jdoqocy.com/click-101966187-15467038' }
      ]
    } ,
    reviews: {
      title: 'Reseñas (las aplicamos en libros y juegos)',
      sub: 'Reseñas reales de visitantes — nunca editadas ni borradas.',
      loading: 'Cargando reseñas…',
      empty: 'Aún no hay reseñas — ¡deja la primera sincera!',
      ph: 'Reseña en una línea (p. ej. ¡Diste en el clavo!)',
      nickPh: 'Apodo (opcional · vacío = Anónimo)',
      anon: 'Anónimo',
      send: 'Publicar reseña',
      thanks: 'Gracias — tu reseña está publicada.',
      err: 'No se pudo publicar ahora. Inténtalo de nuevo en un momento.',
      rate: 'Antispam: hasta 3 reseñas cada 10 minutos. Inténtalo de nuevo en un momento.',
      pick: 'Elige primero una puntuación con estrellas.',
      summary: '⭐ {avg} · {n} reseñas',
      more: 'Ver más reseñas',
      starAria: '{n} estrellas',
      inputAria: 'Reseña en una línea'
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
