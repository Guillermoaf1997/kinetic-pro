/* Kinetic Pro 3 · evoluciones: los programas que lleva el entrenador.
   Cada programa dice con qué marcas se entra, con cuáles se sale y qué se hace cada día. Los números concretos
   (series, repeticiones, kilos, segundos) no están aquí: los calcula js/motor.js con tus marcas y cómo te va saliendo.

   Piezas de una sesión: [tipo, ejercicio o escalera, opciones]
     vol  muchas series cortas y limpias (p = parte del máximo, n = series)
     lar  pocas series largas                  den  repeticiones al empezar cada minuto (m = minutos)
     kg   con lastre, en % del máximo total     fue  escalera de fuerza sin lastre (r = rango)
     sos  aguantar un estático                  sig  probar la variante siguiente
     din  fuerza dinámica del estático          int  intentos de equilibrio (se cuentan aciertos)
     rec  intentos de una habilidad             rut  rutina contrarreloj
     acc  accesorio a tu nivel (rota por bloque) dob  ejercicio fijo con doble progresión
     agu  aguante de apoyo                      mov  movilidad
   Opciones comunes: d = descanso, rol 'p' = principal, b = solo en esos bloques, ss = pareja */
(function(raiz){
'use strict';
var DOM='dominadas-pronas-clasicas-pull-ups',FON='fondos-en-barras-paralelas-libres',FLE='flexiones-estandar-neutras-en-suelo',SEN='sentadillas-libres-de-peso-corporal',
 REM='remo-australiano-neutro',MUE='muscle-up-estricto-en-barra',PIN='pino-libre-handstand-hold',PPA='hold-de-handstand-contra-la-pared-cara-a-la-pared',PES='hold-de-handstand-pino-contra-la-pared-espalda-a-la-pared',
 HPI='flexiones-de-pino-asistidas-en-pared-wall-hspu',HPL='flexiones-de-pino-libre-handstand-push-up-hspu',PIS='sentadilla-pistola-pistol-squat',BUL='sentadilla-bulgara',
 COL='mantenimiento-de-suspension-pasiva-activa-colgado',HOL='hollow-body-hold-posicion-de-barco',PLA='plancha-frontal-sobre-antebrazos',LAT='plancha-lateral',SUP='support-hold-en-paralelas',
 NEG='dominadas-negativas-bajada-controlada',BAN='dominadas-asistidas-con-banda-elastica',ISO='suspension-con-brazos-flexionados',EPC='elevacion-de-piernas-estiradas-colgado-en-barra',T2B='toques-de-pies-a-la-barra-toes-to-bar',
 PIK='flexiones-en-v-pike-push-ups',NOR='curl-nordico-completo-concentrico-y-excentrico',PUE='elevacion-de-pelvis-en-suelo-glute-bridge',LSI='l-sit-en-suelo-paralelas',CMP='isometria-de-compresion-abdominal-sentado',
 SQB='sentadilla-trasera-con-barra',PRO='sentadilla-profunda-mantenida',MUN='estiramiento-de-munecas',ESC='retracciones-escapulares-en-barra',FES='flexiones-escapulares',SAL='sentadilla-con-salto-squat-jumps',
 SWI='balanceo-controlado-en-barra-kipping-swing-basico',PUL='pullover-en-barra-fija-subida-de-cadera-a-la-barra',GIR='giro-de-180-360-en-barra-bar-spin-360-spin',HIP='hip-thrust-a-una-pierna-con-pausa-arriba',RDL='peso-muerto-rumano-a-una-pierna-single-leg-rdl',
 SUA='support-hold-en-anillas',MUA='muscle-up-en-anillas',OAP='dominada-a-una-mano-limpia-one-arm-pull-up-oap',DRA='dragon-flag-completo-estilo-bruce-lee',F1M='flexiones-a-una-mano',PAN='pancake-apertura-de-piernas',PIC='estiramiento-pike-sentado',
 WHE='mantenimiento-de-posicion-de-puente-completo-wheel-pose',PSU='puente-desde-el-suelo',SKC='skin-the-cat-dinamico-en-barra-alta',CUM='press-de-pino-desde-parado-en-straddle-straddle-press-to-handstand',U1M='pino-a-una-mano-asistido-en-pared';

/* ===== Modalidades ===== */
var MODOS=[
 {id:'base',n:'Salud y músculo',c:'#86B56A',a:90,l:'Verte y sentirte fuerte, con las articulaciones a salvo',u:'series por músculo'},
 {id:'resis',n:'Resistencia',c:'#E8833A',a:150,l:'Más repeticiones que ayer, sin un solo kilo encima',u:'repeticiones'},
 {id:'lastre',n:'Streetlifting',c:'#EB4332',a:210,l:'Fuerza máxima con disco: dominada, fondo, muscle-up y sentadilla',u:'kilos'},
 {id:'estat',n:'Estáticos y power moves',c:'#6FA8D6',a:270,l:'Front lever, plancha, bandera y la fuerza que los mueve',u:'segundos'},
 {id:'equil',n:'Equilibrios',c:'#B08CE0',a:330,l:'Del primer pino a la flexión libre y el press',u:'aciertos'},
 {id:'free',n:'Freestyle',c:'#E3719A',a:30,l:'Giros, sueltas y combinaciones en la barra',u:'recepciones'}
];

/* ===== Nombres cortos: como los diría un entrenador ===== */
var NOM={
 'flexiones-estandar-neutras-en-suelo':'Flexiones',
 'remo-australiano-neutro':'Remo australiano',
 'mantenimiento-de-suspension-pasiva-activa-colgado':'Colgarse de la barra',
 'flexiones-inclinadas-en-banco':'Flexiones inclinadas',
 'flexiones-con-rodillas-apoyadas':'Flexiones de rodillas',
 'flexiones-declinadas-estandar':'Flexiones con pies elevados',
 'flexiones-diamante-en-suelo':'Flexiones diamante',
 'flexiones-a-una-mano-asistidas':'Flexiones a una mano, asistidas',
 'sentadillas-libres-de-peso-corporal':'Sentadillas',
 'sentadilla-asistida-a-una-pierna':'Pistol squat asistida',
 'pistol-squat-impecable-sin-elevacion-de-talon':'Pistol squat perfecta',
 'sentadilla-pistola-pistol-squat':'Pistol squat',
 'sentadilla-pistola-con-lastre-5kg-a-15kg':'Pistol squat con lastre',
 'elevacion-de-pelvis-en-suelo-glute-bridge':'Puente de glúteo',
 'plancha-frontal-sobre-antebrazos':'Plancha de antebrazos',
 'remo-en-pared-marroquin':'Remo en pared',
 'remo-australiano-con-barra-alta':'Remo con barra alta',
 'remo-australiano-elevado-en-banco':'Remo con pies elevados',
 'remo-en-anillas-con-pies-elevados':'Remo en anillas, pies elevados',
 'remo-australiano-a-una-mano':'Remo a una mano',
 'zancadas-lunges-alternas-traseras':'Zancadas',
 'zancadas-estaticas-split-squats':'Zancada estática',
 'subidas-a-banco-cajon-step-ups':'Subidas al banco',
 'sentadilla-shrimp-sentadilla-camaron-nivel-1-2':'Shrimp squat',
 'sentadilla-bulgara':'Sentadilla búlgara',
 'sentadilla-bulgara-con-salto':'Búlgara con salto',
 'crunch-abdominal-en-suelo':'Crunch',
 'elevacion-de-piernas-en-suelo-lying-leg-raises':'Elevación de piernas en suelo',
 'isometria-de-compresion-abdominal-sentado':'Compresión sentado',
 'hollow-body-hold-posicion-de-barco':'Hollow',
 'hollow-body-rock-bamboleo-en-hollow':'Hollow con balanceo',
 'sentadilla-profunda-mantenida':'Sentadilla profunda, aguantar',
 'estiramiento-de-munecas':'Estirar muñecas',
 'dominadas-en-barra-baja-con-pies-apoyados':'Dominadas con pies apoyados',
 'dominadas-negativas-bajada-controlada':'Dominadas negativas',
 'dominadas-pronas-clasicas-pull-ups':'Dominadas',
 'dominadas-supinas-chin-ups':'Dominadas supinas',
 'dominadas-tempo-3-1-1':'Dominadas lentas 3-1-1',
 'dominadas-con-pausa-arriba-y-a-mitad-de-recorrido':'Dominadas con pausas',
 'dominadas-arqueras-archer-pull-ups':'Dominadas arqueras',
 'dominadas-maquina-de-escribir-typewriter-pull-ups':'Dominadas typewriter',
 'dominadas-a-una-mano-asistidas-con-toalla-banda':'Dominada a una mano, asistida',
 'fondos-en-banco-silla':'Fondos en banco',
 'fondos-asistidos-con-gomas':'Fondos con goma',
 'fondos-negativos-en-paralelas':'Fondos negativos',
 'fondos-en-barras-paralelas-libres':'Fondos',
 'fondos-profundos-en-paralelas':'Fondos profundos',
 'fondos-en-paralelas-con-lastre-10kg-a-20kg':'Fondos con lastre',
 'dominadas-con-lastre-10kg-a-20kg':'Dominadas con lastre',
 'rueda-abdominal-asistida-con-rodillas':'Rueda abdominal, medio recorrido',
 'rueda-abdominal-desde-rodillas-completa':'Rueda abdominal de rodillas',
 'rueda-abdominal-de-pie-completa-standing-ab-wheel':'Rueda abdominal de pie',
 'remo-australiano-en-anillas':'Remo en anillas',
 'dominadas-en-anillas-neutras-giratorias':'Dominadas en anillas',
 'dominadas-con-agarre-falso-false-grip-pull-ups':'Dominadas con agarre falso',
 'curl-nordico-asistido-excentrico-nordic-hamstring-curl':'Nórdico, solo bajada',
 'curl-nordico-completo-concentrico-y-excentrico':'Curl nórdico completo',
 'curl-nordico-a-una-pierna':'Curl nórdico a una pierna',
 'curl-femoral-nordico-asistido-con-banda':'Curl nórdico con goma',
 'curl-femoral-nordico-con-pausa-a-45':'Curl nórdico con pausa',
 'bandera-humana-completa-human-flag':'Bandera humana',
 'bandera-humana-tuck-tuck-human-flag':'Bandera recogida',
 'flexiones-en-v-pike-push-ups':'Flexiones pike',
 'flexiones-en-v-con-pies-elevados':'Flexiones pike, pies elevados',
 'flexiones-en-v-profundas-en-paralelas-o-bloques':'Flexiones pike profundas',
 'flexiones-de-pino-excentricas-en-pared':'Flexión en pino, solo bajada',
 'flexiones-de-pino-asistidas-en-pared-wall-hspu':'Flexiones en pino, pared',
 'flexiones-de-pino-libre-handstand-push-up-hspu':'Flexión en pino libre',
 'flexiones-en-pino-contra-pared-chest-to-wall-hspu':'Flexiones en pino, cara a la pared',
 'flexiones-en-pino-contra-pared-en-deficit-leve':'Flexiones en pino, manos elevadas',
 'flexiones-en-pino-contra-pared-en-deficit-profundo':'Flexiones en pino, recorrido total',
 'flexiones-en-pica-con-pies-elevados-altura-cadera':'Flexiones pike a la cadera',
 'dominadas-asistidas-con-banda-elastica':'Dominadas con goma',
 'remo-australiano-supino-enfocado-en-biceps':'Remo supino',
 'curl-de-biceps-con-cuerpo-inclinado-en-barra-baja':'Curl de bíceps en barra',
 'curl-de-biceps-en-anillas-pies-apoyados':'Curl de bíceps en anillas',
 'curl-de-biceps-colgado-en-anillas':'Curl de bíceps colgado',
 'elevacion-de-rodillas-en-paralelas-colgado':'Rodillas al pecho',
 'elevacion-de-piernas-estiradas-colgado-en-barra':'Elevación de piernas colgado',
 'elevaciones-alternas-de-rodillas-colgado':'Rodillas alternas colgado',
 'elevaciones-de-rodillas-colgado-agarre-neutro':'Rodillas al pecho colgado',
 'toques-de-pies-a-la-barra-toes-to-bar':'Toes to bar',
 'toes-to-bar-a-una-mano':'Toes to bar a una mano',
 'toes-to-bar-estrictos-con-excentrica-de-3-segundos':'Toes to bar, bajada lenta',
 'limpiaparabrisas-colgado-en-barra-windshield-wipers':'Limpiaparabrisas colgado',
 'limpiaparabrisas-colgado-con-rodillas-flexionadas':'Limpiaparabrisas con rodillas',
 'support-hold-en-anillas':'Apoyo en anillas',
 'support-hold-en-paralelas':'Apoyo en paralelas',
 'fondos-en-anillas-con-rotacion-externa-al-final':'Fondos en anillas, manos fuera',
 'fondos-bulgaros-en-anillas':'Fondos búlgaros',
 'extension-de-triceps-en-pared':'Tríceps en pared',
 'extension-de-triceps-en-barra-baja':'Tríceps en barra baja',
 'flexiones-esfinge-extension-de-triceps-en-suelo':'Flexiones esfinge',
 'extension-de-triceps-a-una-mano':'Tríceps a una mano',
 'elevacion-tibial-contra-pared':'Tibial en pared',
 'elevacion-de-gemelos-a-dos-una-pierna':'Gemelos',
 'elevacion-de-talones-unilateral-en-suelo':'Gemelo a una pierna',
 'elevacion-de-talones-bilateral-en-suelo-gemelos':'Gemelos en suelo',
 'flexiones-con-apoyo-de-rodillas-en-anillas':'Flexiones en anillas, de rodillas',
 'flexiones-arqueadas-en-anillas':'Flexiones arqueras en anillas',
 'flexiones-arqueadas-archer-push-ups':'Flexiones arqueras',
 'flexiones-pseudo-planche-en-anillas':'Pseudo planche en anillas',
 'remo-escapular-en-anillas':'Escápulas en anillas',
 'retracciones-escapulares-en-barra':'Escápulas colgado',
 'facepulls-y-pajaros-con-peso-corporal-en-anillas':'Face pull en anillas',
 'estiramiento-de-pectoral-en-pared':'Estirar pectoral',
 'sentadilla-pistol-excentrica-bajada-4-segundos':'Pistol squat, solo bajada',
 'sentadilla-pistol-con-pausa-de-2-segundos-abajo':'Pistol squat con pausa',
 'peso-muerto-rumano-a-una-pierna-single-leg-rdl':'Peso muerto a una pierna',
 'hip-thrust-a-una-pierna-con-pausa-arriba':'Hip thrust a una pierna',
 'sentadilla-shrimp-asistida-sujetando-soporte':'Shrimp squat asistida',
 'sentadilla-shrimp-estricta-sujetando-pie':'Shrimp squat estricta',
 'sentadilla-shrimp-avanzada-agarrando-ambos-pies-atras':'Shrimp squat avanzada',
 'extensiones-rueda-abdominal-de-rodillas-con-pausa':'Rueda abdominal con pausa',
 'elevaciones-de-dragon-flag-estrictas':'Dragon flag, subir y bajar',
 'dragon-flag-completo-estilo-bruce-lee':'Dragon flag',
 'dragon-flag-negativo-bajada-controlada':'Dragon flag, solo bajada',
 'suspension-con-brazos-flexionados':'Aguantar arriba en la barra',
 'flexiones-de-muneca-palmar-rodillas':'Flexiones de muñeca',
 'flexiones-de-muneca-dorsal-rodillas':'Flexiones de muñeca, dorso',
 'flexiones-escapulares':'Flexiones escapulares',
 'deslizamientos-escapulares-en-pared-wall-slides-dinamicos':'Wall slides',
 'dislocaciones-de-hombro-con-palo':'Pasar el palo por encima',
 'estiramiento-de-hombros-en-barra-baja':'Estirar hombros en barra',
 'estiramiento-flexor-de-cadera':'Estirar flexor de cadera',
 'estiramiento-pike-sentado':'Estirar isquios sentado',
 'pancake-apertura-de-piernas':'Pancake',
 'compresion-pike-activa':'Compresión en pike',
 'mantenimiento-de-posicion-de-puente-completo-wheel-pose':'Puente completo',
 'puente-desde-el-suelo':'Puente',
 'apertura-toracica-en-banco':'Abrir el pecho en banco',
 'fondos-en-paralelas-tempo-3-0-1':'Fondos lentos 3-0-1',
 'fondos-giratorios-o-coreanos-korean-dips':'Fondos coreanos',
 'fondos-rusos-russian-dips-en-paralelas':'Fondos rusos',
 'flexiones-inclinadas-bajas-manos-a-altura-de-tobillo':'Flexiones, manos algo elevadas',
 'flexiones-inclinadas-altas-manos-a-altura-de-cadera':'Flexiones muy inclinadas',
 'flexiones-a-una-mano-inclinadas-altura-de-rodilla':'Flexión a una mano, a la rodilla',
 'flexiones-a-una-mano-inclinadas-altura-de-cadera':'Flexión a una mano, a la cadera',
 'muscle-up-estricto-en-barra':'Muscle-up',
 'muscle-up-en-anillas':'Muscle-up en anillas',
 'fondos-en-barra-recta-con-pausa-abajo':'Fondos en barra con pausa',
 'fondos-en-barra-recta':'Fondos en barra',
 'fondos-explosivos-en-barra-recta-con-toque-de-pecho':'Fondos explosivos en barra',
 'dominadas-al-pecho-chest-to-bar':'Dominadas al pecho',
 'dominadas-explosivas-al-esternon':'Dominadas al esternón',
 'dominadas-explosivas-a-la-cintura':'Dominadas a la cintura',
 'dominadas-explosivas-al-abdomen-waist-to-bar':'Dominadas al abdomen',
 'sentadilla-trasera-con-barra':'Sentadilla con barra',
 'l-sit-en-suelo-paralelas':'L-sit',
 'tuck-v-sit-en-paralelas':'V-sit recogido',
 'v-sit-en-paralelas':'V-sit',
 'v-sit-alto-manna-progresiones':'V-sit alto',
 'elevaciones-de-piernas-rectas-en-paralelas':'Piernas rectas en paralelas',
 'elevaciones-dinamicas-a-l-sit-en-paralelas':'Subir a L-sit',
 'pulsos-dinamicos-de-cadera-en-l-sit-en-paralelas':'Pulsos en L-sit',
 'elevaciones-en-v-en-paralelas-v-sit-raises':'Subir a V-sit',
 'tuck-front-lever':'Front lever recogido',
 'advanced-tuck-front-lever':'Front lever recogido avanzado',
 'single-leg-straddle-front-lever':'Front lever abierto',
 'front-lever-completo-full-front-lever':'Front lever',
 'retracciones-escapulares-dinamicas-en-tuck-front-lever':'Escápulas en front lever recogido',
 'elevaciones-dinamicas-desde-cuelgue-a-tuck-front-lever':'Subir a front lever recogido',
 'remos-en-tuck-front-lever-en-barra':'Remo en front lever recogido',
 'ice-cream-makers-en-tuck':'Ice cream makers, recogido',
 'remos-en-straddle-front-lever':'Remo en front lever abierto',
 'ice-cream-makers-en-straddle':'Ice cream makers, abierto',
 'elevaciones-completas-desde-cuelgue-a-front-lever':'Subir a front lever',
 'remos-en-full-front-lever':'Remo en front lever',
 'pull-overs-asistidos-en-barra-baja':'Pullover en barra baja',
 'skin-the-cat-dinamico-en-barra-alta':'Skin the cat',
 'elevaciones-completas-desde-cuelgue-a-invertido-180':'Del cuelgue al invertido',
 'tuck-back-lever':'Back lever recogido',
 'advanced-tuck-back-lever':'Back lever recogido avanzado',
 'single-leg-straddle-back-lever':'Back lever abierto',
 'back-lever-completo':'Back lever',
 'lean-planche-inclinacion-de-plancha':'Planche lean',
 'tuck-planche-en-suelo-paralelas':'Planche recogida',
 'advanced-tuck-planche':'Planche recogida avanzada',
 'straddle-planche-en-suelo-paralelas':'Planche abierta',
 'full-planche-en-paralelas-suelo':'Planche completa',
 'flexiones-pseudo-planche-inclinacion-anterior-leve':'Pseudo planche suave',
 'flexiones-pseudo-planche':'Flexiones pseudo planche',
 'flexiones-planche-lean-declinadas-contra-pared':'Planche lean, pies en pared',
 'flexiones-en-tuck-planche-estrictas':'Flexiones en planche recogida',
 'flexiones-en-advanced-tuck-planche':'Flexiones en planche avanzada',
 'flexiones-en-straddle-planche':'Flexiones en planche abierta',
 'elevaciones-dinamicas-a-bandera-humana-en-tuck':'Subir a bandera recogida',
 'elevaciones-dinamicas-a-bandera-humana-en-straddle':'Subir a bandera abierta',
 'muscle-ups-desde-l-sit-en-barra-baja':'Muscle-up desde L-sit',
 'extension-de-ab-wheel-en-anillas':'Rollout en anillas',
 'stand-ab-wheel-rollout-en-anillas':'Rollout en anillas de pie',
 'dominada-a-una-mano-limpia-one-arm-pull-up-oap':'Dominada a una mano',
 'dominadas-a-una-mano-en-toalla':'Dominada a una mano con toalla',
 'dominadas-excentricas-a-una-mano':'Dominada a una mano, solo bajada',
 'hold-de-handstand-contra-la-pared-cara-a-la-pared':'Pino cara a la pared',
 'hold-de-handstand-pino-contra-la-pared-espalda-a-la-pared':'Pino de espaldas a la pared',
 'elevaciones-escapulares-en-handstand':'Escápulas en pino',
 'press-de-pino-desde-parado-en-straddle-straddle-press-to-handstand':'Press a pino abierto',
 'descensos-controlados-de-pino-a-pica-wall-press-negatives':'Bajar de pino a pike',
 'subida-a-pino-por-fuerza-con-rodillas-agrupadas-tuck-press':'Press a pino recogido',
 'press-a-pino-con-brazos-flexionados':'Press a pino con brazos doblados',
 'pino-libre-handstand-hold':'Pino libre',
 'pino-a-una-mano-asistido-en-pared':'Pino a una mano en pared',
 'caminatas-laterales-en-pino-contra-pared':'Andar de lado en pino',
 'balanceo-controlado-en-barra-kipping-swing-basico':'Balanceo en barra',
 'pullover-en-barra-fija-subida-de-cadera-a-la-barra':'Pullover en barra',
 'salida-de-barra-por-balanceo-underbar-dismount':'Salida por debajo de la barra',
 'entrada-en-vuelta-atras-en-barra-back-hip-circle':'Vuelta atrás en barra',
 'pasavallas-en-barra':'Pasavallas',
 'giro-de-180-360-en-barra-bar-spin-360-spin':'Giro en barra',
 '540-spin-en-barra-fija':'Giro 540',
 'tornado-360-en-barra':'Tornado 360',
 'elevaciones-escapulares-dinamicas-en-posicion-de-pica':'Escápulas en pike',
 'transiciones-dinamicas-de-plancha-alta-a-perro-boca-abajo':'De plancha a perro boca abajo',
 'kb-sentadilla-goblet':'Sentadilla goblet',
 'sentadilla-con-salto-squat-jumps':'Sentadilla con salto',
 'salto-a-cajon-alto-box-jumps':'Salto al cajón',
 'sentadilla-cosaca-cossack-squats':'Sentadilla cosaca',
 'skater-squats-sentadilla-del-patinador':'Skater squat',
 'gato-camello':'Gato y camello',
 'superman-hold':'Superman'
};

/* ===== Escaleras propias (además de las de data/programas.js) ===== */
var LAD={
 domf:['dominadas-en-barra-baja-con-pies-apoyados',NEG,'dominadas-supinas-chin-ups',DOM,'dominadas-tempo-3-1-1','dominadas-con-pausa-arriba-y-a-mitad-de-recorrido','dominadas-arqueras-archer-pull-ups','dominadas-maquina-de-escribir-typewriter-pull-ups','dominadas-a-una-mano-asistidas-con-toalla-banda'],
 fonf:['fondos-en-banco-silla','fondos-asistidos-con-gomas','fondos-negativos-en-paralelas',FON,'fondos-en-paralelas-tempo-3-0-1','fondos-profundos-en-paralelas','fondos-giratorios-o-coreanos-korean-dips','fondos-rusos-russian-dips-en-paralelas'],
 flef:['flexiones-inclinadas-en-banco','flexiones-inclinadas-bajas-manos-a-altura-de-tobillo',FLE,'flexiones-declinadas-estandar','flexiones-diamante-en-suelo','flexiones-arqueadas-archer-push-ups','flexiones-a-una-mano-inclinadas-altura-de-rodilla','flexiones-a-una-mano-asistidas',F1M],
 fl:['tuck-front-lever','advanced-tuck-front-lever','single-leg-straddle-front-lever','front-lever-completo-full-front-lever'],
 fldin:['retracciones-escapulares-dinamicas-en-tuck-front-lever','elevaciones-dinamicas-desde-cuelgue-a-tuck-front-lever','remos-en-tuck-front-lever-en-barra','ice-cream-makers-en-tuck','remos-en-straddle-front-lever','ice-cream-makers-en-straddle','elevaciones-completas-desde-cuelgue-a-front-lever','remos-en-full-front-lever'],
 bl:['tuck-back-lever','advanced-tuck-back-lever','single-leg-straddle-back-lever','back-lever-completo'],
 bldin:['pull-overs-asistidos-en-barra-baja',SKC,'elevaciones-completas-desde-cuelgue-a-invertido-180'],
 pl:['lean-planche-inclinacion-de-plancha','tuck-planche-en-suelo-paralelas','advanced-tuck-planche','straddle-planche-en-suelo-paralelas','full-planche-en-paralelas-suelo'],
 pldin:['flexiones-pseudo-planche-inclinacion-anterior-leve','flexiones-pseudo-planche','flexiones-planche-lean-declinadas-contra-pared','flexiones-en-tuck-planche-estrictas','flexiones-en-advanced-tuck-planche','flexiones-en-straddle-planche'],
 ban:[LAT,'bandera-humana-tuck-tuck-human-flag','bandera-humana-completa-human-flag'],
 bandin:['limpiaparabrisas-colgado-con-rodillas-flexionadas','limpiaparabrisas-colgado-en-barra-windshield-wipers','elevaciones-dinamicas-a-bandera-humana-en-tuck','elevaciones-dinamicas-a-bandera-humana-en-straddle'],
 ls:[SUP,LSI,'tuck-v-sit-en-paralelas','v-sit-en-paralelas','v-sit-alto-manna-progresiones'],
 lsdin:['elevacion-de-rodillas-en-paralelas-colgado','elevaciones-de-piernas-rectas-en-paralelas','elevaciones-dinamicas-a-l-sit-en-paralelas','pulsos-dinamicos-de-cadera-en-l-sit-en-paralelas','elevaciones-en-v-en-paralelas-v-sit-raises'],
 oap:['dominadas-arqueras-archer-pull-ups','dominadas-a-una-mano-asistidas-con-toalla-banda','dominadas-a-una-mano-en-toalla',OAP],
 expl:['dominadas-al-pecho-chest-to-bar','dominadas-explosivas-al-esternon','dominadas-explosivas-a-la-cintura','dominadas-explosivas-al-abdomen-waist-to-bar'],
 recta:[FON,'fondos-en-barra-recta','fondos-en-barra-recta-con-pausa-abajo','fondos-explosivos-en-barra-recta-con-toque-de-pecho'],
 pica:[PIK,'flexiones-en-v-con-pies-elevados','flexiones-en-pica-con-pies-elevados-altura-cadera','flexiones-de-pino-excentricas-en-pared',HPI,'flexiones-en-pino-contra-pared-chest-to-wall-hspu','flexiones-en-pino-contra-pared-en-deficit-leve','flexiones-en-pino-contra-pared-en-deficit-profundo'],
 press:['elevaciones-escapulares-en-handstand','descensos-controlados-de-pino-a-pica-wall-press-negatives','subida-a-pino-por-fuerza-con-rodillas-agrupadas-tuck-press','press-a-pino-con-brazos-flexionados',CUM],
 pis:[BUL,'sentadilla-asistida-a-una-pierna','sentadilla-pistol-excentrica-bajada-4-segundos',PIS,'sentadilla-pistol-con-pausa-de-2-segundos-abajo','sentadilla-pistola-con-lastre-5kg-a-15kg'],
 shr:['zancadas-estaticas-split-squats','sentadilla-shrimp-asistida-sujetando-soporte','sentadilla-shrimp-sentadilla-camaron-nivel-1-2','sentadilla-shrimp-estricta-sujetando-pie','sentadilla-shrimp-avanzada-agarrando-ambos-pies-atras'],
 nor:[PUE,RDL,'curl-femoral-nordico-asistido-con-banda','curl-nordico-asistido-excentrico-nordic-hamstring-curl','curl-femoral-nordico-con-pausa-a-45',NOR],
 dfl:['elevacion-de-piernas-en-suelo-lying-leg-raises','limpiaparabrisas-en-suelo','dragon-flag-negativo-bajada-controlada',DRA,'elevaciones-de-dragon-flag-estrictas'],
 colg:['elevaciones-alternas-de-rodillas-colgado','elevaciones-de-rodillas-colgado-agarre-neutro',EPC,T2B,'toes-to-bar-estrictos-con-excentrica-de-3-segundos'],
 rued:['hollow-body-rock-bamboleo-en-hollow','rueda-abdominal-asistida-con-rodillas','rueda-abdominal-desde-rodillas-completa','extensiones-rueda-abdominal-de-rodillas-con-pausa','rueda-abdominal-de-pie-completa-standing-ab-wheel'],
 anf:['flexiones-en-anillas',"fondos-en-anillas",'fondos-en-anillas-con-rotacion-externa-al-final','fondos-bulgaros-en-anillas'],
 ant:['remo-australiano-en-anillas','remo-en-anillas-con-pies-elevados','dominadas-en-anillas-neutras-giratorias','dominadas-con-agarre-falso-false-grip-pull-ups'],
 f1m:['flexiones-diamante-en-suelo','flexiones-arqueadas-archer-push-ups','flexiones-a-una-mano-inclinadas-altura-de-cadera','flexiones-a-una-mano-inclinadas-altura-de-rodilla','flexiones-a-una-mano-asistidas',F1M],
 barr:[SWI,PUL,'salida-de-barra-por-balanceo-underbar-dismount','entrada-en-vuelta-atras-en-barra-back-hip-circle','pasavallas-en-barra'],
 giro:[GIR,'540-spin-en-barra-fija'],
 sent:[SEN,'sentadillas-profundas','sentadilla-tempo-3-1-1',BUL]
};

/* ===== Fuentes: lo que se ha podido contrastar ===== */
var FU={
 vl25:{t:'Sánchez-Moreno, 2020',u:'https://www.semanticscholar.org/paper/Effects-of-Velocity-Loss-During-Body-Mass-Pull-up-S%C3%A1nchez-Moreno-Cornejo-Daza/9f10d755aba7aaae4718c5c18ed78936d5e6ca06',x:'Cortar cada serie de dominadas hacia la mitad de lo que puedes dio más fuerza y más repeticiones que apurarla casi al fallo.'},
 dom17:{t:'Ensayo de dominadas, 2017',u:'https://www.researchgate.net/publication/318099148_Effects_Of_Different_Pull_Up_Training_Strategies_On_Pull_Up_Scores_3671_Board_118_June_3_9',x:'Con tres métodos distintos, la media pasó de 9 a 15 dominadas en 12 semanas. De ahí salen las metas de estos programas.'},
 acsm:{t:'ACSM, 2026',u:'https://acsm.org/resistance-training-guidelines-update-2026/',x:'Dos días por músculo y unas 10 series semanales bastan para ganar músculo; llegar al fallo no da ventaja clara. Con peso corporal también funciona.'},
 acsmf:{t:'ACSM, 2026',u:'https://acsm.org/resistance-training-guidelines-update-2026/',x:'La fuerza pide cargas del 80 % del máximo y 2 o 3 series por ejercicio.'},
 pell:{t:'Pelland, 2025',u:'https://www.semanticscholar.org/paper/The-Resistance-Training-Dose-Response:-Exploring-of-Pelland-Remmert/09fe56f89e54a93dc0ab4260976825479282d973',x:'En fuerza, repetir el levantamiento más días por semana ayuda; amontonar series rinde cada vez menos.'},
 robi:{t:'Robinson, 2024',u:'https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/',x:'Acercarse al fallo ayuda al músculo, pero apenas cambia la fuerza que ganas.'},
 plot:{t:'Plotkin, 2022',u:'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9528903/',x:'Subir repeticiones funcionó casi igual que subir kilos durante 8 semanas.'},
 kota:{t:'Kotarsky, 2018',u:'https://pubmed.ncbi.nlm.nih.gov/29466268/',x:'Pasar a flexiones cada vez más difíciles mejoró la fuerza igual que hacer press de banca.'},
 comp:{t:'Atletas de streetlifting, 2024',u:'https://www.mdpi.com/2076-3417/14/16/7172',x:'Marcas reales de 79 atletas en competición: el nivel depende del sexo y del peso corporal.'},
 anil:{t:'Fuerza en anillas, 2021',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8226549',x:'En gimnastas de élite, la fuerza en el gesto específico predice cuánto se aguanta el estático.'},
 exce:{t:'Gimnastas de élite, 2019',u:'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6888498/',x:'Cuatro semanas de bajadas lentas en series cortas mejoraron los aguantes en anillas.'},
 tend:{t:'Revisión sobre tendón, 2017',u:'https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2017.00987/xml',x:'El tendón responde a cargas altas y cortas mantenidas durante al menos 12 semanas.'},
 mune:{t:'Equilibrio en el pino, 2017',u:'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5541526/',x:'Más del 75 % del equilibrio en el pino se corrige con las muñecas.'},
 pino:{t:'Aprender el pino',u:'https://journals.uni-lj.si/sgj/article/download/12275/10979/38040',x:'Explicar cómo frenar con las manos alargó el pino de los principiantes en tres semanas.'},
 esti:{t:'Metaanálisis de estiramiento, 2024',u:'https://pubmed.ncbi.nlm.nih.gov/39614059/',x:'Unos 10 minutos semanales por zona ya dan toda la mejora; más tiempo no añadió nada.'},
 lesi:{t:'Lesiones en street workout, 2021',u:'https://journals.sagepub.com/doi/full/10.1177/2325967121990926',x:'El 62 % de los practicantes encuestados se lesionó en un año, y la mayoría lo achacó a entrenar de más. El freno es parte del plan.'},
 desc:{t:'Coleman, 2024',u:'https://peerj.com/articles/16777/',x:'Parar del todo una semana recortó la fuerza: por eso tu descarga baja las series, no la calidad.'},
 fren:{t:'Lesiones en street workout, 2021',u:'https://journals.sagepub.com/doi/full/10.1177/2325967121990926',x:'El freestyle fue lo que más gente hacía justo antes de lesionarse: por eso aquí hay requisitos que no se saltan.'},
 giro:{t:'Part Time Athlete',u:'https://parttimeathlete.com/en/freestyle/3-intermediaire/17-swing-360.html',x:'Para el primer 360: 10 dominadas, 10 toes to bar, el giro en el suelo y colchoneta debajo y detrás.'},
 cup:{t:'Calisthenics Cup',u:'https://calisthenics-cup.com/apply/endurance',x:'La rutina de clasificación suma 301 repeticiones en hombres y 209 en mujeres.'},
 lor:{t:'League of Reps',u:'https://final-rep.com/?p=7871',x:'En la liga cuenta cada repetición válida: por eso aquí solo suman las limpias.'},
 fl:{t:'Guía de Streetliftings',u:'https://www.streetliftings.com/front-lever/',x:'Los entrenadores calculan de 1 a 3 meses para el tuck y de 1 a 2 años para el completo. Aquí se avanza por variantes.'}
};

/* ===== Rutinas contrarreloj: [ejercicio, repeticiones, lastre] por estaciones ===== */
var RUTINAS=[
 {id:'base',n:'Circuito base',niv:1,x:'Tres vueltas para coger ritmo.',e:[[REM,8],[FLE,10],[SEN,15],[REM,8],[FLE,10],[SEN,15],[REM,8],[FLE,10],[SEN,15]]},
 {id:'parque',n:'Vuelta al parque',niv:2,x:'El circuito de siempre: tirón, empuje, pierna.',e:[[DOM,5],[FON,8],[FLE,12],[SEN,20],[DOM,5],[FON,8],[FLE,12],[SEN,20],[DOM,5],[FON,8],[FLE,12],[SEN,20]]},
 {id:'escalera',n:'Escalera 10 a 1',niv:3,x:'10 dominadas y 10 fondos, luego 9 y 9… hasta 1.',e:(function(){var o=[];for(var i=10;i>0;i--){o.push([DOM,i]);o.push([FON,i]);}return o;})()},
 {id:'cien',n:'Las 100 limpias',niv:3,x:'25 dominadas, 25 fondos, 25 flexiones y 25 sentadillas con salto. Parte las series como quieras.',e:[[DOM,25],[FON,25],[FLE,25],[SAL,25]]},
 {id:'mon-f',n:'Bar Monkey femenina',niv:4,x:'Rutina de campeonato, según el reglamento del WSWCF.',f:'https://www.barmonkeycalisthenics.com/power-and-strength',e:[[DOM,10],[FON,25],[FLE,25],[T2B,15],['kb-sentadilla-goblet',30]]},
 {id:'mon-m',n:'Bar Monkey masculina',niv:5,x:'Rutina de campeonato, según el reglamento del WSWCF.',f:'https://www.barmonkeycalisthenics.com/power-and-strength',e:[[MUE,10],[FON,25],[DOM,15],[FLE,25],[T2B,15],['kb-sentadilla-goblet',30]]},
 {id:'cup-f',n:'Calisthenics Cup femenina',niv:5,x:'209 repeticiones. Las tres primeras estaciones, sin soltar.',f:'https://calisthenics-cup.com/apply/endurance',e:[[MUE,1],[FON,10],[DOM,10],[FLE,10],[DOM,5],[SEN,10],[FLE,10],[SEN,10],[FLE,10],[MUE,3],[DOM,10],[FON,10],[MUE,2],[DOM,7],[FLE,20],[MUE,1],[DOM,4],[SEN,30],[FON,10,10],[FLE,8],[DOM,5],[SEN,20],[MUE,3]]},
 {id:'cup-m',n:'Calisthenics Cup masculina',niv:6,x:'301 repeticiones. Las tres primeras estaciones, sin soltar.',f:'https://calisthenics-cup.com/apply/endurance',e:[[MUE,5],[FON,10],[DOM,20],[FLE,20],[DOM,10],[SEN,15],[FLE,10],[SEN,15],[FLE,10],[SEN,15],[FLE,10],[MUE,3,10],[DOM,15],[FON,20],[MUE,2,10],[DOM,10],[SEN,20],[MUE,1,10],[DOM,5],[FLE,20],[FON,15,20],[FLE,15],[DOM,15,10],[SEN,15],[MUE,5]]}
];

/* Medias en competición, en % del peso corporal (estudio de 2024): [peso máximo de la categoría, dominada, fondo, sentadilla, muscle-up] */
var REF={h:[[66,105,146,238,33],[74,103,150,226,39],[83,88,131,211,27],[93,81,120,222,25],[999,80,125,222,24]],m:[[57,48,72,197,0],[63,43,70,178,0],[999,43,64,172,0]]};

/* Calentamiento: movimientos de 30 a 40 s según lo que toca */
var CAL={
 todo:[['jumping-jacks',40],['gato-camello',30]],
 tiron:[['dislocaciones-de-hombro-con-palo',30],[ESC,30],[COL,20],['remo-australiano-con-barra-alta',30]],
 empuje:[[MUN,30],[FES,30],['dislocaciones-de-hombro-con-palo',30],['flexiones-inclinadas-altas-manos-a-altura-de-cadera',30]],
 pierna:[[PRO,30],['estiramiento-flexor-de-cadera',40],[SEN,30],['elevacion-de-talones-bilateral-en-suelo-gemelos',30]],
 mano:[[MUN,40],['flexiones-de-muneca-palmar-rodillas',30],['elevaciones-escapulares-dinamicas-en-posicion-de-pica',30],['transiciones-dinamicas-de-plancha-alta-a-perro-boca-abajo',30]],
 core:[['gato-camello',30],[PLA,30],[LAT,30]]
};

/* ===== Plantillas de sesión que comparten varios programas ===== */
function pier(n){return ['acc',['squat','lunge'],{n:n||3,r:[8,12],d:90}];}
function cade(n){return ['acc',['ham','glute'],{n:n||3,r:[6,12],d:90}];}
function gem(){return ['acc',['calf'],{n:2,r:[12,20],d:45}];}
function core(k){return ['acc',k||['abhang','abext'],{n:3,r:[8,15],d:60}];}
function remo(n){return ['acc',['row','rpull'],{n:n||3,r:[8,12],d:75}];}
/* Resistencia de un básico: volumen, fuerza sin lastre, densidad y series largas */
function resis(sl,lad,op){op=op||{};var A=op.a||[],B=op.b||[],C=op.c||[],D=op.d||[];return {
 A:['Volumen',[['vol',sl,{p:.5,n:op.n||6,d:op.dv||90}]].concat(A)],
 B:['Fuerza sin lastre',[['fue',lad,{n:op.nf||4,r:op.rf||[4,6],d:150,rol:'p'}]].concat(B)],
 C:['Densidad',[['den',sl,{p:.33,m:op.m||10}]].concat(C)],
 D:['Series largas',[['lar',sl,{p:.75,n:3,d:op.dl||180}]].concat(D)]};}

/* ===== Programas ===== */
var P=[];
function pon(id,mo,n,o){o.id=id;o.mo=mo;o.n=n;P.push(o);}

/* ---- Salud y músculo ---- */
pon('base-cero','base','Desde cero',{sem:8,bl:[['Aprender',4],['Construir',4]],pos:[1,0],l:'Los cuatro movimientos que lo sostienen todo, bien hechos.',para:'Para empezar o si llevas años sin entrenar.',
 entra:[],sale:[[FLE,5],[REM,8],[COL,20]],foco:FLE,f:['acsm','kota','lesi'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Empuje y pierna',[['acc',['push'],{n:3,r:[6,12],d:75,rol:'p'}],['acc',['squat'],{n:3,r:[8,15],d:75,rol:'p'}],['dob',PUE,{n:3,r:[10,20],d:60}],['agu',PLA,{n:3,s:20,d:45}]]],
 B:['Tirón y core',[['acc',['row'],{n:4,r:[6,12],d:75,rol:'p'}],['agu',COL,{n:3,s:10,d:60}],['acc',['lunge'],{n:3,r:[8,12],d:75}],['acc',['abfloor'],{n:3,r:[8,15],d:45}]]],
 C:['Todo el cuerpo',[['acc',['push'],{n:3,r:[6,12],d:75,rol:'p'}],['acc',['row'],{n:3,r:[6,12],d:75,rol:'p'}],['acc',['squat'],{n:2,r:[10,15],d:75}],['agu',HOL,{n:3,s:10,d:45}],['mov',[PRO,MUN],{n:1,s:40}]]]}});
pon('base-cuerpo','base','Cuerpo completo',{sem:12,bl:[['Base',4],['Carga',4],['Intensidad',4]],rep:1,pos:[2,0],l:'Todo el cuerpo, de dos a cuatro días, subiendo de variante cuando toca.',para:'Para la mayoría: fuerza y músculo sin complicarse.',
 entra:[[FLE,5],[REM,8]],sale:[[FLE,15],[REM,12],[BUL,10]],foco:FLE,f:['acsm','plot','kota'],dias:{2:'AB',3:'ABC',4:'ABCD'},ses:{
 A:['Tirón y pierna',[['fue','domf',{n:4,r:[4,8],d:120,rol:'p'}],['acc',['push','dips'],{n:3,r:[8,12],d:90}],pier(),core(['abext'])]],
 B:['Empuje y cadera',[['acc',['dips','push'],{n:4,r:[6,10],d:120,rol:'p'}],remo(),cade(),['acc',['lateral'],{n:2,r:[8,12],d:45}]]],
 C:['Hombro y volumen',[['acc',['vpush'],{n:4,r:[6,10],d:120,rol:'p'}],['acc',['pull'],{n:3,r:[6,10],d:90}],['acc',['lunge'],{n:3,r:[8,12],d:75}],['acc',['curl'],{n:2,r:[8,12],d:60}]]],
 D:['Espalda, pecho y core',[remo(4),['acc',['push'],{n:3,r:[10,20],d:75}],['acc',['squat'],{n:3,r:[12,20],d:75}],core(['abhang','abfloor'])]]}});
pon('base-musculo','base','Músculo',{sem:12,bl:[['Volumen',4],['Más series',4],['Intensidad',4]],rep:1,pos:[3,-.55],l:'De 10 a 16 series por músculo, cerca del fallo y con todo repartido.',para:'Si ya tienes base y quieres verte más grande.',
 entra:[[FLE,15],[DOM,5]],sale:[[FLE,30],[DOM,10],[FON,15]],foco:DOM,f:['acsm','robi','pell'],dias:{3:'ABC',4:'ABCD',5:'ABCDE'},ses:{
 A:['Espalda y pecho',[['acc',['pull','rpull'],{n:4,r:[6,10],d:120,rol:'p'}],['acc',['dips','rdip'],{n:4,r:[8,12],d:90,rol:'p'}],remo(),['acc',['curl'],{n:3,r:[8,12],d:60}],['acc',['tri'],{n:3,r:[8,15],d:60}]]],
 B:['Pierna',[['acc',['squat'],{n:4,r:[8,12],d:120,rol:'p'}],['acc',['ham'],{n:4,r:[5,10],d:120,rol:'p'}],['acc',['lunge'],{n:3,r:[10,15],d:75}],gem(),core(['abhang'])]],
 C:['Hombro y brazos',[['acc',['vpush'],{n:4,r:[6,10],d:120,rol:'p'}],['acc',['pull'],{n:3,r:[8,12],d:90}],['acc',['push','rpush'],{n:3,r:[10,15],d:75}],['acc',['scap'],{n:3,r:[10,15],d:60}],['acc',['curl'],{n:2,r:[10,15],d:60}],['acc',['tri'],{n:2,r:[10,15],d:60}]]],
 D:['Glúteo, cuádriceps y core',[['acc',['lunge'],{n:4,r:[8,12],d:90,rol:'p'}],['acc',['glute'],{n:4,r:[10,15],d:75}],['acc',['squat'],{n:3,r:[12,20],d:75}],core(['abext']),['acc',['lateral'],{n:2,r:[8,15],d:45}]]],
 E:['Torso de volumen',[remo(4),['acc',['push'],{n:4,r:[12,20],d:75}],['acc',['pull'],{n:3,r:[8,12],d:90}],['acc',['curl'],{n:2,r:[10,15],d:45}],['acc',['tri'],{n:2,r:[10,15],d:45}]]]}});
pon('base-20','base','En 20 minutos',{sem:8,bl:[['Ritmo',4],['Densidad',4]],rep:1,min:20,pos:[2,-1],l:'Por parejas y sin pausas largas. Entras, entrenas y te vas.',para:'Si nunca encuentras una hora libre.',
 entra:[],sale:[[FLE,20],[SEN,40],[HOL,40]],foco:FLE,f:['acsm','plot'],dias:{3:'ABC',4:'ABCA',5:'ABCAB'},ses:{
 A:['Pareja de torso y pierna',[['acc',['push'],{n:3,r:[8,15],d:15,ss:'a',rol:'p'}],['acc',['row'],{n:3,r:[8,12],d:45,ss:'a',rol:'p'}],['acc',['squat'],{n:3,r:[10,20],d:15,ss:'b'}],['acc',['abfloor'],{n:3,r:[10,15],d:45,ss:'b'}]]],
 B:['Hombro, tirón y zancada',[['acc',['vpush'],{n:3,r:[6,12],d:15,ss:'a',rol:'p'}],['acc',['pull','row'],{n:3,r:[5,10],d:60,ss:'a',rol:'p'}],['acc',['lunge'],{n:3,r:[8,12],d:15,ss:'b'}],['agu',PLA,{n:3,s:25,d:45,ss:'b'}]]],
 C:['Minuto a minuto',[['den',FLE,{p:.33,m:8}],['den',SEN,{p:.33,m:6}],['agu',HOL,{n:3,s:15,d:30}]]]}});
pon('base-vuelta','base','Volver tras un parón',{sem:4,bl:[['Reentrada',4]],pos:[1,.9],l:'Cuatro semanas para recuperar lo que tenías sin lesionarte.',para:'Si vienes de un parón, un resfriado o unas vacaciones largas.',
 entra:[],sale:[[FLE,10],[REM,10]],foco:FLE,f:['lesi','desc'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Empuje suave',[['vol',FLE,{p:.45,n:4,d:75}],remo(),pier(2),['agu',HOL,{n:2,s:15,d:45}]]],
 B:['Tirón suave',[['vol',REM,{p:.5,n:4,d:75}],['acc',['vpush','push'],{n:3,r:[6,10],d:75}],cade(2),['agu',COL,{n:3,s:15,d:60}]]],
 C:['Todo el cuerpo',[['acc',['pull'],{n:3,r:[4,8],d:90,rol:'p'}],['acc',['push'],{n:3,r:[8,12],d:75}],['acc',['lunge'],{n:2,r:[8,12],d:75}],['mov',[PRO,'estiramiento-de-pectoral-en-pared'],{n:1,s:45}]]]}});
pon('base-pierna','base','Pierna: el camino a la pistol',{sem:12,bl:[['Una pierna',4],['Bajadas',4],['Pistol',4]],pos:[3,.15],l:'De la búlgara a la sentadilla a una pierna, con rodillas que aguantan.',para:'Para equilibrar años de barra o como segundo programa.',
 entra:[[SEN,20]],sale:[[PIS,5]],foco:PIS,f:['acsm','plot','tend'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Una pierna',[['fue','pis',{n:4,r:[3,8],d:120,rol:'p'}],['acc',['lunge'],{n:3,r:[8,12],d:75}],['dob','elevacion-de-talones-unilateral-en-suelo',{n:3,r:[10,20],d:45}],['agu',PRO,{n:2,s:30,d:30}]]],
 B:['Isquio y glúteo',[['fue','nor',{n:4,r:[4,10],d:120,rol:'p'}],['dob',BUL,{n:3,r:[8,15],d:90}],['dob',HIP,{n:3,r:[8,12],d:75}],core(['abext'])]],
 C:['Salto y equilibrio',[['dob',SAL,{n:4,r:[6,10],d:75,rol:'p'}],['fue','shr',{n:3,r:[4,8],d:120}],['dob','sentadilla-cosaca-cossack-squats',{n:3,r:[6,10],d:60}],['acc',['lateral'],{n:2,r:[8,12],d:45}]]]}});
pon('base-nordico','base','Isquios de hierro: el nórdico',{sem:10,bl:[['Preparar',5],['Bajar y subir',5]],rep:1,vu:2,pos:[4,.35],l:'El ejercicio que blinda los isquios de quien corre o juega al fútbol.',para:'Si corres, juegas o quieres piernas completas.',
 entra:[[PUE,20],[BUL,8]],sale:[[NOR,3]],foco:NOR,f:['tend','acsm'],dias:{2:'AB'},ses:{
 A:['Nórdico pesado',[['fue','nor',{n:5,r:[3,6],d:150,rol:'p'}],['acc',['squat'],{n:3,r:[8,12],d:90}],core(['abext']),gem()]],
 B:['Nórdico y cadera',[['fue','nor',{n:4,r:[4,8],d:120,rol:'p'}],['dob',RDL,{n:3,r:[8,12],d:75}],['dob',HIP,{n:3,r:[8,12],d:75}],['acc',['lateral'],{n:2,r:[8,12],d:45}]]]}});
pon('base-core','base','Core de acero',{sem:8,bl:[['Control',4],['Fuerza',4]],rep:1,pos:[3,.75],l:'Un abdomen que aguanta palancas, no solo abdominales.',para:'Como segundo programa, o antes de los estáticos.',
 entra:[[PLA,30]],sale:[[HOL,60],[EPC,12]],foco:HOL,f:['acsm','plot'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Resistir la extensión',[['agu',HOL,{n:4,s:20,d:60,rol:'p'}],['fue','rued',{n:3,r:[5,12],d:90}],['agu',LAT,{n:3,s:25,d:30}]]],
 B:['Compresión y barra',[['fue','colg',{n:4,r:[6,12],d:90,rol:'p'}],['agu',CMP,{n:4,s:10,d:45}],['agu','superman-hold',{n:2,s:30,d:30}]]],
 C:['Giro y línea',[['acc',['lateral'],{n:3,r:[8,12],d:60,rol:'p'}],['fue','dfl',{n:3,r:[5,10],d:90}],['agu',HOL,{n:3,s:20,d:45}]]]}});
pon('base-blindaje','base','Codos, hombros y muñecas a prueba',{sem:8,bl:[['Aguantar',4],['Cargar',4]],rep:1,pos:[2,1],l:'Aguantes y escápulas para que los tendones no frenen a los músculos.',para:'Antes de lastre, estáticos o pino. No sustituye a un fisio.',
 entra:[],sale:[[COL,60],[SUP,45]],foco:COL,f:['tend','lesi'],dias:{2:'AB',3:'ABA'},ses:{
 A:['Codo y agarre',[['agu',ISO,{n:5,s:8,d:90,rol:'p'}],['dob',ESC,{n:3,r:[8,15],d:60}],['agu',COL,{n:3,s:20,d:60}],['dob','flexiones-de-muneca-palmar-rodillas',{n:3,r:[10,20],d:45}],['dob','flexiones-de-muneca-dorsal-rodillas',{n:3,r:[8,15],d:45}]]],
 B:['Hombro y muñeca',[['agu',SUP,{n:5,s:15,d:75,rol:'p'}],['dob',FES,{n:3,r:[10,20],d:45}],['dob','deslizamientos-escapulares-en-pared-wall-slides-dinamicos',{n:3,r:[10,15],d:45}],remo(),['mov',[MUN],{n:2,s:40}]]]}});
pon('mov-diaria','base','Movilidad en 10 minutos',{sem:6,bl:[['Abrir',6]],rep:1,min:10,pos:[2,.5],l:'Muñeca, hombro, cadera y columna. Todos los días un poco.',para:'Para cualquiera, cualquier día, también en descanso.',
 entra:[],sale:[[PRO,90],[COL,45]],foco:PRO,f:['esti'],dias:{3:'ABC',4:'ABCA',5:'ABCAB',6:'ABCABC'},ses:{
 A:['Muñeca y hombro',[['mov',[MUN,'dislocaciones-de-hombro-con-palo','estiramiento-de-hombros-en-barra-baja','estiramiento-de-pectoral-en-pared'],{n:2,s:40,rol:'p'}]]],
 B:['Cadera e isquio',[['mov',[PRO,'estiramiento-flexor-de-cadera',PIC,PAN],{n:2,s:45,rol:'p'}]]],
 C:['Columna y cuelgue',[['mov',['gato-camello',COL,PSU,PRO],{n:2,s:30,rol:'p'}]]]}});
pon('mov-pancake','base','Pancake y compresión',{sem:10,bl:[['Abrir',5],['Fuerza en el rango',5]],pos:[4,.9],l:'La flexibilidad que piden el V-sit, el press y la plancha abierta.',para:'Como segundo programa si buscas press o V-sit.',
 entra:[[PRO,45]],sale:[[PAN,60],[CMP,30]],foco:PAN,f:['esti'],dias:{3:'ABA',4:'ABAB'},ses:{
 A:['Apertura',[['mov',[PAN,PIC],{n:3,s:60,rol:'p'}],['agu',CMP,{n:4,s:8,d:45}],['dob','sentadilla-cosaca-cossack-squats',{n:3,r:[6,10],d:45}]]],
 B:['Compresión activa',[['dob','compresion-pike-activa',{n:4,r:[6,12],d:60,rol:'p'}],['mov',[PIC,PAN],{n:2,s:60}],['acc',['abhang'],{n:3,r:[8,12],d:60}]]]}});
pon('mov-puente','base','Puente y hombros abiertos',{sem:10,bl:[['Preparar',5],['Puente',5]],pos:[4,-.9],l:'Hombros y columna que dejan de tirar en el pino.',para:'Si no llegas a estirar los brazos por encima de la cabeza.',
 entra:[[COL,20]],sale:[[WHE,20]],foco:WHE,f:['esti'],dias:{3:'ABA'},ses:{
 A:['Hombro',[['mov',['estiramiento-de-hombros-en-barra-baja','dislocaciones-de-hombro-con-palo','apertura-toracica-en-banco'],{n:2,s:45,rol:'p'}],['agu',PSU,{n:4,s:12,d:45}]]],
 B:['Columna y glúteo',[['agu',PSU,{n:4,s:15,d:60,rol:'p'}],['dob',HIP,{n:3,r:[8,12],d:60}],['mov',['gato-camello','estiramiento-flexor-de-cadera'],{n:2,s:45}]]]}});

/* ---- Resistencia ---- */
pon('res-primera','resis','Primera dominada',{sem:12,bl:[['Colgarse',4],['Frenar la bajada',4],['Subir',4]],pos:[1,0],mat:['Barra'],l:'De cero a tres dominadas limpias.',para:'Si todavía no te sale ninguna.',
 entra:[[REM,8],[COL,20]],sale:[[DOM,3]],foco:DOM,f:['dom17','kota'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Bajadas lentas',[['rec',DOM,{n:3,d:120,b:[2],ne:1,fr:[1,2,3],fa:['Una dominada entera, con toda la calma','Dos seguidas, sin prisa','Tres seguidas']}],['dob',NEG,{n:5,r:[2,5],d:120,rol:'p'}],['acc',['row'],{n:3,r:[8,12],d:75}],['acc',['push'],{n:3,r:[8,15],d:75}],core(['abfloor'])]],
 B:['Con ayuda',[['dob',BAN,{n:4,r:[4,8],d:120,rol:'p'}],['agu',ISO,{n:4,s:5,d:90}],pier(),['agu',COL,{n:3,s:20,d:60}]]],
 C:['Remo y escápula',[['acc',['row'],{n:4,r:[6,12],d:90,rol:'p'}],['dob',ESC,{n:3,r:[8,12],d:60}],['acc',['curl'],{n:3,r:[8,12],d:60}],cade()]]}});
pon('res-3-8','resis','De 3 a 8 dominadas',{sem:10,bl:[['Volumen',5],['Series largas',5]],pos:[2,-.3],mat:['Barra'],l:'Muchas series cortas hasta que ocho te parezcan pocas.',para:'Si te salen algunas pero te quedas en tres o cuatro.',
 entra:[[DOM,3]],sale:[[DOM,8]],foco:DOM,f:['vl25','dom17'],dias:{2:'AB',3:'ABD'},ses:resis(DOM,'domf',{n:6,rf:[3,5],a:[['acc',['dips','push'],{n:3,r:[8,12],d:90}],pier(),core()],b:[remo(),cade(),['acc',['curl'],{n:2,r:[8,12],d:60}]],c:[pier()],d:[['dob',NEG,{n:3,r:[3,5],d:90}],['acc',['vpush'],{n:3,r:[6,10],d:90}],['acc',['lunge'],{n:3,r:[8,12],d:75}]]})});
pon('res-8-15','resis','De 8 a 15 dominadas',{sem:12,bl:[['Volumen',4],['Densidad',4],['Series largas',4]],pos:[3,-.25],mat:['Barra'],l:'El salto que separa a quien las hace de quien las domina.',para:'Si haces ocho o más y te has estancado.',
 entra:[[DOM,8]],sale:[[DOM,15]],foco:DOM,f:['vl25','dom17','lor'],dias:{2:'AC',3:['ABC','ABC','ABD'],4:'ABCD'},ses:resis(DOM,'domf',{n:7,rf:[4,6],m:10,a:[['vol',FON,{p:.5,n:4,d:75,s:1}],pier(),core()],b:[remo(),cade(),['acc',['curl'],{n:2,r:[8,12],d:60}]],c:[['acc',['push','dips'],{n:3,r:[10,15],d:75}],['acc',['lunge'],{n:3,r:[8,12],d:75}],core(['abext'])],d:[['lar',FON,{p:.7,n:3,d:120,s:1}],gem(),['acc',['lateral'],{n:2,r:[8,12],d:45}]]})});
pon('res-15-30','resis','De 15 a 30 dominadas',{sem:12,bl:[['Volumen',4],['Densidad',4],['Series largas',4]],rep:1,pos:[4,-.35],mat:['Barra'],l:'Terreno de élite: de 3 a 5 más en cada bloque, sin un gramo encima.',para:'Si pasas de 15 y quieres saber dónde está tu techo.',
 entra:[[DOM,15]],sale:[[DOM,30]],foco:DOM,f:['vl25','lor'],dias:{3:['ABC','ABC','ABD'],4:'ABCD',5:'ABCDC'},ses:resis(DOM,'domf',{n:8,rf:[4,6],nf:5,m:12,dl:240,a:[['vol',FON,{p:.5,n:5,d:75,s:1}],pier(),core()],b:[remo(4),cade(),['acc',['curl'],{n:2,r:[8,12],d:60}]],c:[['den',FLE,{p:.33,m:8,s:1}],['acc',['lunge'],{n:3,r:[8,12],d:75}]],d:[['vol',DOM,{p:.4,n:4,d:60,s:1}],['lar',FON,{p:.75,n:2,d:180,s:1}],core(['abext'])]})});
pon('res-primer-fondo','resis','Primer fondo',{sem:8,bl:[['Apoyo',4],['Bajar y subir',4]],pos:[1,.95],mat:['Paralelas'],l:'Hombros que aguantan y codos que empujan.',para:'Si te bloqueas arriba pero no puedes bajar y subir.',
 entra:[[FLE,12]],sale:[[FON,5]],foco:FON,f:['kota','tend'],dias:{2:'AB',3:'ABA'},ses:{
 A:['Bajadas',[['rec',FON,{n:3,d:120,b:[1],ne:1,fr:[1,2,3],fa:['Un fondo entero, con toda la calma','Dos seguidos, sin prisa','Tres seguidos']}],['dob','fondos-negativos-en-paralelas',{n:5,r:[2,5],d:120,rol:'p'}],['agu',SUP,{n:3,s:15,d:60}],remo(),pier()]],
 B:['Con ayuda',[['dob','fondos-asistidos-con-gomas',{n:4,r:[4,8],d:120,rol:'p'}],['acc',['push'],{n:3,r:[8,15],d:75}],['acc',['pull'],{n:3,r:[5,8],d:90}],core()]]}});
pon('res-fondos-5-20','resis','Fondos: de 5 a 20',{sem:10,bl:[['Volumen',5],['Series largas',5]],rep:1,pos:[2,.55],mat:['Paralelas'],l:'Volumen de empuje con los hombros en su sitio.',para:'Si ya te salen cinco y quieres llegar a veinte.',
 entra:[[FON,5]],sale:[[FON,20]],foco:FON,f:['vl25','plot'],dias:{2:'AB',3:'ABD'},ses:resis(FON,'fonf',{n:6,rf:[4,8],a:[['acc',['pull'],{n:3,r:[5,10],d:90}],pier(),core()],b:[remo(),['acc',['vpush'],{n:3,r:[6,10],d:90}],cade()],c:[pier()],d:[['acc',['row'],{n:3,r:[8,12],d:75}],['acc',['push'],{n:3,r:[10,20],d:60}],['acc',['lunge'],{n:3,r:[8,12],d:75}]]})});
pon('res-fondos-20-50','resis','Fondos: de 20 a 50',{sem:12,bl:[['Volumen',4],['Densidad',4],['Series largas',4]],rep:1,pos:[3,.45],mat:['Paralelas'],l:'Tríceps que no se apagan en la segunda mitad.',para:'Para sets & reps, oposiciones o por orgullo.',
 entra:[[FON,20]],sale:[[FON,50]],foco:FON,f:['vl25','lor'],dias:{3:['ABC','ABC','ABD'],4:'ABCD'},ses:resis(FON,'fonf',{n:7,rf:[5,8],m:12,a:[['vol',DOM,{p:.5,n:5,d:90,s:1}],pier(),core()],b:[remo(4),['acc',['vpush'],{n:3,r:[6,10],d:90}],cade()],c:[['den',DOM,{p:.33,m:8,s:1}],['acc',['lunge'],{n:3,r:[8,12],d:75}]],d:[['lar',DOM,{p:.7,n:2,d:150,s:1}],['acc',['tri'],{n:3,r:[10,15],d:60}],gem()]})});
pon('res-flex-10-40','resis','Flexiones: de 10 a 40',{sem:10,bl:[['Volumen',5],['Densidad',5]],rep:1,pos:[2,1.25],l:'Sin material y en cualquier sitio.',para:'Si solo tienes suelo o quieres el básico más útil.',
 entra:[[FLE,10]],sale:[[FLE,40]],foco:FLE,f:['vl25','kota'],dias:{3:'ABC',4:'ABCD'},ses:resis(FLE,'flef',{n:6,rf:[5,8],m:10,a:[remo(),pier(),core(['abfloor','abext'])],b:[['acc',['row','pull'],{n:3,r:[6,10],d:90}],cade(),['acc',['lateral'],{n:2,r:[8,12],d:45}]],c:[['den',SEN,{p:.33,m:6,s:1}],['agu',HOL,{n:3,s:15,d:45}]],d:[['acc',['row'],{n:3,r:[8,12],d:75}],['acc',['lunge'],{n:3,r:[8,12],d:75}],['acc',['tri'],{n:2,r:[8,15],d:60}]]})});
pon('res-flex-40-100','resis','Flexiones: de 40 a 100',{sem:12,bl:[['Volumen',4],['Densidad',4],['Series largas',4]],rep:1,pos:[3,1.05],l:'Cien seguidas. Suena a locura hasta que haces cuarenta y ocho.',para:'Si pasas de cuarenta y quieres el número redondo.',
 entra:[[FLE,40]],sale:[[FLE,100]],foco:FLE,f:['vl25','plot'],dias:{3:['ABC','ABC','ABD'],4:'ABCD'},ses:resis(FLE,'flef',{n:7,rf:[5,8],m:12,dl:240,a:[remo(4),pier(),core()],b:[['acc',['pull'],{n:4,r:[5,10],d:120}],cade()],c:[['den',SEN,{p:.33,m:8,s:1}],['acc',['row'],{n:3,r:[8,12],d:60}]],d:[['vol',FLE,{p:.4,n:4,d:60,s:1}],['acc',['pull'],{n:3,r:[5,10],d:90}],['acc',['tri'],{n:3,r:[10,15],d:60}]]})});
pon('res-circuito','resis','Circuitos: coger motor',{sem:8,bl:[['Ritmo',4],['Velocidad',4]],rep:1,pos:[2,-1],l:'Encadenar ejercicios sin ahogarte, contra tu propio fantasma.',para:'Tu primer contacto con los sets & reps.',
 entra:[[FLE,12],[REM,8]],sale:[[FLE,25],[DOM,8],[FON,12]],foco:FLE,f:['lor','vl25'],dias:{3:'ABC',4:'ABCA'},ses:{
 A:['Contrarreloj',[['rut','auto',{rol:'p'}],['acc',['ham','glute'],{n:2,r:[8,12],d:60}],['agu',COL,{n:2,s:30,d:45}]]],
 B:['Fuerza',[['fue','domf',{n:4,r:[4,6],d:120,rol:'p'}],['fue','fonf',{n:4,r:[4,8],d:120}],pier(),core()]],
 C:['Densidad',[['den',FLE,{p:.33,m:8}],['den',DOM,{p:.33,m:6,s:1}],['den',SEN,{p:.33,m:6,s:1}],['agu',HOL,{n:3,s:20,d:30}]]]}});
pon('res-mu-serie','resis','Muscle-ups en serie',{sem:10,bl:[['Volumen',5],['Densidad',5]],rep:1,vu:2,pos:[5,.35],mat:['Barra'],l:'De dos sueltos a ocho encadenados.',para:'Si ya te sale estricto y quieres repetirlo.',
 entra:[[MUE,2]],sale:[[MUE,8]],foco:MUE,f:['vl25','lor'],dias:{3:'ABC'},ses:{
 A:['Volumen',[['vol',MUE,{p:.5,n:7,d:120}],['fue','recta',{n:3,r:[6,10],d:90}],pier(),core(['abhang'])]],
 B:['Tirón explosivo',[['fue','expl',{n:5,r:[3,5],d:150,rol:'p'}],['lar',FON,{p:.7,n:3,d:120,s:1}],remo(),cade()]],
 C:['Densidad',[['den',MUE,{p:.3,m:10}],['vol',DOM,{p:.5,n:5,d:75,s:1}],['acc',['lunge'],{n:3,r:[8,12],d:75}],['acc',['lateral'],{n:2,r:[8,12],d:45}]]]}});
pon('res-rutina','resis','Rutina de competición',{sem:6,bl:[['Afinar',6]],rep:1,pos:[5,-.55],mat:['Barra','Paralelas'],l:'Rutinas reales de campeonato, contrarreloj y con tu fantasma al lado.',para:'Si te vas a apuntar, o si quieres saber cómo te iría.',
 entra:[[DOM,15],[FON,25],[MUE,1]],sale:[['rut','cup',1]],foco:DOM,f:['cup','lor'],dias:{3:'ABC',4:'ABCD'},ses:{
 A:['Contrarreloj',[['rut','auto',{rol:'p'}],['vol',MUE,{p:.5,n:4,d:90,s:1}],core(['abhang'])]],
 B:['Fuerza que sobra',[['fue','domf',{n:4,r:[4,6],d:150,rol:'p'}],['fue','fonf',{n:4,r:[5,8],d:120}],pier(),remo()]],
 C:['Densidad',[['den',DOM,{p:.33,m:12}],['den',FON,{p:.33,m:10,s:1}],['den',SEN,{p:.33,m:6,s:1}]]],
 D:['Por partes',[['lar',DOM,{p:.75,n:3,d:150}],['lar',FON,{p:.75,n:3,d:120,s:1}],['lar',FLE,{p:.7,n:2,d:90,s:1}],cade()]]}});

/* ---- Streetlifting ---- */
pon('str-primer','lastre','Primer lastre',{sem:8,bl:[['Aprender a cargar',4],['Cargar',4]],pos:[2,-.3],mat:['Barra','Paralelas'],kg:1,l:'Los primeros discos, sin prisa y con la técnica intacta.',para:'Si haces 10 dominadas y 15 fondos limpios.',
 entra:[[DOM,10],[FON,15]],sale:[['kg',DOM,20,5],['kg',FON,35,5]],foco:DOM,f:['acsmf','pell','tend'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Dominada con lastre',[['kg',DOM,{n:4,r:[6,5],p:[.76,.81],d:180}],['kg',FON,{n:3,r:[8,6],p:[.68,.73],d:120,s:1}],pier(),core(['abext'])]],
 B:['Fondo con lastre',[['kg',FON,{n:4,r:[6,5],p:[.76,.81],d:180}],['kg',DOM,{n:3,r:[8,6],p:[.68,.73],d:120,s:1}],cade(),['acc',['curl'],{n:2,r:[8,12],d:60}]]],
 C:['Sin peso y rápido',[['vol',DOM,{p:.5,n:5,d:90}],['vol',FON,{p:.5,n:5,d:75,s:1}],remo(),['acc',['lateral'],{n:2,r:[8,12],d:45}]]]}});
pon('str-dom-fon','lastre','Dominada y fondo',{sem:8,bl:[['Volumen',4],['Intensidad',4]],rep:1,pos:[3,0],mat:['Barra','Paralelas'],kg:1,l:'El formato clásico: dos levantamientos y un total.',para:'Si ya manejas lastre y buscas tu máximo.',
 entra:[['kg',DOM,20,5],['kg',FON,35,5]],sale:[['kg',DOM,50,1],['kg',FON,75,1]],foco:DOM,f:['acsmf','pell','comp'],dias:{3:'ABC',4:'ABCD'},ses:{
 A:['Dominada pesada',[['kg',DOM,{n:4,r:[5,3],p:[.8,.87],d:210}],['kg',FON,{n:4,r:[6,5],p:[.72,.77],d:150,s:1}],remo(),core(['abext'])]],
 B:['Fondo pesado',[['kg',FON,{n:4,r:[5,3],p:[.8,.87],d:210}],['kg',DOM,{n:4,r:[6,5],p:[.72,.77],d:150,s:1}],['acc',['curl'],{n:3,r:[8,12],d:60}],['acc',['scap'],{n:3,r:[10,15],d:60}]]],
 C:['Velocidad y variante',[['kg',DOM,{n:6,r:[2,2],p:[.66,.7],d:90,x:'Sube cada repetición lo más rápido que puedas.'}],['kg',FON,{n:6,r:[2,2],p:[.66,.7],d:90,s:1}],['fue','domf',{n:3,r:[4,6],d:120}],['acc',['tri'],{n:3,r:[8,12],d:60}]]],
 D:['Pierna y accesorios',[['acc',['squat'],{n:4,r:[6,10],d:120,rol:'p'}],cade(),gem(),core(['abhang'])]]}});
pon('str-all4','lastre','Cuatro levantamientos',{sem:8,bl:[['Volumen',4],['Intensidad',4]],rep:1,pos:[4,-.3],mat:['Barra','Paralelas','Barra olímpica'],kg:1,l:'Muscle-up, dominada, fondo y sentadilla: el total de verdad.',para:'Si quieres competir o entrenar como quien compite.',
 entra:[[MUE,1],['kg',DOM,30,1],[SQB,1]],sale:[['kg',DOM,60,1],['kg',FON,90,1],['kg',MUE,10,1],['kg',SQB,150,1]],foco:DOM,f:['comp','acsmf','pell'],dias:{4:'ABCD'},ses:{
 A:['Dominada y sentadilla',[['kg',DOM,{n:4,r:[5,3],p:[.8,.87],d:210}],['kg',SQB,{n:4,r:[6,5],p:[.72,.78],d:180,s:1}],core(['abext'])]],
 B:['Muscle-up y fondo',[['kg',MUE,{n:5,r:[2,1],p:[.88,.93],d:180}],['kg',FON,{n:4,r:[5,3],p:[.8,.87],d:210,s:1}],remo(),['acc',['scap'],{n:2,r:[10,15],d:60}]]],
 C:['Sentadilla pesada',[['kg',SQB,{n:4,r:[5,3],p:[.8,.87],d:240}],['kg',DOM,{n:4,r:[6,5],p:[.72,.77],d:150,s:1}],cade()]],
 D:['Fondo y velocidad',[['kg',FON,{n:4,r:[6,5],p:[.72,.77],d:150}],['kg',MUE,{n:4,r:[2,2],p:[.82,.86],d:120,s:1}],['acc',['curl'],{n:3,r:[8,12],d:60}],['acc',['tri'],{n:2,r:[8,12],d:60}]]]}});
pon('str-pico','lastre','Pico de competición',{sem:4,bl:[['Pico',4]],pos:[5,.1],mat:['Barra','Paralelas'],kg:1,l:'Cuatro semanas para llegar fresco al día que cuenta.',para:'Si tienes fecha: un campeonato o tu propio día de marcas.',
 entra:[['kg',DOM,35,1],['kg',FON,55,1]],sale:[['meet','total',1]],foco:DOM,f:['pell','acsmf'],dias:{3:'ABC'},ses:{
 A:['Dominada, simples',[['kg',DOM,{n:4,r:[2,1],p:[.88,.92],d:240}],['kg',FON,{n:3,r:[4,3],p:[.76,.8],d:150,s:1}],core(['abext'])]],
 B:['Fondo, simples',[['kg',FON,{n:4,r:[2,1],p:[.88,.92],d:240}],['kg',DOM,{n:3,r:[4,3],p:[.76,.8],d:150,s:1}],remo()]],
 C:['Velocidad',[['kg',DOM,{n:5,r:[2,2],p:[.68,.7],d:90,x:'Explosiva, sin una mala repetición.'}],['kg',FON,{n:5,r:[2,2],p:[.68,.7],d:90,s:1}],['acc',['squat'],{n:3,r:[6,10],d:90}]]]}});
pon('str-pierna','lastre','Sentadilla con barra',{sem:8,bl:[['Técnica y volumen',4],['Intensidad',4]],rep:1,pos:[2,.85],mat:['Barra olímpica'],kg:1,l:'La cuarta pata del streetlifting, y la que más suma en el total.',para:'Si tienes rack y nunca le has dedicado un ciclo.',
 entra:[[SEN,25]],sale:[['kg',SQB,100,5]],foco:SQB,f:['acsmf','pell','comp'],dias:{2:'AB',3:'ABA'},ses:{
 A:['Sentadilla pesada',[['kg',SQB,{n:4,r:[5,4],p:[.78,.85],d:210}],['dob',RDL,{n:3,r:[8,12],d:90}],core(['abext']),gem()]],
 B:['Sentadilla de volumen',[['kg',SQB,{n:4,r:[8,6],p:[.68,.74],d:180}],['dob',BUL,{n:3,r:[8,12],d:90}],['fue','nor',{n:3,r:[4,8],d:120}],['acc',['lateral'],{n:2,r:[8,12],d:45}]]]}});

/* ---- Estáticos y power moves ---- */
pon('est-lsit','estat','L-sit y V-sit',{sem:10,bl:[['Apoyo',5],['Compresión',5]],rep:1,pos:[1,-.75],mat:['Paralelas'],l:'Piernas rectas en el aire y un core que comprime.',para:'El estático más agradecido para empezar.',
 entra:[[HOL,20],[SUP,20]],sale:[['var','ls',1,20]],foco:LSI,f:['anil','tend'],dias:{2:'AB',3:'ABA'},ses:{
 A:['Aguante',[['sos','ls',{n:5,p:.6,d:90}],['sig','ls',{n:2,s:4,d:90}],['din','lsdin',{n:3,r:[5,10],d:75}],remo(),pier()]],
 B:['Compresión y empuje',[['din','lsdin',{n:4,r:[5,10],d:90,rol:'p'}],['agu',CMP,{n:4,s:10,d:45}],['acc',['dips','push'],{n:3,r:[8,12],d:90}],['acc',['pull'],{n:3,r:[5,10],d:90}]]]}});
pon('est-fl','estat','Front lever',{sem:12,bl:[['Tensión',4],['Fuerza',4],['Variante',4]],rep:1,vv:1.7,pos:[2,.1],mat:['Barra'],l:'De recogido a cuerpo en línea, variante a variante.',para:'Si haces ocho dominadas y quieres tu primer gran estático.',
 entra:[[DOM,8],[HOL,30]],sale:[['var','fl',3,3]],foco:'tuck-front-lever',f:['anil','tend','fl'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Aguante',[['sos','fl',{n:5,p:.6,d:120}],['sig','fl',{n:2,s:4,d:120}],['din','fldin',{n:3,r:[4,8],d:120}],['acc',['push','dips'],{n:3,r:[8,12],d:90}],pier()]],
 B:['Fuerza en palanca',[['din','fldin',{n:4,r:[3,6],d:150,rol:'p'}],['fue','domf',{n:4,r:[4,6],d:120}],['sos','fl',{n:3,p:.5,d:90,s:1}],core(['abext'])]],
 C:['Volumen de tirón',[['sos','fl',{n:4,p:.5,d:90}],['vol',DOM,{p:.5,n:6,d:90,s:1}],['fue','dfl',{n:3,r:[4,8],d:90}],cade()]]}});
pon('est-bl','estat','Back lever',{sem:10,bl:[['Hombro',5],['Variante',5]],rep:1,pos:[2,-.45],mat:['Barra'],l:'El estático que antes llega, si el hombro está preparado.',para:'Si haces skin the cat sin molestias.',
 entra:[[DOM,6],[FON,8]],sale:[['var','bl',3,3]],foco:'tuck-back-lever',f:['anil','tend'],dias:{2:'AB',3:'ABA'},ses:{
 A:['Aguante',[['din','bldin',{n:3,r:[2,5],d:120}],['sos','bl',{n:5,p:.6,d:120}],['sig','bl',{n:2,s:4,d:120}],['acc',['push','dips'],{n:3,r:[8,12],d:90}],pier()]],
 B:['Fuerza y control',[['sos','bl',{n:4,p:.5,d:90}],['din','bldin',{n:4,r:[2,5],d:120}],['acc',['pull'],{n:3,r:[5,10],d:90}],['acc',['vpush'],{n:3,r:[6,10],d:90}],core()]]}});
pon('est-pl','estat','Plancha',{sem:12,bl:[['Inclinación',4],['Fuerza',4],['Variante',4]],rep:1,vv:3,pos:[2,.7],mat:['Paralelas'],l:'La más larga y la más bonita. Paciencia de tendón.',para:'Si haces 15 fondos y 20 flexiones limpias.',
 entra:[[FON,15],[FLE,20]],sale:[['var','pl',3,3]],foco:'tuck-planche-en-suelo-paralelas',f:['anil','tend','lesi'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Aguante',[['sos','pl',{n:5,p:.6,d:120}],['sig','pl',{n:2,s:4,d:120}],['din','pldin',{n:3,r:[4,8],d:120}],remo(),pier()]],
 B:['Fuerza inclinada',[['din','pldin',{n:4,r:[3,6],d:150,rol:'p'}],['fue','fonf',{n:3,r:[5,8],d:120}],['sos','pl',{n:3,p:.5,d:90,s:1}],['acc',['pull'],{n:3,r:[5,10],d:90}]]],
 C:['Volumen y hombro',[['sos','pl',{n:4,p:.5,d:90}],['acc',['vpush'],{n:3,r:[6,10],d:90}],['dob',FES,{n:3,r:[12,20],d:45}],remo(),core(['abext'])]]}});
pon('est-ban','estat','Bandera humana',{sem:12,bl:[['Oblicuos',4],['Recogida',4],['Abrir',4]],rep:1,vv:1.5,pos:[3,-.75],mat:['Barra'],l:'Tirar con un brazo, empujar con el otro y no girar.',para:'Si tienes un poste, un buen core y ocho dominadas.',
 entra:[[DOM,8],[FLE,20],[LAT,45]],sale:[['var','ban',2,3]],foco:'bandera-humana-tuck-tuck-human-flag',f:['anil','tend'],dias:{2:'AB',3:'ABA'},ses:{
 A:['Aguante',[['sos','ban',{n:5,p:.6,d:120}],['din','bandin',{n:4,r:[3,6],d:120}],['acc',['vpush'],{n:3,r:[6,10],d:90}],pier()]],
 B:['Oblicuo y empuje',[['din','bandin',{n:4,r:[4,8],d:90,rol:'p'}],['fue','domf',{n:4,r:[4,6],d:120}],['agu',LAT,{n:3,s:30,d:45}],['acc',['push'],{n:3,r:[10,15],d:75}]]]}});
pon('est-mu','estat','Muscle-up estricto',{sem:12,bl:[['Tirón alto',4],['Explosivo',4],['Transición',4]],pos:[3,.05],mat:['Barra'],l:'Tirón alto, transición y un fondo en barra recta.',para:'Si haces 10 dominadas y 15 fondos.',
 entra:[[DOM,10],[FON,15]],sale:[[MUE,1]],foco:MUE,f:['pell','plot'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Tirón explosivo',[['fue','expl',{n:5,r:[2,5],d:150,rol:'p'}],['fue','recta',{n:4,r:[5,10],d:120}],remo(),core(['abhang'])]],
 B:['Fuerza',[['fue','domf',{n:4,r:[3,5],d:150,rol:'p'}],['lar',FON,{p:.7,n:3,d:120,s:1}],pier(),['acc',['curl'],{n:2,r:[8,12],d:60}]]],
 C:['Transición',[['rec',MUE,{n:5,d:150,b:[2],fr:[1,2],x:'Tirón hasta el abdomen y muñecas por encima. Sin balanceo.',fa:['Un muscle-up entero','Dos seguidos']}],['dob','muscle-ups-desde-l-sit-en-barra-baja',{n:4,r:[2,5],d:120,rol:'p'}],['vol',DOM,{p:.5,n:5,d:90,s:1}],cade()]]}});
pon('est-flex1','estat','Flexión a una mano',{sem:10,bl:[['Descargar peso',5],['Una mano',5]],pos:[1,.85],l:'Fuerza bruta sin salir del salón.',para:'Si haces 30 flexiones y no tienes material.',
 entra:[[FLE,30]],sale:[[F1M,3]],foco:F1M,f:['kota','plot'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Fuerza',[['fue','f1m',{n:5,r:[3,6],d:150,rol:'p'}],remo(),pier(),['agu',LAT,{n:3,s:30,d:45}]]],
 B:['Volumen',[['vol',FLE,{p:.5,n:6,d:75}],['acc',['pull','row'],{n:4,r:[6,10],d:90}],cade(),core(['abext'])]],
 C:['Fuerza y control',[['fue','f1m',{n:4,r:[4,8],d:120,rol:'p'}],['acc',['vpush'],{n:3,r:[6,10],d:90}],['acc',['lunge'],{n:3,r:[8,12],d:75}],['dob',FES,{n:3,r:[12,20],d:45}]]]}});
pon('est-dragon','estat','Dragon flag',{sem:8,bl:[['Bajadas',4],['Completa',4]],pos:[1,.05],mat:['Banco'],l:'El core de Bruce Lee: rígido de los hombros a los pies.',para:'Si aguantas 40 segundos de hollow.',
 entra:[[HOL,40],[EPC,8]],sale:[[DRA,3]],foco:DRA,f:['exce','anil'],dias:{2:'AB',3:'ABA'},ses:{
 A:['Bajadas lentas',[['fue','dfl',{n:5,r:[3,6],d:120,rol:'p'}],['agu',HOL,{n:3,s:30,d:45}],['acc',['pull'],{n:3,r:[5,10],d:90}],pier()]],
 B:['Barra y línea',[['fue','colg',{n:4,r:[6,12],d:90,rol:'p'}],['fue','rued',{n:3,r:[5,10],d:90}],['acc',['push','dips'],{n:3,r:[8,12],d:90}],cade()]]}});
pon('est-anillas','estat','Anillas: del apoyo al muscle-up',{sem:12,bl:[['Apoyo',4],['Fondos',4],['Muscle-up',4]],rep:1,vu:2,pos:[3,.8],mat:['Anillas'],l:'Todo tiembla la primera semana. Luego nada vuelve a pesar igual.',para:'Si tienes anillas y haces 10 fondos en paralelas.',
 entra:[[FON,10],[DOM,8]],sale:[[MUA,1]],foco:MUA,f:['anil','tend'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Empuje en anillas',[['agu',SUA,{n:4,s:15,d:75}],['fue','anf',{n:4,r:[5,10],d:120,rol:'p'}],remo(),pier()]],
 B:['Tirón en anillas',[['fue','ant',{n:4,r:[4,8],d:120,rol:'p'}],['acc',['scap'],{n:3,r:[8,15],d:60}],['acc',['curl'],{n:3,r:[8,12],d:60}],core(['rcore'])]],
 C:['Transición',[['rec',MUA,{n:4,d:150,b:[2],fr:[1,2],x:'Agarre falso, anillas pegadas al pecho y cabeza adelante.',fa:['Un muscle-up entero','Dos seguidos']}],['fue','anf',{n:3,r:[5,8],d:120,rol:'p'}],['vol',DOM,{p:.5,n:5,d:90,s:1}],cade()]]}});
pon('est-flrow','estat','Front lever con fuerza',{sem:10,bl:[['Remos',5],['Palanca larga',5]],rep:1,vu:2,pos:[4,-.05],mat:['Barra'],l:'No solo aguantarlo: moverte dentro de él.',para:'Si aguantas 10 segundos de tuck avanzado.',
 entra:[['var','fl',1,10]],sale:[['remos-en-straddle-front-lever',3]],foco:'remos-en-tuck-front-lever-en-barra',f:['anil','exce'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Remos en palanca',[['din','fldin',{n:5,r:[3,6],d:150,rol:'p'}],['sos','fl',{n:4,p:.6,d:120}],['acc',['push','dips'],{n:3,r:[8,12],d:90}],pier()]],
 B:['Bajadas y subidas',[['dob','ice-cream-makers-en-tuck',{n:4,r:[3,6],d:120,rol:'p'}],['fue','domf',{n:4,r:[4,6],d:120}],core(['abext']),cade()]],
 C:['Aguante largo',[['sos','fl',{n:6,p:.55,d:90}],['sig','fl',{n:3,s:4,d:120}],remo(),['acc',['vpush'],{n:3,r:[6,10],d:90}]]]}});
pon('est-plpush','estat','Flexiones en plancha',{sem:12,bl:[['Inclinación',4],['Recogida',4],['Abrir',4]],rep:1,vu:2,pos:[4,.75],mat:['Paralelas'],l:'El power move que convierte la plancha en fuerza.',para:'Si aguantas 10 segundos de tuck planche.',
 entra:[['var','pl',1,10]],sale:[['flexiones-en-advanced-tuck-planche',3]],foco:'flexiones-en-tuck-planche-estrictas',f:['anil','tend'],dias:{2:'AB',3:'ABA'},ses:{
 A:['Fuerza en plancha',[['din','pldin',{n:5,r:[2,5],d:180,rol:'p'}],['sos','pl',{n:4,p:.6,d:120}],['acc',['pull'],{n:3,r:[5,10],d:90}],pier()]],
 B:['Aguante y hombro',[['sos','pl',{n:5,p:.55,d:120}],['fue','pica',{n:4,r:[4,8],d:120}],remo(),core(['abext'])]]}});
pon('est-oap','estat','Dominada a una mano',{sem:12,bl:[['Descargar peso',4],['Frenar',4],['Una mano',4]],rep:1,vu:3,pos:[5,-.35],mat:['Barra'],l:'La prueba definitiva de tirón. Bloques largos y codos cuidados.',para:'Si pasas de 15 dominadas limpias.',
 entra:[[DOM,15]],sale:[[OAP,1]],foco:OAP,f:['tend','exce','lesi'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Fuerza a un brazo',[['fue','oap',{n:5,r:[2,4],d:180,rol:'p'}],['agu',ISO,{n:3,s:12,d:90}],['acc',['push','dips'],{n:3,r:[8,12],d:90}],core(['abext'])]],
 B:['Bajadas',[['dob','dominadas-excentricas-a-una-mano',{n:4,r:[1,3],d:180,rol:'p'}],remo(4),['acc',['scap'],{n:3,r:[10,15],d:60}],pier()]],
 C:['Volumen y lastre',[['kg',DOM,{n:4,r:[5,4,3],p:[.8,.84,.87],d:180}],['vol',DOM,{p:.4,n:4,d:75,s:1}],['acc',['tri'],{n:2,r:[8,12],d:60}],cade()]]}});

/* ---- Equilibrios ---- */
pon('equ-pino','equil','Pino libre',{sem:12,bl:[['Pared',4],['Despegar',4],['Libre',4]],rep:1,vu:1.5,pos:[1,0],l:'Diez segundos que lo cambian todo.',para:'Si quieres aprenderlo de una vez y con método.',min:30,
 entra:[[FLE,8],[HOL,20]],sale:[[PIN,10]],foco:PIN,f:['mune','pino'],dias:{3:'ABA',4:'ABAB',5:'ABABA'},ses:{
 A:['Equilibrio',[['int',PIN,{n:12,pared:PPA}],['agu',PPA,{n:3,s:25,d:60}],['acc',['vpush'],{n:3,r:[6,10],d:75}],['agu',HOL,{n:2,s:25,d:45}]]],
 B:['Línea y hombro',[['agu',PPA,{n:4,s:25,d:75,rol:'p'}],['dob','elevaciones-escapulares-en-handstand',{n:3,r:[6,12],d:60}],['int',PIN,{n:8,pared:PPA}],remo(),['mov',[MUN],{n:1,s:40}]]]}});
pon('equ-solido','equil','Pino sólido: 45 segundos',{sem:10,bl:[['Repetir',5],['Alargar',5]],rep:1,vu:2,pos:[2,-.45],l:'De los días buenos a que salga siempre.',para:'Si aguantas diez segundos, pero no todos los días.',min:30,
 entra:[[PIN,10]],sale:[[PIN,45]],foco:PIN,f:['mune','pino'],dias:{3:'ABA',4:'ABAB'},ses:{
 A:['Intentos largos',[['int',PIN,{n:12}],['dob','caminata-en-pino-handstand-walk',{n:4,r:[3,10],d:60}],['acc',['vpush'],{n:3,r:[5,8],d:90}],['agu',HOL,{n:2,s:30,d:45}]]],
 B:['Resistencia de hombro',[['agu',PPA,{n:4,s:45,d:75,rol:'p'}],['int',PIN,{n:8}],remo(),pier(2)]]}});
pon('equ-hspu','equil','Flexión a pino',{sem:10,bl:[['Pica',5],['Pared',5]],pos:[2,.45],l:'Tu peso entero, boca abajo.',para:'Si aguantas 30 segundos en la pared y haces ocho flexiones en pica.',
 entra:[[PPA,30],[PIK,8]],sale:[[HPI,3]],foco:HPI,f:['kota','plot'],dias:{2:'AB',3:'ABC'},ses:{
 A:['Fuerza vertical',[['fue','pica',{n:5,r:[3,6],d:150,rol:'p'}],['agu',PPA,{n:3,s:30,d:60}],remo(),pier()]],
 B:['Volumen de hombro',[['fue','pica',{n:4,r:[5,8],d:120,rol:'p'}],['acc',['dips'],{n:3,r:[8,12],d:90}],['acc',['pull'],{n:3,r:[6,10],d:90}],core()]],
 C:['Bajadas',[['dob','flexiones-de-pino-excentricas-en-pared',{n:4,r:[2,4],d:120,rol:'p'}],['acc',['push'],{n:3,r:[10,15],d:75}],['acc',['scap'],{n:3,r:[10,15],d:60}],cade()]]}});
pon('equ-hspu-libre','equil','Flexión a pino libre',{sem:12,bl:[['Fuerza que sobra',4],['Bajadas libres',4],['Libre',4]],rep:1,vu:2,pos:[4,.45],l:'Fuerza y equilibrio a la vez, sin pared.',para:'Si haces ocho en la pared y aguantas 15 segundos libre.',
 entra:[[HPI,8],[PIN,15]],sale:[[HPL,2]],foco:HPL,f:['mune','plot'],dias:{3:'ABC'},ses:{
 A:['Fuerza en déficit',[['fue','pica',{n:5,r:[3,6],d:180,rol:'p'}],['int',PIN,{n:6}],remo(),pier()]],
 B:['Libre',[['rec',HPL,{n:8,d:90,fu:2,ne:3,x:'Si pierdes la línea, sal de lado.',fa:['Baja en tres segundos y sal','Baja a media altura y empuja','Baja hasta que la cabeza roce y empuja','Dos seguidas sin perder la línea']}],['fue','pica',{n:3,r:[5,8],d:120}],['acc',['pull'],{n:3,r:[6,10],d:90}],core()]],
 C:['Volumen',[['int',PIN,{n:8}],['fue','pldin',{n:3,r:[4,8],d:120}],['acc',['dips'],{n:3,r:[8,12],d:90}],cade()]]}});
pon('equ-press','equil','Press a pino',{sem:12,bl:[['Compresión',4],['Bajar',4],['Subir',4]],rep:1,vu:2,pos:[3,-.7],l:'Subir sin impulso: fuerza, compresión y paciencia.',para:'Si tienes 15 segundos de pino y buena movilidad de cadera.',
 entra:[[PIN,15],[CMP,20]],sale:[[CUM,1]],foco:CUM,f:['mune','esti'],dias:{3:'ABC'},ses:{
 A:['Camino al press',[['fue','press',{n:5,r:[2,5],d:120,rol:'p'}],['agu',CMP,{n:4,s:12,d:45}],['int',PIN,{n:6}],remo()]],
 B:['Hombro inclinado',[['din','pldin',{n:4,r:[4,8],d:120,rol:'p'}],['fue','lsdin',{n:3,r:[5,10],d:75}],['acc',['pull'],{n:3,r:[6,10],d:90}],['mov',[PAN,PIC],{n:2,s:60}]]],
 C:['Control',[['int',PIN,{n:10}],['fue','press',{n:3,r:[2,5],d:120}],['mov',[PAN],{n:2,s:60}],pier()]]}});
pon('equ-una','equil','Pino a una mano',{sem:12,bl:[['Pasar el peso',4],['Asistido',4],['Soltar',4]],rep:1,vu:3,pos:[4,-.5],l:'Un proyecto de años. Aquí se cuenta por intentos, no por semanas.',para:'Si el pino de 45 segundos te sale casi siempre.',
 entra:[[PIN,45]],sale:[[U1M,8]],foco:U1M,f:['mune','pino'],dias:{3:'ABA',4:'ABAB',5:'ABABA'},ses:{
 A:['Pasar el peso',[['int',PIN,{n:6}],['rec',U1M,{n:10,d:45,fu:3,ne:4,x:'Cuenta si no caes.',fa:['Pasa el peso a un brazo y aguanta tres segundos','Despega los dedos de la otra mano','Un segundo a una mano','Tres segundos a una mano','Cinco segundos a una mano']}],['dob','caminatas-laterales-en-pino-contra-pared',{n:3,r:[4,8],d:75}],['agu',LAT,{n:3,s:30,d:30}]]],
 B:['Hombro y línea',[['agu',PPA,{n:4,s:50,d:75,rol:'p'}],['fue','pica',{n:4,r:[4,8],d:120}],remo(),['mov',[MUN],{n:2,s:40}]]]}});

/* ---- Freestyle ---- */
pon('fre-base','free','Primeros dinámicos',{sem:10,bl:[['Balanceo',5],['Vueltas',5]],pos:[1,0],mat:['Barra'],seg:1,l:'Balanceo, vuelta atrás y salidas limpias.',para:'Si haces 10 dominadas y quieres dejar de estar quieto.',
 entra:[[DOM,10],[T2B,10]],sale:[[PUL,5],[SWI,15]],foco:SWI,f:['fren','giro'],dias:{2:'AB',3:'ABA'},ses:{
 A:['Balanceo y vueltas',[['rec','@barr',{n:10,d:45,rol:'p',x:'Barra baja y colchoneta. Cuenta solo si acabas controlado.'}],['dob',SWI,{n:4,r:[6,12],d:60}],['fue','colg',{n:3,r:[6,12],d:75}],pier()]],
 B:['Fuerza para volar',[['fue','expl',{n:4,r:[3,5],d:120,rol:'p'}],['fue','recta',{n:3,r:[6,10],d:90}],['acc',['push'],{n:3,r:[10,15],d:75}],['dob',SAL,{n:3,r:[6,10],d:60}]]]}});
pon('fre-360','free','Swing 360',{sem:10,bl:[['Medio giro',5],['Giro completo',5]],pos:[2,-.35],mat:['Barra'],seg:1,l:'Soltar, girar y volver a agarrar.',para:'Con colchoneta, alguien al lado y el balanceo dominado.',
 entra:[[DOM,12],[SWI,15],[PUL,5]],sale:[[GIR,3]],foco:GIR,f:['giro','fren'],dias:{2:'AB',3:'ABA'},ses:{
 A:['Giros',[['rec',GIR,{n:10,d:60,rol:'p',fu:3,x:'Colchoneta debajo y detrás.',fa:['Medio giro en barra baja','Giro completo en barra baja','Giro completo con balanceo corto','Giro completo en barra alta','Dos giros seguidos']}],['dob',SWI,{n:4,r:[8,12],d:60}],['fue','expl',{n:4,r:[3,5],d:120}],core(['abhang'])]],
 B:['Potencia',[['fue','expl',{n:5,r:[2,4],d:150,rol:'p'}],['dob',SAL,{n:4,r:[6,10],d:60}],['acc',['dips','push'],{n:3,r:[8,12],d:90}],remo()]]}});
pon('fre-combos','free','Combos y rutina',{sem:8,bl:[['Enlazar',4],['Rutina',4]],rep:1,pos:[3,.25],mat:['Barra'],seg:1,l:'Tres dinámicos, dos estáticos y que fluya.',para:'Si ya tienes elementos sueltos y quieres una rutina.',
 entra:[[GIR,3],['var','fl',0,10],[MUE,1]],sale:[['combo','rutina',1]],foco:MUE,f:['fren','cup'],dias:{3:'ABC'},ses:{
 A:['Combo por partes',[['rec','@combo',{n:8,d:90,rol:'p',x:'Cuenta si enlaza sin parones.',fa:['Enlaza los dos primeros elementos','Enlaza los tres primeros','La primera mitad seguida','La segunda mitad seguida','Entera, parando una vez']}],['sos','fl',{n:4,p:.6,d:120}],['fue','recta',{n:3,r:[6,10],d:90}]]],
 B:['Fuerza y estáticos',[['din','fldin',{n:4,r:[3,6],d:120,rol:'p'}],['sos','bl',{n:4,p:.6,d:120}],['fue','expl',{n:4,r:[3,5],d:120}],pier()]],
 C:['Rutina entera',[['rec','@combo',{n:5,d:180,rol:'p',x:'La rutina completa, de menos a más. Grábate.'}],['vol',MUE,{p:.5,n:5,d:120,s:1}],core(['abhang'])]]}});

/* ===== Elementos para el constructor de combos: [nombre, tipo, ejercicio, dificultad] ===== */
var ELEM=[
 ['Balanceo','din',SWI,1],['Vuelta atrás','din',PUL,2],['Giro 180','din',GIR,3],['Swing 360','din',GIR,4],['Pasavallas','din','pasavallas-en-barra',3],['540','din','540-spin-en-barra-fija',5],['Tornado 360','din','tornado-360-en-barra',5],
 ['Muscle-up','fue',MUE,3],['Muscle-up 360','fue','360-muscle-up',5],['Skin the cat','fue',SKC,2],['Remo en tuck','fue','remos-en-tuck-front-lever-en-barra',3],
 ['Tuck front lever','est','tuck-front-lever',2],['Front lever','est','front-lever-completo-full-front-lever',5],['Tuck back lever','est','tuck-back-lever',2],['Back lever','est','back-lever-completo',4],['Bandera recogida','est','bandera-humana-tuck-tuck-human-flag',4],['L-sit colgado','est','dominadas-en-l-l-sit-pull-ups',2]
];

var API={NOM:NOM,MODOS:MODOS,LAD:LAD,FU:FU,RUTINAS:RUTINAS,REF:REF,CAL:CAL,PROGS:P,ELEM:ELEM,X:{DOM:DOM,FON:FON,FLE:FLE,SEN:SEN,REM:REM,MUE:MUE,PIN:PIN,PPA:PPA,HOL:HOL,COL:COL,SQB:SQB,PIS:PIS,BUL:BUL,HPI:HPI,LSI:LSI,PIK:PIK,SUP:SUP,EPC:EPC}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else raiz.KPEvo=API;
})(typeof window!=='undefined'?window:this);
