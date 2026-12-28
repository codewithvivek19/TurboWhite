import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Link2, X } from 'lucide-react'
import { brandLink, clearBrand, readable, useBrand } from '../lib/brand'
import { BrandMark } from './demo/kit'

/** While the site is wearing the visitor's brand it says so, offers the link to this version, and lets them take it off. */
export default function Dressed() {
  const own = useBrand(), { pathname } = useLocation()
  const [past, setPast] = useState(false), [copied, setCopied] = useState(false)
  useEffect(() => {
    const f = () => { const c = document.getElementById('cta')?.getBoundingClientRect(); setPast(!(c && c.top < innerHeight * 0.9 && c.bottom > 0) && scrollY > innerHeight * 0.7 && scrollY + innerHeight < document.documentElement.scrollHeight - innerHeight * 1.2) }
    f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f)
  }, [pathname])
  useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(false), 2200); return () => clearTimeout(t) }, [copied])
  const copy = async () => { try { await navigator.clipboard.writeText(brandLink()); setCopied(true) } catch { window.prompt('Copy this link', brandLink()) } }
  return (
    <AnimatePresence>
      {own.name.trim() && past && pathname !== '/demo' && (
        <motion.div initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="fixed inset-x-0 bottom-3 z-[60] flex justify-center px-3 sm:bottom-5">
          <div className="flex max-w-full items-stretch overflow-hidden rounded-[12px] border border-coal bg-[#fffdfa] text-coal shadow-[0_18px_34px_-16px_rgba(40,16,4,.55)]">
            <span className="flex min-w-0 items-center gap-2.5 pl-3.5 pr-3 sm:gap-3 sm:px-4"><BrandMark brand={own} ink={readable(own.acc, false)} className="h-6 w-6" /><span className="truncate text-[14.500px] font-semibold tracking-[-0.02em] sm:text-[15.500px]"><span className="max-sm:hidden">Previewing </span>{own.name}</span></span>
            <button type="button" onClick={copy} className="flex h-[52px] shrink-0 items-center gap-2 border-l border-[#d6c7b9] px-3.5 sm:px-4 text-[15.500px] font-semibold transition-colors hover:bg-[#f7ebdf]">{copied ? <Check className="h-4 w-4 text-[#087a4b]" strokeWidth={3} /> : <Link2 className="hidden h-4 w-4 sm:block" />}<span aria-live="polite">{copied ? 'Link copied' : 'Copy link'}</span></button>
            <button type="button" onClick={clearBrand} aria-label={`Stop showing ${own.name}`} className="grid w-[46px] shrink-0 sm:w-[52px] place-items-center border-l border-[#d6c7b9] transition-colors hover:bg-[#f7ebdf]"><X className="h-[18px] w-[18px]" /></button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
