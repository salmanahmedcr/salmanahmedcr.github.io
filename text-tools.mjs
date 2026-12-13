import {slugify,numberWords,decodeJwt} from './text-quality.mjs';
import {runTextWorker} from './text-worker-client.mjs';
export const textToolSlugs=['text-to-slug','find-and-replace','number-to-words','regex-tester','jwt-decoder'];
export function mountTextOptions(form,slug){
 form.dataset.dedicatedWorkspace='text';
 const grid=form.querySelector('.tool-converter-grid');
 const markup={
 'text-to-slug':'<label class="checkbox-field"><input id="slugUnicode" type="checkbox">Keep non-Latin letters</label>',
 'find-and-replace':'<label class="checkbox-field"><input id="replaceWhole" type="checkbox">Whole words</label><label class="checkbox-field"><input id="replaceRegex" type="checkbox">Regular-expression search</label><p class="muted wide-field">Replacement text is literal, including dollar signs. Patterns have a time limit.</p>',
 'number-to-words':'<label>English locale<select id="wordsLocale"><option value="en-US">United States</option><option value="en-GB">United Kingdom</option><option value="en-CA">Canada</option><option value="en-AU">Australia</option></select></label><p class="muted wide-field">Up to 15 integer digits and 12 decimal digits. Decimals are spoken digit by digit.</p>',
 'jwt-decoder':'<p class="muted wide-field">Decoded only. Signature, authenticity, expiry and permissions are not verified. Never share private tokens.</p>',
 'regex-tester':'<p class="muted wide-field">JavaScript regular expressions. Up to 200,000 input characters and 10,000 matches. Slow patterns stop after 1.5 seconds.</p>'};
 grid.insertAdjacentHTML('beforeend',markup[slug]||'');
 const input=form.querySelector('#utilityInput');if(slug==='number-to-words'){input.type='text';input.inputMode='decimal';input.placeholder='Example: -123.050';}
 if(input)input.setAttribute('data-clarity-mask','true');
}
export async function runTextTool(slug,input,form){
 const value=id=>form.querySelector('#'+id)?.value,checked=id=>!!form.querySelector('#'+id)?.checked;
 let text,status;
 if(slug==='text-to-slug'){text=slugify(input,{separator:value('slugSeparator'),unicode:checked('slugUnicode')});status='Slug generated.';}
 else if(slug==='number-to-words'){text=numberWords(input,value('wordsLocale'));status='Number converted without rounding decimal digits.';}
 else if(slug==='jwt-decoder'){const result=decodeJwt(input);text=`Header:\n${JSON.stringify(result.header,null,2)}\n\nPayload:\n${JSON.stringify(result.payload,null,2)}\n\n${result.warning}`;status='Decoded locally, not verified.';}
 else{
  const button=form.querySelector('button[type=submit]');button.disabled=true;const controller=new AbortController();const cancel=document.createElement('button');cancel.type='button';cancel.className='button secondary';cancel.textContent='Cancel';cancel.onclick=()=>controller.abort();button.after(cancel);form.querySelector('#toolStatus').textContent='Processing locally...';
  const reset=()=>controller.abort();form.addEventListener('reset',reset);
  try{if(slug==='find-and-replace'){const result=await runTextWorker('replace',[input,value('findText'),value('replaceText'),{caseSensitive:checked('replaceCase'),wholeWord:checked('replaceWhole'),regex:checked('replaceRegex')}],{signal:controller.signal});text=result.output;status=`Replaced ${result.count} match${result.count===1?'':'es'}.`;}
  else{const matches=await runTextWorker('regex',[input,value('regexPattern'),value('regexFlags')],{signal:controller.signal});text=matches.length?matches.map(m=>`${m.index}: ${m.value}`).join('\n'):'No matches found.';status=`${matches.length} matches. Indices are JavaScript UTF-16 positions.`;}}
  finally{button.disabled=false;cancel.remove();form.removeEventListener('reset',reset);}
 }
 return {text,status,download:{content:text,name:`formatnest-${slug}.txt`,type:'text/plain;charset=utf-8'}};
}
