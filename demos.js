// Conversaciones de ejemplo del asistente de WhatsApp, una por prospecto (informe del 01/12/2026).
// Formato del texto: **negrita**, {precio} marca dónde va un precio de la lista del negocio, "\n" es salto de línea.
// c = cliente, a = asistente. "hora" es la hora que se muestra (muchas fuera del horario del local, a propósito).

window.DEMOS = {
  'autopartes-centro': {
    negocio: 'Autopartes Centro', rubro: 'Repuestos', ciudad: 'Río Tercero', inicial: 'AC', color: '#1f5fbf',
    gancho: 'Responde precio y stock por marca, modelo y año, y deja el repuesto reservado, también después de las 17 h.',
    chat: [
      { c: 'Hola, tienen pastillas de freno delanteras para un Gol Trend 2014?', hora: '21:42' },
      { a: '¡Hola! Sí, para el **Gol Trend 2014** tenemos pastillas delanteras en dos marcas:\n• Fras-le: {precio}\n• Bosch: {precio}\n¿Querés que te reserve alguna?', hora: '21:42' },
      { c: 'Las Bosch. Mañana paso', hora: '21:43' },
      { a: 'Perfecto. ¿A nombre de quién las reservo?', hora: '21:43' },
      { c: 'Martín Gómez', hora: '21:43' },
      { a: 'Listo, Martín: quedaron reservadas las **pastillas Bosch para Gol Trend 2014**. Te esperamos mañana de 8 a 17 h en Bolívar 86. Si querés asegurarlas con una seña, te paso los datos para transferir.', hora: '21:44' },
    ],
  },
  'corsan-materiales': {
    negocio: 'Corsan Materiales', rubro: 'Corralón', ciudad: 'Río Tercero', inicial: 'CM', color: '#b5541c',
    gancho: 'Arma el presupuesto de la obra a partir de los metros, calcula el flete y le deja el pedido listo al vendedor.',
    chat: [
      { c: 'Buenas, quiero hacer un contrapiso de 20 m2. Qué necesito?', hora: '22:15' },
      { a: '¡Hola! Para un contrapiso de **20 m² de 10 cm** te calculo aproximadamente:\n• 6 bolsas de cemento\n• 1 m³ de arena\n• 2 m³ de cascote o piedra\nTotal estimado: {precio} con precios de hoy. ¿A qué zona sería el envío?', hora: '22:15' },
      { c: 'Zona centro', hora: '22:16' },
      { a: 'El flete a zona centro sale {precio} y podemos entregar mañana a la mañana. ¿Te dejo el pedido armado para que un vendedor te lo confirme a primera hora?', hora: '22:16' },
      { c: 'Dale', hora: '22:17' },
      { a: 'Listo. Mañana a las 8 te escribe un vendedor para confirmar el pedido y el horario de entrega. ¡Gracias por elegir Corsan!', hora: '22:17' },
    ],
  },
  'veterinaria-priotti': {
    negocio: 'Veterinaria Priotti', rubro: 'Veterinaria', ciudad: 'Río Tercero', inicial: 'VP', color: '#16825d',
    gancho: 'Da turnos, recuerda vacunas y desparasitaciones, y ante una urgencia indica qué hacer.',
    chat: [
      { c: 'Hola! Quería sacar turno para vacunar a mi perro', hora: '20:31' },
      { a: '¡Hola! Claro. ¿Es la vacuna anual? Mañana tengo turnos a las **10:00, 11:30 y 17:00**.', hora: '20:31' },
      { c: 'Sí, la anual. Mañana a las 17', hora: '20:32' },
      { a: 'Perfecto. ¿Cómo se llama tu perro y a nombre de quién anoto el turno?', hora: '20:32' },
      { c: 'Toby, a nombre de Laura', hora: '20:33' },
      { a: 'Listo, Laura: **Toby, vacuna anual, mañana a las 17:00**. Te mando un recordatorio una hora antes, y el año que viene te aviso cuando le toque de nuevo.', hora: '20:33' },
    ],
  },
  'aimeri-automotores': {
    negocio: 'Aimeri Automotores', rubro: 'Autos usados', ciudad: 'Río Tercero', inicial: 'AA', color: '#2c3e57',
    gancho: 'Contesta al instante "¿sigue disponible?", "¿toman usado?" y "¿financian?", y agenda la tasación.',
    chat: [
      { c: 'Hola, sigue disponible el Corolla 2019?', hora: '23:05' },
      { a: '¡Hola! Sí, el **Toyota Corolla XEi 2019** sigue disponible: 68.000 km, único dueño, services al día. Precio: {precio}. ¿Tenés un usado para entregar o lo pensás financiar?', hora: '23:05' },
      { c: 'Tengo un Fiesta 2015 para entregar', hora: '23:06' },
      { a: 'Tomamos usados. ¿Cuántos km tiene el Fiesta? Si querés, lo traés para tasarlo: mañana tengo lugar a las **10:00 o a las 16:30**.', hora: '23:06' },
      { c: '95 mil. Mañana 16:30', hora: '23:07' },
      { a: 'Agendado: **mañana 16:30** en Av. Gral. Savio 1256, tasación del Fiesta y prueba del Corolla. ¿A nombre de quién lo dejo?', hora: '23:07' },
    ],
  },
  'centro-dental-sagrada-familia': {
    negocio: 'Centro Dental Sagrada Familia', rubro: 'Odontología', ciudad: 'Córdoba', inicial: 'SF', color: '#2a7aa8',
    gancho: 'Toma, confirma y reprograma turnos las 24 horas, así las secretarias se dedican a atender.',
    chat: [
      { c: 'Hola, quería un turno para limpieza', hora: '21:10' },
      { a: '¡Hola! Para limpieza tengo estos turnos: **jueves 10:30, viernes 9:00 o lunes 15:00**. ¿Cuál te queda mejor?', hora: '21:10' },
      { c: 'Viernes 9', hora: '21:11' },
      { a: 'Perfecto. ¿Me pasás tu nombre y si te atendés con obra social?', hora: '21:11' },
      { c: 'Carolina Díaz, particular', hora: '21:12' },
      { a: 'Listo, Carolina: **viernes a las 9:00, limpieza**. La consulta particular sale {precio}. El jueves te mando un recordatorio, y si necesitás cambiar el turno me escribís por acá.', hora: '21:12' },
    ],
  },
  'doctora-pepa': {
    negocio: 'Doctora Pepa', rubro: 'Veterinaria de exóticos', ciudad: 'Córdoba', inicial: 'DP', color: '#7a4fb3',
    gancho: 'Hace dos o tres preguntas para saber si es urgencia y, según el caso, da sobreturno o indica a dónde ir.',
    chat: [
      { c: 'Hola, mi conejo no come desde ayer. Qué hago?', hora: '21:48' },
      { a: 'Hola. Que un conejo no coma por más de 12 horas puede ser una urgencia. Dos preguntas rápidas: ¿hizo caca hoy? ¿Está quieto o encorvado?', hora: '21:48' },
      { c: 'No hizo y está quieto en un rincón', hora: '21:49' },
      { a: 'Por lo que contás, conviene que lo vea un veterinario **cuanto antes**. Te puedo dar **el primer turno de mañana, a las 9:00**, o pasarte ahora una guardia que atiende exóticos. Mientras tanto, dejale heno y agua a mano y no le des nada por boca sin indicación.', hora: '21:49' },
      { c: 'A la guardia, dónde?', hora: '21:50' },
      { a: 'Te paso la guardia de exóticos más cercana con dirección y teléfono. Mañana te escribo para saber cómo sigue y, si hace falta, te doy turno de control con la doctora.', hora: '21:50' },
    ],
  },
  'veterinaria-centauro': {
    negocio: 'Veterinaria Centauro', rubro: 'Veterinaria y pet shop', ciudad: 'Córdoba', inicial: 'VC', color: '#c2702a',
    gancho: 'Avisa cuando a un cliente se le está por terminar el alimento y toma el pedido con envío.',
    chat: [
      { a: '¡Hola, Laura! ¿Cómo anda Simón? Hace un mes te llevaste la **bolsa de 15 kg de alimento adulto**. ¿Querés que te reservemos otra?', hora: '10:02' },
      { c: 'Sí! Me la pueden mandar?', hora: '10:15' },
      { a: 'Claro. La bolsa sale {precio} y el envío a Las Flores, {precio}. Te la podemos llevar **mañana entre 10 y 13 h**. ¿Te queda bien?', hora: '10:15' },
      { c: 'Perfecto', hora: '10:16' },
      { a: 'Listo, mañana entre 10 y 13 h. Podés pagar al recibirla o por transferencia. El mes que viene te vuelvo a avisar.', hora: '10:16' },
    ],
  },
  'peltre': {
    negocio: 'Peltre – Muebles & Diseño', rubro: 'Mueblería', ciudad: 'Córdoba', inicial: 'P', color: '#5b4a3a',
    gancho: 'Pasa precios por modelo, tela y medida, manda el muestrario y cuenta en qué etapa está cada pedido.',
    chat: [
      { c: 'Hola! Cuánto sale el sillón de 3 cuerpos?', hora: '22:40' },
      { a: '¡Hola! El sillón de **3 cuerpos (2,10 m)** sale {precio} en pana y {precio} en lino. Hay 12 colores. ¿Te paso el muestrario?', hora: '22:40' },
      { c: 'Sí. Y cuánto tarda?', hora: '22:41' },
      { a: 'La fabricación lleva **entre 20 y 25 días hábiles**, y el envío dentro de Córdoba Capital no tiene cargo. Te mando el muestrario. Cuando elijas color, te armo el presupuesto final.', hora: '22:41' },
      { c: 'Gris topo en pana', hora: '22:44' },
      { a: 'Buena elección. Te dejo el presupuesto del **sillón de 3 cuerpos en pana gris topo**: {precio}. Mañana a primera hora te escribe alguien del local para confirmarlo.', hora: '22:44' },
    ],
  },
  'corralon-piedritas': {
    negocio: 'Corralón Piedritas', rubro: 'Corralón', ciudad: 'Córdoba', inicial: 'CP', color: '#8a5a2b',
    gancho: 'Cotiza arena, piedra y materiales con el flete según la zona y deja el pedido programado, aunque escriban después de las 17 h.',
    chat: [
      { c: 'Buenas noches, necesito 3 m3 de arena y 2 de piedra para mañana. Estoy en Villa El Libertador', hora: '21:34' },
      { a: '¡Buenas noches! Te paso el presupuesto:\n• 3 m³ de arena: {precio}\n• 2 m³ de piedra: {precio}\n• Flete a Villa El Libertador: {precio}\n¿Te lo programo para mañana a la mañana?', hora: '21:34' },
      { c: 'Sí, temprano si se puede', hora: '21:35' },
      { a: 'Te lo dejo para el **primer viaje de mañana, entre 8 y 10 h**. ¿Me pasás la dirección de la obra y un teléfono para que te avise el chofer?', hora: '21:35' },
      { c: 'Av. de Mayo 1450, este mismo número', hora: '21:36' },
      { a: 'Listo. Pedido programado para **mañana entre 8 y 10 h** en Av. de Mayo 1450. El chofer te escribe cuando sale. Podés pagar al recibir o por transferencia.', hora: '21:36' },
    ],
  },
  'grupo-shuto': {
    negocio: 'Grupo Shutó', rubro: 'Aberturas de PVC', ciudad: 'Córdoba', inicial: 'GS', color: '#2f6f73',
    gancho: 'Le cuenta a cada cliente en qué etapa está su pedido y toma medidas y tipologías para el presupuesto, también después de las 16 h.',
    chat: [
      { c: 'Hola, quería saber cómo va mi pedido de las ventanas', hora: '19:12' },
      { a: '¡Hola! Te ayudo. ¿Me pasás tu nombre o el número de presupuesto?', hora: '19:12' },
      { c: 'Gustavo Ferreyra', hora: '19:13' },
      { a: 'Gracias, Gustavo. Tu pedido de **4 ventanas corredizas y 1 puerta balcón** está en **fabricación** (etapa 2 de 4). La colocación estimada es la **semana del 12 de enero**. Cuando pase a la etapa de colocación, te aviso por acá para coordinar el día.', hora: '19:13' },
      { c: 'Buenísimo. Y si quiero sumar una ventana para el baño?', hora: '19:14' },
      { a: 'Claro. Pasame el **ancho y el alto** del vano y si la querés de abrir o banderola, y te armo el presupuesto para sumarla al pedido.', hora: '19:14' },
    ],
  },
  'zenith': {
    negocio: 'Zenith Energías Renovables', rubro: 'Energía solar', ciudad: 'Córdoba', inicial: 'Z', color: '#d08a10',
    gancho: 'Con un par de preguntas recomienda el equipo, adelanta el presupuesto y agenda la visita, a cualquier hora.',
    chat: [
      { c: 'Hola, quiero un termotanque solar. Cuánto sale?', hora: '23:20' },
      { a: '¡Hola! Para recomendarte el equipo justo: ¿cuántas personas viven en la casa? ¿Hoy usás calefón o termotanque a gas?', hora: '23:20' },
      { c: 'Somos 4, calefón a gas', hora: '23:21' },
      { a: 'Para 4 personas te recomiendo un **termotanque solar de 200 litros**. Instalado sale {precio}, o en cuotas. ¿Querés que coordinemos una visita sin cargo para ver el techo?', hora: '23:21' },
      { c: 'Sí, el sábado puede ser?', hora: '23:22' },
      { a: 'El sábado tengo lugar a las **10:00**. ¿Me pasás la dirección y tu nombre?', hora: '23:22' },
    ],
  },
  'maxfer-motos': {
    negocio: 'Maxfer Motos', rubro: 'Concesionaria de motos', ciudad: 'Villa María', inicial: 'MM', color: '#e06a12',
    gancho: 'Responde precio, stock y financiación las 24 horas y agenda la prueba de manejo.',
    chat: [
      { c: 'Hola, precio de la Duke 200 y si tiene cuotas', hora: '22:58' },
      { a: '¡Hola! La **KTM 200 Duke** está a {precio} de contado. En cuotas: con tarjeta o con financiación propia con anticipo. Hay en naranja y en negro. ¿Querés venir a verla o hacer una prueba de manejo?', hora: '22:58' },
      { c: 'Prueba el sábado', hora: '22:59' },
      { a: 'El sábado tengo lugar a las **9:00 o a las 11:00**. Acordate de traer el registro. ¿Qué horario te queda?', hora: '22:59' },
      { c: '11', hora: '23:00' },
      { a: 'Listo, sábado a las 11:00 en Blvd. Alvear 275. ¿A nombre de quién la agendo?', hora: '23:00' },
    ],
  },
  'veterinaria-darwin': {
    "negocio": "Veterinaria Darwin",
    "rubro": "Veterinaria",
    "ciudad": "Villa María",
    "inicial": "VD",
    "color": "#2b7a5f",
    "gancho": "Da turnos, recuerda vacunas y desparasitaciones, y ante una urgencia indica qué hacer.",
    "chat": [
      {
        "c": "Hola! Quería sacar turno para vacunar a mi perro",
        "hora": "20:31"
      },
      {
        "a": "¡Hola! Claro. ¿Es la vacuna anual? Mañana tengo turnos a las **10:00, 11:30 y 17:00**.",
        "hora": "20:31"
      },
      {
        "c": "Sí, la anual. Mañana a las 17",
        "hora": "20:32"
      },
      {
        "a": "Perfecto. ¿Cómo se llama tu perro y a nombre de quién anoto el turno?",
        "hora": "20:32"
      },
      {
        "c": "Toby, a nombre de Laura",
        "hora": "20:33"
      },
      {
        "a": "Listo, Laura: **Toby, vacuna anual, mañana a las 17:00** en Gdor. Sabattini 217. Te mando un recordatorio una hora antes, y el año que viene te aviso cuando le toque de nuevo.",
        "hora": "20:33"
      }
    ]
  },
  'veterinaria-guau': {
    "negocio": "Veterinaria Guau",
    "rubro": "Veterinaria",
    "ciudad": "Villa María",
    "inicial": "VG",
    "color": "#c0662b",
    "gancho": "Da turnos, recuerda vacunas y desparasitaciones, y ante una urgencia indica qué hacer.",
    "chat": [
      {
        "c": "Hola! Quería sacar turno para vacunar a mi perro",
        "hora": "20:31"
      },
      {
        "a": "¡Hola! Claro. ¿Es la vacuna anual? Mañana tengo turnos a las **10:00, 11:30 y 17:00**.",
        "hora": "20:31"
      },
      {
        "c": "Sí, la anual. Mañana a las 17",
        "hora": "20:32"
      },
      {
        "a": "Perfecto. ¿Cómo se llama tu perro y a nombre de quién anoto el turno?",
        "hora": "20:32"
      },
      {
        "c": "Toby, a nombre de Laura",
        "hora": "20:33"
      },
      {
        "a": "Listo, Laura: **Toby, vacuna anual, mañana a las 17:00** en Mendoza 1913. Te mando un recordatorio una hora antes, y el año que viene te aviso cuando le toque de nuevo.",
        "hora": "20:33"
      }
    ]
  },
  'el-fortin-veterinaria': {
    "negocio": "El Fortín Veterinaria",
    "rubro": "Veterinaria",
    "ciudad": "Villa María",
    "inicial": "EF",
    "color": "#5b4a9e",
    "gancho": "Da turnos, recuerda vacunas y desparasitaciones, y ante una urgencia indica qué hacer.",
    "chat": [
      {
        "c": "Hola! Quería sacar turno para vacunar a mi perro",
        "hora": "20:31"
      },
      {
        "a": "¡Hola! Claro. ¿Es la vacuna anual? Mañana tengo turnos a las **10:00, 11:30 y 17:00**.",
        "hora": "20:31"
      },
      {
        "c": "Sí, la anual. Mañana a las 17",
        "hora": "20:32"
      },
      {
        "a": "Perfecto. ¿Cómo se llama tu perro y a nombre de quién anoto el turno?",
        "hora": "20:32"
      },
      {
        "c": "Toby, a nombre de Laura",
        "hora": "20:33"
      },
      {
        "a": "Listo, Laura: **Toby, vacuna anual, mañana a las 17:00** en San Martín 653. Te mando un recordatorio una hora antes, y el año que viene te aviso cuando le toque de nuevo.",
        "hora": "20:33"
      }
    ]
  },
  'arca-de-noe-veterinaria': {
    "negocio": "Arca de Noé Veterinaria",
    "rubro": "Veterinaria",
    "ciudad": "Villa María",
    "inicial": "AN",
    "color": "#2a6f9e",
    "gancho": "Da turnos, recuerda vacunas y desparasitaciones, y ante una urgencia indica qué hacer.",
    "chat": [
      {
        "c": "Hola! Quería sacar turno para vacunar a mi perro",
        "hora": "20:31"
      },
      {
        "a": "¡Hola! Claro. ¿Es la vacuna anual? Mañana tengo turnos a las **10:00, 11:30 y 17:00**.",
        "hora": "20:31"
      },
      {
        "c": "Sí, la anual. Mañana a las 17",
        "hora": "20:32"
      },
      {
        "a": "Perfecto. ¿Cómo se llama tu perro y a nombre de quién anoto el turno?",
        "hora": "20:32"
      },
      {
        "c": "Toby, a nombre de Laura",
        "hora": "20:33"
      },
      {
        "a": "Listo, Laura: **Toby, vacuna anual, mañana a las 17:00** en La Rioja 1431. Te mando un recordatorio una hora antes, y el año que viene te aviso cuando le toque de nuevo.",
        "hora": "20:33"
      }
    ]
  },
  'mi-ba-bau': {
    "negocio": "Mi Ba-Bau Centro Veterinario",
    "rubro": "Veterinaria",
    "ciudad": "Villa María",
    "inicial": "MB",
    "color": "#a8457a",
    "gancho": "Da turnos, recuerda vacunas y desparasitaciones, y ante una urgencia indica qué hacer.",
    "chat": [
      {
        "c": "Hola! Quería sacar turno para vacunar a mi perro",
        "hora": "20:31"
      },
      {
        "a": "¡Hola! Claro. ¿Es la vacuna anual? Mañana tengo turnos a las **10:00, 11:30 y 17:00**.",
        "hora": "20:31"
      },
      {
        "c": "Sí, la anual. Mañana a las 17",
        "hora": "20:32"
      },
      {
        "a": "Perfecto. ¿Cómo se llama tu perro y a nombre de quién anoto el turno?",
        "hora": "20:32"
      },
      {
        "c": "Toby, a nombre de Laura",
        "hora": "20:33"
      },
      {
        "a": "Listo, Laura: **Toby, vacuna anual, mañana a las 17:00** en Blvd. Ramón Cárcano 302. Te mando un recordatorio una hora antes, y el año que viene te aviso cuando le toque de nuevo.",
        "hora": "20:33"
      }
    ]
  },
  'mario-mana-neumaticos': {
    "negocio": "Mario Mana Neumáticos",
    "rubro": "Neumáticos",
    "ciudad": "Río Tercero",
    "inicial": "MM",
    "color": "#2f3b4c",
    "gancho": "Pasa el precio de las cubiertas por medida, ofrece alineación y balanceo y da el turno, a cualquier hora.",
    "chat": [
      {
        "c": "Hola, precio de 4 cubiertas 175/65 R14 para un Corsa? Y si hacen alineación",
        "hora": "21:12"
      },
      {
        "a": "¡Hola! Para **175/65 R14** tenemos:\n• Marca económica: {precio} c/u\n• Marca premium: {precio} c/u\nLa colocación y el balanceo van incluidos, y la alineación sale {precio}. ¿Te reservo un turno?",
        "hora": "21:12"
      },
      {
        "c": "Las económicas. Mañana se puede?",
        "hora": "21:13"
      },
      {
        "a": "Mañana tengo turno a las **8:30 o a las 15:00**. Lleva una hora y media, más o menos. ¿Cuál te queda?",
        "hora": "21:13"
      },
      {
        "c": "8:30",
        "hora": "21:14"
      },
      {
        "a": "Listo: **mañana 8:30**, 4 cubiertas 175/65 R14 + alineación, en Av. Gral. Savio 1100. ¿A nombre de quién lo agendo?",
        "hora": "21:14"
      }
    ]
  },
  'mana-gabriel-neumaticos': {
    "negocio": "Mana Gabriel Neumáticos",
    "rubro": "Neumáticos",
    "ciudad": "Río Tercero",
    "inicial": "MG",
    "color": "#8a3a2a",
    "gancho": "Pasa el precio de las cubiertas por medida, ofrece alineación y balanceo y da el turno, a cualquier hora.",
    "chat": [
      {
        "c": "Hola, precio de 4 cubiertas 175/65 R14 para un Corsa? Y si hacen alineación",
        "hora": "21:12"
      },
      {
        "a": "¡Hola! Para **175/65 R14** tenemos:\n• Marca económica: {precio} c/u\n• Marca premium: {precio} c/u\nLa colocación y el balanceo van incluidos, y la alineación sale {precio}. ¿Te reservo un turno?",
        "hora": "21:12"
      },
      {
        "c": "Las económicas. Mañana se puede?",
        "hora": "21:13"
      },
      {
        "a": "Mañana tengo turno a las **8:30 o a las 15:00**. Lleva una hora y media, más o menos. ¿Cuál te queda?",
        "hora": "21:13"
      },
      {
        "c": "8:30",
        "hora": "21:14"
      },
      {
        "a": "Listo: **mañana 8:30**, 4 cubiertas 175/65 R14 + alineación, en Av. Gral. Savio 1361. ¿A nombre de quién lo agendo?",
        "hora": "21:14"
      }
    ]
  },
  'taller-colazo': {
    "negocio": "Taller A. Colazo e Hijos",
    "rubro": "Taller mecánico",
    "ciudad": "Río Tercero",
    "inicial": "TC",
    "color": "#3d5a3a",
    "gancho": "Toma la consulta, pide el auto y el año, y da el turno del taller a cualquier hora.",
    "chat": [
      {
        "c": "Buenas, el auto me hace un ruido al frenar. Cuándo me lo pueden ver?",
        "hora": "20:40"
      },
      {
        "a": "¡Hola! Un ruido al frenar suele ser pastillas o discos gastados, conviene revisarlo pronto. ¿Qué auto es y de qué año?",
        "hora": "20:40"
      },
      {
        "c": "Fiat Cronos 2020",
        "hora": "20:41"
      },
      {
        "a": "Gracias. Para revisión de frenos tengo lugar **el jueves a las 8:00 o el viernes a las 14:00**. Lleva unos 30 minutos y te pasamos el presupuesto antes de hacer cualquier trabajo. ¿Cuál te queda?",
        "hora": "20:41"
      },
      {
        "c": "Jueves 8",
        "hora": "20:42"
      },
      {
        "a": "Agendado: **jueves 8:00**, revisión de frenos del Cronos 2020, en Rivadavia 335. El miércoles te mando un recordatorio. ¿A nombre de quién?",
        "hora": "20:42"
      }
    ]
  },
  'optica-gualazzi': {
    "negocio": "Óptica Gualazzi",
    "rubro": "Óptica",
    "ciudad": "Río Tercero",
    "inicial": "OG",
    "color": "#1f6f8b",
    "gancho": "Avisa si el pedido está listo, explica las obras sociales y da turno, a cualquier hora.",
    "chat": [
      {
        "c": "Hola! Quería saber si ya están mis anteojos, los encargué la semana pasada",
        "hora": "19:55"
      },
      {
        "a": "¡Hola! Te ayudo. ¿Me pasás tu nombre o el número de pedido?",
        "hora": "19:55"
      },
      {
        "c": "Romina Sosa",
        "hora": "19:56"
      },
      {
        "a": "Gracias, Romina. Tus anteojos ya están **listos para retirar** en Libertad 289. ¿Querés que te reserve un horario para ajustar el armazón?",
        "hora": "19:56"
      },
      {
        "c": "Sí, mañana a la tarde",
        "hora": "19:57"
      },
      {
        "a": "Te espero **mañana a las 17:00**. Si tenés obra social, traé la credencial y la receta. ¡Gracias!",
        "hora": "19:57"
      }
    ]
  },
};
