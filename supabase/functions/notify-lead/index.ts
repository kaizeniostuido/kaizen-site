// Emails Kaizen when a new website lead is saved.
// Called by a database trigger with only the lead id; the lead itself is read here with the secret key,
// so a stray public call can at most re-send an alert for a real lead once (notified_at stops repeats).
const NOTIFY_EMAIL = Deno.env.get('NOTIFY_EMAIL') || 'hello@kaizenio.co.uk'
const FROM = Deno.env.get('ALERT_FROM') || 'Kaizen website <onboarding@resend.dev>'
const LOGO = 'https://www.kaizenio.co.uk/assets/kaizen-wordmark.png'
const FORMS: Record<string, string> = { quote_count: 'Free estimate', lead_check: 'Lead leak check', fit_check: 'Package fit check', growth_assessment: 'Growth assessment' }

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
const pct = (v: unknown) => (v == null || v === '' ? '' : Math.max(1, Math.round(Number(v) * 5)))
const label = (k: string) => k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())

function dbHeaders(): Record<string, string> {
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS')
  if (keys) {
    const k = JSON.parse(keys).default
    return { apikey: k, 'Content-Type': 'application/json' }
  }
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  return { apikey: legacy, Authorization: `Bearer ${legacy}`, 'Content-Type': 'application/json' }
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok')
  let id = ''
  try { id = (await req.json()).id } catch { return new Response('bad request', { status: 400 }) }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response('bad request', { status: 400 })

  const base = Deno.env.get('SUPABASE_URL')!
  const h = dbHeaders()
  const res = await fetch(`${base}/rest/v1/leads?id=eq.${id}&select=*`, { headers: h })
  const lead = (await res.json())?.[0]
  if (!lead) return new Response('not found', { status: 404 })
  if (lead.notified_at) return new Response('already sent')

  // Forward to GoHighLevel (Website lead workflow). Never blocks the email alert.
  const ghl = Deno.env.get('GHL_WEBHOOK_URL')
  if (ghl) {
    const [first, ...rest] = String(lead.name || '').trim().split(/\s+/)
    const d = lead.details || {}
    try {
      const r = await fetch(ghl, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: first || '', last_name: rest.join(' '), email: lead.email || '', phone: lead.phone || '',
          business: lead.business || '', form: FORMS[lead.source] || lead.source || '', recommended: lead.recommended || '',
          trade: d.trade || d.business_type || '', old_quotes: d.old_quotes ?? d.quote_count ?? d.quotes ?? '',
          crm: d.crm || '', page: lead.page || '', consent: lead.consent === true, lead_id: lead.id,
          website: d.website || '', score: d.score ?? '', band: d.band || '',
          lead_generation: d.lead_generation ?? '', speed_to_lead: d.speed_to_lead ?? '', follow_up: d.follow_up ?? '',
          sales_conversion: d.sales_conversion ?? '', automation: d.automation ?? '', weakest_areas: d.weakest_areas || '',
          monthly_enquiries: d.monthly_enquiries || '', biggest_challenge: d.biggest_challenge || '',
          rec_1: d.rec_1 || '', rec_2: d.rec_2 || '', rec_3: d.rec_3 || '', band_summary: d.band_summary || '',
          // Percentages (0-100) so the GHL email can draw bars: categories are out of 20.
          score_pct: d.score ?? '', lead_generation_pct: pct(d.lead_generation), speed_to_lead_pct: pct(d.speed_to_lead),
          follow_up_pct: pct(d.follow_up), sales_conversion_pct: pct(d.sales_conversion), automation_pct: pct(d.automation),
          score_rest_pct: d.score != null ? 100 - Number(d.score) : '',
        }),
      })
      if (!r.ok) console.log('ghl webhook error', r.status, await r.text())
    } catch (e) { console.log('ghl webhook failed', String(e)) }
  }

  const key = Deno.env.get('RESEND_API_KEY')
  if (!key) return new Response('RESEND_API_KEY not set', { status: 500 })

  const formName = FORMS[lead.source] || lead.source
  const when = new Date(lead.created_at).toLocaleString('en-GB', { timeZone: 'Europe/London' })
  const rows = [
    ['Name', lead.name], ['Business', lead.business], ['Email', lead.email], ['Phone', lead.phone],
    ['Form', formName], ['Recommended', lead.recommended], ['Received', when],
  ].filter(([, v]) => v)
  const details = Object.entries(lead.details || {}).filter(([, v]) => v !== '' && v != null).map(([k, v]) => [label(k), Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? JSON.stringify(v) : v])
  const table = (r: unknown[][]) => '<table style="border-collapse:collapse;font:15px/1.5 Arial,sans-serif">' + r.map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#41634c;font-weight:bold;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`).join('') + '</table>'
  const html = `<div style="font:15px/1.5 Arial,sans-serif;color:#1d2b22"><img src="${LOGO}" width="190" height="68" alt="Kaizen Customer Acquisition" style="display:block;border:0;margin:0 0 20px"><h2 style="color:#06331A;margin:0 0 12px">New lead: ${esc(lead.name)}${lead.business ? ' from ' + esc(lead.business) : ''}</h2><p style="margin:0 0 16px">Reply fast: just hit reply to email them.</p>${table(rows)}${details.length ? '<h3 style="color:#06331A;margin:20px 0 8px">Their answers</h3>' + table(details) : ''}<p style="margin-top:20px;color:#6b7d70;font-size:13px">Saved in Supabase → kaizen-website → leads.</p></div>`

  const send = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [NOTIFY_EMAIL], reply_to: lead.email, subject: `New lead: ${lead.name}${lead.business ? ' (' + lead.business + ')' : ''} - ${formName}`, html }),
  })
  if (!send.ok) { console.log('resend error', send.status, await send.text()); return new Response('email failed', { status: 502 }) }

  await fetch(`${base}/rest/v1/leads?id=eq.${id}`, { method: 'PATCH', headers: { ...h, Prefer: 'return=minimal' }, body: JSON.stringify({ notified_at: new Date().toISOString() }) })
  return new Response('sent')
})
