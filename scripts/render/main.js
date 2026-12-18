// Estudio de render: una pieza sobre fondo neutro, luz suave de caja de luz,
// reflejos de entorno para los metales y sombra de contacto difusa.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'

import { PARTS } from './parts3d.js'
import { PARTS_EXTRA } from './parts3d-extra.js'

const W = 800
const H = 600
const sku = new URLSearchParams(location.search).get('sku')

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
})
renderer.setPixelRatio(window.devicePixelRatio)
renderer.setSize(W, H)
renderer.setClearColor(0x000000, 0)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.92
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)

const scene = new THREE.Scene()
const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
scene.environmentIntensity = 1.1

const build = { ...PARTS, ...PARTS_EXTRA }[sku]
if (!build) throw new Error(`Sin modelo para ${sku}`)
const part = build()
scene.add(part)

// Micro-superficie: variación de rugosidad (huellas, manchas, grano) para que los materiales
// no se vean "de plástico perfecto". Se aplica a los materiales físicos que no llevan textura.
function roughnessNoise() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const x = c.getContext('2d')
  x.fillStyle = 'rgb(226,226,226)'
  x.fillRect(0, 0, 512, 512)
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 70; i++) {
    const px = rnd() * 512
    const py = rnd() * 512
    const r = 20 + rnd() * 90
    const g = x.createRadialGradient(px, py, 0, px, py, r)
    const v = rnd() > 0.5 ? 255 : 170
    g.addColorStop(0, `rgba(${v},${v},${v},0.22)`)
    g.addColorStop(1, `rgba(${v},${v},${v},0)`)
    x.fillStyle = g
    x.fillRect(px - r, py - r, r * 2, r * 2)
  }
  const img = x.getImageData(0, 0, 512, 512)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rnd() - 0.5) * 26
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  x.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(2, 2)
  return t
}
const grain = roughnessNoise()
part.traverse((o) => {
  if (!o.isMesh) return
  for (const mt of Array.isArray(o.material) ? o.material : [o.material]) {
    if (mt.isMeshPhysicalMaterial && !mt.map && !mt.roughnessMap) {
      mt.roughnessMap = grain
      mt.needsUpdate = true
    }
  }
})

// Apoya la pieza en el suelo y centra en X/Z
const box0 = new THREE.Box3().setFromObject(part)
part.position.y -= box0.min.y
part.position.x -= (box0.min.x + box0.max.x) / 2
part.position.z -= (box0.min.z + box0.max.z) / 2
part.traverse((o) => {
  if (o.isMesh) {
    o.castShadow = true
    o.receiveShadow = true
  }
})
const box = new THREE.Box3().setFromObject(part)
const size = box.getSize(new THREE.Vector3())
const center = box.getCenter(new THREE.Vector3())
const reach = Math.max(size.x, size.y, size.z)

// Suelo que solo recibe sombra
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(400, 400),
  new THREE.ShadowMaterial({ opacity: 0.2 }),
)
floor.rotation.x = -Math.PI / 2
floor.position.y = 0.004
floor.receiveShadow = true
scene.add(floor)

// Luces: principal grande y suave arriba a la izquierda, relleno tenue a la derecha
const key = new THREE.DirectionalLight(0xffffff, 2.6)
key.position.set(-reach * 1.2, reach * 2.2, reach * 1.1)
key.target.position.copy(center)
key.castShadow = true
key.shadow.mapSize.set(4096, 4096)
key.shadow.radius = 16
key.shadow.blurSamples = 25
key.shadow.bias = -0.0004
key.shadow.normalBias = 0.02
const sc = key.shadow.camera
sc.left = -reach * 1.4
sc.right = reach * 1.4
sc.top = reach * 1.4
sc.bottom = -reach * 1.4
sc.near = 0.1
sc.far = reach * 8
scene.add(key, key.target)
const fill = new THREE.DirectionalLight(0xdfeaff, 0.7)
fill.position.set(reach * 1.6, reach * 0.8, reach * 0.4)
scene.add(fill)
scene.add(new THREE.HemisphereLight(0xffffff, 0xcfd6d6, 0.35))
// Luz cenital pequeña: sombra de contacto nítida justo bajo la pieza
const top = new THREE.DirectionalLight(0xffffff, 0.9)
top.position.set(0.001, reach * 3, 0.001)
top.target.position.copy(center)
top.castShadow = true
top.shadow.mapSize.set(2048, 2048)
top.shadow.radius = 5
top.shadow.blurSamples = 20
top.shadow.bias = -0.0005
const tc = top.shadow.camera
tc.left = -reach * 1.2
tc.right = reach * 1.2
tc.top = reach * 1.2
tc.bottom = -reach * 1.2
tc.near = 0.1
tc.far = reach * 8
scene.add(top, top.target)
// Contraluz suave para marcar los cantos de los metales
const rim = new THREE.DirectionalLight(0xffffff, 0.9)
rim.position.set(reach * 0.8, reach * 1.2, -reach * 1.6)
scene.add(rim)

// Cámara: vista tres cuartos. Se encuadra con los vértices reales de la pieza (no con su
// caja de ejes) hasta que la silueta ocupa el 80 % del cuadro, y se centra en pantalla.
const camera = new THREE.PerspectiveCamera(24, W / H, 0.1, 1000)
const dir = new THREE.Vector3(0.62, 0.52, 1).normalize()

part.updateMatrixWorld(true)
const pts = []
const v = new THREE.Vector3()
let total = 0
part.traverse((o) => {
  if (o.isMesh && o.geometry.attributes.position) total += o.geometry.attributes.position.count
})
const stride = Math.max(1, Math.floor(total / 25000))
part.traverse((o) => {
  if (!o.isMesh || !o.geometry.attributes.position) return
  const pos = o.geometry.attributes.position
  for (let i = 0; i < pos.count; i += stride)
    pts.push(v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).clone())
})

const FILL = 0.8
const target = center.clone()
function extent() {
  let minx = 1e9,
    maxx = -1e9,
    miny = 1e9,
    maxy = -1e9
  for (const q of pts) {
    const n = q.clone().project(camera)
    minx = Math.min(minx, n.x)
    maxx = Math.max(maxx, n.x)
    miny = Math.min(miny, n.y)
    maxy = Math.max(maxy, n.y)
  }
  return { minx, maxx, miny, maxy }
}
function place(dist) {
  camera.position.copy(target).addScaledVector(dir, dist)
  camera.lookAt(target)
  camera.updateMatrixWorld()
  camera.updateProjectionMatrix()
}
let dist = reach * 2
for (let round = 0; round < 4; round++) {
  place(dist)
  for (let i = 0; i < 60; i++) {
    const e = extent()
    const worst = Math.max(Math.abs(e.minx), Math.abs(e.maxx), Math.abs(e.miny), Math.abs(e.maxy))
    if (worst < FILL * 1.02 && worst > FILL * 0.9) break
    dist *= worst > FILL ? 1.03 : 0.985
    place(dist)
  }
  // centra la silueta en pantalla
  const e = extent()
  const cx = (e.minx + e.maxx) / 2
  const cy = (e.miny + e.maxy) / 2
  const halfH = dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1)
  target.addScaledVector(right, cx * halfH * camera.aspect).addScaledVector(up, cy * halfH)
}
place(dist)
window.__info = { dist, ...extent() }

// Post-proceso: oclusión ambiental (GTAO) para el contacto entre piezas y con el suelo.
// ?ao=0 lo desactiva (para comparar).
const useAO = new URLSearchParams(location.search).get('ao') !== '0'
let draw = () => renderer.render(scene, camera)
if (useAO) {
  const pr = renderer.getPixelRatio()
  const target = new THREE.WebGLRenderTarget(W * pr, H * pr, {
    samples: 4,
    type: THREE.HalfFloatType,
  })
  const composer = new EffectComposer(renderer, target)
  composer.setPixelRatio(pr)
  composer.setSize(W, H)
  composer.addPass(new RenderPass(scene, camera))
  const gtao = new GTAOPass(scene, camera, W, H)
  gtao.output = GTAOPass.OUTPUT.Default
  gtao.blendIntensity = 1
  gtao.updateGtaoMaterial({
    radius: reach * 0.12,
    distanceExponent: 1.4,
    thickness: 1.2,
    scale: 1.15,
    samples: 16,
    distanceFallOff: 1,
    screenSpaceRadius: false,
  })
  gtao.updatePdMaterial({
    lumaPhi: 10,
    depthPhi: 2,
    normalPhi: 3,
    radius: 5,
    radiusExponent: 1,
    rings: 2,
    samples: 16,
  })
  composer.addPass(gtao)
  composer.addPass(new OutputPass())
  draw = () => composer.render()
}

draw()
requestAnimationFrame(() => {
  draw()
  window.__ready = true
})
