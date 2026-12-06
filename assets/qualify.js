/* Free estimate request: saves the lead to Supabase, then goes to the thank-you page. */
{
  const form = document.getElementById('count-form');
  const err = document.getElementById('count-error');
  if (form) form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = (n) => (form.elements[n].value || '').trim();
    const name = v('name'), business = v('business'), email = v('email');
    if (!name || !business || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !v('trade') || !v('quotes') || !form.consent.checked) {
      err.textContent = 'Please fill in your name, business, a valid email, what you install and how many quotes you have, then tick the box.';
      err.hidden = false; err.focus && err.focus(); return;
    }
    err.hidden = true;
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Sending…';
    const details = { trade: v('trade'), old_quotes: v('quotes'), crm: v('crm') };
    const r = window.KaizenLeads ? await window.KaizenLeads.save({ source: 'quote_count', name, business, email, phone: v('phone') || null, consent: true, details }) : { ok: false };
    window.kaizenTrack && kaizenTrack(r.ok ? 'lead_submitted' : 'lead_save_failed', { source: 'quote_count', old_quotes: details.old_quotes, trade: details.trade });
    if (r.ok) { setTimeout(() => { location.href = 'thanks.html?from=estimate'; }, 300); return; }
    btn.disabled = false; btn.textContent = 'Get my free estimate';
    document.getElementById('count-fallback').hidden = false;
  });
}
