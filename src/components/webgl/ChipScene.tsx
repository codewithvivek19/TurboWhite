import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'

/**
 * THE HOUSE — a real 3D casino chip under a single overhead spotlight.
 * Lacquered cylinder with bevelled rims and edge inlays, Turbo's mark on the face,
 * the snail riding on top. One shadow-casting spot lights a pool on the floor;
 * the snail's shadow falls on the chip, the chip's on the floor.
 */

const RED = '#b3220f'
const RED_D = '#7d140d'
const PAPER = '#f5efe6'

function edgeTexture() {
  const c = document.createElement('canvas')
  c.width = 1024; c.height = 64
  const g = c.getContext('2d')!
  g.fillStyle = RED; g.fillRect(0, 0, 1024, 64)
  for (let i = 0; i < 8; i++) {
    const x = (i / 8) * 1024
    g.fillStyle = PAPER; g.fillRect(x + 40, 0, 52, 64)
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 40, 0, 2, 64); g.fillRect(x + 90, 0, 2, 64)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function faceTexture(logo?: HTMLImageElement) {
  const S = 1024, c = document.createElement('canvas')
  c.width = S; c.height = S
  const g = c.getContext('2d')!
  const cx = S / 2
  // base lacquer
  const base = g.createRadialGradient(cx * 0.8, cx * 0.7, 40, cx, cx, cx)
  base.addColorStop(0, '#e0391a'); base.addColorStop(0.7, RED); base.addColorStop(1, RED_D)
  g.fillStyle = base; g.beginPath(); g.arc(cx, cx, cx, 0, Math.PI * 2); g.fill()
  // outer inlays
  for (let i = 0; i < 8; i++) {
    g.save(); g.translate(cx, cx); g.rotate((i / 8) * Math.PI * 2)
    g.fillStyle = PAPER; g.fillRect(-34, -cx + 6, 68, 84)
    g.restore()
  }
  // inner field
  g.fillStyle = RED_D; g.beginPath(); g.arc(cx, cx, cx * 0.7, 0, Math.PI * 2); g.fill()
  g.strokeStyle = 'rgba(245,239,230,0.75)'; g.lineWidth = 6
  g.beginPath(); g.arc(cx, cx, cx * 0.7, 0, Math.PI * 2); g.stroke()
  g.setLineDash([18, 16]); g.lineWidth = 3; g.strokeStyle = 'rgba(245,239,230,0.35)'
  g.beginPath(); g.arc(cx, cx, cx * 0.6, 0, Math.PI * 2); g.stroke(); g.setLineDash([])
  if (logo) {
    const w = S * 0.46, h = w * (logo.height / logo.width)
    g.globalAlpha = 0.92
    g.drawImage(logo, cx - w / 2, cx - h / 2, w, h)
    g.globalAlpha = 1
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function Chip({ radius = 1.6, height = 0.24, spin, logo, face = true }: { radius?: number; height?: number; spin?: MutableRefObject<number>; logo?: HTMLImageElement; face?: boolean }) {
  const ref = useRef<THREE.Group>(null!)
  const mats = useMemo(() => {
    const side = new THREE.MeshPhysicalMaterial({ map: edgeTexture(), roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.18 })
    const top = new THREE.MeshPhysicalMaterial({ map: faceTexture(face ? logo : undefined), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 })
    const bottom = new THREE.MeshPhysicalMaterial({ color: RED_D, roughness: 0.6 })
    return [side, top, bottom]
  }, [logo, face])
  const rim = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#c42a12', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }), [])
  useFrame((_, dt) => { if (spin && ref.current) ref.current.rotation.y += dt * 0.35 * spin.current })
  return (
    <group ref={ref}>
      <mesh material={mats} castShadow receiveShadow>
        <cylinderGeometry args={[radius - 0.04, radius - 0.04, height, 128, 1]} />
      </mesh>
      {/* bevelled rims catch the spotlight */}
      {[height / 2, -height / 2].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={rim} castShadow>
          <torusGeometry args={[radius - 0.045, 0.045, 16, 128]} />
        </mesh>
      ))}
    </group>
  )
}

function Snail() {
  const tex = useLoader(THREE.TextureLoader, '/graphics/snail-3d-sm.webp')
  tex.colorSpace = THREE.SRGBColorSpace
  const ref = useRef<THREE.Mesh>(null!)
  const depth = useMemo(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 }), [tex])
  const aspect = tex.image ? tex.image.width / tex.image.height : 1.2
  const h = 1.45
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.position.y = 0.12 + h / 2 + Math.sin(clock.elapsedTime * 3.2) * 0.025
    ref.current.rotation.z = Math.sin(clock.elapsedTime * 1.6) * 0.015
  })
  return (
    <mesh ref={ref} position={[0.05, 0.12 + h / 2, 0.15]} castShadow customDepthMaterial={depth}>
      <planeGeometry args={[h * aspect, h]} />
      <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.62} transparent alphaTest={0.5} roughness={0.45} side={THREE.DoubleSide} />
    </mesh>
  )
}

function Scene({ spin }: { spin: MutableRefObject<number> }) {
  const logo = useLoader(THREE.ImageLoader, '/turbo-logo-light.png')
  const spot = useRef<THREE.SpotLight>(null!)
  const target = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => { if (spot.current) spot.current.target = target }, [target])
  return (
    <>
      <color attach="background" args={['#070404']} />
      <fog attach="fog" args={['#070404', 7, 14]} />
      <ambientLight intensity={0.06} />
      {/* the one overhead spot */}
      <primitive object={target} position={[0, 0, 0]} />
      <spotLight
        ref={spot}
        position={[0.2, 6.2, 0.9]}
        angle={0.36}
        penumbra={0.75}
        intensity={140}
        decay={2}
        color="#ffe2cc"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-radius={6}
      />
      {/* warm kicker from behind so the edge reads against the dark */}
      <pointLight position={[-2.6, 1.2, -2.4]} intensity={6} color="#ff5a1f" distance={8} />
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#120a08" roughness={0.85} metalness={0} />
      </mesh>
      <Chip spin={spin} logo={logo} />
      <Snail />
      {/* stacks waiting in the dark */}
      {[[-3.1, -0.6, 3], [2.9, -1.1, 2]].map(([x, z, n], k) => (
        <group key={k} position={[x, 0, z]}>
          {Array.from({ length: n }).map((_, i) => (
            <group key={i} position={[0, i * 0.25, 0]} rotation={[0, i * 0.7, 0]}>
              <Chip radius={0.75} height={0.22} face={false} />
            </group>
          ))}
        </group>
      ))}
    </>
  )
}

export default function ChipScene({ spin }: { spin: MutableRefObject<number> }) {
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 2.9, 5.4], fov: 32 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }} onCreated={({ camera }) => camera.lookAt(0, 0.55, 0)}>
      <Scene spin={spin} />
    </Canvas>
  )
}
