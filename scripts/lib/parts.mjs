// Los 15 repuestos del catálogo dibujados como plano técnico (lienzo 320 × 240).
import {
  axis,
  beltPath,
  circle,
  dimH,
  dimV,
  g,
  line,
  path,
  poly,
  rect,
  ring,
  screw,
} from './draw.mjs'

const rad = (d) => (d * Math.PI) / 180

// ---------------------------------------------------------------------------
// MOTOR Y TRANSMISIÓN
// ---------------------------------------------------------------------------
function correa() {
  const c1 = [108, 134]
  const c2 = [238, 96]
  const [r1, r2, t] = [54, 30, 8]
  const grooves = (c, r) => [r - 10, r - 18].map((k) => circle(c[0], c[1], k, 'l t')).join('')
  return (
    // poleas (debajo de la correa)
    circle(...c1, r1 - 2, 'k') +
    grooves(c1, r1 - 2) +
    circle(...c1, 15, 'f') +
    circle(...c1, 5, 'l') +
    line(c1[0] - 15, c1[1], c1[0] + 15, c1[1], 'l t') +
    circle(...c2, r2 - 2, 'k') +
    grooves(c2, r2 - 2) +
    circle(...c2, 9, 'f') +
    circle(...c2, 3, 'l') +
    // correa: corona entre el contorno exterior y el interior
    path(beltPath(c1, r1 + t, c2, r2 + t) + beltPath(c1, r1, c2, r2), 'y', {
      'fill-rule': 'evenodd',
    }) +
    // nervaduras Poly-V (cara interior)
    path(beltPath(c1, r1 + 2.6, c2, r2 + 2.6), 'l t s') +
    path(beltPath(c1, r1 + 5.2, c2, r2 + 5.2), 'l t s') +
    axis(c1[0] - 70, c1[1], c1[0] + 70, c1[1]) +
    axis(c1[0], c1[1] - 70, c1[0], c1[1] + 70) +
    dimH(c1[0], c2[0], 210)
  )
}

function rodamientos() {
  const cx = 128
  const cy = 118
  const balls = Array.from({ length: 10 }, (_, i) => {
    const a = rad(i * 36 + 9)
    return circle(cx + 52 * Math.cos(a), cy + 52 * Math.sin(a), 8.6, 'f')
  }).join('')
  return (
    ring(cx, cy, 80, 61, 'k') +
    ring(cx, cy, 43, 27, 'k') +
    circle(cx, cy, 52, 'l t s') +
    balls +
    circle(cx, cy, 27, 'l') +
    circle(cx, cy, 20, 'l t') +
    // chavetero del eje
    rect(cx - 4, cy - 27, 8, 8, 'f') +
    axis(cx - 96, cy, cx + 96, cy) +
    axis(cx, cy - 96, cx, cy + 96) +
    // retén con labio
    ring(236, 160, 46, 34, 'y') +
    circle(236, 160, 28, 'l t') +
    ring(236, 160, 24, 18, 'k') +
    circle(236, 160, 18, 'f') +
    path('M236 114V126M236 194V206M190 160H202M270 160H282', 'l t')
  )
}

function variador() {
  const fins = Array.from({ length: 10 }, (_, i) => rect(216, 50 + i * 15.5, 26, 5, 'k', 1)).join(
    '',
  )
  const digits = [0, 1, 2, 3].map((i) => rect(110 + i * 21, 54, 13, 20, 'l t', 2)).join('')
  const buttons = [0, 1, 2].map((i) => circle(118 + i * 26, 108, 8.5, 'f')).join('')
  const terminals = Array.from(
    { length: 6 },
    (_, i) =>
      circle(116 + i * 16.5, 196, 4, 'f') + line(112 + i * 16.5, 196, 120 + i * 16.5, 196, 'l t'),
  ).join('')
  const vents = Array.from({ length: 4 }, (_, i) =>
    line(110, 34 + i * 3.6, 202, 34 + i * 3.6, 'l t'),
  ).join('')
  return (
    fins +
    rect(88, 26, 134, 190, 'k', 8) +
    vents +
    rect(102, 46, 106, 36, 'f', 4) +
    digits +
    buttons +
    circle(196, 108, 9, 'y') +
    path('M192 108l8-0M196 104v8', 'l t') +
    circle(154, 152, 18, 'f') +
    circle(154, 152, 6, 'l t') +
    line(154, 152, 154, 136, 'l') +
    rect(106, 180, 98, 26, 'f', 3) +
    terminals +
    dimV(268, 26, 216)
  )
}

// ---------------------------------------------------------------------------
// PUERTA Y SELLOS
// ---------------------------------------------------------------------------
function empaque() {
  const cx = 148
  const cy = 118
  return (
    ring(cx, cy, 94, 90, 'l') +
    ring(cx, cy, 90, 74, 'k') +
    ring(cx, cy, 74, 52, 'y') +
    circle(cx, cy, 66, 'l t s') +
    circle(cx, cy, 60, 'l t s') +
    ring(cx, cy, 52, 40, 'k') +
    circle(cx, cy, 40, 'f') +
    // abrazadera con tornillo
    rect(cx - 12, cy - 106, 24, 14, 'f', 3) +
    screw(cx, cy - 99, 4) +
    axis(cx - 108, cy, cx + 108, cy) +
    dimH(cx - 90, cx + 90, 226)
  )
}

function cerradura() {
  return (
    // gancho de bloqueo
    path('M196 96H244Q262 96 262 114V142Q262 154 250 154H236V128H196Z', 'y') +
    // cuerpo
    rect(70, 64, 130, 100, 'k', 9) +
    rect(86, 80, 62, 68, 'f', 4) +
    // solenoide / bimetal
    circle(172, 114, 24, 'f') +
    circle(172, 114, 14, 'h') +
    circle(172, 114, 5, 'f') +
    // mecanismo interno
    path('M92 100H142M92 114H130M92 128H142', 'l t') +
    screw(82, 76, 5) +
    screw(188, 76, 5) +
    screw(82, 152, 5) +
    screw(188, 152, 5) +
    // terminales faston
    rect(96, 164, 11, 28, 'f', 1.5) +
    rect(122, 164, 11, 28, 'f', 1.5) +
    rect(148, 164, 11, 28, 'f', 1.5) +
    circle(101.5, 180, 2.4, 'l t') +
    circle(127.5, 180, 2.4, 'l t') +
    circle(153.5, 180, 2.4, 'l t') +
    path('M101.5 192C101.5 212 210 214 236 190', 'l t s') +
    axis(46, 114, 286, 114)
  )
}

function bisagra() {
  const holes = (x) =>
    [78, 120, 162].map((y) => circle(x, y, 9, 'f') + circle(x, y, 4.5, 'l t')).join('')
  return (
    path('M146 46H76Q66 46 66 56V184Q66 194 76 194H146Z', 'y') +
    path('M174 46H244Q254 46 254 56V184Q254 194 244 194H174Z', 'y') +
    holes(98) +
    holes(222) +
    rect(144, 34, 32, 172, 'k', 16) +
    [76, 118, 160].map((y) => line(144, y, 176, y, 'l t')).join('') +
    rect(150, 20, 20, 14, 'f', 3) +
    line(160, 34, 160, 206, 'l c') +
    dimV(284, 34, 206)
  )
}

// ---------------------------------------------------------------------------
// CONTROL Y ELECTRÓNICA
// ---------------------------------------------------------------------------
function tarjeta() {
  const pins = (x, y, w, h) =>
    Array.from(
      { length: 8 },
      (_, i) =>
        line(x + 4 + (i * (w - 8)) / 7, y, x + 4 + (i * (w - 8)) / 7, y - 6, 'l t') +
        line(x + 4 + (i * (w - 8)) / 7, y + h, x + 4 + (i * (w - 8)) / 7, y + h + 6, 'l t'),
    ).join('')
  const traces = [
    'M60 70H96V104',
    'M60 84H84V120H104',
    'M166 96H188V120H210',
    'M166 120H178V150H196',
    'M60 148H84V170',
    'M236 112V150',
    'M100 160H100V150',
    'M226 80V60H250',
  ]
  return (
    rect(40, 38, 240, 164, 'k', 8) +
    traces.map((d) => path(d, 'l t')).join('') +
    [
      [54, 52],
      [266, 52],
      [54, 188],
      [266, 188],
    ]
      .map(([x, y]) => circle(x, y, 5.5, 'f') + circle(x, y, 2, 'l t'))
      .join('') +
    // microcontrolador
    rect(104, 94, 62, 62, 'f', 3) +
    circle(114, 104, 3, 'l t') +
    pins(104, 94, 62, 62) +
    // relé
    rect(188, 56, 72, 50, 'y', 4) +
    circle(224, 81, 14, 'f') +
    path('M214 81h20M224 71v20', 'l t') +
    // condensadores
    circle(212, 144, 14, 'f') +
    circle(212, 144, 8, 'h') +
    circle(244, 144, 14, 'f') +
    circle(244, 144, 8, 'h') +
    // conector
    rect(56, 164, 100, 22, 'f', 2) +
    Array.from({ length: 8 }, (_, i) => rect(62 + i * 11.6, 170, 7, 10, 'l t')).join('') +
    // resistencias y LED
    rect(64, 62, 18, 6, 'f', 1) +
    rect(64, 78, 18, 6, 'f', 1) +
    rect(64, 118, 18, 6, 'f', 1) +
    circle(246, 190, 5, 'f') +
    circle(262, 190, 5, 'f') +
    axis(30, 120, 290, 120)
  )
}

function sensorNtc() {
  const body =
    // cápsula metálica
    rect(40, 104, 118, 24, 'k', 12) +
    line(70, 104, 70, 128, 'l t') +
    line(100, 104, 100, 128, 'l t') +
    // casquillo latón con estrías
    rect(158, 98, 36, 36, 'y', 3) +
    [166, 174, 182].map((x) => line(x, 98, x, 134, 'l t')).join('') +
    // cables
    path('M194 109C220 109 226 96 252 96', 'l') +
    path('M194 123C220 123 226 136 252 136', 'l') +
    // conector
    rect(252, 82, 42, 68, 'f', 4) +
    circle(273, 102, 4, 'l t') +
    circle(273, 126, 4, 'l t') +
    axis(30, 116, 300, 116)
  return g(body, 'rotate(-14 160 120) translate(-4 4)') + dimH(48, 168, 214)
}

function electrovalvula() {
  const coil = (x) =>
    rect(x, 56, 46, 66, 'k', 3) +
    Array.from({ length: 9 }, (_, i) =>
      line(x + 5, 62 + i * 6.4, x + 41, 62 + i * 6.4, 'l t'),
    ).join('') +
    rect(x + 5, 44, 36, 12, 'f', 2) +
    rect(x + 14, 28, 8, 16, 'f', 1) +
    rect(x + 26, 28, 8, 16, 'f', 1)
  return (
    // entrada roscada
    rect(40, 134, 40, 34, 'y', 3) +
    [48, 55, 62, 69].map((x) => line(x, 134, x, 168, 'l t')).join('') +
    // salidas
    rect(244, 126, 36, 18, 'y', 2) +
    rect(244, 158, 36, 18, 'y', 2) +
    [252, 259, 266, 273]
      .map((x) => line(x, 126, x, 144, 'l t') + line(x, 158, x, 176, 'l t'))
      .join('') +
    // cuerpo
    rect(78, 118, 168, 66, 'k', 8) +
    circle(110, 151, 12, 'f') +
    circle(214, 151, 12, 'f') +
    path('M122 151H202', 'l t s') +
    coil(94) +
    coil(170) +
    screw(90, 130, 4) +
    screw(234, 130, 4) +
    screw(90, 172, 4) +
    screw(234, 172, 4) +
    axis(30, 151, 292, 151)
  )
}

function presostato() {
  const spring = 'M150 84l12 8-24 10 24 10-24 10 24 10-12 8'
  return (
    // tubo de captación
    rect(140, 176, 20, 40, 'y', 2) +
    rect(134, 212, 32, 8, 'f', 2) +
    [184, 192, 200].map((y) => line(140, y, 160, y, 'l t')).join('') +
    // cápsula
    circle(150, 122, 62, 'k') +
    circle(150, 122, 54, 'l t') +
    circle(150, 122, 44, 'f') +
    path('M112 122A38 38 0 0 1 188 122', 'l t') +
    path(spring, 'l') +
    // microinterruptor
    rect(112, 30, 76, 40, 'f', 4) +
    circle(150, 50, 10, 'k') +
    line(144, 50, 156, 50, 'l t') +
    rect(188, 38, 26, 7, 'y', 1) +
    rect(188, 55, 26, 7, 'y', 1) +
    circle(205, 41.5, 1.8, 'l t') +
    circle(205, 58.5, 1.8, 'l t') +
    line(150, 70, 150, 78, 'l t') +
    axis(150, 20, 150, 230)
  )
}

// ---------------------------------------------------------------------------
// SECADO
// ---------------------------------------------------------------------------
function encendedor() {
  const rays = [
    [-14, 26],
    [0, 22],
    [14, 26],
  ]
    .map(([dx, l]) => line(148 + dx, 34, 148 + dx * 1.6, 34 - l * 0.6, 'l t s'))
    .join('')
  return (
    rays +
    // barra de carburo de silicio
    path('M136 142V50Q136 38 148 38Q160 38 160 50V142Z', 'y') +
    path('M142 52V140M154 52V140', 'l t') +
    // base cerámica
    rect(100, 142, 96, 46, 'f', 6) +
    line(100, 156, 196, 156, 'l t') +
    line(100, 172, 196, 172, 'l t') +
    // soporte
    path('M78 176H218V192H78Z', 'k') +
    circle(94, 184, 4, 'f') +
    circle(202, 184, 4, 'f') +
    // cables
    path('M126 188C126 214 170 206 186 226', 'l') +
    path('M170 188C170 210 214 206 232 222', 'l') +
    rect(180, 224, 18, 10, 'f', 2) +
    rect(226, 218, 18, 10, 'f', 2) +
    axis(148, 24, 148, 196)
  )
}

function termostato() {
  return (
    // orejas de fijación
    rect(52, 106, 196, 28, 'f', 14) +
    circle(74, 120, 6.5, 'l') +
    circle(226, 120, 6.5, 'l') +
    // cápsula
    circle(150, 120, 50, 'k') +
    circle(150, 120, 41, 'l t') +
    circle(150, 120, 30, 'h') +
    // botón de rearme manual
    circle(150, 120, 14, 'y') +
    circle(150, 120, 6, 'f') +
    // terminales
    rect(128, 168, 11, 36, 'f', 1.5) +
    rect(161, 168, 11, 36, 'f', 1.5) +
    circle(133.5, 190, 2.8, 'l t') +
    circle(166.5, 190, 2.8, 'l t') +
    path('M134 168V164M166 168V164', 'l t') +
    axis(150, 52, 150, 216) +
    axis(40, 120, 260, 120)
  )
}

function bobinas() {
  const coil = (tx, ty, s) =>
    g(
      rect(0, 0, 14, 116, 'f', 2) +
        rect(112, 0, 14, 116, 'f', 2) +
        rect(14, 8, 98, 100, 'y') +
        Array.from({ length: 18 }, (_, i) => line(18 + i * 5.2, 8, 18 + i * 5.2, 108, 'l t')).join(
          '',
        ) +
        rect(-10, 40, 146, 36, 'l t s') +
        rect(126, 22, 26, 8, 'f', 1) +
        rect(126, 86, 26, 8, 'f', 1) +
        circle(145, 26, 2, 'l t') +
        circle(145, 90, 2, 'l t'),
      `translate(${tx} ${ty}) scale(${s})`,
    )
  return coil(34, 26, 0.78) + coil(126, 118, 0.78) + axis(24, 66, 190, 66)
}

function filtroPelusa() {
  return (
    // asa
    path('M120 68V44Q120 36 128 36H182Q190 36 190 44V68', 'y') +
    rect(138, 46, 34, 9, 'f', 4) +
    // cara lateral y superior (oblicua)
    poly(
      [
        [266, 68],
        [286, 52],
        [286, 180],
        [266, 196],
      ],
      'k',
    ) +
    poly(
      [
        [50, 68],
        [70, 52],
        [286, 52],
        [266, 68],
      ],
      'k',
    ) +
    // marco y malla
    rect(50, 68, 216, 128, 'f', 5) +
    rect(64, 82, 188, 100, 'm', 2) +
    path('M64 82L252 182', 'l t s') +
    dimH(50, 266, 222)
  )
}

// ---------------------------------------------------------------------------
// AGUA Y DRENAJE
// ---------------------------------------------------------------------------
function valvulaDesague() {
  const flange = (x, dir) =>
    rect(x, 80, 16, 80, 'f', 3) +
    [92, 148].map((y) => circle(x + 8, y, 3.5, 'l t')).join('') +
    rect(x + (dir > 0 ? 16 : -22), 104, 22, 32, 'k')
  return (
    flange(34, 1) +
    flange(270, -1) +
    // cuerpo
    path(
      'M72 104H98Q108 86 140 86H180Q212 86 222 104H248V136H222Q212 154 180 154H140Q108 154 98 136H72Z',
      'y',
    ) +
    circle(160, 120, 20, 'f') +
    circle(160, 120, 10, 'l t') +
    path('M98 120H140M180 120H222', 'l t s') +
    // actuador solenoide
    rect(128, 38, 64, 50, 'k', 4) +
    Array.from({ length: 7 }, (_, i) => line(132, 44 + i * 6.6, 188, 44 + i * 6.6, 'l t')).join(
      '',
    ) +
    rect(138, 26, 44, 12, 'f', 2) +
    rect(150, 12, 8, 14, 'f', 1) +
    rect(164, 12, 8, 14, 'f', 1) +
    axis(20, 120, 300, 120) +
    dimH(50, 270, 204)
  )
}

export const PARTS = {
  'IL-MOT-001': { title: 'Correa de transmisión Poly-V', body: correa() },
  'IL-MOT-002': { title: 'Kit de rodamientos y retén del tambor', body: rodamientos() },
  'IL-MOT-003': { title: 'Variador de frecuencia 2,2 kW', body: variador() },
  'IL-PTA-001': { title: 'Empaque de puerta (fuelle) EPDM', body: empaque() },
  'IL-PTA-002': { title: 'Cerradura de puerta con interruptor de seguridad', body: cerradura() },
  'IL-PTA-003': { title: 'Bisagra de puerta reforzada', body: bisagra() },
  'IL-CTL-001': { title: 'Tarjeta de control principal', body: tarjeta() },
  'IL-CTL-002': { title: 'Sensor de temperatura NTC', body: sensorNtc() },
  'IL-CTL-003': { title: 'Electroválvula de entrada de agua doble', body: electrovalvula() },
  'IL-CTL-004': { title: 'Presostato de nivel de agua', body: presostato() },
  'IL-SEC-001': { title: 'Encendedor de quemador a gas', body: encendedor() },
  'IL-SEC-002': { title: 'Termostato de seguridad (límite alto)', body: termostato() },
  'IL-SEC-003': { title: 'Juego de bobinas de válvula de gas', body: bobinas() },
  'IL-SEC-004': { title: 'Filtro de pelusa en malla de acero', body: filtroPelusa() },
  'IL-AGU-001': { title: 'Válvula de desagüe de 3"', body: valvulaDesague() },
}
