const key='formatnest_optional_analytics';
export function mountPrivacyPreferences(onAccept){
 let choice;try{choice=localStorage.getItem(key);}catch{}
 window.formatnestAnalyticsAllowed=choice==='yes';
 onAccept(choice==='yes');
 const container=document.createElement('details');container.className='privacy-preferences';container.innerHTML='<summary>Analytics preferences</summary><p>Optional analytics measures page visits and tool events, not your input or files. This setting does not control third-party advertising; see the privacy policy.</p><div class="tool-actions"><button type="button" class="button secondary" data-analytics-accept>Allow analytics</button><button type="button" class="button secondary" data-analytics-reject>No optional analytics</button></div><p role="status"></p>';
 const update=allow=>{try{localStorage.setItem(key,allow?'yes':'no');}catch{}onAccept(allow);container.querySelector('[role=status]').textContent=allow?'Optional analytics is enabled.':'Optional analytics is disabled.';};
 container.querySelector('[data-analytics-accept]').onclick=()=>update(true);container.querySelector('[data-analytics-reject]').onclick=()=>update(false);
 (document.querySelector('footer')||document.body).append(container);
}
