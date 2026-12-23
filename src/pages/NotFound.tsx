import { useEffect } from 'react'
import Btn from '../components/ui/Btn'

export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found · Turbo White Label'
    const m = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' })
    document.head.append(m)
    return () => m.remove()
  }, [])
  return (
    <section className="wrap flex min-h-[70vh] flex-col items-start justify-center pb-20 pt-40">
      <h1 className="t-hero max-w-[14ch]">We can’t find that page.</h1>
      <p className="copy-lg mt-6 max-w-[40ch]">The link may be old, or the page may have moved. Everything Turbo offers is one click from the home page.</p>
      <Btn to="/" size="lg" className="mt-10">Back to home</Btn>
    </section>
  )
}
