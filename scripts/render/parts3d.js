// Modelos 3D de los 15 repuestos. Cada función devuelve un THREE.Group con la pieza
// apoyada en y = 0. Unidades: 1 ≈ 10 mm. No es CAD: son modelos de catálogo, pensados
// para verse bien en un render de estudio (materiales físicos + luz de estudio).
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const P = (o) => new THREE.MeshPhysicalMaterial(o)

export const mat = {
  steel: P({ color: '#d3d8da', metalness: 1, roughness: 0.24 }),
  steelSatin: P({ color: '#9aa3a8', metalness: 1, roughness: 0.42 }),
  steelDark: P({ color: '#7d878b', metalness: 1, roughness: 0.38 }),
  brass: P({ color: '#d9ae55', metalness: 1, roughness: 0.3 }),
  copper: P({ color: '#c46f3e', metalness: 1, roughness: 0.28 }),
  rubber: P({ color: '#17191a', roughness: 0.78, clearcoat: 0.1, clearcoatRoughness: 0.6 }),
  plasticDark: P({ color: '#20282b', roughness: 0.46, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  plasticLight: P({ color: '#e9ecea', roughness: 0.4, clearcoat: 0.2, clearcoatRoughness: 0.35 }),
  plasticBlue: P({ color: '#1f4f86', roughness: 0.4, clearcoat: 0.3 }),
  ceramic: P({ color: '#8d8a84', roughness: 0.62 }),
  pcb: P({ color: '#0e5a3c', roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
  gold: P({ color: '#e0b84e', metalness: 1, roughness: 0.25 }),
  wireRed: P({ color: '#a8231f', roughness: 0.5, clearcoat: 0.3 }),
  wireBlack: P({ color: '#111314', roughness: 0.5, clearcoat: 0.3 }),
}

// --- Utilidades -------------------------------------------------------------
const crease = (g, a = 0.55) => toCreasedNormals(g, a)
const mesh = (g, m) => new THREE.Mesh(g, m)
const rbox = (w, h, d, r, m) => mesh(new RoundedBoxGeometry(w, h, d, 5, r), m)
const cyl = (rt, rb, h, m, seg = 64) => mesh(crease(new THREE.CylinderGeometry(rt, rb, h, seg)), m)
const at = (o, x = 0, y = 0, z = 0) => (o.position.set(x, y, z), o)

/** Revolución de un perfil [r, y] alrededor de Y, con normales marcadas en las aristas. */
function lathe(pts, m, seg = 96) {
  const g = new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(r, y)),
    seg,
  )
  return mesh(crease(g, 0.7), m)
}

/** Revolución con espesor: la curva [r, y] se ofrece hacia ambos lados (caucho, chapa). */
function thickLathe(pts, t, m, seg = 96) {
  const n = pts.length
  const norm = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(n - 1, i + 1)]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const l = Math.hypot(dx, dy) || 1
    return [dy / l, -dx / l]
  })
  const outer = pts.map((p, i) => [p[0] + (norm[i][0] * t) / 2, p[1] + (norm[i][1] * t) / 2])
  const inner = pts.map((p, i) => [p[0] - (norm[i][0] * t) / 2, p[1] - (norm[i][1] * t) / 2])
  return lathe([...outer, ...inner.reverse(), outer[0]], m, seg)
}

function tube(points, r, m, seg = 80) {
  const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  return mesh(new THREE.TubeGeometry(c, seg, r, 12, false), m)
}

function roundedRect(w, h, r) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

/** Chapa plana con esquinas redondeadas, agujeros y canto biselado. Queda en el plano XY. */
function plate(w, h, t, r, holes, m, bevel = 0.05) {
  const s = roundedRect(w, h, r)
  for (const [hx, hy, hr] of holes) {
    const p = new THREE.Path()
    p.absarc(hx, hy, hr, 0, Math.PI * 2, true)
    s.holes.push(p)
  }
  const g = new THREE.ExtrudeGeometry(s, {
    depth: t,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 24,
  })
  g.translate(0, 0, -t / 2)
  return mesh(crease(g, 0.5), m)
}

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const hex = (r, h, m) => mesh(crease(new THREE.CylinderGeometry(r, r, h, 6)), m)
const group = (...kids) => {
  const g = new THREE.Group()
  g.add(...kids)
  return g
}

/** Tornillo de cabeza hexagonal con arandela, eje en Y. */
const bolt = (r = 0.45, h = 0.4, m = mat.steel) =>
  group(at(hex(r, h, m), 0, h / 2, 0), at(cyl(r * 1.35, r * 1.35, h * 0.2, m, 32), 0, h * 0.1, 0))

// ============================================================================
// 1 · Correa de transmisión Poly-V
// ============================================================================
function beltLoop(c1, r1, c2, r2, o, segs = 48) {
  const d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1])
  const base = Math.atan2(c2[1] - c1[1], c2[0] - c1[0])
  const phi = Math.acos((r1 - r2) / d)
  const R1 = r1 + o
  const R2 = r2 + o
  const pts = []
  for (let i = 0; i <= segs; i++) {
    const a = base + phi + ((2 * Math.PI - 2 * phi) * i) / segs
    pts.push(new THREE.Vector2(c1[0] + R1 * Math.cos(a), c1[1] + R1 * Math.sin(a)))
  }
  for (let i = 0; i <= segs; i++) {
    const a = base - phi + (2 * phi * i) / segs
    pts.push(new THREE.Vector2(c2[0] + R2 * Math.cos(a), c2[1] + R2 * Math.sin(a)))
  }
  return pts
}

function pulley(r, w, grooves = 5) {
  const g = new THREE.Group()
  const prof = [
    [0.01, -w / 2],
    [r - 0.25, -w / 2],
    [r, -w / 2 + 0.2],
  ]
  const gw = (w - 0.7) / grooves
  for (let i = 0; i < grooves; i++) {
    const y0 = -w / 2 + 0.35 + i * gw
    prof.push([r, y0 + gw * 0.15], [r - 0.2, y0 + gw * 0.5], [r, y0 + gw * 0.85])
  }
  prof.push([r, w / 2 - 0.2], [r - 0.25, w / 2], [0.01, w / 2])
  g.add(lathe(prof, mat.steelSatin))
  g.add(at(cyl(r * 0.34, r * 0.34, w + 0.8, mat.steel, 48), 0, 0, 0))
  g.add(at(cyl(r * 0.14, r * 0.14, w + 1.0, mat.steelDark, 32), 0, 0, 0))
  g.rotation.x = Math.PI / 2
  return g
}

function belt() {
  const c1 = [0, 0]
  const c2 = [15, 0]
  const r1 = 6.2
  const r2 = 3.4
  const shape = new THREE.Shape(beltLoop(c1, r1, c2, r2, 0.42))
  shape.holes.push(new THREE.Path(beltLoop(c1, r1, c2, r2, 0, 48).reverse()))
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: 3.6,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
    curveSegments: 12,
  })
  g.translate(0, 0, -1.8)
  const band = mesh(crease(g, 0.5), mat.rubber)
  const flat = group(
    band,
    at(pulley(r1, 3.4), c1[0], c1[1], 0),
    at(pulley(r2, 3.4), c2[0], c2[1], 0),
  )
  flat.rotation.x = -Math.PI / 2 // tumbada sobre el suelo, con las poleas hacia arriba
  const out = group(flat)
  out.rotation.y = 0.55
  return out
}

// ============================================================================
// 2 · Kit de rodamientos y retén
// ============================================================================
function ballBearing(R, r, w, balls = 11) {
  const g = new THREE.Group()
  const rm = (R + r) / 2
  const b = (R - r) / 4.2
  const o = rm + b * 0.55
  const i = rm - b * 0.55
  g.add(
    lathe(
      [
        [o, -w / 2],
        [R - 0.12, -w / 2],
        [R, -w / 2 + 0.12],
        [R, w / 2 - 0.12],
        [R - 0.12, w / 2],
        [o, w / 2],
        [o, -w / 2],
      ],
      mat.steel,
    ),
  )
  g.add(
    lathe(
      [
        [r, -w / 2],
        [i, -w / 2],
        [i, w / 2],
        [r + 0.12, w / 2],
        [r, w / 2 - 0.12],
        [r, -w / 2],
      ],
      mat.steel,
    ),
  )
  for (let k = 0; k < balls; k++) {
    const a = (k / balls) * Math.PI * 2
    g.add(
      at(
        mesh(new THREE.SphereGeometry(b * 0.92, 32, 24), mat.steel),
        rm * Math.cos(a),
        0,
        rm * Math.sin(a),
      ),
    )
  }
  g.add(
    thickLathe(
      [
        [o - 0.05, w / 2 - 0.22],
        [i + 0.05, w / 2 - 0.22],
      ],
      0.14,
      mat.rubber,
    ),
  )
  g.add(
    thickLathe(
      [
        [o - 0.05, -w / 2 + 0.22],
        [i + 0.05, -w / 2 + 0.22],
      ],
      0.14,
      mat.rubber,
    ),
  )
  return g
}

function oilSeal() {
  const g = new THREE.Group()
  g.add(
    thickLathe(
      [
        [5.4, 0],
        [5.4, 1.5],
        [4.6, 1.5],
      ],
      0.28,
      mat.steelSatin,
    ),
  )
  g.add(
    thickLathe(
      [
        [5.15, 0.25],
        [4.3, 0.25],
        [3.5, 0.7],
        [3.15, 1.1],
      ],
      0.34,
      mat.rubber,
    ),
  )
  g.add(
    at(mesh(new THREE.TorusGeometry(3.55, 0.14, 12, 64), mat.steelDark), 0, 0.85, 0).rotateX(
      Math.PI / 2,
    ),
  )
  return g
}

function bearings() {
  const big = ballBearing(8, 3.6, 3.4)
  big.rotation.x = Math.PI / 2
  big.rotation.y = 0
  big.position.set(-4.2, 8, -2)
  const small = ballBearing(4.8, 2.1, 2.2, 9)
  small.position.set(8.4, 1.1, 3.8)
  small.rotation.y = 0.6
  const seal = oilSeal()
  seal.position.set(-6.5, 0, 9)
  const out = group(big, small, seal)
  out.rotation.y = -0.25
  return out
}

// ============================================================================
// 3 · Variador de frecuencia
// ============================================================================
function vfd() {
  const g = new THREE.Group()
  const W = 11
  const H = 17
  const D = 6.4
  g.add(at(rbox(W, H, D, 0.55, mat.plasticLight), 0, H / 2, 0))
  // frente: panel oscuro
  g.add(at(rbox(W - 1.4, 5.6, 0.5, 0.25, mat.plasticDark), 0, H - 4.2, D / 2 - 0.05))
  const lcd = canvasTex(512, 200, (c, w, h) => {
    c.fillStyle = '#0a1a16'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#6ff2c0'
    c.font = '700 120px "Geist Mono Variable", monospace'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('50.0', w / 2 - 40, h / 2 + 6)
    c.font = '600 44px monospace'
    c.fillText('Hz', w - 70, h / 2 + 30)
  })
  const screen = mesh(
    new THREE.PlaneGeometry(6.4, 2.5),
    new THREE.MeshStandardMaterial({
      map: lcd,
      emissive: '#2fbf90',
      emissiveMap: lcd,
      emissiveIntensity: 0.75,
      roughness: 0.2,
    }),
  )
  screen.position.set(0, H - 3.5, D / 2 + 0.22)
  g.add(screen)
  // botonera
  const labels = ['#e0b84e', '#2f6d4b', '#9b2f27']
  for (let i = 0; i < 6; i++) {
    const x = -2.6 + (i % 3) * 2.6
    const y = H - 6.9 - Math.floor(i / 3) * 1.8
    const col = i < 3 ? mat.steelDark : P({ color: labels[i - 3], roughness: 0.5, clearcoat: 0.3 })
    g.add(at(cyl(0.7, 0.7, 0.35, col, 32), x, y, D / 2 + 0.12).rotateX(Math.PI / 2))
  }
  // potenciómetro
  g.add(at(cyl(1.1, 1.2, 0.8, mat.plasticDark, 48), 0, 4.6, D / 2 + 0.3).rotateX(Math.PI / 2))
  g.add(at(rbox(0.18, 0.9, 0.12, 0.05, mat.plasticLight), 0, 4.7, D / 2 + 0.72))
  // ventilación y bornes
  for (let i = 0; i < 7; i++)
    g.add(at(rbox(0.7, 0.14, 4.4, 0.05, mat.plasticDark), -2.7 + i * 0.9, H + 0.02, 0))
  g.add(at(rbox(W - 1.6, 1.5, 0.6, 0.2, mat.plasticDark), 0, 1.3, D / 2 - 0.05))
  for (let i = 0; i < 6; i++)
    g.add(
      at(cyl(0.3, 0.3, 0.2, mat.steelSatin, 24), -3.4 + i * 1.36, 1.3, D / 2 + 0.3).rotateX(
        Math.PI / 2,
      ),
    )
  g.rotation.y = -0.45
  return g
}

// ============================================================================
// 4 · Empaque de puerta (fuelle) EPDM
// ============================================================================
function gasket() {
  const g = new THREE.Group()
  const prof = [
    [14.6, 0],
    [14.7, 1.2],
    [13.2, 2.0],
    [11.4, 2.6],
    [10.2, 4.2],
    [10.0, 5.6],
    [11.6, 6.6],
    [12.8, 8.0],
    [12.0, 9.6],
    [10.0, 10.6],
    [9.6, 11.4],
  ]
  const c = new THREE.CatmullRomCurve3(
    prof.map(([r, y]) => new THREE.Vector3(r, y, 0)),
    false,
    'centripetal',
  )
  const pts = c.getPoints(120).map((q) => [q.x, q.y])
  g.add(thickLathe(pts, 0.6, mat.rubber, 160))
  // aro metálico (resorte de sujeción) y tensor
  g.add(
    at(mesh(new THREE.TorusGeometry(9.9, 0.2, 16, 160), mat.steel), 0, 11.2, 0).rotateX(
      Math.PI / 2,
    ),
  )
  const lock = group(
    at(rbox(1.6, 0.6, 1.0, 0.12, mat.steel), 0, 0.3, 0),
    at(cyl(0.2, 0.2, 1.4, mat.steelDark, 16), 0, 0.62, 0).rotateZ(Math.PI / 2),
  )
  lock.position.set(9.9, 11.2, 0)
  g.add(lock)
  g.rotation.set(1.0, 0.5, 0)
  return group(g)
}

// ============================================================================
// 5 · Cerradura de puerta con interruptor
// ============================================================================
function doorLock() {
  const g = new THREE.Group()
  const base = plate(
    13.4,
    4.6,
    0.25,
    0.55,
    [
      [-5.9, 0, 0.45],
      [5.9, 0, 0.45],
    ],
    mat.steel,
  )
  base.rotation.x = -Math.PI / 2
  base.position.set(0, 0.13, 0)
  g.add(base)
  for (const x of [-5.9, 5.9]) g.add(at(bolt(0.6, 0.45), x, 0.25, 0))
  g.add(at(rbox(7.2, 3.4, 3.8, 0.4, mat.plasticDark), -0.6, 1.95, 0))
  g.add(at(rbox(6.2, 0.55, 3.2, 0.2, mat.plasticLight), -0.6, 3.8, 0))
  g.add(at(rbox(1.4, 0.9, 3.4, 0.15, mat.plasticLight), -3.3, 2.1, 0))
  // lengüeta de cierre de acero que sale del cuerpo
  const tongue = plate(9.4, 2.2, 0.34, 1.0, [[2.6, 0, 0.55]], mat.steelSatin, 0.06)
  tongue.rotation.x = -Math.PI / 2
  tongue.position.set(7.4, 1.9, 0)
  g.add(tongue)
  // cables y terminales
  g.add(
    tube(
      [
        [-4.2, 1.9, 0.9],
        [-6.4, 0.5, 2.4],
        [-8.2, 0.25, 4.6],
        [-10.5, 0.25, 6.2],
      ],
      0.22,
      mat.wireRed,
    ),
  )
  g.add(
    tube(
      [
        [-4.2, 1.5, -0.9],
        [-6.8, 0.5, 0.4],
        [-8.8, 0.25, 2.4],
        [-11.2, 0.25, 4.2],
      ],
      0.22,
      mat.wireBlack,
    ),
  )
  g.add(at(rbox(1.8, 0.5, 1.0, 0.1, mat.brass), -11.2, 0.28, 6.4).rotateY(0.5))
  g.add(at(rbox(1.8, 0.5, 1.0, 0.1, mat.brass), -12.0, 0.28, 4.4).rotateY(0.5))
  g.rotation.y = -0.55
  return g
}

// ============================================================================
// 6 · Bisagra de puerta reforzada
// ============================================================================
function hinge() {
  const L = 12 // largo de la bisagra
  const leafW = 7.2
  const holes = []
  for (const z of [-4, 0, 4]) for (const x of [-2.2, 2.2]) holes.push([x, z, 0.46])
  const mkLeaf = (sign) => {
    const leaf = plate(leafW, L, 0.34, 0.5, holes, mat.steelSatin, 0.06)
    leaf.rotation.x = -Math.PI / 2 // plana: grosor en Y
    leaf.position.set(sign * (0.9 + leafW / 2), 0.17, 0)
    const pivot = new THREE.Group()
    pivot.add(leaf)
    return pivot
  }
  const a = mkLeaf(-1)
  const b = mkLeaf(1)
  b.rotation.z = 0.95 // una hoja abierta hacia arriba
  const knuckles = new THREE.Group()
  const n = 5
  for (let i = 0; i < n; i++) {
    const kc = cyl(0.92, 0.92, L / n - 0.06, i % 2 ? mat.steel : mat.steelSatin, 56)
    kc.rotation.x = Math.PI / 2
    kc.position.set(0, 0.92, -L / 2 + (i + 0.5) * (L / n))
    knuckles.add(kc)
  }
  const pin = cyl(0.42, 0.42, L + 1.2, mat.steelDark, 32)
  pin.rotation.x = Math.PI / 2
  pin.position.set(0, 0.92, 0)
  knuckles.add(pin)
  const head = cyl(0.8, 0.8, 0.4, mat.steel, 48)
  head.rotation.x = Math.PI / 2
  head.position.set(0, 0.92, L / 2 + 0.55)
  knuckles.add(head)
  const hingeG = group(a, b, knuckles)
  hingeG.rotation.y = -0.6
  return hingeG
}

// ============================================================================
// 7 · Tarjeta de control
// ============================================================================
function controlBoard() {
  const g = new THREE.Group()
  const W = 21
  const D = 14.5
  const T = 0.8
  const tex = canvasTex(1024, 704, (c, w, h) => {
    c.fillStyle = '#0e5a3c'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#1a7a52'
    c.lineWidth = 3
    let seed = 7
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 150; i++) {
      c.beginPath()
      let x = rnd() * w
      let y = rnd() * h
      c.moveTo(x, y)
      for (let k = 0; k < 3; k++) {
        if (rnd() > 0.5) x += (rnd() - 0.5) * 220
        else y += (rnd() - 0.5) * 220
        c.lineTo(x, y)
      }
      c.stroke()
    }
    c.fillStyle = 'rgba(255,255,255,0.75)'
    c.font = '600 20px monospace'
    c.fillText('IL-CTL-001  REV.C', 40, h - 30)
  })
  const bm = P({ map: tex, roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.3 })
  g.add(at(rbox(W, T, D, 0.18, bm), 0, T / 2 + 0.7, 0))
  const top = T + 0.7
  // separadores
  for (const [x, z] of [
    [-9.2, -6],
    [9.2, -6],
    [-9.2, 6],
    [9.2, 6],
  ]) {
    g.add(at(cyl(0.55, 0.55, 0.7, mat.brass, 24), x, 0.35, z))
    g.add(at(cyl(0.45, 0.45, 0.14, mat.gold, 24), x, top + 0.05, z))
  }
  // microcontrolador
  const chip = (x, z, w, d, rot = 0) => {
    const c = group(at(rbox(w, 0.7, d, 0.1, mat.plasticDark), 0, 0.35, 0))
    const n = Math.floor(w / 0.6)
    for (let i = 0; i < n; i++) {
      for (const s of [-1, 1])
        c.add(
          at(
            rbox(0.26, 0.14, 0.5, 0.04, mat.steel),
            -w / 2 + 0.5 + i * ((w - 1) / (n - 1)),
            0.12,
            s * (d / 2 + 0.2),
          ),
        )
    }
    c.position.set(x, top, z)
    c.rotation.y = rot
    return c
  }
  g.add(chip(-1, -2, 4.4, 4.4))
  g.add(chip(5.2, -4.3, 3.2, 1.8))
  g.add(chip(5.8, 2.2, 3.2, 1.8))
  // condensadores electrolíticos
  for (const [x, z, r, h] of [
    [-7.5, -3.8, 1.1, 2.2],
    [-5.4, -3.8, 1.1, 2.2],
    [-7.5, -1.5, 0.9, 1.8],
    [-3.4, 4.8, 1.0, 2.0],
    [-1.4, 4.8, 1.0, 2.0],
  ]) {
    g.add(at(cyl(r, r, h, mat.plasticDark, 40), x, top + h / 2, z))
    g.add(at(cyl(r * 0.93, r * 0.93, 0.06, mat.steelSatin, 40), x, top + h + 0.02, z))
    g.add(
      at(
        cyl(r * 1.0, r * 1.0, 0.45, P({ color: '#c9ced0', roughness: 0.5, metalness: 0.6 }), 40),
        x,
        top + h - 0.22,
        z,
      ),
    )
  }
  // relés azules
  for (const x of [-7, 0])
    g.add(at(rbox(3.6, 2.8, 2.8, 0.18, mat.plasticBlue), x + 1.3, top + 1.4, 5.1))
  // bornera
  g.add(
    at(
      rbox(8.4, 1.7, 2.2, 0.15, P({ color: '#2d8f5f', roughness: 0.45, clearcoat: 0.3 })),
      4.8,
      top + 0.85,
      -6.4,
    ),
  )
  for (let i = 0; i < 4; i++)
    g.add(at(cyl(0.5, 0.5, 0.2, mat.steel, 24), 2.2 + i * 2.1, top + 1.8, -6.4))
  // conector blanco
  g.add(at(rbox(1.4, 1.5, 7.4, 0.12, mat.plasticLight), 9.2, top + 0.75, 0.6))
  for (let i = 0; i < 6; i++)
    g.add(at(rbox(0.7, 0.1, 0.7, 0.04, mat.plasticDark), 9.2, top + 1.52, -2 + i * 1.2))
  // LED
  g.add(
    at(
      cyl(
        0.3,
        0.3,
        0.4,
        P({ color: '#ff9a1f', emissive: '#ff9a1f', emissiveIntensity: 1.4, roughness: 0.3 }),
        24,
      ),
      8.0,
      top + 0.2,
      6.4,
    ),
  )
  g.rotation.set(0, -0.55, 0)
  return g
}

// ============================================================================
// 8 · Sensor de temperatura NTC
// ============================================================================
function ntc() {
  const g = new THREE.Group()
  g.add(at(cyl(0.55, 0.5, 8.6, mat.steel, 48), 0, 4.3 + 1.3, 0))
  g.add(at(mesh(new THREE.SphereGeometry(0.55, 32, 20), mat.steel), 0, 10.2, 0))
  g.add(at(cyl(0.9, 0.9, 0.9, mat.brass, 6), 0, 1.5, 0))
  g.add(at(cyl(1.5, 1.5, 0.45, mat.brass, 6), 0, 0.95, 0))
  g.add(at(cyl(1.15, 1.1, 2.4, mat.rubber, 48), 0, -0.4, 0))
  g.add(at(cyl(0.75, 1.0, 0.5, mat.rubber, 48), 0, -1.8, 0))
  // cable apoyado en el suelo (en el eje local x = -0.85 queda a ras tras girar la pieza)
  g.add(
    tube(
      [
        [-0.85, -1.9, 0],
        [-0.85, -4.2, 0.5],
        [-0.85, -6.4, 3.2],
        [-0.85, -5.4, 6.4],
        [-0.85, -2.6, 8.4],
      ],
      0.28,
      mat.wireBlack,
    ),
  )
  const conn = group(
    at(rbox(1.8, 3.2, 2.4, 0.3, mat.plasticLight), 0, 0, 0),
    at(rbox(1.0, 0.5, 1.4, 0.1, mat.brass), 0, 1.7, 0),
  )
  conn.position.set(-0.85 + 0.6, -1.4, 9.4)
  conn.rotation.set(0, 0, 0)
  g.add(conn)
  g.rotation.z = Math.PI / 2
  const out = group(g)
  out.rotation.y = 0.5
  return out
}

// ============================================================================
// 9 · Electroválvula de entrada de agua doble
// ============================================================================
function solenoidValve() {
  const g = new THREE.Group()
  g.add(at(rbox(9, 3.2, 4.2, 0.5, mat.brass), 0, 2.4, 0))
  // entrada roscada
  g.add(at(cyl(1.7, 1.7, 3.2, mat.brass, 48), -6.0, 2.4, 0).rotateZ(Math.PI / 2))
  g.add(at(hex(2.1, 0.9, mat.brass), -7.7, 2.4, 0).rotateZ(Math.PI / 2))
  for (let i = 0; i < 4; i++)
    g.add(
      at(
        mesh(new THREE.TorusGeometry(1.7, 0.07, 8, 48), mat.steelDark),
        -5.2 - i * 0.45,
        2.4,
        0,
      ).rotateY(Math.PI / 2),
    )
  // dos salidas
  for (const z of [-1.3, 1.3]) {
    g.add(at(cyl(0.95, 0.95, 3.4, mat.plasticDark, 36), 5.7, 2.4, z).rotateZ(Math.PI / 2))
    g.add(at(cyl(1.1, 1.1, 0.5, mat.plasticDark, 36), 7.2, 2.4, z).rotateZ(Math.PI / 2))
  }
  // bobinas
  for (const x of [-2, 2.1]) {
    g.add(at(cyl(1.75, 1.75, 4.6, mat.rubber, 56), x, 6.6, 0))
    g.add(at(cyl(1.82, 1.82, 0.45, mat.steel, 56), x, 4.2, 0))
    g.add(at(cyl(1.82, 1.82, 0.3, mat.steel, 56), x, 8.95, 0))
    g.add(at(cyl(0.55, 0.55, 0.9, mat.steelSatin, 24), x, 9.3, 0))
    g.add(at(rbox(0.55, 1.0, 1.8, 0.1, mat.plasticDark), x + 1.6, 7.6, 0))
    g.add(at(rbox(0.12, 0.7, 0.55, 0.03, mat.brass), x + 1.9, 7.6, 0.4))
    g.add(at(rbox(0.12, 0.7, 0.55, 0.03, mat.brass), x + 1.9, 7.6, -0.4))
  }
  g.rotation.y = -0.55
  return g
}

// ============================================================================
// 10 · Presostato de nivel
// ============================================================================
function pressureSwitch() {
  const g = new THREE.Group()
  g.add(at(cyl(4.2, 4.4, 2.2, mat.plasticLight, 72), 0, 1.1, 0))
  g.add(at(cyl(3.7, 4.2, 1.6, mat.plasticLight, 72), 0, 2.9, 0))
  g.add(at(cyl(3.2, 3.2, 0.35, mat.plasticDark, 72), 0, 3.85, 0))
  for (let i = 0; i < 3; i++)
    g.add(
      at(
        mesh(new THREE.TorusGeometry(3.55 - i * 0.0, 0.06, 8, 96), mat.steelDark),
        0,
        2.15 + i * 0.7,
        0,
      ).rotateX(Math.PI / 2),
    )
  g.add(at(rbox(1.3, 0.5, 6.8, 0.14, mat.steel), 0, 0.4, 0).rotateY(0))
  // tubo de presión
  g.add(at(cyl(0.95, 0.95, 4.6, mat.brass, 36), 5.5, 1.4, 0).rotateZ(Math.PI / 2))
  g.add(at(cyl(0.7, 0.7, 2.8, mat.brass, 36), 8.7, 1.4, 0).rotateZ(Math.PI / 2))
  g.add(at(cyl(1.15, 1.15, 0.4, mat.brass, 6), 4.3, 1.4, 0).rotateZ(Math.PI / 2))
  g.add(
    tube(
      [
        [10.1, 1.4, 0],
        [13, 1.4, 1.5],
        [14, 1.4, 4.5],
        [11.5, 1.4, 6.2],
      ],
      0.6,
      P({
        color: '#9fb5ba',
        roughness: 0.25,
        transmission: 0.6,
        thickness: 1,
        ior: 1.4,
        clearcoat: 1,
      }),
    ),
  )
  // bornes
  for (const z of [-1.2, 1.2]) {
    g.add(at(rbox(0.3, 1.8, 0.9, 0.06, mat.brass), -3.0, 2.0, z).rotateZ(0.0))
  }
  g.add(
    tube(
      [
        [-3.3, 2.3, 1.2],
        [-5.5, 2.5, 3.5],
        [-7.5, 0.4, 5.5],
      ],
      0.2,
      mat.wireRed,
    ),
  )
  g.add(
    tube(
      [
        [-3.3, 2.3, -1.2],
        [-5.8, 2.1, 0.5],
        [-8.2, 0.4, 2.6],
      ],
      0.2,
      mat.wireBlack,
    ),
  )
  g.rotation.y = -0.5
  return g
}

// ============================================================================
// 11 · Encendedor de quemador a gas (superficie caliente)
// ============================================================================
function igniter() {
  const g = new THREE.Group()
  const bracket = plate(
    9.6,
    2.8,
    0.22,
    0.4,
    [
      [-3.6, 0, 0.4],
      [3.6, 0, 0.4],
    ],
    mat.steel,
  )
  bracket.rotation.x = -Math.PI / 2
  bracket.position.set(0, 0.11, 0)
  g.add(bracket)
  g.add(at(rbox(2.4, 3.0, 2.0, 0.2, mat.ceramic), 0, 1.7, 0))
  g.add(
    at(
      rbox(1.5, 7.4, 0.5, 0.08, P({ color: '#4a4d4f', roughness: 0.7, metalness: 0.2 })),
      0,
      6.3,
      0,
    ),
  )
  g.add(
    at(
      rbox(1.52, 1.6, 0.52, 0.05, P({ color: '#2f3133', roughness: 0.55, metalness: 0.3 })),
      0,
      9.3,
      0,
    ),
  )
  g.add(at(rbox(3.2, 0.7, 2.6, 0.15, mat.plasticLight), 0, 3.6, 0))
  g.add(
    tube(
      [
        [0.6, 0.4, 0.7],
        [1.6, 0.4, 3],
        [3.4, 0.3, 5.8],
        [6, 0.3, 7],
      ],
      0.22,
      mat.wireBlack,
    ),
  )
  g.add(
    tube(
      [
        [-0.6, 0.4, 0.7],
        [-1.2, 0.4, 3.4],
        [0.4, 0.3, 6.2],
        [2.6, 0.3, 8],
      ],
      0.22,
      mat.wireBlack,
    ),
  )
  for (const x of [-3.6, 3.6]) g.add(at(bolt(0.5, 0.4), x, 0.22, 0))
  g.rotation.y = -0.6
  return g
}

// ============================================================================
// 12 · Termostato de seguridad (límite alto)
// ============================================================================
function thermostat() {
  const g = new THREE.Group()
  g.add(at(cyl(3.0, 3.0, 1.3, mat.steel, 72), 0, 1.5, 0))
  g.add(at(cyl(3.2, 3.2, 0.35, mat.steelSatin, 72), 0, 0.85, 0))
  g.add(at(cyl(2.4, 2.6, 0.5, mat.steelDark, 72), 0, 2.3, 0))
  g.add(at(cyl(0.8, 0.8, 0.5, mat.plasticDark, 36), 0, 2.7, 0))
  const arm = plate(
    11.6,
    2.2,
    0.2,
    0.9,
    [
      [-4.8, 0, 0.45],
      [4.8, 0, 0.45],
    ],
    mat.steelSatin,
  )
  arm.rotation.x = Math.PI / 2
  arm.position.set(0, 0.1, 0)
  g.add(arm)
  for (const z of [-1.0, 1.0]) {
    g.add(at(rbox(0.12, 1.5, 0.9, 0.03, mat.brass), 0.7 * (z > 0 ? 1 : -1), 3.4, z * 0.0 + z * 0.4))
  }
  for (const x of [-4.8, 4.8]) g.add(at(bolt(0.5, 0.4), x, 0.25, 0))
  g.rotation.y = -0.5
  return g
}

// ============================================================================
// 13 · Juego de bobinas de válvula de gas
// ============================================================================
function gasCoils() {
  const g = new THREE.Group()
  const coil = (x, z, rot) => {
    const c = new THREE.Group()
    c.add(at(cyl(2.55, 2.55, 5.6, mat.rubber, 64), 0, 2.8, 0))
    c.add(at(cyl(2.65, 2.65, 0.5, mat.steel, 64), 0, 0.25, 0))
    c.add(at(cyl(2.65, 2.65, 0.4, mat.steel, 64), 0, 5.8, 0))
    c.add(at(cyl(0.95, 0.95, 1.2, mat.steelSatin, 32), 0, 6.4, 0))
    c.add(at(cyl(0.32, 0.32, 1.0, mat.steelDark, 16), 0, 7.2, 0))
    c.add(at(rbox(3.0, 1.9, 1.0, 0.15, mat.plasticDark), 2.5, 3.2, 0))
    c.add(at(rbox(0.12, 0.9, 0.5, 0.03, mat.brass), 4.1, 3.2, 0.35))
    c.add(at(rbox(0.12, 0.9, 0.5, 0.03, mat.brass), 4.1, 3.2, -0.35))
    c.position.set(x, 0, z)
    c.rotation.y = rot
    return c
  }
  g.add(coil(-3.8, 0, 0))
  g.add(coil(4.4, 1.2, Math.PI * 0.6))
  g.add(
    tube(
      [
        [-1.2, 1.4, 2.6],
        [0.5, 1.0, 4.6],
        [2.6, 0.5, 6.2],
      ],
      0.16,
      mat.wireBlack,
    ),
  )
  g.rotation.y = -0.4
  return g
}

// ============================================================================
// 14 · Filtro de pelusa en malla de acero
// ============================================================================
function lintScreen() {
  const g = new THREE.Group()
  const W = 18
  const H = 12
  const shape = roundedRect(W, H, 1.2)
  const hole = new THREE.Path()
  const iw = W - 1.8
  const ih = H - 1.8
  hole.moveTo(-iw / 2, -ih / 2)
  hole.lineTo(iw / 2, -ih / 2)
  hole.lineTo(iw / 2, ih / 2)
  hole.lineTo(-iw / 2, ih / 2)
  hole.closePath()
  shape.holes.push(hole)
  const fg = new THREE.ExtrudeGeometry(shape, {
    depth: 0.7,
    bevelEnabled: true,
    bevelSize: 0.1,
    bevelThickness: 0.1,
    bevelSegments: 3,
  })
  fg.translate(0, 0, -0.35)
  const frame = mesh(crease(fg, 0.5), mat.steel)
  const meshTex = canvasTex(1024, 682, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#000000'
    c.fillStyle = '#000000'
    const step = 9
    for (let x = 0; x <= w; x += step) c.fillRect(x, 0, 5, h)
    for (let y = 0; y <= h; y += step) c.fillRect(0, y, w, 5)
  })
  // alphaMap usa el canal verde: blanco = opaco, negro = hueco
  const screenMat = P({
    color: '#c8cfd2',
    metalness: 1,
    roughness: 0.3,
    alphaMap: meshTex,
    transparent: true,
    side: THREE.DoubleSide,
    alphaTest: 0.5,
  })
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(iw + 0.2, ih + 0.2), screenMat)
  mp.castShadow = true
  const handle = plate(5.6, 1.6, 0.3, 0.7, [], mat.steel)
  handle.position.set(0, H / 2 + 0.2, 0)
  const lip = plate(5.6, 1.8, 0.3, 0.7, [[0, 0, 0.55]], mat.steel)
  lip.position.set(0, H / 2 + 1.6, 0)
  const panel = group(frame, mp, handle, lip)
  panel.rotation.set(-0.38, -0.5, 0)
  panel.position.y = 7.4
  g.add(panel)
  return g
}

// ============================================================================
// 15 · Válvula de desagüe de 3"
// ============================================================================
function drainValve() {
  const g = new THREE.Group()
  const pipe = cyl(3.7, 3.7, 17, mat.steelSatin, 72)
  pipe.rotation.z = Math.PI / 2
  pipe.position.y = 5.2
  g.add(pipe)
  for (const x of [-7.6, 7.6]) {
    const fl = cyl(5.4, 5.4, 0.9, mat.steel, 72)
    fl.rotation.z = Math.PI / 2
    fl.position.set(x, 5.2, 0)
    g.add(fl)
    const bore = cyl(3.0, 3.0, 0.2, mat.rubber, 64)
    bore.rotation.z = Math.PI / 2
    bore.position.set(x + (x > 0 ? 0.5 : -0.5), 5.2, 0)
    g.add(bore)
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.3
      const b = bolt(0.62, 0.7)
      b.rotation.z = x > 0 ? -Math.PI / 2 : Math.PI / 2
      b.position.set(x + (x > 0 ? 0.45 : -0.45), 5.2 + 4.4 * Math.cos(a), 4.4 * Math.sin(a))
      g.add(b)
    }
  }
  g.add(at(mesh(new THREE.SphereGeometry(4.6, 56, 40), mat.steel), 0, 5.2, 0))
  g.add(at(cyl(2.0, 2.3, 3.2, mat.brass, 56), 0, 10.0, 0))
  g.add(at(cyl(1.3, 1.3, 1.6, mat.steelSatin, 56), 0, 12.2, 0))
  const motor = group(
    at(rbox(6.8, 5.2, 5.2, 0.8, mat.plasticDark), 0, 0, 0),
    at(rbox(5.8, 0.7, 4.2, 0.2, mat.plasticLight), 0, 2.7, 0),
  )
  motor.position.set(0, 15.4, 0)
  g.add(motor)
  g.add(at(cyl(0.6, 0.6, 2, mat.plasticDark, 24), 4.3, 15.4, 0).rotateZ(Math.PI / 2))
  g.add(
    tube(
      [
        [5.3, 15.4, 0],
        [7.2, 14, 2],
        [8.4, 10.5, 4.6],
        [9.8, 7.8, 6.6],
      ],
      0.25,
      mat.wireBlack,
    ),
  )
  g.rotation.y = -0.55
  return g
}

export const PARTS = {
  'IL-MOT-001': belt,
  'IL-MOT-002': bearings,
  'IL-MOT-003': vfd,
  'IL-PTA-001': gasket,
  'IL-PTA-002': doorLock,
  'IL-PTA-003': hinge,
  'IL-CTL-001': controlBoard,
  'IL-CTL-002': ntc,
  'IL-CTL-003': solenoidValve,
  'IL-CTL-004': pressureSwitch,
  'IL-SEC-001': igniter,
  'IL-SEC-002': thermostat,
  'IL-SEC-003': gasCoils,
  'IL-SEC-004': lintScreen,
  'IL-AGU-001': drainValve,
}

/** Utilidades compartidas con los modelos adicionales (parts3d-extra.js). */
export const helpers = {
  P,
  crease,
  mesh,
  rbox,
  cyl,
  at,
  lathe,
  thickLathe,
  tube,
  plate,
  canvasTex,
  hex,
  group,
  bolt,
}
