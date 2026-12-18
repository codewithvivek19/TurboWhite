/**
 * Receives the "Book a demo" form and passes it on.
 * Set DEMO_WEBHOOK_URL in the host's environment: a Slack incoming webhook, or any
 * Zapier / Make / CRM hook that accepts JSON. Until it is set this answers 503, and the
 * form tells the visitor it did not send. It never pretends.
 */
const cut = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '')

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' })
  const b = req.body && typeof req.body === 'object' ? req.body : {}
  if (cut(b.site, 10)) return res.status(200).json({ ok: true }) /* a bot filled the hidden field */
  const lead = {
    name: cut(b.name, 160), email: cut(b.email, 160), brand: cut(b.brand, 80), markets: cut(b.markets, 160), note: cut(b.note, 1500),
    products: (Array.isArray(b.products) ? b.products : []).filter((s) => typeof s === 'string' && /^[a-z-]{3,30}$/.test(s)).slice(0, 8),
  }
  if (!lead.name || !lead.brand || !lead.products.length || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) return res.status(400).json({ error: 'fields' })
  const url = process.env.DEMO_WEBHOOK_URL
  if (!url) return res.status(503).json({ error: 'not_connected' })
  const text = `Demo request: ${lead.brand}\n${lead.name}, ${lead.email}\nProducts: ${lead.products.join(', ')}\nMarkets: ${lead.markets || 'not given'}\n${lead.note}`.replace(/[<>]/g, '')
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, ...lead }), signal: AbortSignal.timeout(8000) })
    return r.ok ? res.status(200).json({ ok: true }) : res.status(502).json({ error: 'upstream' })
  } catch { return res.status(502).json({ error: 'upstream' }) }
}
