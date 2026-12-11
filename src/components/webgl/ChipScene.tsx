import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'

/**
 * THE HOUSE — a real 3D casino chip under a single overhead spotlight.
 * Lacquered cylinder with bevelled rims and edge inlays, Turbo's mark on the face,
 * the snail riding on top. One shadow-casting spot lights a pool on the floor;
 * the snail's shadow falls on the chip, the chip's on the floor.
 */

const RED = '#862918'
const RED_D = '#48160f'
const INLAY = '#d8ad83'

function edgeTexture() {
  const c = document.createElement('canvas')
  c.width = 1024; c.height = 64
  const g = c.getContext('2d')!
  g.fillStyle = RED; g.fillRect(0, 0, 1024, 64)
  for (let i = 0; i < 8; i++) {
    const x = (i / 8) * 1024
    g.fillStyle = INLAY; g.fillRect(x + 40, 0, 52, 64)
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 40, 0, 2, 64); g.fillRect(x + 90, 0, 2, 64)
  }
  // Brushing follows the circumference of the wrapped edge texture.
  for (let y = 0; y < c.height; y++) {
    const light = Math.sin(y * 2.17) * Math.cos(y * 0.23)
    g.fillStyle = light > 0 ? `rgba(255,222,188,${light * 0.11})` : `rgba(0,0,0,${-light * 0.17})`
    g.fillRect(0, y, c.width, 1)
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
  base.addColorStop(0, '#ac4528'); base.addColorStop(0.7, RED); base.addColorStop(1, RED_D)
  g.fillStyle = base; g.beginPath(); g.arc(cx, cx, cx, 0, Math.PI * 2); g.fill()
  // outer inlays
  for (let i = 0; i < 8; i++) {
    g.save(); g.translate(cx, cx); g.rotate((i / 8) * Math.PI * 2)
    g.fillStyle = INLAY; g.fillRect(-34, -cx + 6, 68, 84)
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
    const side = new THREE.MeshPhysicalMaterial({ map: edgeTexture(), metalness: 0.36, roughness: 0.44, clearcoat: 0.38, clearcoatRoughness: 0.25 })
    const top = new THREE.MeshPhysicalMaterial({ map: faceTexture(face ? logo : undefined), roughness: 0.42, clearcoat: 0.58, clearcoatRoughness: 0.26 })
    const bottom = new THREE.MeshPhysicalMaterial({ color: RED_D, roughness: 0.6 })
    return [side, top, bottom]
  }, [logo, face])
  const rim = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#ba7447', metalness: 0.64, roughness: 0.33, clearcoat: 0.22, clearcoatRoughness: 0.24 }), [])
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

/** soft dark blob — the snail's contact shadow on the lacquer */
function blobTexture() {
  const c = document.createElement('canvas')
  c.width = 256; c.height = 256
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  r.addColorStop(0, 'rgba(0,0,0,0.85)'); r.addColorStop(0.45, 'rgba(0,0,0,0.45)'); r.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = r; g.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

/** the glossy trail the snail leaves across the chip — fades out behind it */
function trailTexture() {
  const c = document.createElement('canvas')
  c.width = 1024; c.height = 128
  const g = c.getContext('2d')!
  const lin = g.createLinearGradient(0, 0, 1024, 0)
  lin.addColorStop(0, 'rgba(255,255,255,0)'); lin.addColorStop(0.55, 'rgba(255,255,255,0.35)'); lin.addColorStop(1, 'rgba(255,255,255,0.9)')
  g.fillStyle = lin
  g.beginPath(); g.moveTo(0, 64); g.bezierCurveTo(300, 40, 700, 88, 1024, 64); g.lineTo(1024, 92); g.bezierCurveTo(700, 112, 300, 70, 0, 68); g.closePath(); g.fill()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const STACK = 4 // chips under the house chip
const CH = 0.24 // chip height
const GAP = 0.006
const TOP = (STACK + 1) * (CH + GAP) // top face of the house chip

function Snail() {
  const tex = useLoader(THREE.TextureLoader, '/graphics/snail-3d-sm.webp')
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const ref = useRef<THREE.Mesh>(null!)
  const depth = useMemo(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 }), [tex])
  const blob = useMemo(blobTexture, [])
  const trail = useMemo(trailTexture, [])
  const aspect = tex.image ? tex.image.width / tex.image.height : 1.2
  const h = 1.3
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime
    // a slow crawl: the body stretches and settles, never floats
    ref.current.scale.set(1 + Math.sin(t * 2.4) * 0.012, 1 - Math.sin(t * 2.4) * 0.01, 1)
    ref.current.rotation.z = Math.sin(t * 1.2) * 0.01
  })
  return (
    <group position={[0.05, TOP, 0.25]}>
      {/* contact shadow + trail lie on the chip face */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.02, 0.003, 0.02]}>
        <planeGeometry args={[h * aspect * 0.82, 0.42]} />
        <meshBasicMaterial map={blob} transparent depthWrite={false} opacity={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, -0.08]} position={[-0.95, 0.004, 0.08]} receiveShadow>
        <planeGeometry args={[1.5, 0.19]} />
        <meshPhysicalMaterial map={trail} transparent depthWrite={false} color="#ffe6d6" roughness={0.05} clearcoat={1} clearcoatRoughness={0.02} emissive="#ff9a66" emissiveIntensity={0.18} emissiveMap={trail} opacity={0.75} />
      </mesh>
      {/* the sprite stands on its foot and leans back to face the camera */}
      <group rotation={[-0.27, 0, 0]}>
        <mesh ref={ref} position={[0, h / 2 - 0.035, 0]} castShadow customDepthMaterial={depth}>
          <planeGeometry args={[h * aspect, h]} />
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.4} color="#ffe9dc" transparent alphaTest={0.5} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  )
}

function Scene({ spin, onReady }: { spin: MutableRefObject<number>; onReady?: () => void }) {
  const logo = useLoader(THREE.ImageLoader, '/turbo-logo-light.png')
  const spot = useRef<THREE.SpotLight>(null!)
  const target = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => { if (spot.current) spot.current.target = target }, [target])
  useEffect(() => { onReady?.() }, [onReady])
  return (
    <>
      <color attach="background" args={['#070404']} />
      <fog attach="fog" args={['#070404', 8, 16]} />
      <ambientLight intensity={0.05} />
      {/* the one overhead spot */}
      <primitive object={target} position={[0, TOP * 0.6, 0]} />
      <spotLight
        ref={spot}
        position={[-1.8, 7.2, 2.2]}
        angle={0.43}
        penumbra={0.8}
        intensity={170}
        decay={2}
        color="#ffe2cc"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-radius={6}
      />
      {/* soft warm fill from the camera side so the sprite sits in the same light */}
      <pointLight position={[0.6, TOP + 1.4, 3.2]} intensity={3.2} color="#ffd2b0" distance={7} />
      {/* warm kicker from behind so the edges read against the dark */}
      <pointLight position={[-2.6, TOP + 0.6, -2.4]} intensity={6} color="#ff9254" distance={9} />
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#120a08" roughness={0.85} metalness={0} />
      </mesh>
      {/* the house: a stack, the top chip carries the mark and spins under the snail */}
      {Array.from({ length: STACK }).map((_, i) => (
        <group key={i} position={[Math.sin(i * 2.1) * 0.03, CH / 2 + i * (CH + GAP), Math.cos(i * 1.7) * 0.03]} rotation={[0, i * 0.9, 0]}>
          <Chip height={CH} face={false} />
        </group>
      ))}
      <group position={[0, CH / 2 + STACK * (CH + GAP), 0]}>
        <Chip height={CH} spin={spin} logo={logo} />
      </group>
      <Snail />
      {/* stacks waiting in the dark */}
      {[[-3.1, -0.6, 3], [2.9, -1.1, 2]].map(([x, z, n], k) => (
        <group key={k} position={[x, 0.11, z]}>
          {Array.from({ length: n }).map((_, i) => (
            <group key={i} position={[0, i * 0.23, 0]} rotation={[0, i * 0.7, 0]}>
              <Chip radius={0.75} height={0.22} face={false} />
            </group>
          ))}
        </group>
      ))}
    </>
  )
}

export default function ChipScene({ spin, onReady }: { spin: MutableRefObject<number>; onReady?: () => void }) {
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 3.9, 6.6], fov: 32 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }} onCreated={({ camera }) => camera.lookAt(0, 1.05, 0)}>
      <Scene spin={spin} onReady={onReady} />
    </Canvas>
  )
}
