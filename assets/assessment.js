'use strict';
/* Home Improvement Business Growth Score.
   12 questions: 10 scored (5 categories x 2 questions x 10 points = 100) and 2 for segmentation.
   The visitor sees their result after leaving their details; the lead is saved with KaizenLeads
   (source growth_assessment) and forwarded to GoHighLevel by the notify-lead function. */
(() => {
  const root = document.getElementById('assessment');
  if (!root) return;

  const BOOKING = 'https://api.leadconnectorhq.com/widget/bookings/kaizen-15-min-chat';
  const CATS = {
    leads: 'Lead generation',
    speed: 'Speed to lead',
    follow: 'Follow-up',
    sales: 'Sales conversion',
    auto: 'Automation'
  };
  const Q = [
    { id: 'sources', cat: 'leads', q: 'Where do most of your enquiries come from?', a: [
      ['Mostly word of mouth, it comes and goes', 0], ['One main channel we rely on', 4],
      ['Two or three steady channels', 7], ['Several channels, and we know which ones pay', 10]] },
    { id: 'cost', cat: 'leads', q: 'Do you know what each new enquiry costs you?', a: [
      ['No idea', 0], ['A rough guess', 4], ['Yes, for our main channel', 7], ['Yes, for every channel, checked monthly', 10]] },
    { id: 'reply', cat: 'speed', q: 'How quickly does a new enquiry usually get its first reply?', a: [
      ['Next day or later', 0], ['Same day, when someone gets to it', 4], ['Within an hour in working hours', 7], ['Within 5 minutes, even evenings and weekends', 10]] },
    { id: 'missed', cat: 'speed', q: 'What happens when you miss a call from a potential customer?', a: [
      ['Nothing, unless they call back', 0], ['We call back when we notice', 4], ['We work through missed calls the same day', 7], ['They get a text straight away, then a call-back', 10]] },
    { id: 'chase', cat: 'follow', q: 'If an enquiry doesn’t reply to your first contact, how many times do you follow up?', a: [
      ['We don’t', 0], ['Once', 4], ['Two or three times', 7], ['A planned sequence over 2+ weeks by text, email and phone', 10]] },
    { id: 'quotes', cat: 'follow', q: 'What happens to quotes that don’t get a yes?', a: [
      ['They go quiet and we move on', 0], ['We chase once', 4], ['We chase until we get a clear yes or no', 7], ['Scheduled follow-ups, and we revisit old quotes every few months', 10]] },
    { id: 'winrate', cat: 'sales', q: 'Roughly what share of your quotes become paid jobs?', a: [
      ['I don’t know', 0], ['Under 20%', 4], ['20% to 35%', 7], ['Over 35%, and we track it', 10]] },
    { id: 'qualify', cat: 'sales', q: 'How do you decide who gets a visit or a quote?', a: [
      ['We quote everyone who asks', 0], ['We check the basics informally', 4], ['We use a checklist: budget, timing, fit', 7], ['We qualify before booking and only visit good-fit customers', 10]] },
    { id: 'crm', cat: 'auto', q: 'Where do you keep track of your enquiries?', a: [
      ['Inbox, notebook or our heads', 0], ['A spreadsheet', 4], ['A CRM, updated some of the time', 7], ['A CRM, every enquiry with a stage and an owner', 10]] },
    { id: 'automations', cat: 'auto', q: 'Which of these happen automatically today?', a: [
      ['None of them', 0], ['Booking confirmations', 4], ['Confirmations and reminders', 7], ['Reminders, follow-ups and weekly reporting', 10]] },
    { id: 'volume', seg: true, q: 'Roughly how many new enquiries do you get a month?', a: [
      ['Under 20'], ['20 to 50'], ['50 to 150'], ['Over 150']] },
    { id: 'challenge', seg: true, q: 'What is your biggest challenge right now?', a: [
      ['Not enough enquiries'], ['Replying fast enough'], ['Quotes going quiet'], ['No time to follow up'], ['Not knowing what’s working']] }
  ];
  const RECS = {
    leads: ['Track every enquiry’s source for a month, so you know which channels actually pay.',
      'Work out your cost per enquiry and cost per booked appointment for each channel before spending more on ads.'],
    speed: ['Reply to every new enquiry within 5 minutes with an instant text, even out of hours.',
      'Send an automatic text to every missed call, then call back from a same-day list.'],
    follow: ['Follow up every unanswered enquiry and quote over at least two weeks, by text, email and phone.',
      'Revisit quotes that went quiet. Many customers still want the work, they just stopped replying.'],
    sales: ['Ask the same three qualifying questions before every visit: budget, timing and who decides.',
      'Track how many quotes turn into paid jobs each month, so you can see what moves the number.'],
    auto: ['Put every enquiry into one CRM with a stage and an owner, so nothing relies on memory.',
      'Automate confirmations, reminders and follow-ups so your team only handles the conversations that matter.']
  };
  const BANDS = [
    [80, 'The Optimised Business', 'Strong foundation', 'Your processes look mature. The next gains come from measuring, testing and scaling what already works.'],
    [60, 'The Growth Stage', 'Good foundation', 'Your foundations are in place. Better automation and conversion work could turn more of your enquiries into paid jobs.'],
    [40, 'The Developing System', 'Developing', 'You have some processes in place, but enquiries are likely slipping through gaps and inconsistent follow-up.'],
    [0, 'The Opportunity Gap', 'Needs attention', 'There are significant gaps in how enquiries are handled and followed up. That usually means paid work is being left on the table.']
  ];

  const answers = {};
  let step = 0;
  const qWrap = document.getElementById('as-question');
  const bar = document.getElementById('as-progress-bar');
  const count = document.getElementById('as-count');
  const back = document.getElementById('as-back');
  const quiz = document.getElementById('as-quiz');
  const details = document.getElementById('as-details');
  const results = document.getElementById('as-results');
  const track = (e, p) => window.kaizenTrack && window.kaizenTrack(e, p || {});

  function render() {
    const item = Q[step];
    count.textContent = 'Question ' + (step + 1) + ' of ' + Q.length;
    bar.style.width = Math.round((step / Q.length) * 100) + '%';
    back.hidden = step === 0;
    const label = item.cat ? CATS[item.cat] : 'About your business';
    const opts = item.a.map(([text], i) => {
      const checked = answers[item.id] === i ? ' checked' : '';
      return '<label class="choice as-choice"><input type="radio" name="as-' + item.id + '" value="' + i + '"' + checked + '><span>' + text + '</span></label>';
    }).join('');
    qWrap.innerHTML = '<fieldset class="as-fieldset"><legend><span class="as-cat">' + label + '</span><span class="as-q" tabindex="-1">' + item.q + '</span></legend><div class="as-options">' + opts + '</div></fieldset>';
    qWrap.querySelectorAll('input').forEach((input) => input.addEventListener('change', () => {
      answers[item.id] = Number(input.value);
      setTimeout(next, 220);
    }));
    const h = qWrap.querySelector('.as-q');
    if (step > 0) h.focus({ preventScroll: true });
  }
  function next() {
    if (step < Q.length - 1) { step++; render(); return; }
    bar.style.width = '100%';
    quiz.hidden = true; details.hidden = false;
    track('assessment_questions_done');
    details.querySelector('input').focus({ preventScroll: true });
    details.scrollIntoView({ block: 'start' });
  }
  back.addEventListener('click', () => { if (step > 0) { step--; render(); } });

  function score() {
    const cat = Object.fromEntries(Object.keys(CATS).map((k) => [k, 0]));
    Q.forEach((item) => { if (item.cat && answers[item.id] != null) cat[item.cat] += item.a[answers[item.id]][1]; });
    const total = Object.values(cat).reduce((s, v) => s + v, 0);
    const band = BANDS.find(([min]) => total >= min);
    const order = Object.keys(CATS).sort((a, b) => cat[a] - cat[b]);
    const weakest = order.slice(0, 2);
    const recs = [RECS[weakest[0]][0], RECS[weakest[1]][0], RECS[weakest[0]][1]];
    const seg = (id) => { const it = Q.find((x) => x.id === id); return answers[id] != null ? it.a[answers[id]][0] : ''; };
    return { cat, total, band, weakest, recs, volume: seg('volume'), challenge: seg('challenge') };
  }

  function showResults(r, first) {
    document.getElementById('as-score').textContent = r.total;
    document.getElementById('as-band').textContent = r.band[1];
    document.getElementById('as-band-tag').textContent = r.band[2];
    document.getElementById('as-band-tag').dataset.level = String(BANDS.indexOf(r.band));
    document.getElementById('as-summary').textContent = r.band[3];
    document.getElementById('as-dial').style.setProperty('--score', r.total);
    const bars = document.getElementById('as-bars');
    bars.innerHTML = Object.keys(CATS).map((k) =>
      '<li' + (r.weakest.includes(k) ? ' class="weak"' : '') + '><span>' + CATS[k] + '</span><span class="as-track"><i style="width:' + (r.cat[k] / 20 * 100) + '%"></i></span><strong>' + r.cat[k] + '/20</strong></li>').join('');
    document.getElementById('as-weakest').textContent = CATS[r.weakest[0]] + ' and ' + CATS[r.weakest[1]].toLowerCase();
    document.getElementById('as-recs').innerHTML = r.recs.map((t) => '<li>' + t + '</li>').join('');
    const p = new URLSearchParams();
    if (first.name) p.set('first_name', first.name.split(/\s+/)[0]);
    if (first.last) p.set('last_name', first.last);
    if (first.email) p.set('email', first.email);
    if (first.phone) p.set('phone', first.phone);
    document.querySelectorAll('.as-book').forEach((a) => { a.href = BOOKING + (p.toString() ? '?' + p : ''); });
    details.hidden = true; results.hidden = false;
    const t = document.getElementById('as-result-title');
    t.focus({ preventScroll: true });
    results.scrollIntoView({ block: 'start' });
  }

  const form = document.getElementById('as-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = document.getElementById('as-error');
    const v = (n) => (form.elements[n].value || '').trim();
    const name = v('name'), business = v('business'), email = v('email');
    if (!name || !business || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !v('trade') || !form.consent.checked) {
      err.textContent = 'Please add your name, business, a valid email and what you install, then tick the box.';
      err.hidden = false; err.focus && err.focus(); return;
    }
    err.hidden = true;
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Working out your score…';
    const r = score();
    const lead = {
      source: 'growth_assessment', name, business, email, phone: v('phone') || null, consent: true,
      recommended: r.band[1],
      details: {
        trade: v('trade'), website: v('website'), score: r.total, band: r.band[1],
        lead_generation: r.cat.leads, speed_to_lead: r.cat.speed, follow_up: r.cat.follow,
        sales_conversion: r.cat.sales, automation: r.cat.auto,
        weakest_areas: r.weakest.map((k) => CATS[k]).join(', '),
        monthly_enquiries: r.volume, biggest_challenge: r.challenge,
        rec_1: r.recs[0], rec_2: r.recs[1], rec_3: r.recs[2], band_summary: r.band[3]
      }
    };
    const res = window.KaizenLeads ? await window.KaizenLeads.save(lead) : { ok: false };
    track(res.ok ? 'lead_submitted' : 'lead_save_failed', { source: 'growth_assessment', score: r.total, band: r.band[1] });
    track('assessment_completed', { score: r.total, band: r.band[1], trade: v('trade'), volume: r.volume, challenge: r.challenge });
    if (res.ok && window.kaizenConversion) window.kaizenConversion();
    const parts = name.split(/\s+/);
    showResults(r, { name, last: parts.slice(1).join(' '), email, phone: v('phone') });
    if (!res.ok) document.getElementById('as-save-note').hidden = false;
    btn.disabled = false; btn.textContent = 'Show my results';
  });

  document.querySelectorAll('[data-start-assessment]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    root.scrollIntoView({ block: 'start' });
    track('assessment_started');
    const first = qWrap.querySelector('input');
    first && first.focus({ preventScroll: true });
  }));
  document.getElementById('as-restart').addEventListener('click', () => {
    Object.keys(answers).forEach((k) => delete answers[k]);
    step = 0; results.hidden = true; quiz.hidden = false; render();
    root.scrollIntoView({ block: 'start' });
  });

  render();
})();
