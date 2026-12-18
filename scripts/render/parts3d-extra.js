// Modelos 3D de los repuestos añadidos al catálogo (IL-MOT-004 … IL-AGU-004).
// Mismas reglas que parts3d.js: cada función devuelve un THREE.Group; unidades ≈ 10 mm.
import * as THREE from 'three'

import { helpers, mat } from './parts3d.js'

const { P, crease, mesh, rbox, cyl, at, lathe, thickLathe, tube, canvasTex, hex, group, bolt } =
  helpers

const m = {
  castBlue: P({
    color: '#24507f',
    metalness: 0.3,
    roughness: 0.42,
    clearcoat: 0.5,
    clearcoatRoughness: 0.3,
  }),
  castGrey: P({ color: '#5b6468', metalness: 0.6, roughness: 0.46 }),
  redGloss: P({ color: '#c4161c', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }),
  yellowPaint: P({ color: '#f2b705', roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
  springYellow: P({ color: '#e3a900', metalness: 0.35, roughness: 0.32, clearcoat: 0.4 }),
  urethane: P({ color: '#c9531b', roughness: 0.5, clearcoat: 0.15 }),
  nylonBlack: P({ color: '#16191a', roughness: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.5 }),
}

const rad = (d) => (d * Math.PI) / 180

// ============================================================================
// IL-MOT-004 · Motor eléctrico trifásico 1,5 kW
// ============================================================================
function motor() {
  const g = new THREE.Group()
  const R = 5
  const cy = 6.3

  // Carcasa con aletas de refrigeración (perfil [r, y], eje en Y; se tumba sobre X)
  const prof = [[0.01, -7]]
  prof.push([4.9, -7], [4.9, -6.4])
  const fins = 11
  for (let i = 0; i < fins; i++) {
    const y0 = -6.2 + (i * 12.2) / fins
    const w = 12.2 / fins
    prof.push([R - 0.5, y0], [R, y0 + 0.1], [R, y0 + w * 0.55], [R - 0.5, y0 + w * 0.65])
  }
  prof.push([5.15, 6.2], [5.15, 6.9], [0.01, 6.9])
  const body = lathe(prof, m.castBlue)
  body.rotation.z = Math.PI / 2
  body.position.set(0, cy, 0)
  g.add(body)

  // Tapa ventilador (lado trasero) con rejilla
  const cover = lathe(
    [
      [0.01, 0],
      [4.5, 0],
      [4.85, 0.3],
      [4.85, 2.4],
      [4.1, 3.2],
      [2.8, 3.6],
      [0.01, 3.7],
    ],
    m.castGrey,
  )
  cover.rotation.z = Math.PI / 2
  cover.position.set(-7.0 - 3.7, cy, 0)
  cover.rotation.z = -Math.PI / 2
  g.add(cover)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const slot = rbox(0.12, 0.55, 1.5, 0.05, mat.plasticDark)
    slot.position.set(-7.0 - 3.45, cy + 3.0 * Math.cos(a), 3.0 * Math.sin(a))
    slot.rotation.x = -a
    g.add(slot)
  }

  // Escudo frontal y brida
  const front = lathe(
    [
      [0.01, 0],
      [5.35, 0],
      [5.35, 1.3],
      [3.6, 1.3],
      [3.0, 1.9],
      [0.01, 1.9],
    ],
    m.castBlue,
  )
  front.rotation.z = -Math.PI / 2
  front.position.set(6.9, cy, 0)
  g.add(front)
  // Eje con chaveta
  const shaft = cyl(0.95, 0.95, 4.2, mat.steel, 48)
  shaft.rotation.z = Math.PI / 2
  shaft.position.set(6.9 + 1.9 + 1.9, cy, 0)
  g.add(shaft)
  g.add(at(rbox(2.6, 0.35, 0.5, 0.08, mat.steelSatin), 6.9 + 1.9 + 2.6, cy + 0.82, 0))

  // Patas
  for (const x of [-4.2, 4.2]) {
    g.add(at(rbox(3.2, 1.3, 11.4, 0.3, m.castBlue), x, 0.65, 0))
    g.add(at(rbox(3.2, 3.2, 8.2, 0.4, m.castBlue), x, 2.2, 0))
    for (const z of [-5.3, 5.3]) {
      const b = bolt(0.55, 0.5)
      g.add(at(b, x, 1.3, z))
    }
  }

  // Caja de bornes
  g.add(at(rbox(5.0, 2.4, 4.6, 0.45, m.castBlue), 0.5, cy + R + 0.6, 0))
  g.add(at(rbox(4.6, 0.4, 4.2, 0.15, m.castGrey), 0.5, cy + R + 1.95, 0))
  for (const [x, z] of [
    [-1.4, -1.6],
    [2.4, -1.6],
    [-1.4, 1.6],
    [2.4, 1.6],
  ]) {
    g.add(at(bolt(0.34, 0.3), 0.5 + (x - 0.5), cy + R + 2.1, z))
  }
  const gland = cyl(0.95, 0.95, 1.6, mat.plasticDark, 32)
  gland.rotation.x = Math.PI / 2
  gland.position.set(0.5, cy + R + 0.7, 2.9)
  g.add(gland)
  g.add(at(hex(1.15, 0.5, mat.steelSatin), 0.5, cy + R + 0.7, 2.3).rotateX(Math.PI / 2))
  g.add(
    tube(
      [
        [0.5, cy + R + 0.7, 3.6],
        [0.5, cy + R + 0.4, 5.6],
        [1.4, cy + R - 2, 8],
        [2.2, 3.4, 9.6],
      ],
      0.42,
      mat.wireBlack,
    ),
  )

  // Placa de características
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 2.6),
    new THREE.MeshPhysicalMaterial({
      map: canvasTex(512, 290, (c, w, h) => {
        c.fillStyle = '#dfe4e3'
        c.fillRect(0, 0, w, h)
        c.strokeStyle = '#0c1718'
        c.lineWidth = 6
        c.strokeRect(10, 10, w - 20, h - 20)
        c.fillStyle = '#0c1718'
        c.font = 'bold 44px sans-serif'
        c.fillText('InduLav', 34, 74)
        c.font = '30px monospace'
        c.fillText('MOTOR 3~  1,5 kW', 34, 128)
        c.fillText('220/380 V   1450 rpm', 34, 172)
        c.fillText('IP55   IE2   50 Hz', 34, 216)
      }),
      metalness: 0.7,
      roughness: 0.35,
    }),
  )
  plate.position.set(0.5, cy + 0.2, R + 0.04)
  g.add(plate)

  g.rotation.y = -0.6
  return g
}

// ============================================================================
// IL-MOT-005 · Amortiguador de suspensión del tambor
// ============================================================================
class Helix extends THREE.Curve {
  constructor(radius, height, turns) {
    super()
    Object.assign(this, { radius, height, turns })
  }
  getPoint(t, target = new THREE.Vector3()) {
    const a = t * this.turns * Math.PI * 2
    return target.set(this.radius * Math.cos(a), t * this.height, this.radius * Math.sin(a))
  }
}

function damper() {
  const g = new THREE.Group()
  // Cuerpo (tubo) y vástago
  g.add(
    lathe(
      [
        [0.01, 0],
        [1.35, 0],
        [1.35, 0.4],
        [1.2, 0.5],
        [1.2, 9.4],
        [1.35, 9.5],
        [1.35, 10.0],
        [0.01, 10.0],
      ],
      mat.plasticDark,
    ),
  )
  g.add(at(cyl(0.55, 0.55, 7.5, mat.steel, 48), 0, 10 + 3.2, 0))
  g.add(at(cyl(1.0, 1.0, 1.4, mat.rubber, 48), 0, 10.3, 0))
  // Resorte helicoidal pintado
  const spring = mesh(
    new THREE.TubeGeometry(new Helix(2.55, 11, 7.5), 520, 0.3, 14, false),
    m.springYellow,
  )
  spring.position.y = 1.2
  g.add(spring)
  // Platos del resorte
  g.add(at(cyl(3.1, 3.1, 0.35, mat.steelDark, 64), 0, 1.0, 0))
  g.add(at(cyl(3.1, 3.1, 0.35, mat.steelDark, 64), 0, 12.4, 0))
  // Ojales de montaje (casquillo de goma + camisa de acero)
  for (const [y, s] of [
    [-1.4, 1],
    [14.9, -1],
  ]) {
    const eye = new THREE.Group()
    eye.add(mesh(new THREE.TorusGeometry(1.35, 0.55, 20, 56), mat.steelSatin))
    eye.add(mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.4, 40).rotateX(Math.PI / 2), mat.rubber))
    eye.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.7, 32).rotateX(Math.PI / 2), mat.steel))
    eye.position.set(0, y, 0)
    g.add(eye)
    g.add(at(cyl(0.6, 0.6, 1.4, mat.steelSatin, 32), 0, y + s * 1.4, 0))
  }
  g.rotation.set(0, 0, Math.PI / 2 - 0.0)
  const out = group(g)
  out.rotation.y = 0.4
  return out
}

// ============================================================================
// IL-PTA-004 · Manija de puerta en acero inoxidable
// ============================================================================
function handle() {
  const g = new THREE.Group()
  const L = 15
  const H = 4.6
  // Barra pulida con remates esféricos
  const bar = cyl(0.85, 0.85, L, mat.steel, 64)
  bar.rotation.z = Math.PI / 2
  bar.position.set(0, H, 0)
  g.add(bar)
  for (const x of [-L / 2, L / 2])
    g.add(at(mesh(new THREE.SphereGeometry(0.85, 40, 28), mat.steel), x, H, 0))
  // Brazos acodados y bases
  for (const x of [-5.4, 5.4]) {
    const post = cyl(0.7, 0.7, H, mat.steel, 48)
    g.add(at(post, x, H / 2 + 0.4, 0))
    g.add(at(mesh(new THREE.SphereGeometry(0.7, 32, 24), mat.steel), x, H, 0))
    // Base circular satinada con tornillos
    g.add(
      lathe(
        [
          [0.01, 0],
          [2.1, 0],
          [2.1, 0.35],
          [1.7, 0.7],
          [1.0, 0.8],
          [0.01, 0.8],
        ],
        mat.steelSatin,
      ).translateX(x),
    )
    for (const a of [45, 135, 225, 315]) {
      g.add(
        at(bolt(0.24, 0.2, mat.steelDark), x + 1.5 * Math.cos(rad(a)), 0.5, 1.5 * Math.sin(rad(a))),
      )
    }
  }
  g.rotation.y = -0.45
  return g
}

// ============================================================================
// IL-CTL-005 · Contactor trifásico 25 A
// ============================================================================
function contactor() {
  const g = new THREE.Group()
  g.add(at(rbox(7.4, 5.2, 7.0, 0.45, mat.plasticDark), 0, 2.6, 0))
  g.add(at(rbox(7.0, 1.7, 6.6, 0.35, m.castGrey), 0, 6.0, 0)) // cabezal
  // Regletas de terminales: potencia al frente (L1 L2 L3) y bobina atrás
  g.add(at(rbox(6.4, 0.8, 2.2, 0.2, mat.plasticDark), 0, 7.2, 1.6))
  for (const x of [-2.1, 0, 2.1]) {
    g.add(at(cyl(0.62, 0.62, 0.3, mat.steelSatin, 40), x, 7.7, 1.6))
    g.add(at(rbox(1.0, 0.08, 0.16, 0.02, mat.plasticDark), x, 7.9, 1.6).rotateY(rad(35)))
  }
  g.add(at(rbox(4.0, 0.8, 1.8, 0.2, mat.plasticDark), 0, 7.2, -2.0))
  for (const x of [-1.2, 1.2]) {
    g.add(at(cyl(0.5, 0.5, 0.3, mat.steelSatin, 32), x, 7.7, -2.0))
    g.add(at(rbox(0.8, 0.08, 0.14, 0.02, mat.plasticDark), x, 7.9, -2.0).rotateY(rad(-25)))
  }
  // Etiqueta frontal
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 2.6),
    new THREE.MeshPhysicalMaterial({
      map: canvasTex(520, 260, (c, w, h) => {
        c.fillStyle = '#f2f4f3'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#ffc400'
        c.fillRect(0, 0, w, 44)
        c.fillStyle = '#0c1718'
        c.font = 'bold 34px sans-serif'
        c.fillText('InduLav', 20, 34)
        c.font = 'bold 56px monospace'
        c.fillText('CT-25', 24, 118)
        c.font = '30px monospace'
        c.fillText('25 A · AC-3 · 24 V', 24, 170)
        c.fillText('3P+1NA  IP20', 24, 216)
      }),
      roughness: 0.5,
    }),
  )
  label.position.set(0, 2.6, 3.52)
  g.add(label)
  // Pulsador de prueba y aletas de montaje
  g.add(at(cyl(0.7, 0.7, 0.4, mat.plasticBlue, 40), 2.3, 5.0, 3.52).rotateX(Math.PI / 2))
  for (const x of [-3.3, 3.3]) g.add(at(rbox(0.9, 0.5, 8.4, 0.12, mat.steelSatin), x, 0.25, 0))
  g.rotation.y = -0.55
  return g
}

// ============================================================================
// IL-CTL-006 · Paro de emergencia (hongo rojo, placa amarilla)
// ============================================================================
function eStop() {
  const g = new THREE.Group()
  // Cuerpo posterior y tuerca de fijación
  g.add(at(cyl(2.3, 2.3, 4.2, mat.plasticDark, 56), 0, -1.6, 0))
  g.add(at(cyl(2.5, 2.5, 0.8, mat.steelSatin, 6), 0, -0.6, 0))
  for (const a of [0, 120, 240]) {
    g.add(
      at(rbox(0.7, 1.4, 0.5, 0.1, mat.steel), 2.0 * Math.cos(rad(a)), -3.4, 2.0 * Math.sin(rad(a))),
    )
  }
  // Placa amarilla con leyenda
  const plateTex = canvasTex(1024, 1024, (c, w, h) => {
    c.fillStyle = '#f2b705'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#0c1718'
    c.font = 'bold 92px sans-serif'
    c.textAlign = 'center'
    const text = 'PARO DE EMERGENCIA'
    const r = 392
    c.save()
    c.translate(w / 2, h / 2)
    const span = Math.PI * 1.25
    for (let i = 0; i < text.length; i++) {
      const a = -Math.PI / 2 - span / 2 + (span * (i + 0.5)) / text.length
      c.save()
      c.rotate(a + Math.PI / 2)
      c.translate(0, -r)
      c.fillText(text[i], 0, 0)
      c.restore()
    }
    c.restore()
  })
  plateTex.center.set(0.5, 0.5)
  plateTex.rotation = -0.55
  const plateMat = P({ map: plateTex, roughness: 0.4, clearcoat: 0.4 })
  const disc = mesh(new THREE.CylinderGeometry(5.0, 5.0, 0.5, 96), [
    m.yellowPaint,
    plateMat,
    m.yellowPaint,
  ])
  disc.position.y = 0.25
  g.add(disc)
  // Collar negro y hongo
  g.add(
    lathe(
      [
        [0.01, 0.5],
        [3.35, 0.5],
        [3.35, 1.0],
        [2.9, 1.25],
        [0.01, 1.25],
      ],
      mat.plasticDark,
    ),
  )
  g.add(
    lathe(
      [
        [0.01, 1.2],
        [2.7, 1.2],
        [3.1, 1.5],
        [3.2, 2.1],
        [2.95, 2.9],
        [2.3, 3.5],
        [1.3, 3.8],
        [0.01, 3.85],
      ],
      m.redGloss,
    ),
  )
  g.rotation.y = -0.4
  return g
}

// ============================================================================
// IL-SEC-005 · Rodillo de soporte del tambor (secadora)
// ============================================================================
function drumRoller() {
  const g = new THREE.Group()
  const cy = 6.3
  // Base y brazos del soporte
  g.add(at(rbox(9.5, 0.9, 7.8, 0.25, mat.steelDark), 0, 0.45, 0))
  for (const z of [-2.55, 2.55]) {
    g.add(at(rbox(7.6, 6.4, 1.1, 0.3, mat.steelDark), 0, 3.5, z))
    g.add(at(cyl(1.8, 1.8, 1.25, mat.steelSatin, 48), 0, cy, z * 1.0).rotateX(Math.PI / 2))
  }
  for (const [x, z] of [
    [-3.6, -2.6],
    [3.6, -2.6],
    [-3.6, 2.6],
    [3.6, 2.6],
  ]) {
    g.add(at(bolt(0.5, 0.45), x, 0.9, z * 1.2))
  }
  // Rueda: llanta de uretano, cubo de acero y rodamiento
  const wheel = new THREE.Group()
  wheel.add(
    lathe(
      [
        [3.3, -1.5],
        [5.25, -1.5],
        [5.6, -1.2],
        [5.6, 1.2],
        [5.25, 1.5],
        [3.3, 1.5],
        [3.3, -1.5],
      ],
      m.urethane,
    ),
  )
  wheel.add(
    lathe(
      [
        [1.1, -1.7],
        [3.4, -1.7],
        [3.4, 1.7],
        [1.1, 1.7],
        [1.1, -1.7],
      ],
      mat.steelSatin,
    ),
  )
  wheel.add(
    lathe(
      [
        [0.5, -1.9],
        [1.3, -1.9],
        [1.3, 1.9],
        [0.5, 1.9],
        [0.5, -1.9],
      ],
      mat.steel,
    ),
  )
  for (let k = 0; k < 6; k++) {
    const a = rad(k * 60)
    wheel.add(at(bolt(0.34, 0.3), 2.3 * Math.cos(a), 1.7, 2.3 * Math.sin(a)))
  }
  wheel.rotation.x = Math.PI / 2
  wheel.position.set(0, cy, 0)
  g.add(wheel)
  // Eje pasante con tuercas
  const axle = cyl(0.55, 0.55, 8.6, mat.steel, 40)
  axle.rotation.x = Math.PI / 2
  axle.position.set(0, cy, 0)
  g.add(axle)
  for (const z of [-3.6, 3.6])
    g.add(at(hex(0.9, 0.7, mat.steelSatin), 0, cy, z).rotateX(Math.PI / 2))
  g.rotation.y = -0.6
  return g
}

// ============================================================================
// IL-AGU-002 · Bomba de drenaje
// ============================================================================
function drainPump() {
  const g = new THREE.Group()
  const cy = 4.4
  // Motor con aletas
  const prof = [
    [0.01, -3.6],
    [3.2, -3.6],
    [3.2, -3.1],
  ]
  for (let i = 0; i < 9; i++) {
    const y0 = -3.0 + i * 0.75
    prof.push([3.0, y0], [3.3, y0 + 0.1], [3.3, y0 + 0.45], [3.0, y0 + 0.55])
  }
  prof.push([3.25, 3.9], [3.25, 4.2], [0.01, 4.2])
  const motorBody = lathe(prof, mat.steelSatin)
  motorBody.rotation.z = Math.PI / 2
  motorBody.position.set(-4.4, cy, 0)
  g.add(motorBody)
  // Tapa trasera con bornes
  g.add(at(cyl(3.0, 3.0, 0.6, mat.plasticDark, 48), -8.85, cy, 0).rotateZ(Math.PI / 2))
  for (const z of [-0.9, 0.9]) {
    g.add(at(rbox(0.8, 1.6, 0.35, 0.08, mat.gold), -9.35, cy + 0.2, z))
  }
  // Voluta
  const volute = lathe(
    [
      [0.01, -1.5],
      [4.0, -1.5],
      [4.6, -1.1],
      [4.8, 0],
      [4.6, 1.1],
      [4.0, 1.5],
      [0.01, 1.5],
    ],
    mat.plasticDark,
  )
  volute.rotation.z = Math.PI / 2
  volute.position.set(1.7, cy, 0)
  g.add(volute)
  // Tapa frontal atornillada y boca de aspiración
  g.add(at(cyl(4.5, 4.5, 0.6, mat.plasticDark, 64), 3.4, cy, 0).rotateZ(Math.PI / 2))
  for (let k = 0; k < 6; k++) {
    const a = rad(k * 60 + 15)
    const b = bolt(0.34, 0.3)
    b.rotation.z = -Math.PI / 2
    b.position.set(3.7, cy + 3.7 * Math.cos(a), 3.7 * Math.sin(a))
    g.add(b)
  }
  const inlet = lathe(
    [
      [1.0, 0],
      [1.55, 0],
      [1.55, 1.6],
      [1.85, 1.8],
      [1.85, 2.0],
      [1.0, 2.0],
      [1.0, 0],
    ],
    mat.plasticDark,
  )
  inlet.rotation.z = -Math.PI / 2
  inlet.position.set(3.7, cy, 0)
  g.add(inlet)
  // Boca de descarga tangencial hacia arriba, con relieves para la manguera
  const spigot = lathe(
    [
      [1.0, 0],
      [1.6, 0],
      [1.6, 1.4],
      [1.95, 1.6],
      [1.95, 1.9],
      [1.6, 2.1],
      [1.6, 3.2],
      [1.95, 3.4],
      [1.95, 3.7],
      [1.0, 3.7],
      [1.0, 0],
    ],
    mat.plasticDark,
  )
  spigot.position.set(1.7, cy + 3.8, 2.4)
  g.add(spigot)
  g.add(at(rbox(3.6, 0.9, 3.2, 0.25, mat.plasticDark), 1.7, cy + 4.1, 1.9).rotateY(0))
  // Soporte de fijación
  g.add(at(rbox(14.5, 0.5, 2.6, 0.2, mat.steelDark), -3.6, 0.25, 0))
  for (const [x, y] of [
    [-6.5, 0],
    [-0.5, 0],
  ]) {
    g.add(at(rbox(0.7, cy - 0.5, 1.4, 0.2, mat.steelDark), x, cy / 2 + 0.2, 0))
    void y
  }
  g.rotation.y = -0.55
  return g
}

// ============================================================================
// IL-AGU-003 · Manguera de entrada reforzada 3/4"
// ============================================================================
function inletHose() {
  const g = new THREE.Group()
  // Manguera enrollada: una vuelta y cuarto apilada sobre sí misma, con los extremos hacia fuera
  const pts = []
  const N = 44
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const a = 0.4 + t * Math.PI * 2 * 1.3
    const r = 7.2
    pts.push([r * Math.cos(a), 1.1 + t * 2.5, r * Math.sin(a)])
  }
  const hoseMat = P({
    map: canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#1b3f78'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#e9eef0'
      c.fillRect(0, h * 0.22, w, 14)
      c.fillStyle = '#c4161c'
      c.fillRect(0, h * 0.72, w, 14)
    }),
    roughness: 0.5,
    clearcoat: 0.25,
  })
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))
  g.add(mesh(new THREE.TubeGeometry(curve, 220, 1.05, 24, false), hoseMat))
  // Conexiones de latón con tuerca y empaque
  for (const t of [0, 1]) {
    const p = curve.getPointAt(t)
    const dir = curve.getTangentAt(t).multiplyScalar(t === 0 ? 1 : -1)
    const f = new THREE.Group()
    f.add(at(cyl(1.28, 1.28, 2.0, mat.brass, 48), 0, 1.0, 0))
    f.add(at(hex(1.75, 1.8, mat.brass), 0, 2.7, 0))
    f.add(at(cyl(1.55, 1.55, 0.5, mat.brass, 48), 0, 3.85, 0))
    f.add(
      at(
        mesh(new THREE.TorusGeometry(1.25, 0.18, 12, 40).rotateX(Math.PI / 2), mat.rubber),
        0,
        4.15,
        0,
      ),
    )
    f.position.copy(p)
    f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize().multiplyScalar(-1))
    // la pieza apunta hacia afuera de la manguera
    f.position.addScaledVector(dir, -0.2)
    g.add(f)
  }
  g.rotation.y = 0.1
  return g
}

// ============================================================================
// IL-AGU-004 · Filtro de malla de entrada de agua
// ============================================================================
function inletFilter() {
  const g = new THREE.Group()
  const meshTex = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#bfc7ca'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#4c575b'
    c.lineWidth = 3
    for (let i = 0; i <= w; i += 16) {
      c.beginPath()
      c.moveTo(i, 0)
      c.lineTo(i, h)
      c.stroke()
      c.beginPath()
      c.moveTo(0, i)
      c.lineTo(w, i)
      c.stroke()
    }
  })
  meshTex.wrapS = meshTex.wrapT = THREE.RepeatWrapping
  meshTex.repeat.set(4, 2)
  const strainer = P({ map: meshTex, metalness: 0.9, roughness: 0.4 })
  const cup = lathe(
    [
      [0.01, 0],
      [1.6, 0],
      [1.65, 0.2],
      [1.65, 6.0],
      [1.45, 6.4],
      [0.01, 6.5],
    ],
    strainer,
  )
  cup.position.y = 2.2
  g.add(cup)
  // Aros de refuerzo y base
  for (const y of [2.5, 8.4]) g.add(at(cyl(1.72, 1.72, 0.3, mat.steelSatin, 48), 0, y, 0))
  g.add(at(cyl(1.35, 1.35, 1.4, mat.brass, 48), 0, 1.5, 0))
  g.add(at(hex(1.75, 1.6, mat.brass), 0, 0.0, 0))
  g.add(at(cyl(1.3, 1.3, 1.5, mat.brass, 48), 0, -1.3, 0))
  g.add(
    at(
      mesh(new THREE.TorusGeometry(1.25, 0.2, 12, 40).rotateX(Math.PI / 2), mat.wireRed),
      0,
      0.9,
      0,
    ),
  )
  // Rosca
  for (let i = 0; i < 5; i++) {
    g.add(
      at(
        mesh(new THREE.TorusGeometry(1.3, 0.07, 8, 40).rotateX(Math.PI / 2), mat.steelDark),
        0,
        -1.9 + i * 0.28,
        0,
      ),
    )
  }
  g.rotation.set(0, 0, Math.PI / 2)
  const out = group(g)
  out.rotation.y = 0.45
  return out
}

export const PARTS_EXTRA = {
  'IL-MOT-004': motor,
  'IL-MOT-005': damper,
  'IL-PTA-004': handle,
  'IL-CTL-005': contactor,
  'IL-CTL-006': eStop,
  'IL-SEC-005': drumRoller,
  'IL-AGU-002': drainPump,
  'IL-AGU-003': inletHose,
  'IL-AGU-004': inletFilter,
}

void thickLathe
