import {splitTokenBudget} from './search-utility-core.mjs';
const base=new URL('./vendor/tokenizer/',import.meta.url).href;
const ranks={cl100k_base:'package/dist/ranks/cl100k_base.js',o200k_base:'package/dist/ranks/o200k_base.js'};
self.onmessage=async ({data:{text,encoding,budget}})=>{
  try{
    if(!Object.hasOwn(ranks,encoding)||typeof text!=='string'||text.length>30000)throw new Error();
    const [{Tiktoken},{default:table}]=await Promise.all([import(base+'lite.mjs'),import(base+ranks[encoding])]);
    const tokenizer=new Tiktoken(table);
    const count=value=>tokenizer.encode(value,[],[]).length;
    self.postMessage({count:count(text),chunks:budget == null ? null : splitTokenBudget(text,budget,count)});
  }catch(error){self.postMessage({error:/^(A paragraph|Enter a positive)/.test(error.message)?error.message:'The tokenizer could not load or count this text. Try again on a current browser.'});}
};
