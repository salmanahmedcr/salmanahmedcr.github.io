export const MEASUREMENT_ID='';
const denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
const numbers=new Set(['files','output_bytes','duration_ms','attempt','query_length','results_count','value','scroll_percent','upload_to_download_ms','days_since_previous']);
const enums={error_type:['cancelled','limit','input','network','processing','invalid_input','input_limit','file_processing','script','promise'],source:['search','ai','referral','direct'],metric:['LCP','INP','CLS'],rating:['good','needs-improvement','poor'],size_bucket:['under_10mb','over_10mb'],file_extension:['pdf','png','jpg','jpeg','webp','avif','csv','json','txt','zip','xlsx','docx','other'],action:['copy','share','print','reset','cancel'],issue_type:['wrong_result','failed_conversion','download_problem','other'],navigation_type:['navigate','reload','back-forward','back-forward-cache','prerender','restore'],category:['all','images','pdf','calculators','developer','text','converters','audio-video','fun','finance','business-profit','health-fitness','construction-home','academic','time-productivity','math-statistics','unit-everyday']};
export function safeParameters(params={}){
 const out={};for(const [key,value]of Object.entries(params)){
  if(numbers.has(key)&&typeof value==='number'&&Number.isFinite(value)&&value>=0)out[key]=Math.min(value,1e12);
  else if(enums[key]?.includes(value))out[key]=value;
  else if(key==='helpful'&&typeof value==='boolean')out[key]=value;
  else if(key==='link_url'&&typeof value==='string'&&/^\/(?!\/)[a-z0-9/_-]*(?:\.html)?\/?$/i.test(value))out[key]=value;
 }
 return out;
}
export function createAnalytics({window:w=window,document:d=document,locale=d.documentElement.lang||'en',toolId=d.querySelector('#exactTool')?.dataset.tool||(d.querySelector('#converterForm')?'homepage-converter':null)}={}){
 if(w.formatnestAnalytics)return w.formatnestAnalytics;
 let loaded=false,viewed=false,attempt=0,startedAt=null,completed=false;
 const path=w.location.pathname,base={locale,tool_id:toolId||'directory',tool_name:toolId||'directory',page_path:path,device_class:w.innerWidth<768?'mobile':'desktop'};
 w.dataLayer=w.dataLayer||[];w.gtag=w.gtag||function(){w.dataLayer.push(arguments);};
 w.formatnestAnalyticsAllowed=false;w['ga-disable-'+MEASUREMENT_ID]=true;w.gtag('consent','default',denied);
 const send=(name,params={})=>{if(!w.formatnestAnalyticsAllowed||!loaded||!/^[a-z][a-z0-9_]{0,39}$/.test(name))return false;w.gtag('event',name,{...base,...safeParameters(params)});return true;};
 const track=(name,params={})=>{
  if(!w.formatnestAnalyticsAllowed||!loaded)return false;
  if(name==='tool_started'){attempt++;startedAt=w.performance.now();completed=false;}
  if(name==='tool_completed'){if(startedAt===null||completed)return false;completed=true;params={...params,duration_ms:Math.round(w.performance.now()-startedAt)};}
  return send(name,{...params,attempt});
 };
 function setConsent(allow){
  if (!MEASUREMENT_ID) return;
  const wasAllowed=w.formatnestAnalyticsAllowed;
  w.formatnestAnalyticsAllowed=allow===true;w['ga-disable-'+MEASUREMENT_ID]=!allow;
  w.gtag('consent','update',{...denied,analytics_storage:allow?'granted':'denied'});
  if(!allow){startedAt=null;completed=false;return;}
  if(!loaded){
   loaded=true;const script=d.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+MEASUREMENT_ID;script.dataset.formatnestAnalytics='true';
   // Strip result/query/hash data from automatic page context; never send entered text.
   let referrer='';try{referrer=new URL(d.referrer).origin+'/';}catch{}
   w.gtag('js',new Date());w.gtag('config',MEASUREMENT_ID,{send_page_view:true,page_location:w.location.origin+path,page_referrer:referrer,language:locale,allow_google_signals:false,allow_ad_personalization_signals:false});
   d.head.append(script);
  }
  // The existing Google configuration owns pageviews; do not send a second manual view.
  if(!viewed){viewed=true;if(toolId)send('tool_viewed');
   let host='';try{host=new URL(d.referrer).hostname;}catch{}
   const source=!host?'direct':/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(host)?'search':/(^|\.)(chatgpt\.com|perplexity\.ai|claude\.ai|copilot\.microsoft\.com|gemini\.google\.com)$/.test(host)?'ai':'referral';send('traffic_source',{source});
  }
  if(!wasAllowed)send('analytics_enabled');
 }
 const api={track,setConsent};w.formatnestAnalytics=api;
 d.addEventListener('click',event=>{
  const node=event.target.closest?.('a,button');if(!node||node.disabled||node.classList.contains('disabled')||node.getAttribute('aria-disabled')==='true')return;
  if(node.matches('a[download]')&&node.getAttribute('href')){const ext=node.download.split('.').pop().toLowerCase();track('file_downloaded',{file_extension:enums.file_extension.includes(ext)?ext:'other'});}
  if(node.matches('[data-language-switcher] a'))track('language_changed',{link_url:node.getAttribute('href')});
  if(node.matches('.localized-related a,.related-grid a,.next-step-actions a'))track('related_tool_clicked',{link_url:node.getAttribute('href')});
  if(node.matches('a[href^="https:"]')&&!node.href.startsWith(w.location.origin+'/'))track('outbound_clicked');
 });
 w.addEventListener('formatnest:output-action',event=>{const action=event.detail?.action;if(action==='copy')track('output_copied');else if(action==='share')track('result_shared');});
 w.addEventListener('beforeprint',()=>track('print_requested'));
 if(d.body?.dataset.locale){w.addEventListener('error',()=>track('client_error',{error_type:'script'}));w.addEventListener('unhandledrejection',()=>track('client_error',{error_type:'promise'}));}
 d.addEventListener('reset',event=>{if(event.target.matches('#exactToolForm,#advancedToolForm,#converterForm,#localizedTool,#localizedFileTool')){track('tool_reset');startedAt=null;completed=false;}},true);
 let scroll=0;w.addEventListener('scroll',()=>{const height=d.documentElement.scrollHeight-w.innerHeight;if(height<=0)return;const reached=Math.floor(w.scrollY/height*4)*25;if(reached>scroll&&[25,50,75,100].includes(reached)&&send('content_scroll',{scroll_percent:reached}))scroll=reached;},{passive:true});
 return api;
}
