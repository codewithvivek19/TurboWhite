import clsx from 'clsx'
import { motion, useReducedMotion } from 'motion/react'

export type SketchName = 'market' | 'pay' | 'limit' | 'promo' | 'bonus' | 'fraud' | 'segment' | 'support'
/** Small drawings of a job, all on one square grid so they share a size and weight. The chosen one redraws in amber. */
export default function Sketch({ k, on = false, className = 'h-14 w-14 sm:h-[76px] sm:w-[76px]' }: { k: SketchName; on?: boolean; className?: string }) {
  const calm = useReducedMotion(), hot = '#f07004'
  const t = (delay = 0) => ({ duration: calm ? 0 : 0.8, delay: on && !calm ? delay : 0, ease: [0.22, 1, 0.36, 1] as const })
  const draw = (d: string, delay = 0, extra = {}) => <motion.path d={d} initial={false} animate={{ pathLength: on ? [0, 1] : 1 } as never} transition={t(delay)} {...extra} />
  const pop = (delay = 0.35) => ({ initial: false, animate: { scale: on ? [0.3, 1] : 1, opacity: on ? [0, 1] : 1 }, transition: t(delay), style: { transformBox: 'fill-box', transformOrigin: 'center' } as const })
  const fill = on ? hot : 'currentColor', cut = on ? '#16100e' : 'var(--sk, #16100e)'
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke={on ? '#ffb066' : 'currentColor'} strokeWidth="2.600" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" className={clsx('shrink-0 overflow-visible transition-[stroke] duration-500', className)}>
      {k === 'market' && <><path d="M4 4v56h56" />{draw('M13 47 25 33l9 7 20-25')}<motion.path d="M43 14h12v12" {...pop()} /><path d="M13 53v.1M25 53v.1M37 53v.1M49 53v.1" strokeWidth="4" stroke={fill} /></>}
      {k === 'pay' && <><path d="M56 30V16a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v30a5 5 0 0 0 5 5h22" /><path d="M4 23h52M13 40h11" /><motion.g {...pop(0.15)}><circle cx="47" cy="47" r="14" fill={fill} stroke="none" /><path d="m40.500 47.500 4.600 4.600 8.600-9.600" stroke={cut} strokeWidth="3.200" /></motion.g></>}
      {k === 'limit' && <>{[18, 30, 24, 38, 46].map((h, i) => <motion.rect key={i} x={6 + i * 11.4} width="7" y={58 - h} height={h} stroke="none" fill={i > 2 ? fill : 'currentColor'} opacity={i > 2 ? 1 : 0.55} initial={false} animate={{ scaleY: on ? [0, 1] : 1 }} style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }} transition={t(i * 0.06)} />)}<path d="M3 8h58" strokeDasharray="1 6.500" /><path d="M4 60h56" /></>}
      {k === 'promo' && <><path d="M6 25v14a3 3 0 0 0 3 3h8l22 13V9L17 22H9a3 3 0 0 0-3 3Z" /><path d="m15 43 4 14h7l-3-11" />{draw('M47 24a12 12 0 0 1 0 16', 0.1, { stroke: fill })}{draw('M53 16a24 24 0 0 1 0 32', 0.25, { stroke: fill })}</>}
      {k === 'bonus' && <><path d="M8 28h48v27a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V28ZM4 18h56v10H4z" /><path d="M32 18v41" /><motion.path d="M32 18C20 18 16 13 18 8s12-4 14 10c2-14 12-15 14-10s-2 10-14 10Z" fill={fill} stroke="none" {...pop(0.1)} /></>}
      {k === 'fraud' && <><path d="M32 4 56 12v19c0 15-10 24-24 29C18 55 8 46 8 31V12L32 4Z" /><motion.g {...pop(0.2)}><path d="M32 19v17" stroke={fill} strokeWidth="5" /><path d="M32 45v.1" stroke={fill} strokeWidth="6" /></motion.g></>}
      {k === 'segment' && <><circle cx="24" cy="24" r="19" /><circle cx="40" cy="40" r="19" /><motion.path d="M42.800 21.200A19 19 0 0 1 21.200 42.800 19 19 0 0 1 42.800 21.200Z" fill={fill} stroke="none" {...pop(0.15)} /></>}
      {k === 'support' && <><path d="M8 6h48a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H30L16 58V46H8a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z" />{draw('M16 20h32', 0.1, { stroke: fill })}{draw('M16 32h19', 0.3, { stroke: fill })}</>}
    </svg>
  )
}
