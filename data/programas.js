/* Kinetic Pro · programas, sesiones de ejemplo, metas, rutinas EVO y desafíos de 21 días */
var PLANS = [
{
 "id": "primera-dominada",
 "group": "Fuerza",
 "name": "Tu primera dominada",
 "level": "Principiante",
 "perWeek": 2,
 "minutes": 30,
 "equipment": [
  "Barra de dominadas",
  "Barra baja"
 ],
 "prereq": [
  [
   "mantenimiento-de-suspension-pasiva-activa-colgado",
   15
  ]
 ],
 "goal": "Pasar de no poder subir a hacer tus primeras dominadas pronas a rango completo.",
 "phases": [
  {
   "name": "Base de tracción",
   "weeks": 2,
   "desc": "Remos con el cuerpo inclinado y aguantar colgado para fortalecer agarre y espalda.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "remo-australiano-con-barra-alta",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "mantenimiento-de-suspension-pasiva-activa-colgado",
       "sets": 4,
       "seconds": 20,
       "rest": 60
      },
      {
       "slug": "retracciones-escapulares-en-barra",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 60
      },
      {
       "slug": "dominadas-en-barra-baja-con-pies-apoyados",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Agarre prono y escápulas",
   "weeks": 2,
   "desc": "Más trabajo con agarre prono y primeros isométricos arriba.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "remo-australiano-con-agarre-ancho",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "retracciones-escapulares-en-barra",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "dominadas-isometricas-arriba-a-90-grados",
       "sets": 4,
       "rest": 90,
       "seconds": 20
      },
      {
       "slug": "mantenimiento-de-suspension-pasiva-activa-colgado",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Isométricos y negativas",
   "weeks": 3,
   "desc": "Bajadas lentas y asistencia con goma para sumar volumen en el movimiento real.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-negativas-bajada-controlada",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      },
      {
       "slug": "dominadas-isometricas-arriba-a-90-grados",
       "sets": 4,
       "rest": 90,
       "seconds": 20
      },
      {
       "slug": "dominadas-asistidas-con-banda-elastica",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      },
      {
       "slug": "remo-australiano-neutro",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Supinas",
   "weeks": 3,
   "desc": "Primeras repeticiones completas con agarre supino, el más asequible.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-supinas-asistidas",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      },
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 3,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 150
      },
      {
       "slug": "dominadas-negativas-bajada-controlada",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 120
      },
      {
       "slug": "remo-australiano-supino-enfocado-en-biceps",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Primeras pronas",
   "weeks": 3,
   "desc": "Dominadas pronas completas, apoyadas en volumen de supinas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 4,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 150
      },
      {
       "slug": "dominadas-negativas-bajada-controlada",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      },
      {
       "slug": "mantenimiento-de-suspension-pasiva-activa-colgado",
       "sets": 2,
       "seconds": 45,
       "rest": 60
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL008"
},
{
 "id": "basicos",
 "group": "Fuerza",
 "name": "Básicos de calistenia · cuerpo completo",
 "level": "Principiante",
 "perWeek": 3,
 "minutes": 45,
 "equipment": [
  "Barra baja",
  "Barra de dominadas",
  "Paralelas",
  "Banco o silla"
 ],
 "prereq": [
  [
   "flexiones-inclinadas-en-banco",
   5
  ]
 ],
 "goal": "Aprender y dominar los básicos: flexiones, remos, dominadas, fondos y sentadillas a una pierna.",
 "phases": [
  {
   "name": "Acondicionamiento",
   "weeks": 3,
   "desc": "Versiones fáciles de todos los patrones para crear base.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-inclinadas-en-banco",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "remo-australiano-con-barra-alta",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "sentadillas-libres-de-peso-corporal",
       "sets": 4,
       "repsMin": 12,
       "repsMax": 20,
       "rest": 60
      },
      {
       "slug": "plancha-frontal-sobre-antebrazos",
       "sets": 4,
       "seconds": 20,
       "rest": 60
      },
      {
       "slug": "elevacion-de-pelvis-en-suelo-glute-bridge",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Hacia los básicos",
   "weeks": 3,
   "desc": "Flexiones en suelo y primeros fondos.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "remo-australiano-neutro",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "fondos-en-banco-silla",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "sentadilla-bulgara",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "hollow-body-hold-posicion-de-barco",
       "sets": 3,
       "seconds": 20,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Empuje",
   "weeks": 3,
   "desc": "Más volumen de empuje y primeras dominadas asistidas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 15,
       "rest": 90
      },
      {
       "slug": "fondos-asistidos-con-gomas",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      },
      {
       "slug": "flexiones-en-v-pike-push-ups",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "dominadas-asistidas-con-banda-elastica",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      },
      {
       "slug": "sentadilla-cosaca-cossack-squats",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 10,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Dominadas y vertical",
   "weeks": 3,
   "desc": "Supinas completas, negativas de fondos y pino contra la pared.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 120
      },
      {
       "slug": "fondos-negativos-en-paralelas",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      },
      {
       "slug": "hold-de-handstand-pino-contra-la-pared-espalda-a-la-pared",
       "sets": 3,
       "seconds": 20,
       "rest": 90
      },
      {
       "slug": "flexiones-declinadas-estandar",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "sentadilla-asistida-a-una-pierna",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Básicos completos",
   "weeks": 4,
   "desc": "Dominadas pronas, fondos libres y elevaciones de piernas colgado.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 4,
       "repsMin": 4,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "flexiones-diamante-en-suelo",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "elevacion-de-piernas-estiradas-colgado-en-barra",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "skater-squats-sentadilla-del-patinador",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Volumen",
   "weeks": 4,
   "desc": "Más series para consolidar y llegar a nivel intermedio.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 5,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 5,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      },
      {
       "slug": "flexiones-en-v-con-pies-elevados",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "l-sit-en-suelo-paralelas",
       "sets": 4,
       "seconds": 10,
       "rest": 90
      },
      {
       "slug": "sentadilla-shrimp-sentadilla-camaron-nivel-1-2",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL002"
},
{
 "id": "en-casa",
 "group": "Fuerza",
 "name": "En forma en casa, sin material",
 "level": "Principiante",
 "perWeek": 3,
 "minutes": 30,
 "equipment": [
  "Ninguno (una silla)"
 ],
 "prereq": [],
 "goal": "Ponerte en forma en casa solo con tu peso corporal.",
 "phases": [
  {
   "name": "Arranque",
   "weeks": 2,
   "desc": "Movimientos sencillos y descansos cómodos.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-con-rodillas-apoyadas",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 60
      },
      {
       "slug": "sentadillas-libres-de-peso-corporal",
       "sets": 3,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 60
      },
      {
       "slug": "remo-en-pared-marroquin",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "plancha-frontal-sobre-antebrazos",
       "sets": 3,
       "seconds": 20,
       "rest": 45
      },
      {
       "slug": "escaladores-mountain-climbers",
       "sets": 3,
       "repsMin": 20,
       "repsMax": 30,
       "rest": 45
      }
     ]
    }
   ]
  },
  {
   "name": "Constancia",
   "weeks": 3,
   "desc": "Flexiones en suelo, zancadas y burpees.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "zancadas-lunges-alternas-traseras",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 60
      },
      {
       "slug": "superman-hold",
       "sets": 3,
       "seconds": 20,
       "rest": 45
      },
      {
       "slug": "elevacion-de-pelvis-en-suelo-glute-bridge",
       "sets": 3,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 60
      },
      {
       "slug": "burpees",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Más exigencia",
   "weeks": 3,
   "desc": "Variantes más duras y más volumen.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 15,
       "rest": 90
      },
      {
       "slug": "sentadilla-bulgara",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "fondos-en-banco-silla",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "flexiones-en-v-pike-push-ups",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "hollow-body-hold-posicion-de-barco",
       "sets": 3,
       "seconds": 25,
       "rest": 45
      },
      {
       "slug": "burpees",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 60
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL043"
},
{
 "id": "quema-grasa",
 "group": "Cardio",
 "name": "Cardio y quema de grasa",
 "level": "Todos",
 "perWeek": 3,
 "minutes": 30,
 "equipment": [
  "Ninguno"
 ],
 "prereq": [],
 "goal": "Subir pulsaciones y gasto calórico con descansos cortos. Combínalo con dieta para perder grasa.",
 "phases": [
  {
   "name": "Activación",
   "weeks": 2,
   "desc": "Bloques sencillos con descansos de 30 s.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "jumping-jacks",
       "sets": 4,
       "seconds": 30,
       "rest": 30
      },
      {
       "slug": "sentadillas-libres-de-peso-corporal",
       "sets": 4,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 30
      },
      {
       "slug": "escaladores-mountain-climbers",
       "sets": 4,
       "repsMin": 20,
       "repsMax": 30,
       "rest": 30
      },
      {
       "slug": "flexiones-con-rodillas-apoyadas",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 30
      },
      {
       "slug": "skipping-rodillas-arriba",
       "sets": 4,
       "seconds": 30,
       "rest": 45
      }
     ]
    }
   ]
  },
  {
   "name": "Intensidad",
   "weeks": 3,
   "desc": "Burpees y saltos.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "burpees",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 45
      },
      {
       "slug": "sentadilla-con-salto-squat-jumps",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 45
      },
      {
       "slug": "escaladores-mountain-climbers",
       "sets": 4,
       "repsMin": 30,
       "repsMax": 40,
       "rest": 30
      },
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 45
      },
      {
       "slug": "jumping-jacks",
       "sets": 4,
       "seconds": 45,
       "rest": 30
      }
     ]
    }
   ]
  },
  {
   "name": "Resistencia",
   "weeks": 3,
   "desc": "Más volumen con la misma densidad.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "burpees",
       "sets": 5,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 45
      },
      {
       "slug": "zancadas-lunges-alternas-traseras",
       "sets": 4,
       "repsMin": 12,
       "repsMax": 16,
       "rest": 30
      },
      {
       "slug": "sentadilla-con-salto-squat-jumps",
       "sets": 4,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 45
      },
      {
       "slug": "flexiones-sobre-rodillas-con-palmada",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 45
      },
      {
       "slug": "skipping-rodillas-arriba",
       "sets": 4,
       "seconds": 45,
       "rest": 30
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL044"
},
{
 "id": "front-lever",
 "group": "Habilidades",
 "name": "Front lever",
 "level": "Intermedio",
 "perWeek": 3,
 "minutes": 45,
 "equipment": [
  "Barra de dominadas",
  "Anillas (opcional)"
 ],
 "prereq": [
  [
   "dominadas-pronas-clasicas-pull-ups",
   5
  ]
 ],
 "goal": "Sostener un front lever completo con buena técnica.",
 "phases": [
  {
   "name": "Base de tracción y core",
   "weeks": 2,
   "desc": "Dominadas, elevaciones de piernas y cuerpo hueco.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "elevacion-de-piernas-estiradas-colgado-en-barra",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "remo-australiano-con-agarre-ancho",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 90
      },
      {
       "slug": "dominadas-isometricas-arriba-a-90-grados",
       "sets": 3,
       "rest": 90,
       "seconds": 20
      },
      {
       "slug": "hollow-body-hold-posicion-de-barco",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Tuck front lever",
   "weeks": 3,
   "desc": "Primera posición estática y depresión escapular.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "tuck-front-lever",
       "sets": 5,
       "seconds": 8,
       "rest": 120
      },
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "toques-de-pies-a-la-barra-toes-to-bar",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      },
      {
       "slug": "remo-en-anillas-con-pies-elevados",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "hollow-body-rock-bamboleo-en-hollow",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Advanced tuck",
   "weeks": 3,
   "desc": "Espalda plana y cadera abierta.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "advanced-tuck-front-lever",
       "sets": 5,
       "seconds": 6,
       "rest": 150
      },
      {
       "slug": "tuck-front-lever",
       "sets": 3,
       "seconds": 15,
       "rest": 120
      },
      {
       "slug": "dominadas-al-pecho-chest-to-bar",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "dragon-flag-negativo-bajada-controlada",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "A una pierna",
   "weeks": 4,
   "desc": "Una pierna extendida: la palanca crece.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "single-leg-straddle-front-lever",
       "sets": 5,
       "seconds": 5,
       "rest": 150
      },
      {
       "slug": "advanced-tuck-front-lever",
       "sets": 3,
       "seconds": 10,
       "rest": 120
      },
      {
       "slug": "dominadas-con-lastre-10kg-a-20kg",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "dragon-flag-negativo-bajada-controlada",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Intentos de full",
   "weeks": 4,
   "desc": "Intentos cortos de front lever completo.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "front-lever-completo-full-front-lever",
       "sets": 6,
       "seconds": 3,
       "rest": 180
      },
      {
       "slug": "single-leg-straddle-front-lever",
       "sets": 4,
       "seconds": 8,
       "rest": 150
      },
      {
       "slug": "dominadas-con-lastre-10kg-a-20kg",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 150
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL001"
},
{
 "id": "back-lever",
 "group": "Habilidades",
 "name": "Back lever",
 "level": "Intermedio",
 "perWeek": 3,
 "minutes": 40,
 "equipment": [
  "Barra de dominadas o anillas"
 ],
 "prereq": [
  [
   "dominadas-supinas-chin-ups",
   5
  ]
 ],
 "goal": "Sostener un back lever completo sin dolor de hombros ni bíceps.",
 "phases": [
  {
   "name": "Preparación de hombros",
   "weeks": 2,
   "desc": "Colgarse, supinas y remos con agarre supino para preparar bíceps y hombros.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "mantenimiento-de-suspension-pasiva-activa-colgado",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      },
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "remo-australiano-supino-enfocado-en-biceps",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 90
      },
      {
       "slug": "elevacion-de-rodillas-en-paralelas-colgado",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "hollow-body-hold-posicion-de-barco",
       "sets": 3,
       "seconds": 20,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Tuck back lever",
   "weeks": 3,
   "desc": "Primer estático y entrada por pullover.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "tuck-back-lever",
       "sets": 5,
       "seconds": 10,
       "rest": 120
      },
      {
       "slug": "pullover-en-barra-fija-subida-de-cadera-a-la-barra",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      },
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "superman-hold",
       "sets": 3,
       "seconds": 20,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Advanced tuck",
   "weeks": 3,
   "desc": "Espalda plana.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "advanced-tuck-back-lever",
       "sets": 5,
       "seconds": 8,
       "rest": 150
      },
      {
       "slug": "tuck-back-lever",
       "sets": 3,
       "seconds": 15,
       "rest": 120
      },
      {
       "slug": "curl-de-biceps-en-anillas-pies-apoyados",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "elevacion-de-piernas-estiradas-colgado-en-barra",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "A una pierna",
   "weeks": 3,
   "desc": "Más palanca.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "single-leg-straddle-back-lever",
       "sets": 5,
       "seconds": 6,
       "rest": 150
      },
      {
       "slug": "advanced-tuck-back-lever",
       "sets": 3,
       "seconds": 12,
       "rest": 120
      },
      {
       "slug": "dominadas-supinas-con-lastre",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 150
      }
     ]
    }
   ]
  },
  {
   "name": "Back lever completo",
   "weeks": 3,
   "desc": "Intentos del estático final.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "back-lever-completo",
       "sets": 6,
       "seconds": 4,
       "rest": 180
      },
      {
       "slug": "single-leg-straddle-back-lever",
       "sets": 3,
       "seconds": 10,
       "rest": 150
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL000"
},
{
 "id": "plancha",
 "group": "Habilidades",
 "name": "Plancha: de cero a tuck planche",
 "level": "Principiante–intermedio",
 "perWeek": 2,
 "minutes": 45,
 "equipment": [
  "Paralelas o paralettes",
  "Cajón"
 ],
 "prereq": [
  [
   "flexiones-estandar-neutras-en-suelo",
   20
  ]
 ],
 "goal": "Preparar muñecas y hombros y sostener una tuck planche.",
 "phases": [
  {
   "name": "Hombros y muñecas",
   "weeks": 2,
   "desc": "Empujes inclinados y apoyos en paralelas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-en-v-pike-push-ups",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "flexiones-declinadas-estandar",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "plancha-alta-con-toque-de-hombro",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      },
      {
       "slug": "support-hold-en-paralelas",
       "sets": 3,
       "seconds": 20,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Equilibrio sobre manos",
   "weeks": 2,
   "desc": "Cuervo y rana para sentir el peso delante.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "crow-pose-posicion-del-cuervo",
       "sets": 4,
       "seconds": 15,
       "rest": 90
      },
      {
       "slug": "frog-stand-posicion-de-la-rana",
       "sets": 4,
       "seconds": 10,
       "rest": 90
      },
      {
       "slug": "flexiones-pseudo-planche",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      },
      {
       "slug": "flexiones-en-v-con-pies-elevados",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Lean planche",
   "weeks": 3,
   "desc": "Inclinación hacia delante con brazos rectos.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "lean-planche-inclinacion-de-plancha",
       "sets": 5,
       "seconds": 15,
       "rest": 90
      },
      {
       "slug": "flexiones-pseudo-planche",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "frog-stand-posicion-de-la-rana",
       "sets": 3,
       "seconds": 20,
       "rest": 90
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Tuck planche",
   "weeks": 3,
   "desc": "Despegar los pies con rodillas recogidas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "tuck-planche-en-suelo-paralelas",
       "sets": 5,
       "seconds": 6,
       "rest": 120
      },
      {
       "slug": "lean-planche-inclinacion-de-plancha",
       "sets": 4,
       "seconds": 20,
       "rest": 90
      },
      {
       "slug": "flexiones-pseudo-planche",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "hold-de-handstand-contra-la-pared-cara-a-la-pared",
       "sets": 3,
       "seconds": 20,
       "rest": 90
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL032"
},
{
 "id": "plancha-avanzada",
 "group": "Habilidades",
 "name": "Maestría en planchas: de tuck a full",
 "level": "Avanzado",
 "perWeek": 3,
 "minutes": 50,
 "equipment": [
  "Paralelas o paralettes"
 ],
 "prereq": [
  [
   "tuck-planche-en-suelo-paralelas",
   10
  ]
 ],
 "goal": "Llegar a la straddle planche y después a la full planche.",
 "phases": [
  {
   "name": "Tuck sólido",
   "weeks": 3,
   "desc": "Tuck planche larga y pseudo planche.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "tuck-planche-en-suelo-paralelas",
       "sets": 5,
       "seconds": 10,
       "rest": 120
      },
      {
       "slug": "lean-planche-inclinacion-de-plancha",
       "sets": 4,
       "seconds": 25,
       "rest": 90
      },
      {
       "slug": "flexiones-pseudo-planche",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "fondos-profundos-en-paralelas",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Advanced tuck",
   "weeks": 4,
   "desc": "Espalda plana y cadera a la altura de hombros.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "advanced-tuck-planche",
       "sets": 6,
       "seconds": 5,
       "rest": 150
      },
      {
       "slug": "tuck-planche-en-suelo-paralelas",
       "sets": 3,
       "seconds": 12,
       "rest": 120
      },
      {
       "slug": "flexiones-pseudo-planche",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "fondos-en-paralelas-con-lastre-10kg-a-20kg",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 150
      }
     ]
    }
   ]
  },
  {
   "name": "Straddle",
   "weeks": 4,
   "desc": "Piernas abiertas y extendidas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "straddle-planche-en-suelo-paralelas",
       "sets": 6,
       "seconds": 3,
       "rest": 180
      },
      {
       "slug": "advanced-tuck-planche",
       "sets": 4,
       "seconds": 8,
       "rest": 150
      },
      {
       "slug": "flexiones-negativas-en-planche",
       "sets": 4,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 150
      }
     ]
    }
   ]
  },
  {
   "name": "Full planche",
   "weeks": 4,
   "desc": "Piernas juntas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "full-planche-en-paralelas-suelo",
       "sets": 6,
       "seconds": 2,
       "rest": 180
      },
      {
       "slug": "straddle-planche-en-suelo-paralelas",
       "sets": 4,
       "seconds": 5,
       "rest": 180
      },
      {
       "slug": "flexiones-en-straddle-planche",
       "sets": 3,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL006"
},
{
 "id": "pino",
 "group": "Habilidades",
 "name": "Pino libre (handstand)",
 "level": "Principiante–intermedio",
 "perWeek": 3,
 "minutes": 30,
 "equipment": [
  "Pared"
 ],
 "prereq": [
  [
   "flexiones-en-v-pike-push-ups",
   8
  ]
 ],
 "goal": "Mantener el pino libre 30 segundos o más.",
 "phases": [
  {
   "name": "Muñecas y hombros",
   "weeks": 2,
   "desc": "Fuerza por encima de la cabeza y línea corporal.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-en-v-pike-push-ups",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "plancha-alta-con-toque-de-hombro",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      },
      {
       "slug": "caminata-en-pared-hacia-handstand",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 90
      },
      {
       "slug": "hollow-body-hold-posicion-de-barco",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Pino de espaldas a la pared",
   "weeks": 3,
   "desc": "Acumular tiempo boca abajo.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "hold-de-handstand-pino-contra-la-pared-espalda-a-la-pared",
       "sets": 5,
       "seconds": 30,
       "rest": 60
      },
      {
       "slug": "caminata-en-pared-hacia-handstand",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 90
      },
      {
       "slug": "flexiones-en-v-con-pies-elevados",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "hollow-body-hold-posicion-de-barco",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Cara a la pared",
   "weeks": 3,
   "desc": "Línea recta y hombros abiertos.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "hold-de-handstand-contra-la-pared-cara-a-la-pared",
       "sets": 5,
       "seconds": 30,
       "rest": 90
      },
      {
       "slug": "elevaciones-escapulares-en-handstand",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "crow-pose-posicion-del-cuervo",
       "sets": 3,
       "seconds": 20,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Pino libre",
   "weeks": 4,
   "desc": "Muchos intentos cortos.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "pino-libre-handstand-hold",
       "sets": 8,
       "seconds": 5,
       "rest": 60
      },
      {
       "slug": "hold-de-handstand-contra-la-pared-cara-a-la-pared",
       "sets": 3,
       "seconds": 45,
       "rest": 90
      },
      {
       "slug": "elevaciones-escapulares-en-handstand",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL037"
},
{
 "id": "flexiones-de-pino",
 "group": "Habilidades",
 "name": "Flexiones de pino (HSPU)",
 "level": "Intermedio",
 "perWeek": 3,
 "minutes": 40,
 "equipment": [
  "Pared",
  "Paralelas o bloques"
 ],
 "prereq": [
  [
   "hold-de-handstand-contra-la-pared-cara-a-la-pared",
   30
  ]
 ],
 "goal": "Hacer flexiones de pino en pared y las primeras libres.",
 "phases": [
  {
   "name": "Pike profundas",
   "weeks": 3,
   "desc": "Empuje vertical con pies elevados.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-en-v-con-pies-elevados",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "flexiones-en-v-profundas-en-paralelas-o-bloques",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "hold-de-handstand-contra-la-pared-cara-a-la-pared",
       "sets": 3,
       "seconds": 30,
       "rest": 90
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Negativas en pared",
   "weeks": 3,
   "desc": "Bajadas lentas hasta la cabeza.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-de-pino-excentricas-en-pared",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "flexiones-en-v-profundas-en-paralelas-o-bloques",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "hold-de-handstand-contra-la-pared-cara-a-la-pared",
       "sets": 3,
       "seconds": 45,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "HSPU en pared",
   "weeks": 4,
   "desc": "Repeticiones completas en pared.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-de-pino-asistidas-en-pared-wall-hspu",
       "sets": 5,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "flexiones-de-pino-excentricas-en-pared",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "fondos-profundos-en-paralelas",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Hacia la libre",
   "weeks": 4,
   "desc": "Volumen en pared e intentos libres.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-de-pino-asistidas-en-pared-wall-hspu",
       "sets": 5,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 150
      },
      {
       "slug": "flexiones-de-pino-libre-handstand-push-up-hspu",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "pino-libre-handstand-hold",
       "sets": 4,
       "seconds": 15,
       "rest": 90
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL027"
},
{
 "id": "press-a-pino",
 "group": "Habilidades",
 "name": "Press a pino",
 "level": "Avanzado",
 "perWeek": 3,
 "minutes": 45,
 "equipment": [
  "Paralelas o suelo"
 ],
 "prereq": [
  [
   "pino-libre-handstand-hold",
   10
  ],
  [
   "l-sit-en-suelo-paralelas",
   10
  ]
 ],
 "goal": "Subir a pino por fuerza, primero agrupado y después en straddle.",
 "phases": [
  {
   "name": "Compresión",
   "weeks": 3,
   "desc": "Cadera y abdomen para levantar las piernas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "compresion-pike-activa",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "l-sit-en-suelo-paralelas",
       "sets": 4,
       "seconds": 10,
       "rest": 90
      },
      {
       "slug": "pino-libre-handstand-hold",
       "sets": 4,
       "seconds": 15,
       "rest": 90
      },
      {
       "slug": "flexiones-en-v-profundas-en-paralelas-o-bloques",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Tuck press",
   "weeks": 4,
   "desc": "Subir con las rodillas recogidas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "subida-a-pino-por-fuerza-con-rodillas-agrupadas-tuck-press",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 150
      },
      {
       "slug": "tuck-v-sit-en-paralelas",
       "sets": 3,
       "seconds": 8,
       "rest": 120
      },
      {
       "slug": "pino-libre-handstand-hold",
       "sets": 4,
       "seconds": 20,
       "rest": 90
      },
      {
       "slug": "flexiones-de-pino-asistidas-en-pared-wall-hspu",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 150
      }
     ]
    }
   ]
  },
  {
   "name": "Straddle press",
   "weeks": 4,
   "desc": "Piernas abiertas y extendidas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "press-de-pino-desde-parado-en-straddle-straddle-press-to-handstand",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "subida-a-pino-por-fuerza-con-rodillas-agrupadas-tuck-press",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "tuck-v-sit-en-paralelas",
       "sets": 3,
       "seconds": 12,
       "rest": 120
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL029"
},
{
 "id": "muscle-up",
 "group": "Habilidades",
 "name": "Tu primer muscle-up",
 "level": "Intermedio",
 "perWeek": 3,
 "minutes": 45,
 "equipment": [
  "Barra de dominadas"
 ],
 "prereq": [
  [
   "dominadas-pronas-clasicas-pull-ups",
   8
  ],
  [
   "fondos-en-barras-paralelas-libres",
   10
  ]
 ],
 "goal": "Pasar por encima de la barra, primero con impulso y después estricto.",
 "phases": [
  {
   "name": "Tirón alto",
   "weeks": 3,
   "desc": "Dominadas al pecho y fondos en barra.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-al-pecho-chest-to-bar",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "fondos-en-barra-recta",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "balanceo-controlado-en-barra-kipping-swing-basico",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 10,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Explosividad",
   "weeks": 3,
   "desc": "Llevar la barra a la cintura.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-explosivas-a-la-cintura",
       "sets": 5,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 150
      },
      {
       "slug": "dominadas-al-pecho-chest-to-bar",
       "sets": 4,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "fondos-en-barra-recta",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      },
      {
       "slug": "pullover-en-barra-fija-subida-de-cadera-a-la-barra",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Transición",
   "weeks": 3,
   "desc": "Muscle-up con impulso.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "muscle-up-con-kipping-en-barra",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 150
      },
      {
       "slug": "dominadas-explosivas-a-la-cintura",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "fondos-en-barra-recta",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Estricto",
   "weeks": 3,
   "desc": "Sin impulso.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "muscle-up-estricto-en-barra",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "muscle-up-con-kipping-en-barra",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "dominadas-con-lastre-10kg-a-20kg",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 150
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL004"
},
{
 "id": "muscle-up-anillas",
 "group": "Habilidades",
 "name": "Muscle-up en anillas",
 "level": "Intermedio–avanzado",
 "perWeek": 3,
 "minutes": 45,
 "equipment": [
  "Anillas"
 ],
 "prereq": [
  [
   "fondos-en-anillas",
   5
  ],
  [
   "dominadas-pronas-clasicas-pull-ups",
   8
  ]
 ],
 "goal": "Hacer el muscle-up en anillas con agarre falso.",
 "phases": [
  {
   "name": "Estabilidad en anillas",
   "weeks": 3,
   "desc": "Apoyo, fondos y dominadas en anillas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "support-hold-en-anillas",
       "sets": 4,
       "seconds": 20,
       "rest": 60
      },
      {
       "slug": "fondos-en-anillas",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "dominadas-en-anillas-neutras-giratorias",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "remo-en-anillas-con-pies-elevados",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Agarre falso",
   "weeks": 4,
   "desc": "Dominadas con agarre falso hasta el pecho.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-con-agarre-falso-false-grip-pull-ups",
       "sets": 4,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 150
      },
      {
       "slug": "fondos-en-anillas",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "dominadas-al-pecho-chest-to-bar",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "support-hold-en-anillas",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Muscle-up",
   "weeks": 4,
   "desc": "Transición completa.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "muscle-up-en-anillas",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "dominadas-con-agarre-falso-false-grip-pull-ups",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "fondos-en-anillas",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL028"
},
{
 "id": "dominada-una-mano",
 "group": "Habilidades",
 "name": "Dominada a una mano",
 "level": "Avanzado",
 "perWeek": 3,
 "minutes": 50,
 "equipment": [
  "Barra de dominadas",
  "Toalla o goma",
  "Lastre"
 ],
 "prereq": [
  [
   "dominadas-pronas-clasicas-pull-ups",
   15
  ]
 ],
 "goal": "Conseguir una dominada a una mano limpia.",
 "phases": [
  {
   "name": "Fuerza unilateral",
   "weeks": 4,
   "desc": "Arqueras, lastre y agarre comando.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-arqueras-archer-pull-ups",
       "sets": 5,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "dominadas-con-lastre-10kg-a-20kg",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 180
      },
      {
       "slug": "dominadas-isometricas-arriba-a-90-grados",
       "sets": 4,
       "rest": 120,
       "seconds": 20
      },
      {
       "slug": "dominadas-commando-agarre-en-linea",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Asistidas",
   "weeks": 4,
   "desc": "Una mano con ayuda de toalla o goma.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-a-una-mano-asistidas-con-toalla-banda",
       "sets": 5,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 180
      },
      {
       "slug": "dominadas-excentricas-a-una-mano",
       "sets": 4,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "dominadas-arqueras-archer-pull-ups",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 150
      }
     ]
    }
   ]
  },
  {
   "name": "Menos ayuda",
   "weeks": 4,
   "desc": "Toalla baja y lastre pesado.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-a-una-mano-en-toalla",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "dominadas-excentricas-a-una-mano",
       "sets": 4,
       "repsMin": 2,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "dominadas-con-lastre-pesado-50-peso-corporal",
       "sets": 3,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 210
      }
     ]
    }
   ]
  },
  {
   "name": "Intentos",
   "weeks": 4,
   "desc": "Repeticiones sueltas sin ayuda.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominada-a-una-mano-limpia-one-arm-pull-up-oap",
       "sets": 6,
       "repsMin": 1,
       "repsMax": 2,
       "rest": 210
      },
      {
       "slug": "dominadas-excentricas-a-una-mano",
       "sets": 3,
       "repsMin": 2,
       "repsMax": 3,
       "rest": 180
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL007"
},
{
 "id": "bandera",
 "group": "Habilidades",
 "name": "Bandera humana",
 "level": "Avanzado",
 "perWeek": 3,
 "minutes": 40,
 "equipment": [
  "Espaldera o poste vertical",
  "Barra de dominadas"
 ],
 "prereq": [
  [
   "dominadas-pronas-clasicas-pull-ups",
   8
  ],
  [
   "plancha-lateral",
   45
  ]
 ],
 "goal": "Sostener la bandera humana completa.",
 "phases": [
  {
   "name": "Core lateral",
   "weeks": 3,
   "desc": "Oblicuos y hombros.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "plancha-lateral",
       "sets": 4,
       "seconds": 30,
       "rest": 60
      },
      {
       "slug": "elevacion-de-piernas-estiradas-colgado-en-barra",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "hold-de-handstand-contra-la-pared-cara-a-la-pared",
       "sets": 3,
       "seconds": 30,
       "rest": 90
      },
      {
       "slug": "limpiaparabrisas-en-suelo",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Bandera tuck",
   "weeks": 4,
   "desc": "Primer estático en el poste.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "bandera-humana-tuck-tuck-human-flag",
       "sets": 5,
       "seconds": 5,
       "rest": 150
      },
      {
       "slug": "limpiaparabrisas-colgado-en-barra-windshield-wipers",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "plancha-lateral",
       "sets": 3,
       "seconds": 45,
       "rest": 60
      },
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Bandera completa",
   "weeks": 4,
   "desc": "Abrir y extender piernas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "bandera-humana-tuck-tuck-human-flag",
       "sets": 4,
       "seconds": 10,
       "rest": 150
      },
      {
       "slug": "bandera-humana-completa-human-flag",
       "sets": 5,
       "seconds": 2,
       "rest": 180
      },
      {
       "slug": "limpiaparabrisas-colgado-en-barra-windshield-wipers",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL009"
},
{
 "id": "lsit-vsit",
 "group": "Habilidades",
 "name": "L-sit y V-sit",
 "level": "Principiante–avanzado",
 "perWeek": 3,
 "minutes": 30,
 "equipment": [
  "Paralelas o paralettes",
  "Barra de dominadas"
 ],
 "prereq": [
  [
   "plancha-frontal-sobre-antebrazos",
   30
  ]
 ],
 "goal": "Sostener un L-sit sólido y llegar al V-sit.",
 "phases": [
  {
   "name": "Apoyo y compresión",
   "weeks": 2,
   "desc": "Hombros abajo y abdomen fuerte.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "support-hold-en-paralelas",
       "sets": 4,
       "seconds": 30,
       "rest": 60
      },
      {
       "slug": "elevacion-de-rodillas-en-paralelas-colgado",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "isometria-de-compresion-abdominal-sentado",
       "sets": 3,
       "rest": 60,
       "seconds": 20
      },
      {
       "slug": "hollow-body-hold-posicion-de-barco",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "L-sit",
   "weeks": 3,
   "desc": "Piernas rectas y paralelas al suelo.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "l-sit-en-suelo-paralelas",
       "sets": 5,
       "seconds": 10,
       "rest": 90
      },
      {
       "slug": "elevacion-de-piernas-estiradas-colgado-en-barra",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "compresion-pike-activa",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Tuck V-sit",
   "weeks": 3,
   "desc": "Llevar la cadera atrás y subir piernas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "l-sit-en-suelo-paralelas",
       "sets": 4,
       "seconds": 20,
       "rest": 90
      },
      {
       "slug": "tuck-v-sit-en-paralelas",
       "sets": 5,
       "seconds": 5,
       "rest": 120
      },
      {
       "slug": "toques-de-pies-a-la-barra-toes-to-bar",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "V-sit",
   "weeks": 4,
   "desc": "Piernas por encima de la horizontal.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "v-sit-en-paralelas",
       "sets": 6,
       "seconds": 3,
       "rest": 150
      },
      {
       "slug": "tuck-v-sit-en-paralelas",
       "sets": 3,
       "seconds": 12,
       "rest": 120
      },
      {
       "slug": "l-sit-en-anillas",
       "sets": 3,
       "seconds": 15,
       "rest": 90
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL038"
},
{
 "id": "freestyle-barra",
 "group": "Habilidades",
 "name": "Swing 360 y giros en barra",
 "level": "Intermedio",
 "perWeek": 2,
 "minutes": 40,
 "equipment": [
  "Barra de dominadas (dos barras para el lache)"
 ],
 "prereq": [
  [
   "dominadas-pronas-clasicas-pull-ups",
   5
  ]
 ],
 "goal": "Dominar el balanceo, la vuelta atrás y los primeros giros en barra.",
 "phases": [
  {
   "name": "Balanceo y agarre",
   "weeks": 2,
   "desc": "Controlar el swing sin soltar.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "balanceo-controlado-en-barra-kipping-swing-basico",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "pullover-en-barra-fija-subida-de-cadera-a-la-barra",
       "sets": 4,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 120
      },
      {
       "slug": "mantenimiento-de-suspension-pasiva-activa-colgado",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      },
      {
       "slug": "elevacion-de-rodillas-en-paralelas-colgado",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Vueltas y salidas",
   "weeks": 3,
   "desc": "Back hip circle y salida por debajo.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "entrada-en-vuelta-atras-en-barra-back-hip-circle",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      },
      {
       "slug": "salida-de-barra-por-balanceo-underbar-dismount",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      },
      {
       "slug": "pullover-en-barra-fija-subida-de-cadera-a-la-barra",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Giros",
   "weeks": 3,
   "desc": "180 y 360 sobre la barra.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "giro-de-180-360-en-barra-bar-spin-360-spin",
       "sets": 5,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 120
      },
      {
       "slug": "salto-de-barra-a-barra-lache-basico",
       "sets": 4,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 150
      },
      {
       "slug": "entrada-en-vuelta-atras-en-barra-back-hip-circle",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 120
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL010"
},
{
 "id": "piernas",
 "group": "Hipertrofia",
 "name": "Piernas más fuertes",
 "level": "Principiante–intermedio",
 "perWeek": 2,
 "minutes": 40,
 "equipment": [
  "Banco o cajón"
 ],
 "prereq": [
  [
   "sentadillas-libres-de-peso-corporal",
   20
  ]
 ],
 "goal": "Piernas más grandes y fuertes sin pesas, hasta el pistol squat.",
 "phases": [
  {
   "name": "Base",
   "weeks": 3,
   "desc": "Volumen a dos piernas y búlgara.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "sentadilla-bulgara",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "sentadillas-profundas",
       "sets": 4,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 60
      },
      {
       "slug": "elevacion-de-pelvis-en-suelo-glute-bridge",
       "sets": 4,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "elevacion-de-gemelos-a-dos-una-pierna",
       "sets": 4,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 60
      },
      {
       "slug": "elevacion-tibial-contra-pared",
       "sets": 3,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 45
      }
     ]
    }
   ]
  },
  {
   "name": "Una pierna",
   "weeks": 3,
   "desc": "Trabajo unilateral y femorales.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "sentadilla-asistida-a-una-pierna",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "sentadilla-cosaca-cossack-squats",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "curl-nordico-asistido-excentrico-nordic-hamstring-curl",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      },
      {
       "slug": "subidas-a-banco-cajon-step-ups",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "sentadilla-isometrica-en-pared-wall-sit",
       "sets": 3,
       "seconds": 45,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Pistol",
   "weeks": 3,
   "desc": "Primeras pistol y potencia.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "skater-squats-sentadilla-del-patinador",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "sentadilla-pistola-pistol-squat",
       "sets": 4,
       "repsMin": 2,
       "repsMax": 5,
       "rest": 120
      },
      {
       "slug": "sentadilla-sissi-sissy-squat",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "curl-nordico-asistido-excentrico-nordic-hamstring-curl",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 120
      },
      {
       "slug": "salto-a-cajon-alto-box-jumps",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Volumen avanzado",
   "weeks": 3,
   "desc": "Pistol y shrimp con más repeticiones.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "sentadilla-pistola-pistol-squat",
       "sets": 5,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "sentadilla-shrimp-sentadilla-camaron-nivel-1-2",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      },
      {
       "slug": "sentadilla-bulgara-con-salto",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "curl-nordico-asistido-excentrico-nordic-hamstring-curl",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 8,
       "rest": 120
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL019"
},
{
 "id": "anillas-hipertrofia",
 "group": "Hipertrofia",
 "name": "Hipertrofia con anillas",
 "level": "Intermedio",
 "perWeek": 3,
 "minutes": 50,
 "equipment": [
  "Anillas"
 ],
 "prereq": [
  [
   "fondos-en-barras-paralelas-libres",
   8
  ],
  [
   "dominadas-pronas-clasicas-pull-ups",
   5
  ]
 ],
 "goal": "Ganar masa muscular en torso usando la inestabilidad de las anillas.",
 "phases": [
  {
   "name": "Adaptación",
   "weeks": 3,
   "desc": "Rango completo y control.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-en-anillas",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "remo-australiano-en-anillas",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 90
      },
      {
       "slug": "fondos-en-anillas",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "curl-de-biceps-en-anillas-pies-apoyados",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "facepulls-y-pajaros-con-peso-corporal-en-anillas",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "support-hold-en-anillas",
       "sets": 3,
       "seconds": 20,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Volumen",
   "weeks": 4,
   "desc": "Más series en el rango de 8 a 12.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "fondos-en-anillas",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      },
      {
       "slug": "dominadas-en-anillas-neutras-giratorias",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "flexiones-arqueadas-en-anillas",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "remo-en-anillas-con-pies-elevados",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "aperturas-en-anillas-ring-flyes-angulo-medio",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Intensidad",
   "weeks": 4,
   "desc": "Variantes más duras.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "fondos-en-anillas-con-rotacion-externa-al-final",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "remo-a-una-mano-en-anillas",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "press-de-hombros-en-anillas-pike-push-ups-en-anillas",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "curl-de-biceps-colgado-en-anillas",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "l-sit-en-anillas",
       "sets": 3,
       "seconds": 15,
       "rest": 60
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL015"
},
{
 "id": "lastrada",
 "group": "Fuerza",
 "name": "Calistenia lastrada",
 "level": "Intermedio–avanzado",
 "perWeek": 3,
 "minutes": 60,
 "equipment": [
  "Barra de dominadas",
  "Paralelas",
  "Cinturón de lastre y discos"
 ],
 "prereq": [
  [
   "dominadas-pronas-clasicas-pull-ups",
   10
  ],
  [
   "fondos-en-barras-paralelas-libres",
   15
  ]
 ],
 "goal": "Fuerza máxima en dominadas y fondos añadiendo peso. Cuando dominas un rango, la app te propone +2,5 kg.",
 "phases": [
  {
   "name": "Adaptación al lastre",
   "weeks": 3,
   "desc": "Cargas moderadas y técnica.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-con-lastre-10kg-a-20kg",
       "sets": 5,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 180
      },
      {
       "slug": "fondos-en-paralelas-con-lastre-10kg-a-20kg",
       "sets": 5,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 180
      },
      {
       "slug": "sentadilla-bulgara",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      },
      {
       "slug": "flexiones-con-lastre-10kg-a-20kg",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Fuerza",
   "weeks": 4,
   "desc": "Menos repeticiones, más descanso.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-con-lastre-10kg-a-20kg",
       "sets": 5,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 210
      },
      {
       "slug": "fondos-en-paralelas-con-lastre-10kg-a-20kg",
       "sets": 5,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 210
      },
      {
       "slug": "dominadas-supinas-con-lastre",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 180
      },
      {
       "slug": "sentadilla-pistola-con-lastre-5kg-a-15kg",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 150
      }
     ]
    }
   ]
  },
  {
   "name": "Pesado",
   "weeks": 4,
   "desc": "Cargas altas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-con-lastre-pesado-50-peso-corporal",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 240
      },
      {
       "slug": "fondos-en-paralelas-con-lastre-pesado-50-peso-corporal",
       "sets": 5,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 240
      },
      {
       "slug": "pistol-squat-con-lastre-pesado-20kg",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 180
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL046"
},
{
 "id": "resistencia",
 "group": "Resistencia",
 "name": "Resistencia calisténica",
 "level": "Intermedio",
 "perWeek": 3,
 "minutes": 60,
 "equipment": [
  "Barra de dominadas",
  "Paralelas"
 ],
 "prereq": [
  [
   "dominadas-pronas-clasicas-pull-ups",
   8
  ],
  [
   "fondos-en-barras-paralelas-libres",
   12
  ],
  [
   "flexiones-estandar-neutras-en-suelo",
   25
  ]
 ],
 "goal": "Más repeticiones máximas en los básicos y mejor fondo físico.",
 "phases": [
  {
   "name": "Base de volumen",
   "weeks": 3,
   "desc": "Muchas series a ritmo cómodo.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 5,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 5,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      },
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 4,
       "repsMin": 15,
       "repsMax": 25,
       "rest": 90
      },
      {
       "slug": "sentadillas-profundas",
       "sets": 4,
       "repsMin": 20,
       "repsMax": 30,
       "rest": 60
      },
      {
       "slug": "burpees",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Fuerza",
   "weeks": 3,
   "desc": "Variantes duras para subir el techo.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-explosivas-a-la-cintura",
       "sets": 5,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "fondos-profundos-en-paralelas",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "flexiones-arqueadas-archer-push-ups",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      },
      {
       "slug": "sentadilla-con-salto-squat-jumps",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Series largas",
   "weeks": 4,
   "desc": "Cerca del máximo sin llegar al fallo.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 180
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 4,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 150
      },
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 3,
       "repsMin": 25,
       "repsMax": 40,
       "rest": 120
      },
      {
       "slug": "escaladores-mountain-climbers",
       "sets": 3,
       "repsMin": 40,
       "repsMax": 60,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Resistencia alta",
   "weeks": 4,
   "desc": "Pocas series muy largas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 3,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 210
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 3,
       "repsMin": 20,
       "repsMax": 30,
       "rest": 180
      },
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 3,
       "repsMin": 40,
       "repsMax": 50,
       "rest": 150
      },
      {
       "slug": "burpees",
       "sets": 3,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 90
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL040"
},
{
 "id": "dominadas-oposiciones",
 "group": "Resistencia",
 "name": "Dominadas para pruebas físicas",
 "level": "Principiante–avanzado",
 "perWeek": 3,
 "minutes": 50,
 "equipment": [
  "Barra de dominadas",
  "Barra baja"
 ],
 "prereq": [
  [
   "dominadas-supinas-chin-ups",
   5
  ]
 ],
 "goal": "Subir tu máximo de dominadas para pruebas de policía, bombero o ejército. Solo cubre las dominadas: las marcas y la técnica exigida las fija cada convocatoria.",
 "phases": [
  {
   "name": "Acondicionamiento",
   "weeks": 2,
   "desc": "Supinas, isométricos y aguante colgado.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 5,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 120
      },
      {
       "slug": "dominadas-isometricas-arriba-a-90-grados",
       "sets": 4,
       "rest": 90,
       "seconds": 20
      },
      {
       "slug": "remo-australiano-con-agarre-ancho",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 90
      },
      {
       "slug": "mantenimiento-de-suspension-pasiva-activa-colgado",
       "sets": 3,
       "seconds": 45,
       "rest": 60
      },
      {
       "slug": "escaladores-mountain-climbers",
       "sets": 3,
       "repsMin": 20,
       "repsMax": 30,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Agarre prono",
   "weeks": 3,
   "desc": "Las pronas pasan a ser el eje.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 5,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "dominadas-negativas-bajada-controlada",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 120
      },
      {
       "slug": "remo-australiano-elevado-en-banco",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Volumen",
   "weeks": 3,
   "desc": "Más series de pronas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 6,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "dominadas-con-agarre-neutro",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "remo-australiano-elevado-en-banco",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 90
      },
      {
       "slug": "elevacion-de-rodillas-en-paralelas-colgado",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Resistencia",
   "weeks": 3,
   "desc": "Series más largas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 150
      },
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 150
      },
      {
       "slug": "dominadas-isometricas-arriba-a-90-grados",
       "sets": 3,
       "rest": 90,
       "seconds": 20
      },
      {
       "slug": "mantenimiento-de-suspension-pasiva-activa-colgado",
       "sets": 3,
       "seconds": 60,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Potencia",
   "weeks": 3,
   "desc": "Explosivas y al pecho.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 18,
       "rest": 180
      },
      {
       "slug": "dominadas-explosivas-a-la-cintura",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "dominadas-al-pecho-chest-to-bar",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "sentadilla-con-salto-squat-jumps",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Pico",
   "weeks": 3,
   "desc": "Máximo de repeticiones con técnica estricta.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 3,
       "repsMin": 15,
       "repsMax": 22,
       "rest": 180
      },
      {
       "slug": "dominadas-con-lastre-10kg-a-20kg",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 2,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 150
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL018"
},
{
 "id": "movilidad",
 "group": "Movilidad",
 "name": "Movilidad y flexibilidad",
 "level": "Todos",
 "perWeek": 3,
 "minutes": 25,
 "equipment": [
  "Ninguno (un palo o goma, un banco)"
 ],
 "prereq": [],
 "goal": "Más movilidad en muñecas, hombros y cadera para entrenar mejor y con menos molestias. Hazlo después de entrenar o en días de descanso.",
 "phases": [
  {
   "name": "Básica",
   "weeks": 2,
   "desc": "Muñecas, hombros, pecho e isquios.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "estiramiento-de-munecas",
       "sets": 3,
       "seconds": 30,
       "rest": 20
      },
      {
       "slug": "estiramiento-de-hombros-en-barra-baja",
       "sets": 3,
       "seconds": 30,
       "rest": 20
      },
      {
       "slug": "estiramiento-de-pectoral-en-pared",
       "sets": 3,
       "seconds": 30,
       "rest": 20
      },
      {
       "slug": "estiramiento-pike-sentado",
       "sets": 3,
       "seconds": 30,
       "rest": 20
      },
      {
       "slug": "gato-camello",
       "sets": 2,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 20
      }
     ]
    }
   ]
  },
  {
   "name": "Intermedia",
   "weeks": 3,
   "desc": "Apertura de hombros y cadera.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dislocaciones-de-hombro-con-palo",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 30
      },
      {
       "slug": "apertura-toracica-en-banco",
       "sets": 3,
       "seconds": 30,
       "rest": 20
      },
      {
       "slug": "pancake-apertura-de-piernas",
       "sets": 3,
       "seconds": 40,
       "rest": 20
      },
      {
       "slug": "estiramiento-flexor-de-cadera",
       "sets": 3,
       "seconds": 40,
       "rest": 20
      },
      {
       "slug": "sentadilla-profunda-mantenida",
       "sets": 3,
       "seconds": 45,
       "rest": 20
      }
     ]
    }
   ]
  },
  {
   "name": "Avanzada",
   "weeks": 4,
   "desc": "Compresión de cadera y puente.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "compresion-pike-activa",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 45
      },
      {
       "slug": "pancake-apertura-de-piernas",
       "sets": 4,
       "seconds": 60,
       "rest": 20
      },
      {
       "slug": "estiramiento-pike-sentado",
       "sets": 4,
       "seconds": 60,
       "rest": 20
      },
      {
       "slug": "apertura-toracica-en-banco",
       "sets": 3,
       "seconds": 45,
       "rest": 20
      },
      {
       "slug": "puente-desde-el-suelo",
       "sets": 3,
       "seconds": 15,
       "rest": 45
      }
     ]
    }
   ]
  }
 ],
 "ref": "PL020"
},
{
 "id": "circuito-cuerpo-completo",
 "ref": "PL005",
 "group": "Resistencia",
 "name": "Circuito cuerpo completo",
 "level": "Principiante–intermedio",
 "perWeek": 3,
 "minutes": 35,
 "equipment": [
  "Barra de dominadas",
  "Paralelas"
 ],
 "prereq": [
  [
   "flexiones-estandar-neutras-en-suelo",
   10
  ]
 ],
 "goal": "Entrenar todo el cuerpo en formato circuito: poco descanso entre ejercicios para fuerza y fondo a la vez.",
 "phases": [
  {
   "name": "Circuito base",
   "weeks": 3,
   "desc": "Descansos de 30 s entre ejercicios.",
   "sessions": [
    {
     "name": "Circuito",
     "items": [
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 30
      },
      {
       "slug": "remo-australiano-neutro",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 30
      },
      {
       "slug": "sentadillas-profundas",
       "sets": 4,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 30
      },
      {
       "slug": "fondos-en-banco-silla",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 30
      },
      {
       "slug": "escaladores-mountain-climbers",
       "sets": 4,
       "repsMin": 20,
       "repsMax": 30,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Circuito intermedio",
   "weeks": 3,
   "desc": "Dominadas y fondos dentro del circuito.",
   "sessions": [
    {
     "name": "Circuito",
     "items": [
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 4,
       "repsMin": 4,
       "repsMax": 8,
       "rest": 30
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 10,
       "rest": 30
      },
      {
       "slug": "sentadilla-con-salto-squat-jumps",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 30
      },
      {
       "slug": "flexiones-diamante-en-suelo",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 30
      },
      {
       "slug": "burpees",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Circuito avanzado",
   "weeks": 4,
   "desc": "Más volumen y menos pausa.",
   "sessions": [
    {
     "name": "Circuito",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 5,
       "repsMin": 5,
       "repsMax": 10,
       "rest": 30
      },
      {
       "slug": "fondos-profundos-en-paralelas",
       "sets": 5,
       "repsMin": 6,
       "repsMax": 12,
       "rest": 30
      },
      {
       "slug": "skater-squats-sentadilla-del-patinador",
       "sets": 5,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 30
      },
      {
       "slug": "toques-de-pies-a-la-barra-toes-to-bar",
       "sets": 5,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 30
      },
      {
       "slug": "burpees",
       "sets": 5,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "straddle-planche",
 "ref": "PL033",
 "group": "Habilidades",
 "name": "Straddle planche",
 "level": "Avanzado",
 "perWeek": 3,
 "minutes": 50,
 "equipment": [
  "Paralelas o paralettes"
 ],
 "prereq": [
  [
   "tuck-planche-en-suelo-paralelas",
   10
  ]
 ],
 "goal": "Pasar de la tuck planche a sostener la straddle planche.",
 "phases": [
  {
   "name": "Tuck largo",
   "weeks": 3,
   "desc": "Tiempo bajo tensión en tuck.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "tuck-planche-en-suelo-paralelas",
       "sets": 5,
       "seconds": 12,
       "rest": 120
      },
      {
       "slug": "lean-planche-inclinacion-de-plancha",
       "sets": 4,
       "seconds": 25,
       "rest": 90
      },
      {
       "slug": "flexiones-pseudo-planche",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "fondos-profundos-en-paralelas",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Advanced tuck",
   "weeks": 4,
   "desc": "Espalda plana.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "advanced-tuck-planche",
       "sets": 6,
       "seconds": 6,
       "rest": 150
      },
      {
       "slug": "flexiones-pseudo-planche-en-anillas",
       "sets": 4,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "fondos-en-paralelas-con-lastre-10kg-a-20kg",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 150
      }
     ]
    }
   ]
  },
  {
   "name": "Straddle",
   "weeks": 4,
   "desc": "Abrir piernas y extenderlas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "straddle-planche-en-suelo-paralelas",
       "sets": 6,
       "seconds": 4,
       "rest": 180
      },
      {
       "slug": "advanced-tuck-planche",
       "sets": 3,
       "seconds": 10,
       "rest": 150
      },
      {
       "slug": "flexiones-negativas-en-planche",
       "sets": 4,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 150
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "full-planche",
 "ref": "PL034",
 "group": "Habilidades",
 "name": "Full planche",
 "level": "Élite",
 "perWeek": 3,
 "minutes": 55,
 "equipment": [
  "Paralelas o paralettes"
 ],
 "prereq": [
  [
   "straddle-planche-en-suelo-paralelas",
   5
  ]
 ],
 "goal": "De la straddle a la full planche y las primeras flexiones en plancha.",
 "phases": [
  {
   "name": "Straddle sólida",
   "weeks": 4,
   "desc": "Más tiempo y repeticiones en straddle.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "straddle-planche-en-suelo-paralelas",
       "sets": 6,
       "seconds": 6,
       "rest": 180
      },
      {
       "slug": "flexiones-en-straddle-planche",
       "sets": 4,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "fondos-suspendidos-sin-apoyo-de-pies-tuck-planche-dips",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 180
      }
     ]
    }
   ]
  },
  {
   "name": "Full planche",
   "weeks": 5,
   "desc": "Piernas juntas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "full-planche-en-paralelas-suelo",
       "sets": 6,
       "seconds": 3,
       "rest": 180
      },
      {
       "slug": "straddle-planche-en-suelo-paralelas",
       "sets": 4,
       "seconds": 8,
       "rest": 180
      },
      {
       "slug": "flexiones-negativas-en-planche",
       "sets": 4,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 180
      }
     ]
    }
   ]
  },
  {
   "name": "Flexiones en plancha",
   "weeks": 4,
   "desc": "Dinámico en la posición final.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-en-full-planche",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 210
      },
      {
       "slug": "full-planche-en-paralelas-suelo",
       "sets": 4,
       "seconds": 5,
       "rest": 180
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "straddle-press",
 "ref": "PL011",
 "group": "Habilidades",
 "name": "Straddle press",
 "level": "Avanzado",
 "perWeek": 3,
 "minutes": 45,
 "equipment": [
  "Suelo o paralettes"
 ],
 "prereq": [
  [
   "pino-libre-handstand-hold",
   20
  ],
  [
   "pancake-apertura-de-piernas",
   30
  ]
 ],
 "goal": "Subir a pino con piernas abiertas desde parado.",
 "phases": [
  {
   "name": "Apertura y compresión",
   "weeks": 3,
   "desc": "Flexibilidad de cadera y fuerza para levantar piernas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "pancake-apertura-de-piernas",
       "sets": 4,
       "seconds": 45,
       "rest": 30
      },
      {
       "slug": "compresion-pike-activa",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "pino-libre-handstand-hold",
       "sets": 5,
       "seconds": 20,
       "rest": 90
      },
      {
       "slug": "l-sit-en-suelo-paralelas",
       "sets": 3,
       "seconds": 15,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Press asistido",
   "weeks": 4,
   "desc": "Subir apoyando pies en un cajón.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "subida-a-pino-por-fuerza-con-rodillas-agrupadas-tuck-press",
       "sets": 5,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 150
      },
      {
       "slug": "elevaciones-escapulares-en-handstand",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "tuck-v-sit-en-paralelas",
       "sets": 3,
       "seconds": 10,
       "rest": 120
      },
      {
       "slug": "pancake-apertura-de-piernas",
       "sets": 3,
       "seconds": 60,
       "rest": 30
      }
     ]
    }
   ]
  },
  {
   "name": "Straddle press",
   "weeks": 4,
   "desc": "Repeticiones completas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "press-de-pino-desde-parado-en-straddle-straddle-press-to-handstand",
       "sets": 6,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "pino-libre-handstand-hold",
       "sets": 4,
       "seconds": 30,
       "rest": 90
      },
      {
       "slug": "compresion-pike-activa",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 60
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "pino-clusters",
 "ref": "PL003",
 "group": "Habilidades",
 "name": "Flexiones de pino · método clusters",
 "level": "Intermedio–avanzado",
 "perWeek": 3,
 "minutes": 45,
 "equipment": [
  "Pared",
  "Paralelas o bloques"
 ],
 "prereq": [
  [
   "flexiones-de-pino-excentricas-en-pared",
   3
  ]
 ],
 "goal": "Sumar volumen de flexiones de pino con muchas series cortas (clusters) y descansos breves, sin llegar al fallo.",
 "phases": [
  {
   "name": "Clusters en pike",
   "weeks": 3,
   "desc": "Muchas series de pocas repeticiones.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-en-v-profundas-en-paralelas-o-bloques",
       "sets": 8,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 45
      },
      {
       "slug": "flexiones-de-pino-excentricas-en-pared",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 2,
       "rest": 60
      },
      {
       "slug": "hold-de-handstand-contra-la-pared-cara-a-la-pared",
       "sets": 3,
       "seconds": 40,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Clusters en pared",
   "weeks": 4,
   "desc": "Flexiones de pino en pared en bloques cortos.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-de-pino-asistidas-en-pared-wall-hspu",
       "sets": 10,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 45
      },
      {
       "slug": "flexiones-en-v-profundas-en-paralelas-o-bloques",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "fondos-profundos-en-paralelas",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Clusters con déficit",
   "weeks": 4,
   "desc": "Más recorrido.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "flexiones-de-pino-profundas-en-paralelas-deficit-hspu",
       "sets": 8,
       "repsMin": 1,
       "repsMax": 2,
       "rest": 60
      },
      {
       "slug": "flexiones-de-pino-asistidas-en-pared-wall-hspu",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "pino-libre-handstand-hold",
       "sets": 4,
       "seconds": 20,
       "rest": 90
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "impossible-dip",
 "ref": "PL012",
 "group": "Habilidades",
 "name": "Impossible dip",
 "level": "Élite",
 "perWeek": 3,
 "minutes": 45,
 "equipment": [
  "Paralelas",
  "Barra recta"
 ],
 "prereq": [
  [
   "fondos-en-barras-paralelas-libres",
   20
  ]
 ],
 "goal": "Llegar al fondo imposible: bajar hasta apoyar antebrazos y volver a subir.",
 "phases": [
  {
   "name": "Tríceps y codos",
   "weeks": 3,
   "desc": "Extensiones de tríceps y fondos en barra.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "extension-de-triceps-en-barra-baja",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "flexiones-esfinge-extension-de-triceps-en-suelo",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "fondos-en-barra-recta",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      },
      {
       "slug": "fondos-profundos-en-paralelas",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Fondos rusos",
   "weeks": 4,
   "desc": "Pasar por antebrazos.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "fondos-rusos-russian-dips-en-paralelas",
       "sets": 5,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "extension-de-triceps-a-una-mano",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 120
      },
      {
       "slug": "fondos-en-paralelas-con-lastre-10kg-a-20kg",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 150
      }
     ]
    }
   ]
  },
  {
   "name": "Impossible dip",
   "weeks": 4,
   "desc": "Repeticiones del movimiento final.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "fondos-imposibles-en-barra-recta",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "fondos-imposibles-impossible-dips-en-paralelas",
       "sets": 4,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "fondos-rusos-russian-dips-en-paralelas",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 150
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "requisitos",
 "ref": "PL013",
 "group": "Fuerza",
 "name": "Requisitos calisténicos",
 "level": "Principiante–intermedio",
 "perWeek": 3,
 "minutes": 50,
 "equipment": [
  "Barra de dominadas",
  "Paralelas",
  "Pared"
 ],
 "prereq": [
  [
   "dominadas-pronas-clasicas-pull-ups",
   3
  ],
  [
   "flexiones-estandar-neutras-en-suelo",
   10
  ]
 ],
 "goal": "Conseguir la base que piden casi todas las habilidades: 10 dominadas, 20 fondos, 30 flexiones, L-sit de 15 s, pino en pared de 30 s y pistol squat.",
 "phases": [
  {
   "name": "Volumen base",
   "weeks": 3,
   "desc": "Todos los básicos en el mismo entreno.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 120
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 20,
       "rest": 90
      },
      {
       "slug": "l-sit-en-suelo-paralelas",
       "sets": 3,
       "seconds": 8,
       "rest": 90
      },
      {
       "slug": "sentadilla-asistida-a-una-pierna",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Más carga",
   "weeks": 4,
   "desc": "Más repeticiones y pino en pared.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 5,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 5,
       "repsMin": 8,
       "repsMax": 14,
       "rest": 120
      },
      {
       "slug": "hold-de-handstand-contra-la-pared-cara-a-la-pared",
       "sets": 3,
       "seconds": 30,
       "rest": 90
      },
      {
       "slug": "l-sit-en-suelo-paralelas",
       "sets": 4,
       "seconds": 12,
       "rest": 90
      },
      {
       "slug": "sentadilla-pistola-pistol-squat",
       "sets": 3,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Test de requisitos",
   "weeks": 4,
   "desc": "Acercarse a las cifras objetivo.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 4,
       "repsMin": 7,
       "repsMax": 10,
       "rest": 150
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 4,
       "repsMin": 12,
       "repsMax": 20,
       "rest": 150
      },
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 3,
       "repsMin": 20,
       "repsMax": 30,
       "rest": 120
      },
      {
       "slug": "l-sit-en-suelo-paralelas",
       "sets": 3,
       "seconds": 15,
       "rest": 90
      },
      {
       "slug": "sentadilla-pistola-pistol-squat",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "hefesto",
 "ref": "PL016",
 "group": "Habilidades",
 "name": "Hefesto",
 "level": "Élite",
 "perWeek": 3,
 "minutes": 50,
 "equipment": [
  "Barra de dominadas",
  "Anillas (opcional)"
 ],
 "prereq": [
  [
   "back-lever-completo",
   5
  ],
  [
   "dominadas-supinas-con-lastre",
   5
  ]
 ],
 "goal": "Subir desde back lever con agarre supino hasta encima de la barra. Exige mucho a bíceps y codos: progresa despacio.",
 "phases": [
  {
   "name": "Bíceps y back lever",
   "weeks": 4,
   "desc": "Fuerza de flexión de codo con brazos por detrás.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "curl-de-biceps-colgado-en-anillas",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "dominadas-supinas-con-lastre",
       "sets": 4,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "back-lever-completo",
       "sets": 4,
       "seconds": 6,
       "rest": 150
      },
      {
       "slug": "remo-australiano-supino-enfocado-en-biceps",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Negativas",
   "weeks": 4,
   "desc": "Bajar desde arriba hasta back lever.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "hefesto-negativo-en-barra-supinacion",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "curl-de-biceps-colgado-en-anillas",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "back-lever-completo",
       "sets": 3,
       "seconds": 8,
       "rest": 150
      }
     ]
    }
   ]
  },
  {
   "name": "Hefesto",
   "weeks": 4,
   "desc": "Repeticiones completas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "hefesto-dinamico-en-barra",
       "sets": 5,
       "repsMin": 1,
       "repsMax": 2,
       "rest": 210
      },
      {
       "slug": "hefesto-negativo-en-barra-supinacion",
       "sets": 3,
       "repsMin": 2,
       "repsMax": 3,
       "rest": 180
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "oposiciones-femenino",
 "ref": "PL017",
 "group": "Resistencia",
 "name": "Pruebas físicas: suspensión y dominadas",
 "level": "Principiante–intermedio",
 "perWeek": 3,
 "minutes": 45,
 "equipment": [
  "Barra de dominadas",
  "Barra baja"
 ],
 "prereq": [
  [
   "mantenimiento-de-suspension-pasiva-activa-colgado",
   20
  ]
 ],
 "goal": "Preparar las pruebas de tren superior que se piden a menudo en oposiciones: suspensión con brazos flexionados y dominadas. Comprueba la prueba exacta en tu convocatoria.",
 "phases": [
  {
   "name": "Agarre y espalda",
   "weeks": 3,
   "desc": "Aguantes colgada y remos.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "mantenimiento-de-suspension-pasiva-activa-colgado",
       "sets": 4,
       "seconds": 30,
       "rest": 60
      },
      {
       "slug": "remo-australiano-con-barra-alta",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "suspension-con-brazos-flexionados",
       "sets": 4,
       "seconds": 10,
       "rest": 90
      },
      {
       "slug": "dominadas-negativas-bajada-controlada",
       "sets": 3,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Suspensión flexionada",
   "weeks": 4,
   "desc": "Más tiempo con la barbilla sobre la barra.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "suspension-con-brazos-flexionados",
       "sets": 5,
       "seconds": 15,
       "rest": 120
      },
      {
       "slug": "dominadas-asistidas-con-banda-elastica",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      },
      {
       "slug": "dominadas-negativas-bajada-controlada",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      },
      {
       "slug": "remo-australiano-neutro",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Dominadas",
   "weeks": 4,
   "desc": "Primeras dominadas completas y suspensiones largas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "suspension-con-brazos-flexionados",
       "sets": 4,
       "seconds": 25,
       "rest": 120
      },
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 4,
       "repsMin": 1,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 3,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 150
      }
     ]
    }
   ]
  },
  {
   "name": "Pico",
   "weeks": 3,
   "desc": "Marcas máximas con técnica estricta.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "suspension-con-brazos-flexionados",
       "sets": 3,
       "seconds": 40,
       "rest": 150
      },
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 8,
       "rest": 150
      },
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 10,
       "rest": 150
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "postura-pino-planchas",
 "ref": "PL021",
 "group": "Movilidad",
 "name": "Corrección de postura en pino y planchas",
 "level": "Principiante–intermedio",
 "perWeek": 3,
 "minutes": 25,
 "equipment": [
  "Pared",
  "Paralelas"
 ],
 "prereq": [],
 "goal": "Corregir la línea corporal: escápulas, pelvis y hombros abiertos para que el pino y las planchas sean limpios.",
 "phases": [
  {
   "name": "Escápulas y pelvis",
   "weeks": 2,
   "desc": "Protracción, retroversión y cuerpo hueco.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "protraccion-escapular-en-plancha",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 45
      },
      {
       "slug": "hollow-body-hold-posicion-de-barco",
       "sets": 4,
       "seconds": 20,
       "rest": 45
      },
      {
       "slug": "flexiones-escapulares",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 45
      },
      {
       "slug": "estiramiento-de-hombros-en-barra-baja",
       "sets": 3,
       "seconds": 30,
       "rest": 20
      }
     ]
    }
   ]
  },
  {
   "name": "Línea en pared",
   "weeks": 3,
   "desc": "Alineación boca abajo.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "hold-de-handstand-contra-la-pared-cara-a-la-pared",
       "sets": 5,
       "seconds": 20,
       "rest": 60
      },
      {
       "slug": "elevaciones-escapulares-en-handstand",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 60
      },
      {
       "slug": "apertura-toracica-en-banco",
       "sets": 3,
       "seconds": 40,
       "rest": 20
      },
      {
       "slug": "estiramiento-de-munecas",
       "sets": 3,
       "seconds": 30,
       "rest": 20
      }
     ]
    }
   ]
  },
  {
   "name": "Plancha limpia",
   "weeks": 3,
   "desc": "Lean y frog con escápulas activas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "lean-planche-inclinacion-de-plancha",
       "sets": 5,
       "seconds": 10,
       "rest": 60
      },
      {
       "slug": "frog-stand-posicion-de-la-rana",
       "sets": 4,
       "seconds": 15,
       "rest": 60
      },
      {
       "slug": "protraccion-escapular-en-plancha",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 45
      },
      {
       "slug": "hollow-body-rock-bamboleo-en-hollow",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 45
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "one-arm-front-lever",
 "ref": "PL022",
 "group": "Habilidades",
 "name": "Front lever a una mano",
 "level": "Élite",
 "perWeek": 3,
 "minutes": 55,
 "equipment": [
  "Barra de dominadas"
 ],
 "prereq": [
  [
   "front-lever-completo-full-front-lever",
   8
  ]
 ],
 "goal": "Sostener el front lever con un solo brazo.",
 "phases": [
  {
   "name": "Front lever sólido",
   "weeks": 4,
   "desc": "Más tiempo y dinámicos a dos manos.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "front-lever-completo-full-front-lever",
       "sets": 5,
       "seconds": 10,
       "rest": 180
      },
      {
       "slug": "dominadas-mecanicas-a-una-mano-high-lever",
       "sets": 4,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 150
      },
      {
       "slug": "dominadas-con-lastre-pesado-50-peso-corporal",
       "sets": 3,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 180
      }
     ]
    }
   ]
  },
  {
   "name": "Asimetría",
   "weeks": 4,
   "desc": "Cargar más un brazo: arqueras y toalla.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-arqueadas-en-anillas",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "dominadas-a-una-mano-asistidas-con-toalla-banda",
       "sets": 4,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 180
      },
      {
       "slug": "front-lever-en-anillas",
       "sets": 4,
       "seconds": 8,
       "rest": 180
      }
     ]
    }
   ]
  },
  {
   "name": "Una mano",
   "weeks": 5,
   "desc": "Intentos del estático final, en tuck primero.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "front-lever-a-una-mano-one-arm-front-lever",
       "sets": 6,
       "seconds": 2,
       "rest": 210
      },
      {
       "slug": "front-lever-completo-full-front-lever",
       "sets": 3,
       "seconds": 10,
       "rest": 180
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "hipertrofia-avanzada-anillas",
 "ref": "PL023",
 "group": "Hipertrofia",
 "name": "Hipertrofia avanzada en anillas",
 "level": "Avanzado",
 "perWeek": 4,
 "minutes": 60,
 "equipment": [
  "Anillas",
  "Lastre (opcional)"
 ],
 "prereq": [
  [
   "fondos-en-anillas",
   12
  ],
  [
   "dominadas-pronas-clasicas-pull-ups",
   12
  ]
 ],
 "goal": "Más masa en torso con variantes duras de anillas y lastre.",
 "phases": [
  {
   "name": "Volumen",
   "weeks": 4,
   "desc": "Dos sesiones de empuje y dos de tirón.",
   "sessions": [
    {
     "name": "Empuje",
     "items": [
      {
       "slug": "fondos-en-anillas-con-rotacion-externa-al-final",
       "sets": 5,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      },
      {
       "slug": "flexiones-arqueadas-en-anillas",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "aperturas-en-anillas-ring-flyes-angulo-medio",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 60
      },
      {
       "slug": "press-de-hombros-en-anillas-pike-push-ups-en-anillas",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      }
     ]
    },
    {
     "name": "Tirón",
     "items": [
      {
       "slug": "dominadas-en-anillas-neutras-giratorias",
       "sets": 5,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      },
      {
       "slug": "remo-a-una-mano-en-anillas",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "curl-de-biceps-colgado-en-anillas",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 60
      },
      {
       "slug": "facepulls-y-pajaros-con-peso-corporal-en-anillas",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Intensidad",
   "weeks": 4,
   "desc": "Lastre y variantes búlgaras.",
   "sessions": [
    {
     "name": "Empuje",
     "items": [
      {
       "slug": "fondos-bulgaros-en-anillas",
       "sets": 5,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 150
      },
      {
       "slug": "flexiones-con-lastre-en-anillas",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "flexiones-pseudo-planche-en-anillas",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      }
     ]
    },
    {
     "name": "Tirón",
     "items": [
      {
       "slug": "dominadas-en-anillas-con-lastre-pesado",
       "sets": 5,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 180
      },
      {
       "slug": "dominadas-arqueadas-en-anillas",
       "sets": 4,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "curl-de-biceps-colgado-en-anillas",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 60
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "fisico-atletico",
 "ref": "PL026",
 "group": "Hipertrofia",
 "name": "Físico atlético (estética)",
 "level": "Intermedio",
 "perWeek": 4,
 "minutes": 55,
 "equipment": [
  "Barra de dominadas",
  "Paralelas"
 ],
 "prereq": [
  [
   "dominadas-pronas-clasicas-pull-ups",
   6
  ],
  [
   "fondos-en-barras-paralelas-libres",
   10
  ]
 ],
 "goal": "Espalda ancha, hombros y brazos marcados: hipertrofia orientada a estética con algo de explosividad.",
 "phases": [
  {
   "name": "Base estética",
   "weeks": 4,
   "desc": "Torso A/B con volumen alto.",
   "sessions": [
    {
     "name": "Torso A",
     "items": [
      {
       "slug": "dominadas-con-agarre-ancho",
       "sets": 5,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "fondos-profundos-en-paralelas",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      },
      {
       "slug": "flexiones-en-v-con-pies-elevados",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "curl-de-biceps-en-anillas-pies-apoyados",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "toques-de-pies-a-la-barra-toes-to-bar",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      }
     ]
    },
    {
     "name": "Torso B",
     "items": [
      {
       "slug": "dominadas-al-pecho-chest-to-bar",
       "sets": 4,
       "repsMin": 4,
       "repsMax": 8,
       "rest": 150
      },
      {
       "slug": "flexiones-arqueadas-archer-push-ups",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "remo-australiano-a-una-mano",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "extension-de-triceps-en-barra-baja",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "dragon-flag-negativo-bajada-controlada",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Potencia y volumen",
   "weeks": 4,
   "desc": "Explosivos y lastre ligero.",
   "sessions": [
    {
     "name": "Torso A",
     "items": [
      {
       "slug": "dominadas-con-lastre-10kg-a-20kg",
       "sets": 5,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 150
      },
      {
       "slug": "fondos-en-paralelas-con-lastre-10kg-a-20kg",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 150
      },
      {
       "slug": "flexiones-explosivas-despegando-manos",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      },
      {
       "slug": "curl-de-biceps-colgado-en-anillas",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 60
      }
     ]
    },
    {
     "name": "Torso B",
     "items": [
      {
       "slug": "dominadas-explosivas-a-la-cintura",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      },
      {
       "slug": "flexiones-de-pino-asistidas-en-pared-wall-hspu",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "remo-en-anillas-con-pies-elevados",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "limpiaparabrisas-colgado-en-barra-windshield-wipers",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "kettlebell",
 "ref": "PL030",
 "group": "Hipertrofia",
 "name": "Kettlebell · hipertrofia cuerpo completo",
 "level": "Intermedio",
 "perWeek": 3,
 "minutes": 45,
 "equipment": [
  "Kettlebell (1 o 2)"
 ],
 "prereq": [],
 "goal": "Ganar músculo en todo el cuerpo con una kettlebell, combinando ejercicios básicos y balísticos. Sube de peso cuando la app te diga que dominas el rango.",
 "phases": [
  {
   "name": "Técnica",
   "weeks": 3,
   "desc": "Bisagra de cadera, sentadilla y empujes básicos.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "kb-peso-muerto-rumano",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "kb-sentadilla-goblet",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 90
      },
      {
       "slug": "kb-press-suelo",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "kb-remo-una-mano",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "kb-swing-ruso",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Hipertrofia",
   "weeks": 4,
   "desc": "Más volumen y trabajo unilateral.",
   "sessions": [
    {
     "name": "A",
     "items": [
      {
       "slug": "kb-sentadilla-goblet",
       "sets": 4,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 90
      },
      {
       "slug": "kb-press-hombro-una-mano",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "kb-remo-una-mano",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "kb-curl",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      }
     ]
    },
    {
     "name": "B",
     "items": [
      {
       "slug": "kb-swing-ruso",
       "sets": 5,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 90
      },
      {
       "slug": "kb-zancada-goblet",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "kb-press-suelo",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 90
      },
      {
       "slug": "kb-cargada-una-mano",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 8,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Potencia",
   "weeks": 4,
   "desc": "Balísticos completos.",
   "sessions": [
    {
     "name": "A",
     "items": [
      {
       "slug": "kb-arrancada-una-mano",
       "sets": 5,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "kb-thruster",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "kb-remo-una-mano",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 90
      }
     ]
    },
    {
     "name": "B",
     "items": [
      {
       "slug": "kb-turkish-get-up",
       "sets": 4,
       "repsMin": 2,
       "repsMax": 3,
       "rest": 120
      },
      {
       "slug": "kb-swing-ruso",
       "sets": 5,
       "repsMin": 20,
       "repsMax": 25,
       "rest": 90
      },
      {
       "slug": "kb-press-hombro-una-mano",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 10,
       "rest": 90
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "ganar-masa",
 "ref": "PL035",
 "group": "Hipertrofia",
 "name": "Ganar masa (para quien le cuesta engordar)",
 "level": "Principiante–intermedio",
 "perWeek": 3,
 "minutes": 50,
 "equipment": [
  "Barra de dominadas",
  "Paralelas",
  "Lastre (opcional)"
 ],
 "prereq": [
  [
   "flexiones-estandar-neutras-en-suelo",
   10
  ]
 ],
 "goal": "Ganar peso y músculo con pocos ejercicios básicos, descansos largos y progresión constante. Sin superávit calórico no funciona.",
 "phases": [
  {
   "name": "Base",
   "weeks": 4,
   "desc": "Básicos de 8 a 12 repeticiones.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 10,
       "rest": 150
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 12,
       "rest": 150
      },
      {
       "slug": "sentadilla-bulgara",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      },
      {
       "slug": "remo-australiano-neutro",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "Carga",
   "weeks": 4,
   "desc": "Variantes más duras o lastre.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 150
      },
      {
       "slug": "fondos-profundos-en-paralelas",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 150
      },
      {
       "slug": "sentadilla-asistida-a-una-pierna",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "flexiones-declinadas-estandar",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Lastre",
   "weeks": 4,
   "desc": "Añadir peso a los básicos.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-con-lastre-10kg-a-20kg",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 180
      },
      {
       "slug": "fondos-en-paralelas-con-lastre-10kg-a-20kg",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 180
      },
      {
       "slug": "sentadilla-pistola-pistol-squat",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 6,
       "rest": 150
      },
      {
       "slug": "remo-en-anillas-con-pies-elevados",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "resistencia-elite",
 "ref": "PL036",
 "group": "Resistencia",
 "name": "Resistencia élite",
 "level": "Avanzado",
 "perWeek": 3,
 "minutes": 70,
 "equipment": [
  "Barra de dominadas",
  "Paralelas"
 ],
 "prereq": [
  [
   "dominadas-pronas-clasicas-pull-ups",
   15
  ],
  [
   "fondos-en-barras-paralelas-libres",
   25
  ],
  [
   "flexiones-estandar-neutras-en-suelo",
   40
  ]
 ],
 "goal": "Series muy largas en los básicos: más de 20 dominadas, 40 fondos y 60 flexiones.",
 "phases": [
  {
   "name": "Volumen alto",
   "weeks": 3,
   "desc": "Muchas series submáximas.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 8,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 8,
       "repsMin": 12,
       "repsMax": 18,
       "rest": 90
      },
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 5,
       "repsMin": 25,
       "repsMax": 35,
       "rest": 90
      },
      {
       "slug": "sentadillas-profundas",
       "sets": 4,
       "repsMin": 30,
       "repsMax": 40,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Densidad",
   "weeks": 4,
   "desc": "Menos descanso.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 6,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 6,
       "repsMin": 15,
       "repsMax": 25,
       "rest": 60
      },
      {
       "slug": "burpees",
       "sets": 5,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 60
      },
      {
       "slug": "toques-de-pies-a-la-barra-toes-to-bar",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Series máximas",
   "weeks": 4,
   "desc": "Pocas series al límite técnico.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 3,
       "repsMin": 18,
       "repsMax": 25,
       "rest": 240
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 3,
       "repsMin": 30,
       "repsMax": 40,
       "rest": 210
      },
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 3,
       "repsMin": 50,
       "repsMax": 60,
       "rest": 180
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "torso-pierna-principiantes",
 "ref": "PL041",
 "group": "Hipertrofia",
 "name": "Torso / pierna para principiantes",
 "level": "Principiante",
 "perWeek": 4,
 "minutes": 40,
 "equipment": [
  "Barra baja",
  "Banco o silla"
 ],
 "prereq": [],
 "goal": "Primer programa dividido: dos días de torso y dos de pierna y core.",
 "phases": [
  {
   "name": "Adaptación",
   "weeks": 3,
   "desc": "Variantes sencillas.",
   "sessions": [
    {
     "name": "Torso",
     "items": [
      {
       "slug": "flexiones-inclinadas-en-banco",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "remo-australiano-con-barra-alta",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "fondos-en-banco-silla",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "flexiones-en-v-pike-push-ups",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "dominadas-en-barra-baja-con-pies-apoyados",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      }
     ]
    },
    {
     "name": "Pierna y core",
     "items": [
      {
       "slug": "sentadillas-libres-de-peso-corporal",
       "sets": 4,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 60
      },
      {
       "slug": "zancadas-lunges-alternas-traseras",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 60
      },
      {
       "slug": "elevacion-de-pelvis-en-suelo-glute-bridge",
       "sets": 4,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "plancha-frontal-sobre-antebrazos",
       "sets": 3,
       "seconds": 30,
       "rest": 45
      },
      {
       "slug": "elevacion-de-piernas-en-suelo-lying-leg-raises",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Progreso",
   "weeks": 4,
   "desc": "Flexiones en suelo y búlgaras.",
   "sessions": [
    {
     "name": "Torso",
     "items": [
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "remo-australiano-neutro",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "dominadas-asistidas-con-banda-elastica",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      },
      {
       "slug": "flexiones-en-v-pike-push-ups",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "fondos-asistidos-con-gomas",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      }
     ]
    },
    {
     "name": "Pierna y core",
     "items": [
      {
       "slug": "sentadilla-bulgara",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "sentadilla-cosaca-cossack-squats",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "elevacion-de-gemelos-a-dos-una-pierna",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "hollow-body-hold-posicion-de-barco",
       "sets": 3,
       "seconds": 25,
       "rest": 45
      },
      {
       "slug": "superman-hold",
       "sets": 3,
       "seconds": 25,
       "rest": 45
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "pasavallas",
 "ref": "PL024",
 "group": "Habilidades",
 "name": "Pasavallas en barra",
 "level": "Intermedio",
 "perWeek": 2,
 "minutes": 35,
 "equipment": [
  "Barra de dominadas o barra media"
 ],
 "prereq": [
  [
   "muscle-up-con-kipping-en-barra",
   1
  ]
 ],
 "goal": "Pasar las piernas por encima de la barra desde el apoyo con un salto controlado. Aprende la técnica con vídeo y entrena sobre suelo blando.",
 "phases": [
  {
   "name": "Apoyo y compresión",
   "weeks": 2,
   "desc": "Estar cómodo encima de la barra y subir piernas rápido.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "support-hold-en-paralelas",
       "sets": 4,
       "seconds": 20,
       "rest": 60
      },
      {
       "slug": "fondos-en-barra-recta",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 120
      },
      {
       "slug": "compresion-pike-activa",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 15,
       "rest": 60
      },
      {
       "slug": "toques-de-pies-a-la-barra-toes-to-bar",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      }
     ]
    }
   ]
  },
  {
   "name": "Entradas",
   "weeks": 3,
   "desc": "Muscle-up y vueltas para ganar confianza.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "muscle-up-con-kipping-en-barra",
       "sets": 4,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 150
      },
      {
       "slug": "entrada-en-vuelta-atras-en-barra-back-hip-circle",
       "sets": 4,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      },
      {
       "slug": "sentadilla-con-salto-squat-jumps",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 10,
       "rest": 60
      }
     ]
    }
   ]
  },
  {
   "name": "Pasavallas",
   "weeks": 3,
   "desc": "El movimiento completo.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "pasavallas-en-barra",
       "sets": 6,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 120
      },
      {
       "slug": "muscle-up-con-kipping-en-barra",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "gap",
 "ref": "PL025",
 "group": "Habilidades",
 "name": "GAP: salto entre barras",
 "level": "Avanzado",
 "perWeek": 2,
 "minutes": 40,
 "equipment": [
  "Dos barras separadas"
 ],
 "prereq": [
  [
   "salto-de-barra-a-barra-lache-basico",
   1
  ]
 ],
 "goal": "Saltar de una barra a otra separada con control. Empieza con poca distancia y sobre suelo blando.",
 "phases": [
  {
   "name": "Balanceo y agarre",
   "weeks": 2,
   "desc": "Un swing potente y agarre seguro.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "balanceo-controlado-en-barra-kipping-swing-basico",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "mantenimiento-de-suspension-pasiva-activa-colgado",
       "sets": 4,
       "seconds": 40,
       "rest": 60
      },
      {
       "slug": "dominadas-explosivas-a-la-cintura",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      }
     ]
    }
   ]
  },
  {
   "name": "Lache",
   "weeks": 3,
   "desc": "Soltar y volver a coger.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "salto-de-barra-a-barra-lache-basico",
       "sets": 6,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 150
      },
      {
       "slug": "salida-de-barra-por-balanceo-underbar-dismount",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      }
     ]
    }
   ]
  },
  {
   "name": "GAP",
   "weeks": 3,
   "desc": "Más distancia poco a poco.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "gap-salto-entre-barras",
       "sets": 6,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 180
      },
      {
       "slug": "salto-de-barra-a-barra-lache-basico",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "tornado-360",
 "ref": "PL014",
 "group": "Habilidades",
 "name": "Tornado 360",
 "level": "Avanzado",
 "perWeek": 2,
 "minutes": 40,
 "equipment": [
  "Barra de dominadas"
 ],
 "prereq": [
  [
   "giro-de-180-360-en-barra-bar-spin-360-spin",
   1
  ]
 ],
 "goal": "Encadenar el giro de 360 grados alrededor de la barra con más amplitud. Aprende la técnica con vídeo y entrena sobre suelo blando.",
 "phases": [
  {
   "name": "Giros básicos",
   "weeks": 3,
   "desc": "180 y 360 con control.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "balanceo-controlado-en-barra-kipping-swing-basico",
       "sets": 4,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "giro-de-180-360-en-barra-bar-spin-360-spin",
       "sets": 5,
       "repsMin": 2,
       "repsMax": 4,
       "rest": 120
      },
      {
       "slug": "dominadas-explosivas-a-la-cintura",
       "sets": 3,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 150
      }
     ]
    }
   ]
  },
  {
   "name": "Potencia",
   "weeks": 3,
   "desc": "Más impulso y core para girar.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "giro-de-180-360-en-barra-bar-spin-360-spin",
       "sets": 5,
       "repsMin": 3,
       "repsMax": 5,
       "rest": 120
      },
      {
       "slug": "toques-de-pies-a-la-barra-toes-to-bar",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "360-muscle-up",
       "sets": 3,
       "repsMin": 1,
       "repsMax": 2,
       "rest": 180
      }
     ]
    }
   ]
  },
  {
   "name": "Tornado",
   "weeks": 3,
   "desc": "El movimiento completo.",
   "sessions": [
    {
     "name": "Sesión",
     "items": [
      {
       "slug": "tornado-360-en-barra",
       "sets": 6,
       "repsMin": 1,
       "repsMax": 3,
       "rest": 150
      },
      {
       "slug": "giro-de-180-360-en-barra-bar-spin-360-spin",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 120
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "inicio",
 "group": "Fuerza",
 "name": "Iniciación · cuerpo completo",
 "level": "Principiante",
 "perWeek": 3,
 "minutes": 40,
 "equipment": [
  "Barra baja",
  "Barra de dominadas"
 ],
 "prereq": [],
 "goal": "Dos sesiones de cuerpo completo que se alternan, para empezar o volver tras un parón.",
 "legacyOrder": [
  "A",
  "B"
 ],
 "phases": [
  {
   "name": "Plan completo",
   "weeks": 4,
   "desc": "Dos sesiones de cuerpo completo que se alternan, para empezar o volver tras un parón.",
   "sessions": [
    {
     "name": "Cuerpo completo A",
     "items": [
      {
       "slug": "flexiones-inclinadas-en-banco",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "remo-australiano-con-barra-alta",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "sentadillas-libres-de-peso-corporal",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 20,
       "rest": 60
      },
      {
       "slug": "plancha-frontal-sobre-antebrazos",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      },
      {
       "slug": "elevacion-de-pelvis-en-suelo-glute-bridge",
       "sets": 3,
       "repsMin": 12,
       "repsMax": 15,
       "rest": 60
      }
     ]
    },
    {
     "name": "Cuerpo completo B",
     "items": [
      {
       "slug": "flexiones-con-rodillas-apoyadas",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "dominadas-en-barra-baja-con-pies-apoyados",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "zancadas-lunges-alternas-traseras",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 60
      },
      {
       "slug": "mantenimiento-de-suspension-pasiva-activa-colgado",
       "sets": 3,
       "seconds": 20,
       "rest": 60
      },
      {
       "slug": "elevacion-de-piernas-en-suelo-lying-leg-raises",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 60
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "ppl",
 "group": "Hipertrofia",
 "name": "Empuje · Tirón · Piernas",
 "level": "Principiante–intermedio",
 "perWeek": 3,
 "minutes": 45,
 "equipment": [
  "Barra baja",
  "Barra de dominadas",
  "Banco"
 ],
 "prereq": [],
 "goal": "Un día por patrón: más volumen por grupo y más recuperación.",
 "legacyOrder": [
  "E",
  "T",
  "P"
 ],
 "phases": [
  {
   "name": "Plan completo",
   "weeks": 6,
   "desc": "Un día por patrón: más volumen por grupo y más recuperación.",
   "sessions": [
    {
     "name": "Empuje A",
     "items": [
      {
       "slug": "flexiones-estandar-neutras-en-suelo",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "flexiones-declinadas-estandar",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "fondos-en-banco-silla",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 75
      },
      {
       "slug": "flexiones-en-v-pike-push-ups",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 75
      },
      {
       "slug": "plancha-frontal-sobre-antebrazos",
       "sets": 3,
       "seconds": 40,
       "rest": 60
      }
     ]
    },
    {
     "name": "Tirón A",
     "items": [
      {
       "slug": "remo-australiano-neutro",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "dominadas-asistidas-con-banda-elastica",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "dominadas-supinas-asistidas",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "hollow-body-hold-posicion-de-barco",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      }
     ]
    },
    {
     "name": "Piernas y core",
     "items": [
      {
       "slug": "sentadillas-libres-de-peso-corporal",
       "sets": 4,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 60
      },
      {
       "slug": "sentadilla-bulgara",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "zancadas-lunges-alternas-traseras",
       "sets": 3,
       "repsMin": 10,
       "repsMax": 12,
       "rest": 75
      },
      {
       "slug": "crunch-abdominal-en-suelo",
       "sets": 3,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 45
      },
      {
       "slug": "superman-hold",
       "sets": 3,
       "seconds": 30,
       "rest": 45
      }
     ]
    }
   ]
  }
 ]
},
{
 "id": "torso-pierna",
 "group": "Hipertrofia",
 "name": "Intermedio · torso / pierna",
 "level": "Intermedio",
 "perWeek": 4,
 "minutes": 50,
 "equipment": [
  "Barra de dominadas",
  "Paralelas",
  "Anillas"
 ],
 "prereq": [],
 "goal": "Cuatro días: dos de torso y dos de pierna y core.",
 "legacyOrder": [
  "T1",
  "P1",
  "T2",
  "P2"
 ],
 "phases": [
  {
   "name": "Plan completo",
   "weeks": 8,
   "desc": "Cuatro días: dos de torso y dos de pierna y core.",
   "sessions": [
    {
     "name": "Torso 1",
     "items": [
      {
       "slug": "dominadas-pronas-clasicas-pull-ups",
       "sets": 4,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 120
      },
      {
       "slug": "fondos-en-barras-paralelas-libres",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "remo-en-anillas-con-pies-elevados",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "flexiones-en-v-con-pies-elevados",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "l-sit-en-suelo-paralelas",
       "sets": 3,
       "seconds": 15,
       "rest": 60
      }
     ]
    },
    {
     "name": "Pierna 1",
     "items": [
      {
       "slug": "sentadilla-bulgara",
       "sets": 4,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "sentadilla-cosaca-cossack-squats",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "elevacion-de-gemelos-a-dos-una-pierna",
       "sets": 3,
       "repsMin": 15,
       "repsMax": 20,
       "rest": 60
      },
      {
       "slug": "elevacion-de-piernas-estiradas-colgado-en-barra",
       "sets": 3,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "hollow-body-hold-posicion-de-barco",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      }
     ]
    },
    {
     "name": "Torso 2",
     "items": [
      {
       "slug": "dominadas-supinas-chin-ups",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "fondos-profundos-en-paralelas",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 120
      },
      {
       "slug": "remo-australiano-a-una-mano",
       "sets": 3,
       "repsMin": 5,
       "repsMax": 8,
       "rest": 90
      },
      {
       "slug": "hold-de-handstand-contra-la-pared-cara-a-la-pared",
       "sets": 3,
       "seconds": 30,
       "rest": 90
      },
      {
       "slug": "tuck-front-lever",
       "sets": 3,
       "seconds": 10,
       "rest": 90
      }
     ]
    },
    {
     "name": "Pierna 2",
     "items": [
      {
       "slug": "skater-squats-sentadilla-del-patinador",
       "sets": 4,
       "repsMin": 6,
       "repsMax": 10,
       "rest": 90
      },
      {
       "slug": "sentadilla-con-salto-squat-jumps",
       "sets": 3,
       "repsMin": 8,
       "repsMax": 12,
       "rest": 90
      },
      {
       "slug": "curl-nordico-asistido-excentrico-nordic-hamstring-curl",
       "sets": 3,
       "repsMin": 4,
       "repsMax": 6,
       "rest": 120
      },
      {
       "slug": "sentadilla-isometrica-en-pared-wall-sit",
       "sets": 3,
       "seconds": 45,
       "rest": 60
      },
      {
       "slug": "plancha-lateral",
       "sets": 3,
       "seconds": 30,
       "rest": 60
      }
     ]
    }
   ]
  }
 ]
}
];
var DEFAULT_TEMPLATES = [
{
 "name": "Empuje A",
 "notes": "Sesión de empuje de nivel básico a medio.",
 "items": [
  {
   "slug": "flexiones-estandar-neutras-en-suelo",
   "sets": 4,
   "repsMin": 8,
   "repsMax": 12,
   "rest": 90
  },
  {
   "slug": "flexiones-declinadas-estandar",
   "sets": 3,
   "repsMin": 6,
   "repsMax": 10,
   "rest": 90
  },
  {
   "slug": "fondos-en-banco-silla",
   "sets": 3,
   "repsMin": 8,
   "repsMax": 12,
   "rest": 75
  },
  {
   "slug": "flexiones-en-v-pike-push-ups",
   "sets": 3,
   "repsMin": 6,
   "repsMax": 10,
   "rest": 75
  },
  {
   "slug": "plancha-frontal-sobre-antebrazos",
   "sets": 3,
   "seconds": 40,
   "rest": 60
  }
 ]
},
{
 "name": "Tirón A",
 "notes": "Remo y dominadas asistidas, más core.",
 "items": [
  {
   "slug": "remo-australiano-neutro",
   "sets": 4,
   "repsMin": 8,
   "repsMax": 12,
   "rest": 90
  },
  {
   "slug": "dominadas-asistidas-con-banda-elastica",
   "sets": 4,
   "repsMin": 5,
   "repsMax": 8,
   "rest": 120
  },
  {
   "slug": "dominadas-supinas-asistidas",
   "sets": 3,
   "repsMin": 5,
   "repsMax": 8,
   "rest": 120
  },
  {
   "slug": "hollow-body-hold-posicion-de-barco",
   "sets": 3,
   "seconds": 30,
   "rest": 60
  }
 ]
},
{
 "name": "Piernas y core",
 "notes": "Tren inferior y trabajo de tronco.",
 "items": [
  {
   "slug": "sentadillas-libres-de-peso-corporal",
   "sets": 4,
   "repsMin": 15,
   "repsMax": 20,
   "rest": 60
  },
  {
   "slug": "sentadilla-bulgara",
   "sets": 3,
   "repsMin": 8,
   "repsMax": 12,
   "rest": 90
  },
  {
   "slug": "zancadas-lunges-alternas-traseras",
   "sets": 3,
   "repsMin": 10,
   "repsMax": 12,
   "rest": 75
  },
  {
   "slug": "crunch-abdominal-en-suelo",
   "sets": 3,
   "repsMin": 15,
   "repsMax": 20,
   "rest": 45
  },
  {
   "slug": "superman-hold",
   "sets": 3,
   "seconds": 30,
   "rest": 45
  }
 ]
}
];
var CHALLENGES = [
{
 "id": "primera-dominada",
 "name": "Tu primera dominada",
 "desc": "De colgarte de la barra a subir la barbilla por encima, paso a paso.",
 "steps": [
  [
   "mantenimiento-de-suspension-pasiva-activa-colgado",
   30
  ],
  [
   "remo-australiano-con-barra-alta",
   15
  ],
  [
   "dominadas-negativas-bajada-controlada",
   5
  ],
  [
   "dominadas-asistidas-con-banda-elastica",
   8
  ],
  [
   "dominadas-pronas-clasicas-pull-ups",
   1
  ]
 ]
},
{
 "id": "diez-dominadas",
 "name": "10 dominadas seguidas",
 "desc": "Una sola serie, sin goma ni balanceo.",
 "steps": [
  [
   "dominadas-pronas-clasicas-pull-ups",
   3
  ],
  [
   "dominadas-pronas-clasicas-pull-ups",
   5
  ],
  [
   "dominadas-pronas-clasicas-pull-ups",
   8
  ],
  [
   "dominadas-pronas-clasicas-pull-ups",
   10
  ]
 ]
},
{
 "id": "cincuenta-flexiones",
 "name": "50 flexiones seguidas",
 "desc": "Flexiones estándar con rango completo en una sola serie.",
 "steps": [
  [
   "flexiones-estandar-neutras-en-suelo",
   10
  ],
  [
   "flexiones-estandar-neutras-en-suelo",
   20
  ],
  [
   "flexiones-estandar-neutras-en-suelo",
   30
  ],
  [
   "flexiones-estandar-neutras-en-suelo",
   40
  ],
  [
   "flexiones-estandar-neutras-en-suelo",
   50
  ]
 ]
},
{
 "id": "primer-fondo",
 "name": "Fondos en paralelas",
 "desc": "Del banco a 10 fondos libres en paralelas.",
 "steps": [
  [
   "fondos-en-banco-silla",
   15
  ],
  [
   "fondos-negativos-en-paralelas",
   5
  ],
  [
   "fondos-en-barras-paralelas-libres",
   1
  ],
  [
   "fondos-en-barras-paralelas-libres",
   10
  ]
 ]
},
{
 "id": "pistol",
 "name": "Pistol squat",
 "desc": "Sentadilla a una pierna completa, sin apoyo.",
 "steps": [
  [
   "sentadillas-profundas",
   30
  ],
  [
   "sentadilla-bulgara",
   12
  ],
  [
   "sentadilla-asistida-a-una-pierna",
   8
  ],
  [
   "sentadilla-pistola-pistol-squat",
   1
  ],
  [
   "sentadilla-pistola-pistol-squat",
   5
  ]
 ]
},
{
 "id": "lsit",
 "name": "L-sit de 30 segundos",
 "desc": "Piernas estiradas y paralelas al suelo.",
 "steps": [
  [
   "hollow-body-hold-posicion-de-barco",
   30
  ],
  [
   "l-sit-en-suelo-paralelas",
   10
  ],
  [
   "l-sit-en-suelo-paralelas",
   20
  ],
  [
   "l-sit-en-suelo-paralelas",
   30
  ]
 ]
},
{
 "id": "pino",
 "name": "Pino libre de 30 segundos",
 "desc": "De la pared al equilibrio libre.",
 "steps": [
  [
   "hold-de-handstand-pino-contra-la-pared-espalda-a-la-pared",
   30
  ],
  [
   "hold-de-handstand-contra-la-pared-cara-a-la-pared",
   45
  ],
  [
   "pino-libre-handstand-hold",
   10
  ],
  [
   "pino-libre-handstand-hold",
   30
  ]
 ]
},
{
 "id": "muscle-up",
 "name": "Tu primer muscle-up",
 "desc": "Fuerza de tirón y de empuje para pasar por encima de la barra.",
 "steps": [
  [
   "dominadas-pronas-clasicas-pull-ups",
   10
  ],
  [
   "fondos-en-barra-recta",
   10
  ],
  [
   "muscle-up-con-kipping-en-barra",
   1
  ],
  [
   "muscle-up-estricto-en-barra",
   1
  ]
 ]
},
{
 "id": "front-lever",
 "name": "Front lever",
 "desc": "De tuck a la versión a una pierna.",
 "steps": [
  [
   "tuck-front-lever",
   10
  ],
  [
   "tuck-front-lever",
   20
  ],
  [
   "advanced-tuck-front-lever",
   10
  ],
  [
   "single-leg-straddle-front-lever",
   5
  ]
 ]
}
];
var EVO = [
{
 "id": "evo-pino",
 "name": "Pino",
 "level": "Principiante",
 "desc": "Pino cada vez más libre y empuje vertical.",
 "slots": [
  {
   "label": "Pino",
   "ladder": [
    "hold-de-handstand-pino-contra-la-pared-espalda-a-la-pared",
    "hold-de-handstand-contra-la-pared-cara-a-la-pared",
    "pino-libre-handstand-hold",
    "pino-a-una-mano-asistido-en-pared"
   ],
   "sets": 5,
   "rest": 60
  },
  {
   "label": "Empuje vertical",
   "ladder": [
    "flexiones-en-v-pike-push-ups",
    "flexiones-en-v-con-pies-elevados",
    "flexiones-en-v-profundas-en-paralelas-o-bloques",
    "flexiones-de-pino-excentricas-en-pared",
    "flexiones-de-pino-asistidas-en-pared-wall-hspu",
    "flexiones-de-pino-libre-handstand-push-up-hspu"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Escápulas",
   "ladder": [
    "elevacion-de-brazos-en-y-t-w-en-suelo-colgado",
    "protraccion-escapular-en-plancha",
    "superman-hold"
   ],
   "sets": 3,
   "rest": 60
  },
  {
   "label": "Core",
   "ladder": [
    "plancha-frontal-sobre-antebrazos",
    "hollow-body-hold-posicion-de-barco",
    "rueda-abdominal-asistida-con-rodillas",
    "rueda-abdominal-desde-rodillas-completa",
    "dragon-flag-negativo-bajada-controlada",
    "rueda-abdominal-de-pie-completa-standing-ab-wheel"
   ],
   "sets": 3,
   "rest": 60
  }
 ]
},
{
 "id": "evo-plancha",
 "name": "Plancha",
 "level": "Intermedio",
 "desc": "Estático de plancha y empujes con inclinación.",
 "slots": [
  {
   "label": "Plancha",
   "ladder": [
    "crow-pose-posicion-del-cuervo",
    "frog-stand-posicion-de-la-rana",
    "lean-planche-inclinacion-de-plancha",
    "tuck-planche-en-suelo-paralelas",
    "advanced-tuck-planche",
    "straddle-planche-en-suelo-paralelas",
    "full-planche-en-paralelas-suelo"
   ],
   "sets": 5,
   "rest": 120
  },
  {
   "label": "Pseudo planche",
   "ladder": [
    "flexiones-declinadas-estandar",
    "flexiones-pseudo-planche",
    "flexiones-pseudo-planche-en-anillas",
    "flexiones-negativas-en-planche",
    "flexiones-en-straddle-planche"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Fondos",
   "ladder": [
    "fondos-en-banco-silla",
    "fondos-asistidos-con-gomas",
    "fondos-negativos-en-paralelas",
    "fondos-en-barras-paralelas-libres",
    "fondos-profundos-en-paralelas",
    "fondos-en-paralelas-con-lastre-10kg-a-20kg",
    "fondos-rusos-russian-dips-en-paralelas"
   ],
   "sets": 3,
   "rest": 120
  },
  {
   "label": "Core",
   "ladder": [
    "plancha-frontal-sobre-antebrazos",
    "hollow-body-hold-posicion-de-barco",
    "rueda-abdominal-asistida-con-rodillas",
    "rueda-abdominal-desde-rodillas-completa",
    "dragon-flag-negativo-bajada-controlada",
    "rueda-abdominal-de-pie-completa-standing-ab-wheel"
   ],
   "sets": 3,
   "rest": 60
  }
 ]
},
{
 "id": "evo-hombro-triceps",
 "name": "Musculación hombro y tríceps",
 "level": "Principiante",
 "desc": "Hipertrofia de hombros y tríceps.",
 "slots": [
  {
   "label": "Empuje vertical",
   "ladder": [
    "flexiones-en-v-pike-push-ups",
    "flexiones-en-v-con-pies-elevados",
    "flexiones-en-v-profundas-en-paralelas-o-bloques",
    "flexiones-de-pino-excentricas-en-pared",
    "flexiones-de-pino-asistidas-en-pared-wall-hspu",
    "flexiones-de-pino-libre-handstand-push-up-hspu"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Fondos",
   "ladder": [
    "fondos-en-banco-silla",
    "fondos-asistidos-con-gomas",
    "fondos-negativos-en-paralelas",
    "fondos-en-barras-paralelas-libres",
    "fondos-profundos-en-paralelas",
    "fondos-en-paralelas-con-lastre-10kg-a-20kg",
    "fondos-rusos-russian-dips-en-paralelas"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Tríceps",
   "ladder": [
    "extension-de-triceps-en-pared",
    "extension-de-triceps-en-barra-baja",
    "flexiones-esfinge-extension-de-triceps-en-suelo",
    "extension-de-triceps-a-una-mano"
   ],
   "sets": 3,
   "rest": 60
  },
  {
   "label": "Hombro posterior",
   "ladder": [
    "remo-escapular-en-anillas",
    "retracciones-escapulares-en-barra",
    "facepulls-y-pajaros-con-peso-corporal-en-anillas"
   ],
   "sets": 3,
   "rest": 60
  }
 ]
},
{
 "id": "evo-pierna",
 "name": "Musculación pierna",
 "level": "Principiante",
 "desc": "Cuádriceps, glúteo, femoral y gemelo.",
 "slots": [
  {
   "label": "Sentadilla",
   "ladder": [
    "sentadillas-libres-de-peso-corporal",
    "sentadillas-profundas",
    "sentadilla-bulgara",
    "sentadilla-asistida-a-una-pierna",
    "skater-squats-sentadilla-del-patinador",
    "sentadilla-pistola-pistol-squat",
    "pistol-squat-impecable-sin-elevacion-de-talon",
    "sentadilla-pistola-con-lastre-5kg-a-15kg"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Unilateral",
   "ladder": [
    "zancadas-lunges-alternas-traseras",
    "sentadilla-cosaca-cossack-squats",
    "subidas-a-banco-cajon-step-ups",
    "sentadilla-shrimp-sentadilla-camaron-nivel-1-2",
    "sentadilla-bulgara-con-salto"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Femoral",
   "ladder": [
    "elevacion-de-pelvis-en-suelo-glute-bridge",
    "curl-nordico-asistido-excentrico-nordic-hamstring-curl",
    "curl-nordico-completo-concentrico-y-excentrico",
    "curl-nordico-a-una-pierna"
   ],
   "sets": 3,
   "rest": 120
  },
  {
   "label": "Gemelo",
   "ladder": [
    "elevacion-tibial-contra-pared",
    "elevacion-de-gemelos-a-dos-una-pierna",
    "salto-a-cajon-alto-box-jumps"
   ],
   "sets": 3,
   "rest": 60
  }
 ]
},
{
 "id": "evo-espalda-biceps",
 "name": "Musculación espalda y bíceps",
 "level": "Principiante",
 "desc": "Tirones verticales y horizontales con trabajo de bíceps.",
 "slots": [
  {
   "label": "Dominadas",
   "ladder": [
    "dominadas-en-barra-baja-con-pies-apoyados",
    "dominadas-asistidas-con-banda-elastica",
    "dominadas-negativas-bajada-controlada",
    "dominadas-supinas-chin-ups",
    "dominadas-pronas-clasicas-pull-ups",
    "dominadas-al-pecho-chest-to-bar",
    "dominadas-arqueras-archer-pull-ups",
    "dominadas-con-lastre-10kg-a-20kg"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Remo",
   "ladder": [
    "remo-en-pared-marroquin",
    "remo-australiano-con-barra-alta",
    "remo-australiano-neutro",
    "remo-australiano-elevado-en-banco",
    "remo-en-anillas-con-pies-elevados",
    "remo-australiano-a-una-mano"
   ],
   "sets": 4,
   "rest": 90
  },
  {
   "label": "Bíceps",
   "ladder": [
    "remo-australiano-supino-enfocado-en-biceps",
    "curl-de-biceps-con-cuerpo-inclinado-en-barra-baja",
    "curl-de-biceps-en-anillas-pies-apoyados",
    "curl-de-biceps-colgado-en-anillas"
   ],
   "sets": 3,
   "rest": 60
  },
  {
   "label": "Escápulas",
   "ladder": [
    "remo-escapular-en-anillas",
    "retracciones-escapulares-en-barra",
    "facepulls-y-pajaros-con-peso-corporal-en-anillas"
   ],
   "sets": 3,
   "rest": 60
  }
 ]
},
{
 "id": "evo-cardio",
 "name": "Cardio",
 "level": "Principiante",
 "desc": "Circuito con descansos cortos para subir pulsaciones.",
 "slots": [
  {
   "label": "Cardio",
   "ladder": [
    "jumping-jacks",
    "skipping-rodillas-arriba",
    "escaladores-mountain-climbers",
    "burpees"
   ],
   "sets": 4,
   "rest": 30
  },
  {
   "label": "Piernas explosivas",
   "ladder": [
    "sentadillas-libres-de-peso-corporal",
    "sentadilla-con-salto-squat-jumps",
    "sentadilla-bulgara-con-salto",
    "salto-a-cajon-alto-box-jumps"
   ],
   "sets": 4,
   "rest": 30
  },
  {
   "label": "Empuje rápido",
   "ladder": [
    "flexiones-con-rodillas-apoyadas",
    "flexiones-estandar-neutras-en-suelo",
    "flexiones-sobre-rodillas-con-palmada",
    "flexiones-con-palmada"
   ],
   "sets": 4,
   "rest": 30
  },
  {
   "label": "Core",
   "ladder": [
    "crunch-abdominal-en-suelo",
    "elevacion-de-piernas-en-suelo-lying-leg-raises",
    "limpiaparabrisas-en-suelo",
    "isometria-de-compresion-abdominal-sentado",
    "hollow-body-rock-bamboleo-en-hollow"
   ],
   "sets": 3,
   "rest": 30
  }
 ]
},
{
 "id": "evo-pecho-triceps",
 "name": "Musculación pectoral y tríceps",
 "level": "Principiante",
 "desc": "Flexiones y fondos con más volumen cada semana.",
 "slots": [
  {
   "label": "Flexiones",
   "ladder": [
    "flexiones-en-pared",
    "flexiones-inclinadas-en-banco",
    "flexiones-con-rodillas-apoyadas",
    "flexiones-estandar-neutras-en-suelo",
    "flexiones-declinadas-estandar",
    "flexiones-diamante-en-suelo",
    "flexiones-arqueadas-archer-push-ups",
    "flexiones-a-una-mano-asistidas",
    "flexiones-a-una-mano"
   ],
   "sets": 4,
   "rest": 90
  },
  {
   "label": "Fondos",
   "ladder": [
    "fondos-en-banco-silla",
    "fondos-asistidos-con-gomas",
    "fondos-negativos-en-paralelas",
    "fondos-en-barras-paralelas-libres",
    "fondos-profundos-en-paralelas",
    "fondos-en-paralelas-con-lastre-10kg-a-20kg",
    "fondos-rusos-russian-dips-en-paralelas"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Pseudo planche",
   "ladder": [
    "flexiones-declinadas-estandar",
    "flexiones-pseudo-planche",
    "flexiones-pseudo-planche-en-anillas",
    "flexiones-negativas-en-planche",
    "flexiones-en-straddle-planche"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Tríceps",
   "ladder": [
    "extension-de-triceps-en-pared",
    "extension-de-triceps-en-barra-baja",
    "flexiones-esfinge-extension-de-triceps-en-suelo",
    "extension-de-triceps-a-una-mano"
   ],
   "sets": 3,
   "rest": 60
  }
 ]
},
{
 "id": "evo-front-lever",
 "name": "Front lever",
 "level": "Intermedio",
 "desc": "Estático y fuerza de tirón para el front lever.",
 "slots": [
  {
   "label": "Front lever",
   "ladder": [
    "tuck-front-lever",
    "advanced-tuck-front-lever",
    "single-leg-straddle-front-lever",
    "front-lever-completo-full-front-lever",
    "front-lever-a-una-mano-one-arm-front-lever"
   ],
   "sets": 5,
   "rest": 150
  },
  {
   "label": "Dominadas",
   "ladder": [
    "dominadas-en-barra-baja-con-pies-apoyados",
    "dominadas-asistidas-con-banda-elastica",
    "dominadas-negativas-bajada-controlada",
    "dominadas-supinas-chin-ups",
    "dominadas-pronas-clasicas-pull-ups",
    "dominadas-al-pecho-chest-to-bar",
    "dominadas-arqueras-archer-pull-ups",
    "dominadas-con-lastre-10kg-a-20kg"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Remo",
   "ladder": [
    "remo-en-pared-marroquin",
    "remo-australiano-con-barra-alta",
    "remo-australiano-neutro",
    "remo-australiano-elevado-en-banco",
    "remo-en-anillas-con-pies-elevados",
    "remo-australiano-a-una-mano"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Core colgado",
   "ladder": [
    "elevacion-de-rodillas-en-paralelas-colgado",
    "elevacion-de-piernas-estiradas-colgado-en-barra",
    "toques-de-pies-a-la-barra-toes-to-bar",
    "limpiaparabrisas-colgado-en-barra-windshield-wipers",
    "toes-to-bar-a-una-mano"
   ],
   "sets": 3,
   "rest": 90
  }
 ]
},
{
 "id": "evo-core-casa",
 "name": "Core en casa",
 "level": "Principiante",
 "desc": "Abdominales y lumbares sin material.",
 "slots": [
  {
   "label": "Anti-extensión",
   "ladder": [
    "plancha-frontal-sobre-antebrazos",
    "hollow-body-hold-posicion-de-barco",
    "rueda-abdominal-asistida-con-rodillas",
    "rueda-abdominal-desde-rodillas-completa",
    "dragon-flag-negativo-bajada-controlada",
    "rueda-abdominal-de-pie-completa-standing-ab-wheel"
   ],
   "sets": 3,
   "rest": 60
  },
  {
   "label": "Flexión de cadera",
   "ladder": [
    "crunch-abdominal-en-suelo",
    "elevacion-de-piernas-en-suelo-lying-leg-raises",
    "limpiaparabrisas-en-suelo",
    "isometria-de-compresion-abdominal-sentado",
    "hollow-body-rock-bamboleo-en-hollow"
   ],
   "sets": 3,
   "rest": 60
  },
  {
   "label": "Lateral",
   "ladder": [
    "plancha-lateral",
    "limpiaparabrisas-en-suelo",
    "bandera-humana-tuck-tuck-human-flag",
    "bandera-humana-completa-human-flag"
   ],
   "sets": 3,
   "rest": 60
  },
  {
   "label": "Lumbar",
   "ladder": [
    "elevacion-de-brazos-en-y-t-w-en-suelo-colgado",
    "protraccion-escapular-en-plancha",
    "superman-hold"
   ],
   "sets": 3,
   "rest": 60
  }
 ]
},
{
 "id": "evo-core-parque",
 "name": "Core en el parque",
 "level": "Intermedio",
 "desc": "Core colgado de barra y en paralelas.",
 "slots": [
  {
   "label": "Colgado",
   "ladder": [
    "elevacion-de-rodillas-en-paralelas-colgado",
    "elevacion-de-piernas-estiradas-colgado-en-barra",
    "toques-de-pies-a-la-barra-toes-to-bar",
    "limpiaparabrisas-colgado-en-barra-windshield-wipers",
    "toes-to-bar-a-una-mano"
   ],
   "sets": 4,
   "rest": 90
  },
  {
   "label": "Compresión",
   "ladder": [
    "support-hold-en-paralelas",
    "l-sit-en-suelo-paralelas",
    "tuck-v-sit-en-paralelas",
    "v-sit-en-paralelas",
    "v-sit-alto-manna-progresiones"
   ],
   "sets": 4,
   "rest": 90
  },
  {
   "label": "Anti-extensión",
   "ladder": [
    "plancha-frontal-sobre-antebrazos",
    "hollow-body-hold-posicion-de-barco",
    "rueda-abdominal-asistida-con-rodillas",
    "rueda-abdominal-desde-rodillas-completa",
    "dragon-flag-negativo-bajada-controlada",
    "rueda-abdominal-de-pie-completa-standing-ab-wheel"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Lateral",
   "ladder": [
    "plancha-lateral",
    "limpiaparabrisas-en-suelo",
    "bandera-humana-tuck-tuck-human-flag",
    "bandera-humana-completa-human-flag"
   ],
   "sets": 3,
   "rest": 90
  }
 ]
},
{
 "id": "evo-muscle-up",
 "name": "Tu primer muscle up",
 "level": "Principiante",
 "desc": "Tirón alto, explosividad y fondos en barra.",
 "slots": [
  {
   "label": "Muscle-up",
   "ladder": [
    "dominadas-al-pecho-chest-to-bar",
    "dominadas-explosivas-a-la-cintura",
    "muscle-up-con-kipping-en-barra",
    "muscle-up-estricto-en-barra",
    "360-muscle-up"
   ],
   "sets": 5,
   "rest": 150
  },
  {
   "label": "Dominadas",
   "ladder": [
    "dominadas-en-barra-baja-con-pies-apoyados",
    "dominadas-asistidas-con-banda-elastica",
    "dominadas-negativas-bajada-controlada",
    "dominadas-supinas-chin-ups",
    "dominadas-pronas-clasicas-pull-ups",
    "dominadas-al-pecho-chest-to-bar",
    "dominadas-arqueras-archer-pull-ups",
    "dominadas-con-lastre-10kg-a-20kg"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Fondos en barra",
   "ladder": [
    "fondos-en-barras-paralelas-libres",
    "fondos-en-barra-recta",
    "fondos-rusos-russian-dips-en-paralelas",
    "fondos-imposibles-en-barra-recta",
    "fondos-imposibles-impossible-dips-en-paralelas"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Core colgado",
   "ladder": [
    "elevacion-de-rodillas-en-paralelas-colgado",
    "elevacion-de-piernas-estiradas-colgado-en-barra",
    "toques-de-pies-a-la-barra-toes-to-bar",
    "limpiaparabrisas-colgado-en-barra-windshield-wipers",
    "toes-to-bar-a-una-mano"
   ],
   "sets": 3,
   "rest": 90
  }
 ]
},
{
 "id": "evo-vsit-impossible",
 "name": "V-sit + Impossible dip",
 "level": "Intermedio",
 "desc": "Compresión de cadera y fondos profundos en barra.",
 "slots": [
  {
   "label": "V-sit",
   "ladder": [
    "isometria-de-compresion-abdominal-sentado",
    "l-sit-en-suelo-paralelas",
    "tuck-v-sit-en-paralelas",
    "v-sit-en-paralelas"
   ],
   "sets": 5,
   "rest": 120
  },
  {
   "label": "Fondos",
   "ladder": [
    "fondos-en-barras-paralelas-libres",
    "fondos-en-barra-recta",
    "fondos-rusos-russian-dips-en-paralelas",
    "fondos-imposibles-en-barra-recta",
    "fondos-imposibles-impossible-dips-en-paralelas"
   ],
   "sets": 4,
   "rest": 150
  },
  {
   "label": "Tríceps",
   "ladder": [
    "extension-de-triceps-en-pared",
    "extension-de-triceps-en-barra-baja",
    "flexiones-esfinge-extension-de-triceps-en-suelo",
    "extension-de-triceps-a-una-mano"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Compresión",
   "ladder": [
    "estiramiento-pike-sentado",
    "compresion-pike-activa"
   ],
   "sets": 3,
   "rest": 60
  }
 ]
},
{
 "id": "evo-back-lever",
 "name": "Back lever",
 "level": "Intermedio",
 "desc": "Estático de back lever y bíceps.",
 "slots": [
  {
   "label": "Back lever",
   "ladder": [
    "tuck-back-lever",
    "advanced-tuck-back-lever",
    "single-leg-straddle-back-lever",
    "back-lever-completo"
   ],
   "sets": 5,
   "rest": 150
  },
  {
   "label": "Supinas",
   "ladder": [
    "dominadas-supinas-chin-ups",
    "dominadas-supinas-con-lastre",
    "hefesto-negativo-en-barra-supinacion",
    "hefesto-dinamico-en-barra"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Bíceps",
   "ladder": [
    "remo-australiano-supino-enfocado-en-biceps",
    "curl-de-biceps-con-cuerpo-inclinado-en-barra-baja",
    "curl-de-biceps-en-anillas-pies-apoyados",
    "curl-de-biceps-colgado-en-anillas"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Lumbar",
   "ladder": [
    "elevacion-de-brazos-en-y-t-w-en-suelo-colgado",
    "protraccion-escapular-en-plancha",
    "superman-hold"
   ],
   "sets": 3,
   "rest": 60
  }
 ]
},
{
 "id": "evo-hefesto",
 "name": "Hefesto",
 "level": "Avanzado",
 "desc": "Back lever, bíceps y el hefesto.",
 "slots": [
  {
   "label": "Hefesto",
   "ladder": [
    "dominadas-supinas-chin-ups",
    "dominadas-supinas-con-lastre",
    "hefesto-negativo-en-barra-supinacion",
    "hefesto-dinamico-en-barra"
   ],
   "sets": 5,
   "rest": 180
  },
  {
   "label": "Back lever",
   "ladder": [
    "tuck-back-lever",
    "advanced-tuck-back-lever",
    "single-leg-straddle-back-lever",
    "back-lever-completo"
   ],
   "sets": 4,
   "rest": 150
  },
  {
   "label": "Bíceps",
   "ladder": [
    "remo-australiano-supino-enfocado-en-biceps",
    "curl-de-biceps-con-cuerpo-inclinado-en-barra-baja",
    "curl-de-biceps-en-anillas-pies-apoyados",
    "curl-de-biceps-colgado-en-anillas"
   ],
   "sets": 3,
   "rest": 90
  }
 ]
},
{
 "id": "evo-oap",
 "name": "Dominada a una mano",
 "level": "Intermedio",
 "desc": "Fuerza unilateral de tirón.",
 "slots": [
  {
   "label": "Una mano",
   "ladder": [
    "dominadas-commando-agarre-en-linea",
    "dominadas-arqueras-archer-pull-ups",
    "dominadas-a-una-mano-asistidas-con-toalla-banda",
    "dominadas-a-una-mano-en-toalla",
    "dominada-a-una-mano-limpia-one-arm-pull-up-oap"
   ],
   "sets": 5,
   "rest": 180
  },
  {
   "label": "Excéntricas",
   "ladder": [
    "dominadas-isometricas-arriba-a-90-grados",
    "dominadas-negativas-bajada-controlada",
    "dominadas-excentricas-a-una-mano"
   ],
   "sets": 4,
   "rest": 150
  },
  {
   "label": "Dominadas",
   "ladder": [
    "dominadas-en-barra-baja-con-pies-apoyados",
    "dominadas-asistidas-con-banda-elastica",
    "dominadas-negativas-bajada-controlada",
    "dominadas-supinas-chin-ups",
    "dominadas-pronas-clasicas-pull-ups",
    "dominadas-al-pecho-chest-to-bar",
    "dominadas-arqueras-archer-pull-ups",
    "dominadas-con-lastre-10kg-a-20kg"
   ],
   "sets": 3,
   "rest": 120
  },
  {
   "label": "Bíceps",
   "ladder": [
    "remo-australiano-supino-enfocado-en-biceps",
    "curl-de-biceps-con-cuerpo-inclinado-en-barra-baja",
    "curl-de-biceps-en-anillas-pies-apoyados",
    "curl-de-biceps-colgado-en-anillas"
   ],
   "sets": 3,
   "rest": 90
  }
 ]
},
{
 "id": "evo-bandera",
 "name": "Bandera",
 "level": "Intermedio",
 "desc": "Core lateral y fuerza de hombros para la bandera.",
 "slots": [
  {
   "label": "Bandera",
   "ladder": [
    "plancha-lateral",
    "limpiaparabrisas-en-suelo",
    "bandera-humana-tuck-tuck-human-flag",
    "bandera-humana-completa-human-flag"
   ],
   "sets": 5,
   "rest": 150
  },
  {
   "label": "Core colgado",
   "ladder": [
    "elevacion-de-rodillas-en-paralelas-colgado",
    "elevacion-de-piernas-estiradas-colgado-en-barra",
    "toques-de-pies-a-la-barra-toes-to-bar",
    "limpiaparabrisas-colgado-en-barra-windshield-wipers",
    "toes-to-bar-a-una-mano"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Pino",
   "ladder": [
    "hold-de-handstand-pino-contra-la-pared-espalda-a-la-pared",
    "hold-de-handstand-contra-la-pared-cara-a-la-pared",
    "pino-libre-handstand-hold",
    "pino-a-una-mano-asistido-en-pared"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Dominadas",
   "ladder": [
    "dominadas-en-barra-baja-con-pies-apoyados",
    "dominadas-asistidas-con-banda-elastica",
    "dominadas-negativas-bajada-controlada",
    "dominadas-supinas-chin-ups",
    "dominadas-pronas-clasicas-pull-ups",
    "dominadas-al-pecho-chest-to-bar",
    "dominadas-arqueras-archer-pull-ups",
    "dominadas-con-lastre-10kg-a-20kg"
   ],
   "sets": 3,
   "rest": 120
  }
 ]
},
{
 "id": "evo-postura",
 "name": "Mejora de postura",
 "level": "Principiante",
 "desc": "Escápulas, espalda alta y movilidad para corregir postura.",
 "slots": [
  {
   "label": "Escápulas",
   "ladder": [
    "remo-escapular-en-anillas",
    "retracciones-escapulares-en-barra",
    "facepulls-y-pajaros-con-peso-corporal-en-anillas"
   ],
   "sets": 3,
   "rest": 60
  },
  {
   "label": "Espalda alta",
   "ladder": [
    "elevacion-de-brazos-en-y-t-w-en-suelo-colgado",
    "protraccion-escapular-en-plancha",
    "superman-hold"
   ],
   "sets": 3,
   "rest": 60
  },
  {
   "label": "Hombros",
   "ladder": [
    "estiramiento-de-pectoral-en-pared",
    "estiramiento-de-hombros-en-barra-baja",
    "dislocaciones-de-hombro-con-palo"
   ],
   "sets": 3,
   "rest": 30
  },
  {
   "label": "Columna",
   "ladder": [
    "gato-camello",
    "apertura-toracica-en-banco",
    "puente-desde-el-suelo",
    "mantenimiento-de-posicion-de-puente-completo-wheel-pose"
   ],
   "sets": 3,
   "rest": 30
  }
 ]
},
{
 "id": "evo-anillas",
 "name": "Dominio de anillas",
 "level": "Intermedio",
 "desc": "Empuje, fondos, tirón y core en anillas.",
 "slots": [
  {
   "label": "Flexiones",
   "ladder": [
    "flexiones-con-apoyo-de-rodillas-en-anillas",
    "flexiones-en-anillas",
    "flexiones-arqueadas-en-anillas",
    "flexiones-pseudo-planche-en-anillas"
   ],
   "sets": 4,
   "rest": 90
  },
  {
   "label": "Fondos",
   "ladder": [
    "support-hold-en-anillas",
    "fondos-en-anillas",
    "fondos-en-anillas-con-rotacion-externa-al-final",
    "fondos-bulgaros-en-anillas"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Tirón",
   "ladder": [
    "remo-australiano-en-anillas",
    "remo-en-anillas-con-pies-elevados",
    "dominadas-en-anillas-neutras-giratorias",
    "dominadas-con-agarre-falso-false-grip-pull-ups",
    "muscle-up-en-anillas"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Core",
   "ladder": [
    "plancha-frontal-sobre-antebrazos",
    "extension-de-ab-wheel-en-anillas",
    "l-sit-en-anillas",
    "stand-ab-wheel-rollout-en-anillas"
   ],
   "sets": 3,
   "rest": 90
  }
 ]
},
{
 "id": "evo-cuerpo-completo",
 "name": "Cuerpo completo",
 "level": "Principiante",
 "desc": "Un ejercicio por patrón: lo justo para progresar en todo.",
 "slots": [
  {
   "label": "Empuje",
   "ladder": [
    "flexiones-en-pared",
    "flexiones-inclinadas-en-banco",
    "flexiones-con-rodillas-apoyadas",
    "flexiones-estandar-neutras-en-suelo",
    "flexiones-declinadas-estandar",
    "flexiones-diamante-en-suelo",
    "flexiones-arqueadas-archer-push-ups",
    "flexiones-a-una-mano-asistidas",
    "flexiones-a-una-mano"
   ],
   "sets": 4,
   "rest": 90
  },
  {
   "label": "Tirón",
   "ladder": [
    "dominadas-en-barra-baja-con-pies-apoyados",
    "dominadas-asistidas-con-banda-elastica",
    "dominadas-negativas-bajada-controlada",
    "dominadas-supinas-chin-ups",
    "dominadas-pronas-clasicas-pull-ups",
    "dominadas-al-pecho-chest-to-bar",
    "dominadas-arqueras-archer-pull-ups",
    "dominadas-con-lastre-10kg-a-20kg"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Pierna",
   "ladder": [
    "sentadillas-libres-de-peso-corporal",
    "sentadillas-profundas",
    "sentadilla-bulgara",
    "sentadilla-asistida-a-una-pierna",
    "skater-squats-sentadilla-del-patinador",
    "sentadilla-pistola-pistol-squat",
    "pistol-squat-impecable-sin-elevacion-de-talon",
    "sentadilla-pistola-con-lastre-5kg-a-15kg"
   ],
   "sets": 4,
   "rest": 90
  },
  {
   "label": "Fondos",
   "ladder": [
    "fondos-en-banco-silla",
    "fondos-asistidos-con-gomas",
    "fondos-negativos-en-paralelas",
    "fondos-en-barras-paralelas-libres",
    "fondos-profundos-en-paralelas",
    "fondos-en-paralelas-con-lastre-10kg-a-20kg",
    "fondos-rusos-russian-dips-en-paralelas"
   ],
   "sets": 3,
   "rest": 120
  },
  {
   "label": "Core",
   "ladder": [
    "plancha-frontal-sobre-antebrazos",
    "hollow-body-hold-posicion-de-barco",
    "rueda-abdominal-asistida-con-rodillas",
    "rueda-abdominal-desde-rodillas-completa",
    "dragon-flag-negativo-bajada-controlada",
    "rueda-abdominal-de-pie-completa-standing-ab-wheel"
   ],
   "sets": 3,
   "rest": 60
  }
 ]
},
{
 "id": "evo-tren-superior",
 "name": "Tren superior",
 "level": "Intermedio",
 "desc": "Empuje y tirón horizontal y vertical.",
 "slots": [
  {
   "label": "Dominadas",
   "ladder": [
    "dominadas-en-barra-baja-con-pies-apoyados",
    "dominadas-asistidas-con-banda-elastica",
    "dominadas-negativas-bajada-controlada",
    "dominadas-supinas-chin-ups",
    "dominadas-pronas-clasicas-pull-ups",
    "dominadas-al-pecho-chest-to-bar",
    "dominadas-arqueras-archer-pull-ups",
    "dominadas-con-lastre-10kg-a-20kg"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Fondos",
   "ladder": [
    "fondos-en-banco-silla",
    "fondos-asistidos-con-gomas",
    "fondos-negativos-en-paralelas",
    "fondos-en-barras-paralelas-libres",
    "fondos-profundos-en-paralelas",
    "fondos-en-paralelas-con-lastre-10kg-a-20kg",
    "fondos-rusos-russian-dips-en-paralelas"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Remo",
   "ladder": [
    "remo-en-pared-marroquin",
    "remo-australiano-con-barra-alta",
    "remo-australiano-neutro",
    "remo-australiano-elevado-en-banco",
    "remo-en-anillas-con-pies-elevados",
    "remo-australiano-a-una-mano"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Empuje vertical",
   "ladder": [
    "flexiones-en-v-pike-push-ups",
    "flexiones-en-v-con-pies-elevados",
    "flexiones-en-v-profundas-en-paralelas-o-bloques",
    "flexiones-de-pino-excentricas-en-pared",
    "flexiones-de-pino-asistidas-en-pared-wall-hspu",
    "flexiones-de-pino-libre-handstand-push-up-hspu"
   ],
   "sets": 3,
   "rest": 120
  },
  {
   "label": "Flexiones",
   "ladder": [
    "flexiones-en-pared",
    "flexiones-inclinadas-en-banco",
    "flexiones-con-rodillas-apoyadas",
    "flexiones-estandar-neutras-en-suelo",
    "flexiones-declinadas-estandar",
    "flexiones-diamante-en-suelo",
    "flexiones-arqueadas-archer-push-ups",
    "flexiones-a-una-mano-asistidas",
    "flexiones-a-una-mano"
   ],
   "sets": 3,
   "rest": 90
  }
 ]
},
{
 "id": "evo-movilidad",
 "name": "Flexibilidad y movilidad",
 "level": "Principiante",
 "desc": "Estiramientos que se alargan conforme ganas rango.",
 "slots": [
  {
   "label": "Muñecas",
   "ladder": [
    "estiramiento-de-munecas"
   ],
   "sets": 3,
   "rest": 20
  },
  {
   "label": "Hombros",
   "ladder": [
    "estiramiento-de-pectoral-en-pared",
    "estiramiento-de-hombros-en-barra-baja",
    "dislocaciones-de-hombro-con-palo"
   ],
   "sets": 3,
   "rest": 20
  },
  {
   "label": "Cadera",
   "ladder": [
    "estiramiento-flexor-de-cadera",
    "sentadilla-profunda-mantenida",
    "pancake-apertura-de-piernas"
   ],
   "sets": 3,
   "rest": 20
  },
  {
   "label": "Isquios",
   "ladder": [
    "estiramiento-pike-sentado",
    "compresion-pike-activa"
   ],
   "sets": 3,
   "rest": 20
  },
  {
   "label": "Columna",
   "ladder": [
    "gato-camello",
    "apertura-toracica-en-banco",
    "puente-desde-el-suelo",
    "mantenimiento-de-posicion-de-puente-completo-wheel-pose"
   ],
   "sets": 3,
   "rest": 20
  }
 ]
},
{
 "id": "evo-kettlebell",
 "name": "Musculación con kettlebell",
 "level": "Intermedio",
 "desc": "Bisagra, sentadilla, empuje y remo con una kettlebell.",
 "slots": [
  {
   "label": "Bisagra",
   "ladder": [
    "kb-peso-muerto-rumano",
    "kb-swing-ruso",
    "kb-cargada-una-mano",
    "kb-arrancada-una-mano"
   ],
   "sets": 4,
   "rest": 90
  },
  {
   "label": "Sentadilla",
   "ladder": [
    "kb-sentadilla-goblet",
    "kb-zancada-goblet",
    "kb-thruster"
   ],
   "sets": 4,
   "rest": 90
  },
  {
   "label": "Empuje",
   "ladder": [
    "kb-press-suelo",
    "kb-press-hombro-una-mano"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Remo",
   "ladder": [
    "kb-remo-una-mano"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Core",
   "ladder": [
    "plancha-frontal-sobre-antebrazos",
    "kb-turkish-get-up"
   ],
   "sets": 3,
   "rest": 90
  }
 ]
},
{
 "id": "evo-gap",
 "name": "Glúteos, abdominales y piernas",
 "level": "Principiante",
 "desc": "Tren inferior y core.",
 "slots": [
  {
   "label": "Glúteo",
   "ladder": [
    "elevacion-de-pelvis-en-suelo-glute-bridge",
    "subidas-a-banco-cajon-step-ups",
    "sentadilla-bulgara",
    "sentadilla-bulgara-con-salto"
   ],
   "sets": 4,
   "rest": 90
  },
  {
   "label": "Sentadilla",
   "ladder": [
    "sentadillas-libres-de-peso-corporal",
    "sentadillas-profundas",
    "sentadilla-bulgara",
    "sentadilla-asistida-a-una-pierna",
    "skater-squats-sentadilla-del-patinador",
    "sentadilla-pistola-pistol-squat",
    "pistol-squat-impecable-sin-elevacion-de-talon",
    "sentadilla-pistola-con-lastre-5kg-a-15kg"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Femoral",
   "ladder": [
    "elevacion-de-pelvis-en-suelo-glute-bridge",
    "curl-nordico-asistido-excentrico-nordic-hamstring-curl",
    "curl-nordico-completo-concentrico-y-excentrico",
    "curl-nordico-a-una-pierna"
   ],
   "sets": 3,
   "rest": 90
  },
  {
   "label": "Abdominales",
   "ladder": [
    "crunch-abdominal-en-suelo",
    "elevacion-de-piernas-en-suelo-lying-leg-raises",
    "limpiaparabrisas-en-suelo",
    "isometria-de-compresion-abdominal-sentado",
    "hollow-body-rock-bamboleo-en-hollow"
   ],
   "sets": 3,
   "rest": 60
  },
  {
   "label": "Anti-extensión",
   "ladder": [
    "plancha-frontal-sobre-antebrazos",
    "hollow-body-hold-posicion-de-barco",
    "rueda-abdominal-asistida-con-rodillas",
    "rueda-abdominal-desde-rodillas-completa",
    "dragon-flag-negativo-bajada-controlada",
    "rueda-abdominal-de-pie-completa-standing-ab-wheel"
   ],
   "sets": 3,
   "rest": 60
  }
 ]
},
{
 "id": "evo-empuje",
 "name": "Empuje",
 "level": "Principiante",
 "desc": "Flexiones, fondos y hombro.",
 "slots": [
  {
   "label": "Flexiones",
   "ladder": [
    "flexiones-en-pared",
    "flexiones-inclinadas-en-banco",
    "flexiones-con-rodillas-apoyadas",
    "flexiones-estandar-neutras-en-suelo",
    "flexiones-declinadas-estandar",
    "flexiones-diamante-en-suelo",
    "flexiones-arqueadas-archer-push-ups",
    "flexiones-a-una-mano-asistidas",
    "flexiones-a-una-mano"
   ],
   "sets": 4,
   "rest": 90
  },
  {
   "label": "Fondos",
   "ladder": [
    "fondos-en-banco-silla",
    "fondos-asistidos-con-gomas",
    "fondos-negativos-en-paralelas",
    "fondos-en-barras-paralelas-libres",
    "fondos-profundos-en-paralelas",
    "fondos-en-paralelas-con-lastre-10kg-a-20kg",
    "fondos-rusos-russian-dips-en-paralelas"
   ],
   "sets": 4,
   "rest": 120
  },
  {
   "label": "Empuje vertical",
   "ladder": [
    "flexiones-en-v-pike-push-ups",
    "flexiones-en-v-con-pies-elevados",
    "flexiones-en-v-profundas-en-paralelas-o-bloques",
    "flexiones-de-pino-excentricas-en-pared",
    "flexiones-de-pino-asistidas-en-pared-wall-hspu",
    "flexiones-de-pino-libre-handstand-push-up-hspu"
   ],
   "sets": 3,
   "rest": 120
  },
  {
   "label": "Tríceps",
   "ladder": [
    "extension-de-triceps-en-pared",
    "extension-de-triceps-en-barra-baja",
    "flexiones-esfinge-extension-de-triceps-en-suelo",
    "extension-de-triceps-a-una-mano"
   ],
   "sets": 3,
   "rest": 60
  }
 ]
}
];
var DESAFIOS = [
{
 "id": "d-hombros",
 "name": "Hombros fuertes en 21 días",
 "level": "Principiante",
 "desc": "Hombros más fuertes y estables.",
 "blocks": [
  [
   [
    "flexiones-en-v-pike-push-ups",
    3,
    "8",
    60
   ],
   [
    "plancha-alta-con-toque-de-hombro",
    3,
    "30s",
    45
   ],
   [
    "elevacion-de-brazos-en-y-t-w-en-suelo-colgado",
    3,
    "10",
    45
   ]
  ],
  [
   [
    "hold-de-handstand-pino-contra-la-pared-espalda-a-la-pared",
    3,
    "20s",
    60
   ],
   [
    "protraccion-escapular-en-plancha",
    3,
    "12",
    45
   ],
   [
    "flexiones-estandar-neutras-en-suelo",
    3,
    "8",
    60
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-core",
 "name": "Core firme",
 "level": "Principiante",
 "desc": "Abdomen y zona media cada día un poco más.",
 "blocks": [
  [
   [
    "plancha-frontal-sobre-antebrazos",
    3,
    "30s",
    30
   ],
   [
    "elevacion-de-piernas-en-suelo-lying-leg-raises",
    3,
    "10",
    30
   ],
   [
    "plancha-lateral",
    2,
    "25s",
    30
   ]
  ],
  [
   [
    "hollow-body-hold-posicion-de-barco",
    3,
    "20s",
    30
   ],
   [
    "crunch-abdominal-en-suelo",
    3,
    "15",
    30
   ],
   [
    "superman-hold",
    3,
    "25s",
    30
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-acondicionamiento",
 "name": "Acondicionamiento cuerpo completo",
 "level": "Principiante",
 "desc": "Fuerza y fondo general.",
 "blocks": [
  [
   [
    "flexiones-estandar-neutras-en-suelo",
    3,
    "8",
    45
   ],
   [
    "sentadillas-libres-de-peso-corporal",
    3,
    "15",
    45
   ],
   [
    "remo-australiano-con-barra-alta",
    3,
    "10",
    45
   ],
   [
    "burpees",
    2,
    "8",
    60
   ]
  ],
  [
   [
    "zancadas-lunges-alternas-traseras",
    3,
    "10",
    45
   ],
   [
    "fondos-en-banco-silla",
    3,
    "10",
    45
   ],
   [
    "escaladores-mountain-climbers",
    3,
    "25",
    45
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-flexibilidad",
 "name": "Flexibilidad en 21 días",
 "level": "Todos",
 "desc": "Un rato de estiramientos al día.",
 "restDays": [],
 "blocks": [
  [
   [
    "estiramiento-de-munecas",
    2,
    "30s",
    15
   ],
   [
    "estiramiento-de-pectoral-en-pared",
    2,
    "30s",
    15
   ],
   [
    "estiramiento-pike-sentado",
    3,
    "40s",
    15
   ],
   [
    "gato-camello",
    2,
    "10",
    15
   ]
  ],
  [
   [
    "dislocaciones-de-hombro-con-palo",
    2,
    "12",
    15
   ],
   [
    "pancake-apertura-de-piernas",
    3,
    "40s",
    15
   ],
   [
    "estiramiento-flexor-de-cadera",
    2,
    "40s",
    15
   ],
   [
    "sentadilla-profunda-mantenida",
    2,
    "45s",
    15
   ]
  ]
 ]
},
{
 "id": "d-espalda-biceps",
 "name": "Espalda y bíceps más grandes",
 "level": "Intermedio",
 "desc": "Volumen de tirón diario.",
 "blocks": [
  [
   [
    "dominadas-supinas-chin-ups",
    4,
    "5",
    90
   ],
   [
    "remo-australiano-neutro",
    3,
    "12",
    60
   ],
   [
    "curl-de-biceps-con-cuerpo-inclinado-en-barra-baja",
    3,
    "10",
    60
   ]
  ],
  [
   [
    "dominadas-pronas-clasicas-pull-ups",
    4,
    "4",
    90
   ],
   [
    "remo-australiano-supino-enfocado-en-biceps",
    3,
    "12",
    60
   ],
   [
    "dominadas-negativas-bajada-controlada",
    2,
    "4",
    90
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-piernas",
 "name": "Piernas de acero",
 "level": "Principiante",
 "desc": "21 días de pierna sin pesas.",
 "blocks": [
  [
   [
    "sentadillas-profundas",
    4,
    "15",
    45
   ],
   [
    "zancadas-lunges-alternas-traseras",
    3,
    "12",
    45
   ],
   [
    "elevacion-de-gemelos-a-dos-una-pierna",
    3,
    "15",
    30
   ]
  ],
  [
   [
    "sentadilla-bulgara",
    3,
    "10",
    60
   ],
   [
    "elevacion-de-pelvis-en-suelo-glute-bridge",
    3,
    "15",
    45
   ],
   [
    "sentadilla-isometrica-en-pared-wall-sit",
    3,
    "40s",
    45
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-olvidados",
 "name": "Músculos olvidados",
 "level": "Principiante",
 "desc": "Antebrazos, tibiales, gemelos, escápulas y lumbares.",
 "blocks": [
  [
   [
    "mantenimiento-de-suspension-pasiva-activa-colgado",
    3,
    "30s",
    45
   ],
   [
    "elevacion-tibial-contra-pared",
    3,
    "15",
    30
   ],
   [
    "retracciones-escapulares-en-barra",
    3,
    "12",
    45
   ]
  ],
  [
   [
    "elevacion-de-gemelos-a-dos-una-pierna",
    3,
    "15",
    30
   ],
   [
    "superman-hold",
    3,
    "25s",
    30
   ],
   [
    "elevacion-de-brazos-en-y-t-w-en-suelo-colgado",
    3,
    "10",
    30
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-casa",
 "name": "21 días en casa",
 "level": "Principiante",
 "desc": "Sin material, en el salón.",
 "blocks": [
  [
   [
    "flexiones-con-rodillas-apoyadas",
    3,
    "10",
    45
   ],
   [
    "sentadillas-libres-de-peso-corporal",
    3,
    "15",
    45
   ],
   [
    "plancha-frontal-sobre-antebrazos",
    3,
    "30s",
    30
   ]
  ],
  [
   [
    "remo-en-pared-marroquin",
    3,
    "12",
    45
   ],
   [
    "zancadas-lunges-alternas-traseras",
    3,
    "10",
    45
   ],
   [
    "escaladores-mountain-climbers",
    3,
    "20",
    30
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-al-limite",
 "name": "Al límite",
 "level": "Avanzado",
 "desc": "Volumen alto y descansos cortos. Para gente con base.",
 "blocks": [
  [
   [
    "dominadas-pronas-clasicas-pull-ups",
    5,
    "8",
    60
   ],
   [
    "fondos-en-barras-paralelas-libres",
    5,
    "12",
    60
   ],
   [
    "burpees",
    4,
    "15",
    45
   ]
  ],
  [
   [
    "flexiones-estandar-neutras-en-suelo",
    5,
    "20",
    45
   ],
   [
    "sentadilla-con-salto-squat-jumps",
    4,
    "15",
    45
   ],
   [
    "toques-de-pies-a-la-barra-toes-to-bar",
    4,
    "8",
    60
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-quema-grasa",
 "name": "Quema grasa en 21 días",
 "level": "Principiante",
 "desc": "Cardio con peso corporal, cada día un poco más.",
 "blocks": [
  [
   [
    "jumping-jacks",
    4,
    "40s",
    20
   ],
   [
    "sentadillas-libres-de-peso-corporal",
    4,
    "15",
    20
   ],
   [
    "escaladores-mountain-climbers",
    4,
    "25",
    20
   ]
  ],
  [
   [
    "burpees",
    4,
    "8",
    30
   ],
   [
    "skipping-rodillas-arriba",
    4,
    "30s",
    20
   ],
   [
    "zancadas-lunges-alternas-traseras",
    3,
    "12",
    20
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-hipertrofia-casa",
 "name": "Hipertrofia en casa",
 "level": "Intermedio",
 "desc": "Ganar músculo sin salir de casa.",
 "blocks": [
  [
   [
    "flexiones-declinadas-estandar",
    4,
    "10",
    75
   ],
   [
    "fondos-en-banco-silla",
    4,
    "12",
    60
   ],
   [
    "sentadilla-bulgara",
    4,
    "10",
    75
   ]
  ],
  [
   [
    "flexiones-diamante-en-suelo",
    4,
    "8",
    75
   ],
   [
    "remo-en-pared-marroquin",
    4,
    "15",
    45
   ],
   [
    "flexiones-en-v-pike-push-ups",
    3,
    "10",
    60
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-flexiones",
 "name": "21 días de flexiones",
 "level": "Principiante",
 "desc": "Más flexiones cada semana.",
 "blocks": [
  [
   [
    "flexiones-estandar-neutras-en-suelo",
    5,
    "8",
    60
   ],
   [
    "flexiones-con-agarre-ancho",
    2,
    "8",
    60
   ]
  ],
  [
   [
    "flexiones-estandar-neutras-en-suelo",
    4,
    "10",
    60
   ],
   [
    "flexiones-diamante-en-pared",
    3,
    "12",
    45
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-gap",
 "name": "Glúteos, abdominales y piernas",
 "level": "Principiante",
 "desc": "21 días de tren inferior y core.",
 "blocks": [
  [
   [
    "elevacion-de-pelvis-en-suelo-glute-bridge",
    4,
    "15",
    30
   ],
   [
    "sentadillas-profundas",
    3,
    "15",
    30
   ],
   [
    "elevacion-de-piernas-en-suelo-lying-leg-raises",
    3,
    "12",
    30
   ]
  ],
  [
   [
    "zancadas-lunges-alternas-traseras",
    3,
    "12",
    30
   ],
   [
    "subidas-a-banco-cajon-step-ups",
    3,
    "10",
    30
   ],
   [
    "plancha-frontal-sobre-antebrazos",
    3,
    "30s",
    30
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-superior-casa",
 "name": "Tren superior en casa",
 "level": "Principiante",
 "desc": "Pecho, espalda, hombros y brazos sin barra.",
 "blocks": [
  [
   [
    "flexiones-estandar-neutras-en-suelo",
    4,
    "8",
    60
   ],
   [
    "remo-en-pared-marroquin",
    4,
    "12",
    45
   ],
   [
    "fondos-en-banco-silla",
    3,
    "10",
    60
   ]
  ],
  [
   [
    "flexiones-en-v-pike-push-ups",
    3,
    "8",
    60
   ],
   [
    "superman-hold",
    3,
    "25s",
    30
   ],
   [
    "extension-de-triceps-en-pared",
    3,
    "12",
    45
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-nivel-cero",
 "name": "Principiantes desde cero",
 "level": "Principiante",
 "desc": "Para quien nunca ha entrenado.",
 "blocks": [
  [
   [
    "flexiones-en-pared",
    3,
    "10",
    45
   ],
   [
    "sentadillas-libres-de-peso-corporal",
    3,
    "10",
    45
   ],
   [
    "plancha-inclinada-con-toque-de-hombros",
    2,
    "20s",
    45
   ]
  ],
  [
   [
    "remo-en-pared-marroquin",
    3,
    "10",
    45
   ],
   [
    "elevacion-de-pelvis-en-suelo-glute-bridge",
    3,
    "12",
    45
   ],
   [
    "plancha-frontal-sobre-antebrazos",
    2,
    "20s",
    45
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-abdominales",
 "name": "Abdominales en casa",
 "level": "Principiante",
 "desc": "Una sesión corta de abdomen al día.",
 "restDays": [],
 "blocks": [
  [
   [
    "crunch-abdominal-en-suelo",
    3,
    "15",
    30
   ],
   [
    "plancha-frontal-sobre-antebrazos",
    3,
    "30s",
    30
   ],
   [
    "limpiaparabrisas-en-suelo",
    3,
    "10",
    30
   ]
  ],
  [
   [
    "elevacion-de-piernas-en-suelo-lying-leg-raises",
    3,
    "12",
    30
   ],
   [
    "hollow-body-hold-posicion-de-barco",
    3,
    "20s",
    30
   ],
   [
    "plancha-lateral",
    2,
    "25s",
    30
   ]
  ]
 ]
},
{
 "id": "d-constancia",
 "name": "Constancia diaria",
 "level": "Todos",
 "desc": "Algo pequeño cada día, sin excepción: el objetivo es el hábito.",
 "restDays": [],
 "blocks": [
  [
   [
    "flexiones-estandar-neutras-en-suelo",
    2,
    "10",
    45
   ],
   [
    "sentadillas-libres-de-peso-corporal",
    2,
    "15",
    45
   ],
   [
    "plancha-frontal-sobre-antebrazos",
    1,
    "40s",
    30
   ]
  ]
 ]
},
{
 "id": "d-tecnica-lenta",
 "name": "Concentración: técnica lenta",
 "level": "Intermedio",
 "desc": "Repeticiones lentas y controladas (3 s bajando, 1 s de pausa).",
 "blocks": [
  [
   [
    "flexiones-excentricas",
    4,
    "6",
    75
   ],
   [
    "dominadas-negativas-bajada-controlada",
    4,
    "4",
    90
   ],
   [
    "sentadilla-bulgara",
    3,
    "8",
    60
   ]
  ],
  [
   [
    "fondos-negativos-en-paralelas",
    4,
    "5",
    90
   ],
   [
    "remo-australiano-neutro",
    4,
    "8",
    60
   ],
   [
    "hollow-body-hold-posicion-de-barco",
    3,
    "25s",
    45
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-vuelta",
 "name": "Vuelta a empezar",
 "level": "Todos",
 "desc": "Para retomar tras un parón sin pasarte.",
 "blocks": [
  [
   [
    "flexiones-inclinadas-en-banco",
    3,
    "10",
    60
   ],
   [
    "remo-australiano-con-barra-alta",
    3,
    "10",
    60
   ],
   [
    "sentadillas-libres-de-peso-corporal",
    3,
    "15",
    45
   ]
  ],
  [
   [
    "estiramiento-pike-sentado",
    2,
    "40s",
    20
   ],
   [
    "plancha-frontal-sobre-antebrazos",
    3,
    "25s",
    45
   ],
   [
    "elevacion-de-pelvis-en-suelo-glute-bridge",
    3,
    "15",
    45
   ]
  ]
 ],
 "restDays": [
  7,
  14
 ]
},
{
 "id": "d-10-minutos",
 "name": "10 minutos al día",
 "level": "Todos",
 "desc": "Sesiones de unos 10 minutos con descanso mínimo.",
 "restDays": [],
 "blocks": [
  [
   [
    "burpees",
    3,
    "8",
    20
   ],
   [
    "flexiones-estandar-neutras-en-suelo",
    3,
    "10",
    20
   ],
   [
    "sentadilla-con-salto-squat-jumps",
    3,
    "12",
    20
   ]
  ],
  [
   [
    "escaladores-mountain-climbers",
    3,
    "25",
    20
   ],
   [
    "zancadas-lunges-alternas-traseras",
    3,
    "12",
    20
   ],
   [
    "plancha-frontal-sobre-antebrazos",
    2,
    "30s",
    20
   ]
  ]
 ]
}
];
