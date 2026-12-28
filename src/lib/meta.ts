import { useEffect } from 'react'

/** The page's name and summary, as a browser tab and a search result show them. */
export function useMeta(title: string, about: string) {
  useEffect(() => {
    document.title = title
    const m = document.querySelector('meta[name="description"]'), was = m?.getAttribute('content')
    m?.setAttribute('content', about)
    return () => { if (was) m?.setAttribute('content', was) }
  }, [title, about])
}
