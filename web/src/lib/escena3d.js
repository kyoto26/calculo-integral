import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { VRButton } from 'three/examples/jsm/webxr/VRButton.js'
import { R, T_MAX, T_PICO, R_PICO } from './modelo.js'

// Escala de mundo: 60 min → 10 unidades en x, 150 sol/min → 5 unidades en y
const SX = 10 / 60
const SY = 5 / 150
const PROFUNDIDAD = 2
const MUESTRAS = 240

const aMundo = (t, r) => new THREE.Vector3(t * SX, r * SY, 0)

function etiqueta(texto, color = '#cbd5e1', tam = 0.35) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const fuente = '48px ui-sans-serif, system-ui, sans-serif'
  ctx.font = fuente
  canvas.width = Math.ceil(ctx.measureText(texto).width) + 16
  canvas.height = 64
  ctx.font = fuente
  ctx.fillStyle = color
  ctx.textBaseline = 'middle'
  ctx.fillText(texto, 8, 32)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }))
  sprite.scale.set((tam * canvas.width) / canvas.height, tam, 1)
  return sprite
}

function construirEjes(grupo) {
  const mat = new THREE.LineBasicMaterial({ color: 0x64748b })
  const linea = (a, b) =>
    grupo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), mat))

  linea(aMundo(0, 0), aMundo(T_MAX + 3, 0))
  linea(aMundo(0, 0), aMundo(0, 160))
  linea(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -PROFUNDIDAD - 0.5))

  const matGuia = new THREE.LineBasicMaterial({ color: 0x1e293b })
  for (let t = 10; t <= T_MAX; t += 10) {
    grupo.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([aMundo(t, 0), aMundo(t, 150)]),
        matGuia,
      ),
    )
    const e = etiqueta(String(t))
    e.position.copy(aMundo(t, -12))
    grupo.add(e)
  }
  for (let r = 25; r <= 150; r += 25) {
    grupo.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([aMundo(0, r), aMundo(T_MAX, r)]),
        matGuia,
      ),
    )
    const e = etiqueta(String(r))
    e.position.copy(aMundo(-4, r))
    grupo.add(e)
  }
  const et = etiqueta('t (min)', '#94a3b8')
  et.position.copy(aMundo(T_MAX + 5, 0))
  grupo.add(et)
  const er = etiqueta('R(t) sol/min', '#94a3b8')
  er.position.copy(aMundo(0, 168))
  grupo.add(er)
}

function geometriaVolumen(t) {
  const forma = new THREE.Shape()
  forma.moveTo(0, 0)
  const pasos = Math.max(2, Math.ceil((MUESTRAS * t) / T_MAX))
  for (let i = 0; i <= pasos; i++) {
    const ti = (t * i) / pasos
    forma.lineTo(ti * SX, R(ti) * SY)
  }
  forma.lineTo(t * SX, 0)
  forma.closePath()
  const geo = new THREE.ExtrudeGeometry(forma, { depth: PROFUNDIDAD, bevelEnabled: false })
  geo.translate(0, 0, -PROFUNDIDAD)
  return geo
}

/**
 * Monta la escena 3D en `contenedor`. Devuelve { setT, dispose }.
 */
export function crearEscena(contenedor) {
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight)
  renderer.xr.enabled = true
  contenedor.appendChild(renderer.domElement)

  const botonVR = VRButton.createButton(renderer)
  contenedor.appendChild(botonVR)

  const escena = new THREE.Scene()
  escena.background = new THREE.Color(0x020617)

  const camara = new THREE.PerspectiveCamera(
    45,
    contenedor.clientWidth / contenedor.clientHeight,
    0.05,
    200,
  )
  camara.position.set(5.5, 3.8, 14)

  const controles = new OrbitControls(camara, renderer.domElement)
  controles.target.set(5, 1.9, -1)
  controles.enableDamping = true
  controles.update()

  escena.add(new THREE.AmbientLight(0xffffff, 0.6))
  const luz = new THREE.DirectionalLight(0xffffff, 1.6)
  luz.position.set(4, 10, 8)
  escena.add(luz)

  // Raíz del modelo: se reescala al entrar en VR para que quepa frente al usuario
  const raiz = new THREE.Group()
  escena.add(raiz)
  construirEjes(raiz)

  // Curva R(t)
  const puntosCurva = Array.from({ length: MUESTRAS + 1 }, (_, i) => {
    const t = (T_MAX * i) / MUESTRAS
    return aMundo(t, R(t))
  })
  const curva = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosCurva), MUESTRAS, 0.035, 8),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e }),
  )
  raiz.add(curva)

  // Máximo en t = 20
  const pico = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 24, 16),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e }),
  )
  pico.position.copy(aMundo(T_PICO, R_PICO))
  raiz.add(pico)
  const etPico = etiqueta('máx: R(20) ≈ 136.79', '#facc15', 0.3)
  etPico.position.copy(aMundo(T_PICO, R_PICO + 12))
  raiz.add(etPico)

  // Volumen acumulado S(t)
  const matVolumen = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0x431407,
    transparent: true,
    opacity: 0.85,
    roughness: 0.5,
  })
  const volumen = new THREE.Mesh(geometriaVolumen(0.001), matVolumen)
  raiz.add(volumen)

  // Marcador del instante t
  const marcador = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 24, 16),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x334155 }),
  )
  raiz.add(marcador)
  const lineaT = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
    new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.1, gapSize: 0.08 }),
  )
  raiz.add(lineaT)

  function setT(t) {
    const tc = Math.min(Math.max(t, 0.001), T_MAX)
    volumen.geometry.dispose()
    volumen.geometry = geometriaVolumen(tc)
    const p = aMundo(tc, R(tc))
    marcador.position.copy(p)
    lineaT.geometry.setFromPoints([aMundo(tc, 0), p])
    lineaT.computeLineDistances()
  }

  renderer.xr.addEventListener('sessionstart', () => {
    raiz.scale.setScalar(0.12)
    raiz.position.set(-0.6, 0.9, -1.2)
  })
  renderer.xr.addEventListener('sessionend', () => {
    raiz.scale.setScalar(1)
    raiz.position.set(0, 0, 0)
  })

  const alRedimensionar = () => {
    const w = contenedor.clientWidth
    const h = contenedor.clientHeight
    camara.aspect = w / h
    camara.updateProjectionMatrix()
    renderer.setSize(w, h)
  }
  const observador = new ResizeObserver(alRedimensionar)
  observador.observe(contenedor)

  renderer.setAnimationLoop(() => {
    controles.update()
    renderer.render(escena, camara)
  })

  function dispose() {
    renderer.setAnimationLoop(null)
    observador.disconnect()
    controles.dispose()
    escena.traverse((o) => {
      o.geometry?.dispose()
      o.material?.map?.dispose()
      o.material?.dispose()
    })
    renderer.dispose()
    renderer.domElement.remove()
    botonVR.remove()
  }

  return { setT, dispose }
}
