export function extractText(items,preserveColumns=false){
 const text=items.filter(item=>typeof item.str==='string');
 if(!preserveColumns)return text.map(item=>item.str+(item.hasEOL?'\n':' ')).join('').trim();
 const lines=[];
 for(const item of text){if(!item.str.trim())continue;const x=item.transform?.[4]||0,y=item.transform?.[5]||0;let line=lines.find(row=>Math.abs(row.y-y)<2);if(!line){line={y,items:[]};lines.push(line);}line.items.push({...item,x});}
 return lines.sort((a,b)=>b.y-a.y).map(line=>{let end=0,out='';for(const item of line.items.sort((a,b)=>a.x-b.x)){const charWidth=Math.max(1,(item.width||item.str.length*6)/Math.max(1,item.str.length));const gap=out?Math.max(1,Math.min(80,Math.round((item.x-end)/charWidth))):0;out+=' '.repeat(gap)+item.str;end=item.x+(item.width||item.str.length*charWidth);}return out;}).join('\n');
}
