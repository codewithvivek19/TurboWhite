import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { scrollState } from '../../lib/smooth'

/**
 * The Turbo shell: a logarithmic, conical spiral of lacquered ribbons —
 * the snail mark rebuilt as infrastructure. `progress` (0..1, scroll-scrubbed)
 * grows the ribbons, winds the camera in and spins the shell.
 */

function ribbonGeometry(phase: number, scale: number, turns = 3.2, seg = 420) {
  const pos: number[] = []
  const nor: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  const axis = new THREE.Vector3(0, 0, 1)
  const thMax = Math.PI * 2 * turns
  const P = (th: number) => {
    const r = 0.06 * Math.exp(0.2 * th) * scale
    return new THREE.Vector3(Math.cos(th + phase) * r, Math.sin(th + phase) * r, -r * 0.85)
  }
  for (let i = 0; i <= seg; i++) {
    const t = i / seg
    const th = t * thMax
    const p = P(th)
    const r = p.clone().setZ(0).length()
    const radial = p.clone().setZ(0).normalize()
    const w = new THREE.Vector3().copy(radial).multiplyScalar(0.35).addScaledVector(axis, 0.94).normalize()
    const width = r * 0.62 + 0.01
    const a = p.clone().addScaledVector(w, width * 0.5)
    const b = p.clone().addScaledVector(w, -width * 0.5)
    const tan = P(th + 0.01).sub(p).normalize()
    const n = new THREE.Vector3().crossVectors(tan, w).normalize()
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z)
    nor.push(n.x, n.y, n.z, n.x, n.y, n.z)
    uv.push(t, 0, t, 1)
    if (i < seg) {
      const k = i * 2
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

const PALETTE = ['#7d140d', '#b3220f', '#e0391a', '#ff5a1f', '#f58220', '#c42a12', '#5a0f09']

function Shell({ progress }: { progress: MutableRefObject<number> }) {
  const group = useRef<THREE.Group>(null!)
  const ribbons = useMemo(
    () =>
      PALETTE.map((c, i) => ({
        geo: ribbonGeometry((i / PALETTE.length) * Math.PI * 2, 1 - i * 0.035),
        color: c,
      })),
    [],
  )
  const smooth = useRef(0)
  useFrame((state, dt) => {
    smooth.current += (progress.current - smooth.current) * Math.min(1, dt * 4)
    const p = smooth.current
    ribbons.forEach(({ geo }, i) => {
      const count = geo.index!.count
      const grow = THREE.MathUtils.clamp(p * 1.6 - i * 0.04, 0.04, 1)
      geo.setDrawRange(0, Math.floor((count * grow) / 6) * 6)
    })
    const g = group.current
    g.rotation.z = -p * Math.PI * 1.4 + state.clock.elapsedTime * 0.05
    g.rotation.x = -0.55 + p * 0.3 + scrollState.mouseY * 0.08
    g.rotation.y = 0.35 - p * 0.35 + scrollState.mouseX * 0.12
    const s = 0.42 + p * 0.16
    g.scale.setScalar(s)
    state.camera.position.z = 7 - p * 0.6
  })
  return (
    <group ref={group} position={[0, 0.05, 0]}>
      {ribbons.map(({ geo, color }, i) => (
        <mesh key={i} geometry={geo}>
          <meshPhysicalMaterial
            color={color}
            roughness={0.22}
            metalness={0.15}
            clearcoat={1}
            clearcoatRoughness={0.08}
            sheen={1}
            sheenColor={'#ffb27a'}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  )
}

export default function ShellSpiral({ progress }: { progress: MutableRefObject<number> }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 6.2], fov: 32 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.15} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color={'#ffd2b0'} />
      <pointLight position={[-3, -2, 2]} intensity={18} color={'#ff5a1f'} />
      <Shell progress={progress} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} color="#ffe3cc" position={[0, 5, -3]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#ff6a2a" position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={4} color="#ffffff" position={[3, 2, 4]} scale={2} />
        <Lightformer form="rect" intensity={1} color="#3a0703" position={[0, -5, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
      </Environment>
    </Canvas>
  )
}
