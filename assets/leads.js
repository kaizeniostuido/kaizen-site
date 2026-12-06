/* Saves leads to Supabase. Fill in the two values below from Supabase → Project Settings → API.
   The anon (publishable) key is safe to put in a website: the database only lets it ADD leads, never read them. */
window.KaizenLeads = (() => {
  const SUPABASE_URL = 'https://mpyflvuzosndvwipnsqs.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_hDNjiF7XH5YDWNUDaC5OpA_5tlK0Jbp'; // publishable key: safe in a website
  const ready = () => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
  const clip = (v, n) => (v == null ? null : String(v).slice(0, n));
  async function save(lead) {
    if (!ready()) return { ok: false, reason: 'not-configured' };
    const row = {
      source: clip(lead.source, 40), name: clip(lead.name, 120), business: clip(lead.business, 160),
      email: clip(lead.email, 254), phone: clip(lead.phone, 40), consent: lead.consent === true,
      recommended: clip(lead.recommended, 60), details: lead.details || {}, page: clip(location.pathname, 200)
    };
    try {
      const res = await fetch(SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/leads', {
        method: 'POST',
        headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(row)
      });
      return { ok: res.ok, reason: res.ok ? '' : 'http-' + res.status };
    } catch (e) { return { ok: false, reason: 'network' }; }
  }
  return { save, ready };
})();
