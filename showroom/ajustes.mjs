// Ajustes de la web «Showroom» (versión de prueba en mcesparreguera.com/nueva-web/).
export default {
  // Subcarpeta del hosting donde se publica, dentro de la carpeta de mcesparreguera.com.
  carpeta: process.env.SHOWROOM_CARPETA || "nueva-web",

  // Giro 360: qué fotos de la carpeta del coche forman la vuelta, en orden (número del nombre del archivo: «Tiguan140-03.jpg» = 3).
  // La columna «giro» de la hoja manda (p. ej. «2 3 4 5 6 7 1», o «no» para quitarlo). Si está vacía, se usa la
  // de este coche en giroPorCoche y, si no, la vuelta estándar de las fotos del concesionario:
  // 01 tres cuartos delantero izq. · 02 frente · 03 tres cuartos delantero dcho. · 04 tres cuartos trasero dcho. ·
  // 05 trasera · 06 tres cuartos trasero izq. · 07 lateral izq.
  giroEstandar: [2, 3, 4, 5, 6, 7, 1],
  // Coches con las fotos en otro orden (revisado a mano el 22-12-2026).
  giroPorCoche: {
    "renault-clio-2022": [3, 4, 5, 6, 7, 8, 2],
    "opel-mokka-x-2016": [3, 4, 5, 6, 7, 8, 2],
    "toyota-proace-city-2021": [3, 4, 5, 6, 7, 8, 2],
    "fiat-panda-4x4-2014": [3, 4, 5, 6, 7, 8, 2],
    "mercedes-22-cdi-2014": [3, 4, 5, 6, 7, 8, 2],
    "vw-t2-westfalia-1985": [3, 4, 5, 6, 7, 8, 2],
    "dacia-sandero-2017": [6, 7, 8, 9, 10, 11, 5],
    "seat-leon-2018": [3, 4, 9, 5, 6, 7, 8, 2],
  },
  // Mínimo de fotos para montar el giro.
  giroMinimo: 5,

  // Reserva de visita: horas que se ofrecen por día de la semana (0 = domingo). DE EJEMPLO hasta tener el horario real.
  horasVisita: {
    0: [],
    1: ["10:00", "11:00", "12:00", "13:00", "16:30", "17:30", "18:30"],
    2: ["10:00", "11:00", "12:00", "13:00", "16:30", "17:30", "18:30"],
    3: ["10:00", "11:00", "12:00", "13:00", "16:30", "17:30", "18:30"],
    4: ["10:00", "11:00", "12:00", "13:00", "16:30", "17:30", "18:30"],
    5: ["10:00", "11:00", "12:00", "13:00", "16:30", "17:30", "18:30"],
    6: ["10:00", "11:00", "12:00", "13:00"],
  },
  // Festivos cerrados (mes-día), se repiten cada año.
  festivos: ["01-01", "01-06", "05-01", "06-24", "08-15", "09-11", "10-12", "11-01", "12-06", "12-08", "12-25", "12-26"],
};
