/** The pictures in the product grid: the film's own objects, each seen from very close, and a laptop built for the back office. */
import {
  AdditiveBlending, CanvasTexture, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Object3D, PlaneGeometry, Scene, Shape, SRGBColorSpace, Texture, Color,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { View } from './film'
/* eslint-disable @typescript-eslint/no-explicit-any */
type Set = { wake: (g: Object3D, x: number, y: number, z: number, rx?: number, ry?: number, rz?: number, s?: number) => void; stage: (g: Object3D) => Group; wheel: Group; house: any; pocket: (n: number) => number; ball: Group; balls: Group[]; chips: Group[]; aces: Group[]; tel: Group; rig: Group; pane: Mesh; packG: Group; pack: any; load: (u: string) => Promise<Texture>; scene: Scene; tall: boolean }

const slab = (w: number, d: number, h: number, r: number, bevel: number) => {
  const s = new Shape(), x = w / 2 - bevel, y = d / 2 - bevel; r -= bevel
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2, false); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
  const g = new ExtrudeGeometry(s, { depth: h - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 20 }); g.translate(0, 0, bevel - h / 2); return g
}
/** Fourteen inches of black aluminium, with every key on it. */
function laptop(screen: Texture) {
  const all = new Group(), metal = new MeshPhysicalMaterial({ color: '#4a4643', metalness: 1, roughness: 0.34 }), dark = new MeshPhysicalMaterial({ color: '#080707', roughness: 0.55 }), keyM = new MeshPhysicalMaterial({ color: '#121011', roughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.6 })
  const W = 3.13, D = 2.21, base = new Mesh(slab(W, D, 0.085, 0.12, 0.014), metal); base.rotation.x = -Math.PI / 2; all.add(base)
  const top = 0.0425, well = new Mesh(slab(2.78, 1.1, 0.012, 0.05, 0.003), dark); well.rotation.x = -Math.PI / 2; well.position.set(0, top - 0.004, -0.36); all.add(well)
  const pad = new Mesh(slab(1.56, 0.78, 0.01, 0.05, 0.003), new MeshPhysicalMaterial({ color: '#403c3a', metalness: 0.9, roughness: 0.42 })); pad.rotation.x = -Math.PI / 2; pad.position.set(0, top - 0.003, 0.66); all.add(pad)
  const rows = [['esc', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'delete'], ['tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'], ['caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'return'], ['shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'shift'], ['fn', 'ctrl', 'opt', 'cmd', '', 'cmd', 'opt', '<', 'v', '>']]
  const wide: Record<string, number> = { delete: 1.5, tab: 1.5, caps: 1.75, return: 1.85, shift: 2.3, cmd: 1.25, '': 5.1 }, U = 0.186, gap = 0.024, P: { x: number; z: number; w: number; t: string }[] = []
  rows.forEach((row, j) => { const span = row.reduce((s, k) => s + (wide[k] ?? 1), 0), u = 2.68 / span; let x = -1.34; for (const k of row) { const w = (wide[k] ?? 1) * u; P.push({ x: x + w / 2, z: -0.36 + (j - 2) * 0.208, w: w - gap, t: k }); x += w } })
  for (const k of P) { const m = new Mesh(new RoundedBoxGeometry(k.w, 0.022, U, 4, 0.01), keyM); m.position.set(k.x, top + 0.011, k.z); all.add(m) }
  const c = document.createElement('canvas'), q = 1100; c.width = 2.78 * q; c.height = 1.1 * q; const g = c.getContext('2d')!; g.fillStyle = '#f3ece4'; g.textAlign = 'center'; g.textBaseline = 'middle'
  for (const k of P) { g.font = `500 ${k.t.length > 1 ? 40 : 74}px 'Schibsted Grotesk', sans-serif`; g.fillText(k.t, (k.x + 1.39) * q, (k.z + 0.36 + 0.55) * q) } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 16
  const legend = new Mesh(new PlaneGeometry(2.78, 1.1), new MeshBasicMaterial({ map: t, transparent: true, color: new Color(0.62, 0.6, 0.58) })); legend.rotation.x = -Math.PI / 2; legend.position.set(0, top + 0.0226, -0.36); all.add(legend)
  const lid = new Group(), shell = new Mesh(slab(W, 2.08, 0.05, 0.12, 0.012), metal), face = new Mesh(slab(W - 0.03, 2.05, 0.01, 0.105, 0.003), new MeshBasicMaterial({ color: '#020202' })); shell.position.set(0, 1.04, -0.03); face.position.set(0, 1.04, -0.002)
  const show = new Mesh(new PlaneGeometry(2.98, 1.8625), new MeshBasicMaterial({ map: screen, color: new Color(0.95, 0.95, 0.95) })); show.position.set(0, 1.065, 0.0045); lid.add(shell, face, show); lid.position.set(0, top + 0.012, -D / 2 + 0.045); lid.rotation.x = -0.36; all.add(lid)
  return all
}

export async function stills(k: Set): Promise<Record<string, (t: number) => View>> {
  const { wake, tall } = k, office = await k.load('/film/shots/office.png'), sports = await k.load('/film/shots/4.png'), mac = k.stage(laptop(office)); void AdditiveBlending; void InstancedMesh; void Matrix4
  const O = '#f07004', EMB = '#a83404', IV = '#ffe7cc', GOLD = '#ff9d3c'
  return {
    casino: () => {
      const spin = 1.05; k.house.mats.top.map!.center.set(0.5, 0.5); k.house.mats.top.map!.rotation = -Math.PI / 2; wake(k.wheel, 0, 0.06, 0); k.house.rotor.rotation.y = -spin; k.house.shade.visible = false; const at = k.pocket(26) + spin; k.house.ball.position.set(Math.sin(at) * 0.598, 0.006, -Math.cos(at) * 0.598)
      return tall ? { p: [0.5, 1.02, 1.55], t: [0.06, 0.4, 0], fov: 38, a: 0.026, f: 1.45, glow: [[2.2, -0.6, 2.6, O, 1.1], [0, 0, 5, EMB, 0.4]], key: [-2.5, 5, 2, 1.7], dust: 0 } : { p: [0.42, 0.72, 1.42], t: [-0.16, 0.27, 0], fov: 35, a: 0.028, f: 1.16, glow: [[7, 0, 4.4, O, 1.1], [9, 1, 7, EMB, 0.5]], key: [-2.5, 5, 2, 1.5], dust: 0 }
    },
    sports: () => {
      (k.pane.material as MeshBasicMaterial).map = sports; wake(k.tel, 0, tall ? 0.86 : 0.66, 0, 0, 0, 0, 2.02); k.rig.rotation.set(-0.3, 0.5, 0.15)
      return { p: [0, 1.32, 3.5], t: [-0.1, 1.32, 0], fov: 32, a: 0.05, f: 3.25, floor: 0, glow: [[-3.6, -3.4, 3.6, O, 1.25], [3.4, -1.6, 2.2, IV, 0.75], [3.6, -4.6, 3.4, GOLD, 0.8], [0, -1, 5.4, EMB, 0.42]], key: [-2, 3, 4, 2.2], dust: 0 }
    },
    lottery: () => {
      wake(k.balls[0], 0.06, 0.56, 0, 0.12, 0.12, 0.16, 1.12); wake(k.balls[1], -1.0, 0.45, -1.5, 0.3, -0.4, 0.3, 0.9); wake(k.balls[4], 1.3, 0.45, -1.9, 0.2, 0.3, -0.5, 0.9)
      return { p: [-0.1, 0.95, 2.9], t: [0, 1.06, 0], fov: tall ? 40 : 34, a: 0.05, f: 2.4, glow: [[-1.6, -0.6, 2.7, O, 1.15], [2.4, -1.6, 2.6, GOLD, 0.6], [0, 0, 5, EMB, 0.42]], key: [-2, 4, 3.5, 2.4], dust: 0 }
    },
    packs: () => {
      k.packG.visible = true; k.packG.position.set(0, 0, 0); k.packG.scale.setScalar(1); k.packG.rotation.set(0.06, 0, 0.2); k.pack.pose({ tear: 0.62, off: 0, out: 0, turn: [0, 0, 0], rx: -0.08, ry: -0.42 }, false)
      return { p: [-0.5, 0.4, 2.8], t: [-0.5, 0.4, 0], fov: 34, a: 0.05, f: 2.55, floor: 0, glow: [[5.4, -2.6, 3.6, O, 1.2], [6.6, 3, 2.4, IV, 0.7], [2, -5, 4.4, GOLD, 0.55], [3, 0, 6, EMB, 0.4]], key: [-2, 3, 5, 3], dust: 0 }
    },
    poker: () => {
      for (let i = 0; i < 6; i++) wake(k.chips[i], 0.98 + Math.sin(i * 9) * 0.02, 0.0435 + i * 0.087, -0.5 + Math.cos(i * 5) * 0.02, -Math.PI / 2, 0, i * 1.9); wake(k.chips[6], 1.62, 0.0435, 0.05, -Math.PI / 2, 0, 0.4); wake(k.chips[7], 0.1, 0.0435, -1.3, -Math.PI / 2, 0, 1.4)
      wake(k.aces[0], 0.02, 0.43, 0.1, -0.2, 0.18, 0.2, 0.86); wake(k.aces[1], 0.34, 0.42, 0.28, -0.2, 0.06, -0.08, 0.86)
      return tall ? { p: [0.3, 0.55, 3.1], t: [0.42, 0.72, 0], fov: 34, a: 0.05, f: 2.85, glow: [[1.4, -1, 2.7, O, 1.2], [3.4, -0.6, 1.6, IV, 0.5], [0, 0, 5, EMB, 0.4]], key: [-2, 4, 4.5, 2.6], dust: 0 } : { p: [-0.35, 0.42, 2.5], t: [-0.12, 0.58, 0], fov: 32, a: 0.05, f: 2.3, glow: [[3.8, 0, 3.6, O, 1.2], [8, 1.6, 2.6, IV, 0.5], [5, 0, 7, EMB, 0.45]], key: [-2, 4, 4.5, 2.6], dust: 0 }
    },
    team: () => {
      wake(mac, tall ? 0.2 : 1.05, 0.05, 0, 0, tall ? -0.45 : -0.42, 0, 1)
      return tall ? { p: [-0.1, 1.6, 7.0], t: [0.12, 1.5, 0], fov: 33, a: 0.035, f: 7.0, glow: [[1, -1.2, 2.8, O, 1.2], [2.8, -0.4, 1.8, IV, 0.6], [0, 0, 5, EMB, 0.4]], key: [-3, 5, 4, 2.6], dust: 0 } : { p: [0, 1.5, 5.7], t: [-0.2, 1.06, 0], fov: 25.5, a: 0.035, f: 5.75, glow: [[3.4, 0.4, 3.4, O, 1.25], [9.5, 1, 2.8, IV, 0.7], [7, -1, 4, GOLD, 0.4], [3, 0, 8, EMB, 0.4]], key: [-3, 5, 4, 2.6], dust: 0 }
    },
  }
}
