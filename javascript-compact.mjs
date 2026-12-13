export function compactJavaScript(input,{parse,tokenizer}){
 if(!input.trim())throw new Error('Enter JavaScript source.');
 if(input.length>200000)throw new Error('Use at most 200,000 source characters.');
 const options={ecmaVersion:'latest',sourceType:'module'},before=parse(input,options),tokens=[...tokenizer(input,options)];let result='',end=0;
 for(const token of tokens){const gap=input.slice(end,token.start);if(result&&gap)result+=/[\r\n\u2028\u2029]/.test(gap)?'\n':' ';result+=input.slice(token.start,token.end);end=token.end;}
 const normalized=tree=>JSON.stringify(tree,(key,value)=>['start','end','loc','range','raw'].includes(key)?undefined:typeof value==='bigint'?value.toString()+'n':value);
 if(normalized(before)!==normalized(parse(result,options)))throw new Error('Compaction changed the parsed structure. Original source was preserved.');
 return result;
}
