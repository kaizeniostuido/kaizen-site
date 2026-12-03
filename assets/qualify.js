{
const LABELS={revive:'Pipeline Revival',convert:'Booking Engine',grow:'Growth Partner',review:'Lead leak check'};
const ANCHOR={revive:'pipeline-revival',convert:'enquiry-to-booking',grow:'full-funnel-growth-partner'};
const GOALS={revive:'Recover dormant enquiries',convert:'Convert more of our enquiries',grow:'Bring in new customers',unsure:'Help me decide'};
const ANS={yes:'Yes',no:'No',unsure:'Not sure yet'};
const $=id=>document.getElementById(id);
const form=$('fit-form'),lead=$('lead-form');
let fit=null;
const goal=location.hash.slice(1);
if(GOALS[goal]&&goal!=='unsure')form.goal.value=goal;
function fitFrom(f){
  const v={goal:f.goal.value,monthly:f.monthly.value.trim(),open:f.open.value.trim(),gap:f.gap.value,converts:f.converts.value,capacity:f.capacity.value};
  const ok=['monthly','open'].every(k=>/^\d{1,7}$/.test(v[k])&&Number(v[k])<=1000000);
  if(!ok||!GOALS[v.goal]||!['gap','converts','capacity'].every(k=>ANS[v[k]]))return null;
  const e=[];
  if(+v.monthly>=30&&+v.open>=50)e.push('revive');
  if(+v.monthly>=60&&v.gap==='yes')e.push('convert');
  if(v.converts==='yes'&&v.capacity==='yes')e.push('grow');
  const primary=e.includes(v.goal)?v.goal:(e.includes('convert')?'convert':e[0]||'review');
  return {values:v,eligible:e,primary};
}
function text(f){const v=f.values;
  if(f.primary==='revive')return 'With '+(+v.monthly)+' new enquiries a month and '+(+v.open)+' eligible opportunities already open, you meet both launch thresholds. A consent-audited reactivation sprint can start with your existing pipeline.';
  if(f.primary==='convert')return 'You receive '+(+v.monthly)+' new enquiries a month and can measure a conversion gap. Review the step where customers drop out, then improve the page, response or booking handover that feeds it.';
  if(f.primary==='grow')return 'You already turn enquiries into sales consistently and have capacity for more customers. Link acquisition channels to bookings and track revenue by source.';
  return 'Your answers point to a free lead leak check first. Use it to find the earliest missed follow-up, establish a baseline and decide when a managed package makes sense.';}
function show(step){$('fit-step1').hidden=step!==1;$('fit-step2').hidden=step!==2;window.scrollTo({top:0});}
form.addEventListener('submit',e=>{e.preventDefault();fit=fitFrom(form);
  const err=$('fit-error');if(!fit){err.textContent='Enter both counts and choose an answer for each question.';err.hidden=false;return;}
  err.hidden=true;
  $('fit-title').textContent=LABELS[fit.primary];$('fit-intro').textContent=text(fit);
  const rest=fit.eligible.filter(k=>k!==fit.primary);
  $('fit-also').textContent=rest.length?'You also meet the criteria for '+rest.map(k=>LABELS[k]).join(' and ')+'.':'This starting point uses the pipeline figures you supplied.';
  const n=$('fit-next');n.replaceChildren();const a=document.createElement('a');
  if(fit.primary==='review'){a.className='button outlined';a.href='lead-check.html';a.textContent='Take the free lead leak check';}
  else{a.className='text-link';a.href='index.html#'+ANCHOR[fit.primary];a.textContent='Read the package details';}
  n.append(a);$('lead-ready').hidden=true;$('fit-step').textContent='Package fit · Step 2 of 2';show(2);});
$('fit-change').addEventListener('click',e=>{e.preventDefault();
  const h=document.querySelector('.service-hero h1');h.innerHTML='Find the right <em>starting point.</em>';
  $('fit-intro').textContent='Use your enquiry volume, conversion and capacity to find the Kaizen package that fits. You can see the result before sharing contact details.';$('fit-step').textContent='Package fit · Step 1 of 2';show(1);});
let body='';
lead.addEventListener('submit',e=>{e.preventDefault();const err=$('lead-error');
  const c=lead.contact.value.trim(),b=lead.business.value.trim(),m=lead.email.value.trim();
  if(!c||!b||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)||!lead.consent.checked){err.textContent='Enter your name, business and a valid email, then confirm we may contact you.';err.hidden=false;return;}
  err.hidden=true;const v=fit.values;
  body=['Review request for Kaizen','','Name: '+c,'Business: '+b,'Email: '+m,'',
    'Recommended: '+LABELS[fit.primary],'Eligible packages: '+(fit.eligible.length?fit.eligible.map(k=>LABELS[k]).join(', '):'Lead leak check first'),
    'Main goal: '+GOALS[v.goal],'New enquiries a month: '+v.monthly,'Eligible open opportunities: '+v.open,
    'Measurable conversion gap: '+ANS[v.gap],'Converts well: '+ANS[v.converts],'Capacity for more customers: '+ANS[v.capacity],'',
    'I agree Kaizen may contact me about this enquiry.'].join('\n');
  $('lead-mail').href='mailto:hello@kaizenio.co.uk?subject='+encodeURIComponent('Review request: '+b)+'&body='+encodeURIComponent(body);
  $('lead-ready').hidden=false;$('lead-copied').textContent='';});
$('lead-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(body);$('lead-copied').textContent='Copied. Paste it into an email to hello@kaizenio.co.uk.';}catch{$('lead-copied').textContent='Copy was blocked here. Use the email button instead.';}});
}
