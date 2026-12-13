export function summaryPanel(form,text){
 form.querySelector('.calculator-result-summary')?.remove();
 const entries=text.split('\n').filter(line=>line.includes(':')).slice(0,5);
 if(!entries.length)return;
 const section=document.createElement('section');section.className='calculator-result-summary';section.setAttribute('aria-label','Calculated result');
 const dl=document.createElement('dl');
 for(const line of entries){const i=line.indexOf(':'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=line.slice(0,i);dd.textContent=line.slice(i+1).trim();dl.append(dt,dd);}
 section.append(dl);form.querySelector('.tool-actions')?.before(section);
}
export function compareScenarios(panel,values){
 const scenarios=values.map(text=>new Map(text.split('\n').filter(line=>line.includes(':')).map(line=>{const i=line.indexOf(':');return[line.slice(0,i),line.slice(i+1).trim()];})));
 const table=document.createElement('table'),head=document.createElement('tr');
 for(const text of ['Measure',...values.map((_,i)=>`Scenario ${i+1}`)]){const th=document.createElement('th');th.textContent=text;head.append(th);}table.append(head);
 for(const key of new Set(scenarios.flatMap(s=>[...s.keys()]))){const tr=document.createElement('tr');for(const text of [key,...scenarios.map(s=>s.get(key)||'Not included')]){const td=document.createElement('td');td.textContent=text;tr.append(td);}table.append(tr);}
 panel.classList.add('schedule-scroll');panel.replaceChildren(table);
}
