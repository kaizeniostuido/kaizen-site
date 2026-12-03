'use strict';

(() => {
  const defaults = Object.freeze({count:100, value:2000, book:10, show:80, win:25, margin:35});
  const limits = {count:1000000, value:10000000, book:100, show:100, win:100, margin:100};
  const money = new Intl.NumberFormat('en-GB', {style:'currency', currency:'GBP', maximumFractionDigits:0});
  const decimal = new Intl.NumberFormat('en-GB', {maximumFractionDigits:2});
  const storageKey = 'kaizen-recovery-assumptions-v1';
  const choiceKey = 'kaizen-storage-choice-v1';
  function memoryAllowed() {
    try { return sessionStorage.getItem(choiceKey) === 'allow'; } catch { return false; }
  }
  function setMemory(value) {
    try {
      if (value !== 'allow') sessionStorage.removeItem(storageKey);
      sessionStorage.setItem(choiceKey,value);
      return true;
    } catch { return false; }
  }
  function updateSettings(message) {
    const enabled = memoryAllowed();
    const control = document.querySelector('[data-memory-toggle]');
    if (control) control.checked = enabled;
    const status = document.querySelector('[data-storage-status]');
    if (status) status.textContent = message || ('Calculator memory is '+(enabled?'on':'off')+' in this tab.');
    const inline = document.querySelector('[data-inline-status]');
    if (inline && message) inline.textContent = message;
  }
  function chooseMemory(choice) {
    if (!setMemory(choice)) {
      updateSettings('Your browser is blocking tab storage. You can still use the calculator.');
      return;
    }
    const enabled = choice === 'allow';
    if (enabled && document.getElementById('calc-form')) showNumbers(true);
    updateSettings(enabled ? 'Calculator memory is on in this tab.' : 'Calculator memory is off. Saved figures have been cleared.');
  }
  const settings = document.querySelector('[data-storage-settings]');
  if (settings) {
    settings.querySelector('.storage-actions').hidden = false;
    settings.querySelectorAll('[data-memory-choice]').forEach(button => {
      button.addEventListener('click',()=>chooseMemory(button.dataset.memoryChoice));
    });
    updateSettings();
  }
  const inlineMemory = document.querySelector('[data-calculator-memory]');
  if (inlineMemory) {
    inlineMemory.hidden = false;
    inlineMemory.querySelector('input').addEventListener('change',e=>chooseMemory(e.currentTarget.checked?'allow':'off'));
    updateSettings();
  }
  window.addEventListener('pageshow',()=>{ if (settings || inlineMemory) updateSettings(); });

  function valid(values) {
    return Object.keys(defaults).every(key => Number.isFinite(values[key]) && values[key] >= 0 && values[key] <= limits[key])
      && Number.isInteger(values.count);
  }
  function estimate(v) {
    const booked = v.count * v.book / 100;
    const attended = booked * v.show / 100;
    const won = attended * v.win / 100;
    const sales = won * v.value;
    return {booked, attended, won, sales, grossProfit:sales*v.margin/100};
  }
  function restore() {
    if (!memoryAllowed()) return null;
    try {
      const stored = JSON.parse(sessionStorage.getItem(storageKey));
      if (!stored || !valid(stored)) return null;
      return Object.fromEntries(Object.keys(defaults).map(key => [key, stored[key]]));
    } catch { return null; }
  }
  function save(values) {
    if (!memoryAllowed()) return;
    try { sessionStorage.setItem(storageKey, JSON.stringify(values)); } catch {}
  }
  function formatCount(n) { return n > 0 && n < .01 ? '<0.01' : decimal.format(n); }
  window.Kaizen = {defaults, estimate, valid, money:n=>money.format(n), number:formatCount, restore};

  const toggle = document.querySelector('.menu-toggle');
  const navigation = document.getElementById('navigation');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    navigation.classList.toggle('open', open);
  }
  if (toggle && navigation) {
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    navigation.addEventListener('click', ev => { if (ev.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', ev => {
      if (ev.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', ev => { if (!ev.target.closest('.site-header')) setMenu(false); });
  }

  const motionPreference = window.matchMedia?.('(prefers-reduced-motion: no-preference)');
  const supportsAnimation = typeof Element.prototype.animate === 'function' && typeof Element.prototype.getAnimations === 'function';
  const exchange = document.getElementById('follow-up-example');
  const replay = document.getElementById('replay-exchange');
  let exchangePlayed = false;
  let exchangeGen = 0;

  function motionOk() {
    return Boolean(motionPreference?.matches && supportsAnimation);
  }
  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  function clearTyping() {
    exchange?.querySelectorAll('.m-typing').forEach(node => node.remove());
  }
  function setBubblesVisible(visible) {
    exchange?.querySelectorAll('.message, .handoff').forEach(item => {
      item.style.visibility = visible ? '' : 'hidden';
    });
  }
  function animateFeedback(element, start, end, duration, delay = 0) {
    if (!motionOk()) return;
    for (const previous of element.getAnimations()) {
      if (previous.id === 'kaizen-feedback') previous.cancel();
    }
    const animation = element.animate([start, end], {
      duration, delay, fill:'backwards', easing:'cubic-bezier(.2,.72,.22,1)'
    });
    animation.id = 'kaizen-feedback';
  }
  async function playExchange() {
    if (!exchange) return;
    exchangePlayed = true;
    const items = [...exchange.querySelectorAll('.message, .handoff')];
    if (!motionOk()) {
      exchangeGen += 1;
      clearTyping();
      setBubblesVisible(true);
      return;
    }
    const gen = ++exchangeGen;
    clearTyping();
    setBubblesVisible(false);
    for (let index = 0; index < items.length; index += 1) {
      if (gen !== exchangeGen) return;
      const item = items[index];
      // Typing dots only before chat bubbles, not the sales handover.
      if (!item.classList.contains('handoff')) {
        const typer = document.createElement('div');
        typer.className = 'm-typing' + (item.classList.contains('incoming') ? ' incoming' : '');
        typer.setAttribute('aria-hidden', 'true');
        typer.innerHTML = '<i></i><i></i><i></i>';
        item.before(typer);
        await wait(680);
        typer.remove();
        if (gen !== exchangeGen) return;
      }
      item.style.visibility = '';
      const shift = item.classList.contains('incoming') ? 10 : item.classList.contains('handoff') ? 0 : -10;
      animateFeedback(item, {opacity:0, transform:'translate('+shift+'px, 8px)'},
        {opacity:1, transform:'translate(0, 0)'}, 460, 0);
      await wait(index === items.length - 1 ? 80 : 400);
    }
  }
  function syncMotionPreference() {
    if (replay) replay.hidden = !motionOk();
    if (!motionOk()) {
      exchangeGen += 1;
      clearTyping();
      setBubblesVisible(true);
      if (document.getAnimations) {
        for (const animation of document.getAnimations()) {
          if (animation.id === 'kaizen-feedback') animation.cancel();
        }
      }
    }
  }
  if (exchange && motionOk()) setBubblesVisible(false);
  syncMotionPreference();
  motionPreference?.addEventListener?.('change', syncMotionPreference);
  replay?.addEventListener('click', playExchange);
  const revealTargets = document.querySelectorAll('.package-card, .demo-panel, .output-box, .journey-list li, .blog-card');
  if (revealTargets.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in-view');
        if (entry.target === exchange && !exchangePlayed) playExchange();
        observer.unobserve(entry.target);
      }
    }, {rootMargin:'0px 0px -16px 0px'});
    revealTargets.forEach(target => observer.observe(target));
  } else if (exchange) {
    playExchange();
  }


  const demos = {
    professional: ['A proposal goes quiet.', 'Hi Jo, it’s Sam. Is the proposal we sent for your bookkeeping still on your list? Happy to talk through the handover if it would help.', 'Yes, the timing is better now. Could we speak on Thursday about moving our records over?', 'Book the call and send the adviser the original proposal and the customer’s handover question.'],
    vehicle: ['A service booking is still open.', 'Hi Jo, it’s Sam from the garage. Would you still like to book the service we quoted for your van?', 'Yes. Do you have a morning slot so I can collect it after work?', 'Check morning availability with the workshop and confirm the collection time.'],
    cleaning: ['An office cleaning enquiry restarts.', 'Hi Jo, it’s Sam from the cleaning team. Are you still considering cover for the new office?', 'Yes, we have a move-in date now. Could you visit on Friday to finalise the schedule?', 'Book a site visit and pass the move-in date and original requirements to the account manager.'],
    windows: ['A window quote goes quiet.', 'Hi Jo, it’s Sam from the window team. Are you still looking at replacing the front windows, or have your plans changed?', 'Still interested. Could someone come back to talk through the frame options?', 'Confirm a survey slot and bring the frame samples.'],
    roofing: ['A roof survey needs a follow-up.', 'Hi Jo, it’s Sam from the roofing team. Would it help to revisit the quote for the rear roof, or is the work already sorted?', 'We’re still thinking about it. Could someone explain the difference between the two repair options?', 'Arrange a call with the surveyor and attach both repair options.'],
    kitchens: ['A kitchen design is on hold.', 'Hi Jo, it’s Sam from the kitchen team. Is the kitchen redesign still on your list? We can pick up from the layout you saw.', 'Yes, we have a budget now. Could we see the layout again on Saturday?', 'Check the showroom diary and send the designer the original layout.'],
    bathrooms: ['A bathroom quote needs a revisit.', 'Hi Jo, it’s Sam from the bathroom team. Are you still working through the shower-room quote?', 'We are. We’d like to check the access measurements before we decide.', 'Find a suitable survey time and flag the access measurements.'],
    renovations: ['A renovation is ready to restart.', 'Hi Jo, it’s Sam from the project team. Is the ground-floor renovation back on your list?', 'Yes. We have the drawings now and would like to review the scope.', 'Arrange a scope review and ask for the updated drawings.']
  };
  const sector = document.getElementById('trade-select');
  if (sector) {
    sector.disabled = false;
    sector.addEventListener('change', () => {
      const copy = demos[sector.value];
      if (!copy) return;
      ['demo-heading','example-out','example-in','example-handoff'].forEach((id,i) => {
        document.getElementById(id).textContent = copy[i];
      });
      playExchange();
    });
  }


  const form = document.getElementById('calc-form');
  if (!form) return;
  const keys = Object.keys(defaults);
  const inputs = Object.fromEntries(keys.map(key=>[key,form.elements.namedItem(key)]));
  const reportIds = ['calc-total','out-booked','out-shown','out-jobs'];
  const graphBars = ['bar-booked','bar-shown','bar-jobs'].map(id => document.getElementById(id));
  const totalOutput = document.getElementById('calc-total');
  function setBars(booked, attended, won) {
    [booked, attended, won].forEach((count,index) => {
      graphBars[index].style.setProperty('--share', booked > 0 ? count / booked : 0);
    });
  }

  function showNumbers(persist) {
    const values = Object.fromEntries(keys.map(key=>[key,inputs[key].valueAsNumber]));
    const error = document.getElementById('calc-error');
    if (!valid(values)) {
      error.textContent = 'Use a number of 0 or more in each box. Percentages go from 0 to 100. Enquiries must be a whole number.';
      reportIds.forEach(id=>{document.getElementById(id).textContent='—';});
      setBars(0,0,0);
      document.getElementById('calc-net').textContent='Fill in every box to see your profit.';
      return;
    }
    error.textContent='';
    const result = estimate(values);
    const display = [money.format(result.sales),formatCount(result.booked),formatCount(result.attended),formatCount(result.won)];
    const totalChanged = totalOutput.textContent !== display[0];
    reportIds.forEach((id,i)=>{document.getElementById(id).textContent=display[i];});
    setBars(result.booked,result.attended,result.won);
    if (persist && totalChanged) {
      animateFeedback(totalOutput, {transform:'translateY(3px)', color:'#e4ffce'}, {transform:'translateY(0)', color:'#72d843'}, 260);
    }
    document.getElementById('calc-net').textContent='Estimated profit: '+money.format(result.grossProfit)+' before marketing costs.';
    if (persist) save(values);
  }
  function populate(v) { keys.forEach(key=>{inputs[key].value=v[key];}); }
  const previous = restore();
  if (previous) populate(previous);
  form.addEventListener('input',()=>showNumbers(true));
  form.addEventListener('submit',e=>e.preventDefault());
  document.getElementById('reset-calc').addEventListener('click',()=>{populate(defaults);showNumbers(true);});
  showNumbers(false);
})();

