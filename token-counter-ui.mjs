const section=document.createElement('section');
section.className='section tool-guide-section';section.id='ai-token-counter';
section.classList.add('google-anno-skip');
section.innerHTML=`<h2>AI Token Counter</h2><p>Count pasted text with an exact encoding. This excludes chat wrapper tokens, tool definitions and response tokens. Tokenizer files load on first use; your text stays in this browser.</p><form class="exact-tool-card"><label>Encoding<select name="encoding"><option value="o200k_base">o200k_base</option><option value="cl100k_base">cl100k_base</option></select></label><label>Text<textarea name="source" rows="6" maxlength="30000" required></textarea></label><button class="button primary">Count tokens</button><output role="status"></output></form>`;
document.querySelector('main').append(section);
const form=section.querySelector('form'), status=form.querySelector('output');
let worker, deadline;
let inputSnapshot='';
const snapshot=()=>JSON.stringify([form.elements.source.value,form.elements.encoding.value,form.elements.budget.value]);
const options=document.createElement('div');
options.innerHTML='<label>Tokens per chunk (optional)<input type="number" name="budget" min="1" max="30000" step="1"></label>';
const resetButton=document.createElement('button');
Object.assign(resetButton,{type:'reset',textContent:'Reset',className:'button secondary'});
form.append(resetButton);
form.querySelector('button').before(options);
const chunks=document.createElement('ol');
section.append(chunks);
function reset(){worker?.terminate();worker=undefined;clearTimeout(deadline);status.textContent='';chunks.replaceChildren();}
form.oninput=()=>{const next=snapshot();if(next!==inputSnapshot){inputSnapshot=next;reset();}};
form.onreset=reset;
addEventListener('pagehide',reset);
form.onsubmit=event=>{
  event.preventDefault();reset();inputSnapshot=snapshot();
  const {source,encoding}=form.elements;
  const preset=encoding.value;
  status.textContent='Loading tokenizer and counting locally...';
  try{
    const current=new Worker(new URL('./token-counter-worker.mjs',import.meta.url),{type:'module'});
    worker=current;
    const finish=message=>{if(current!==worker)return;reset();status.textContent=message;};
    deadline=setTimeout(()=>finish('Token counting timed out.'),30000);
    current.onmessage=({data})=>{
      if(current!==worker)return;
      finish(data.error||`${data.count} tokens (${preset}).${data.chunks?` ${data.chunks.length} chunks.`:''}`);
      for(const [index,chunk] of (data.chunks||[]).entries()){
        const item=document.createElement('li'), label=document.createElement('label'), value=document.createElement('textarea');
        label.textContent=`Chunk ${index+1}`;
        Object.assign(value,{value:chunk,readOnly:true,rows:4});
        label.append(value);item.append(label);chunks.append(item);
      }
    };
    current.onerror=()=>finish('The tokenizer worker could not start.');
    current.postMessage({text:source.value,encoding:preset,budget:form.elements.budget.valueAsNumber||null});
  }catch{status.textContent='Local token counting is not available in this browser.';}
};
