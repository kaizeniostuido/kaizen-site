'use strict';

(() => {
  const k=window.Kaizen;
  const form=document.getElementById('audit-form');
  if (!k || !form) return;
  const stages=[
    {key:'response',name:'First response',actions:['Assign one person to each new enquiry and give them a response deadline.','Set one response window and flag overdue enquiries for the duty person.','Check a sample of first-response times against your target each week.']},
    {key:'qualification',name:'Qualification',actions:['Record the service needed, customer fit, timing and next step on every suitable enquiry.','Give the team one short qualification checklist and save it alongside each enquiry.','Review why qualified enquiries fail to progress to an appointment.']},
    {key:'quote',name:'Quote follow-up',actions:['Set a follow-up date and owner as soon as each suitable quote or proposal is sent.','Create a queue for quotes without a next action. Agree a small, approved follow-up sequence.','Review which follow-up messages lead to useful replies and which should stop.']},
    {key:'handover',name:'Booking and handover',actions:['Give every appointment an owner. Record attendance, whether the customer bought and the value won.','Make attendance and the sales outcome part of the standard CRM handover.','Reconcile pilot bookings with confirmed sales and actual sale values each week.']}
  ];
  const grades=['Needs attention','Inconsistent','In place'];
  const ids=['count','value','book','show','win'];
  const fields=Object.fromEntries(ids.map(key=>[key,document.getElementById('audit-'+key)]));
  const last=k.restore();
  if(last) ids.forEach(key=>{fields[key].value=last[key];});
  const report=document.getElementById('scorecard');
  const title=document.getElementById('score-title');
  let lastReport='';
  function showReport() {
    const scores=stages.map(stage=>Number(form.elements.namedItem(stage.key).value));
    const total=scores.reduce((sum,v)=>sum+v,0);
    const weakest=scores.indexOf(Math.min(...scores));
    const headline=total===8?'Check what converts next.':'Start with '+stages[weakest].name.toLowerCase()+'.';
    title.textContent=headline;
    document.getElementById('score-summary').textContent='Process score '+total+' out of 8. '+(total===8?'All four stages have an owner or a process. Check a sample of real enquiries to see where improvements will pay back.':stages[weakest].actions[scores[weakest]]+' The earliest weak stage is prioritised when scores are tied.');
    const list=document.getElementById('grade-list');
    list.replaceChildren();
    const lines=[];
    stages.forEach((stage,index)=>{
      const item=document.createElement('li');
      const label=document.createElement('strong'); label.textContent=stage.name;
      const grade=document.createElement('small'); grade.textContent=grades[scores[index]]+' · '+scores[index]+'/2';label.append(grade);
      const action=document.createElement('span');action.textContent=stage.actions[scores[index]];
      item.append(label,action);list.append(item);
      lines.push(stage.name+' — '+grades[scores[index]]+' ('+scores[index]+'/2). '+action.textContent);
    });
    let model='Add a typical monthly count of open enquiries and your average sale value to estimate the recovery opportunity.';
    let assumptions='Your process score is independent of the financial estimate.';
    if(fields.count.value!=='' && fields.value.value!=='') {
      const values={...k.defaults,...Object.fromEntries(ids.map(key=>[key,fields[key].valueAsNumber]))};
      const r=k.estimate(values);
      model='At these assumptions, '+k.number(r.booked)+' booked appointments lead to '+k.number(r.attended)+' attended appointments and '+k.number(r.won)+' sales, worth '+k.money(r.sales)+' in gross sales per month.';
      assumptions=k.number(values.count)+' eligible open enquiries per month × '+k.number(values.book)+'% booking rate × '+k.number(values.show)+'% attendance × '+k.number(values.win)+'% win rate × '+k.money(values.value)+' per sale. This is an illustration before marketing and delivery costs.';
    }
    document.getElementById('score-model').textContent=model;
    document.getElementById('score-assumptions').textContent=assumptions;
    const body=['Hello Kaizen,','I would like to arrange a free 10-minute lead leak review.','Business name: ','A suitable time: ','My process score is '+total+'/8. '+headline,...lines,model,assumptions].join('\n\n');
    lastReport=body;document.getElementById('share-check').href='mailto:hello@kaizenio.co.uk?subject='+encodeURIComponent('My Kaizen lead leak check')+'&body='+encodeURIComponent(body);
    form.hidden=true; report.hidden=false; title.focus({preventScroll:true});report.scrollIntoView({block:'start'});
  }
  for(const key of ['count','value']) fields[key].addEventListener('input',()=>{fields.count.setCustomValidity('');fields.value.setCustomValidity('');});
  form.addEventListener('submit',ev=>{
    ev.preventDefault();
    if((fields.count.value==='') !== (fields.value.value==='')) {
      const missing=fields.count.value===''?fields.count:fields.value;
      missing.setCustomValidity('Enter both figures for an estimate, or leave both blank for a process-only check.');
      missing.reportValidity();return;
    }
    if(!form.reportValidity())return;
    showReport();
  });
  document.getElementById('print-check').addEventListener('click',async()=>{const s=document.getElementById('copy-status');try{await navigator.clipboard.writeText(lastReport);s.textContent='Scorecard copied.';}catch{s.textContent='Copy was blocked here. Use the email button instead.';}});
  document.getElementById('edit-check').addEventListener('click',()=>{
    report.hidden=true;form.hidden=false;
    const first=form.querySelector('input:checked')||form.querySelector('input');
    first.focus({preventScroll:true});
    document.getElementById('check').scrollIntoView({block:'start'});
  });
})();
