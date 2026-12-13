export function jsonDiff(left,right){
 if(left.length>250000||right.length>250000)throw new Error('Use up to 250,000 characters per JSON document.');
 let a,b;try{a=JSON.parse(left);}catch{throw new Error('Original JSON is invalid. Check quoting, commas and brackets.');}try{b=JSON.parse(right);}catch{throw new Error('Updated JSON is invalid. Check quoting, commas and brackets.');}
 const changes=[],pointer=key=>String(key).replaceAll('~','~0').replaceAll('/','~1');
 const add=change=>{if(changes.length>=10000)throw new Error('More than 10,000 changes. Compare smaller documents.');changes.push(change);};
 function visit(a,b,path,depth){if(depth>100)throw new Error('JSON nesting exceeds 100 levels.');if(Object.is(a,b))return;
  if(a===null||b===null||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b)){add({path,type:'changed',before:a,after:b});return;}
  for(const key of new Set([...Object.keys(a),...Object.keys(b)])){const next=path+'/'+pointer(key);if(!Object.hasOwn(a,key))add({path:next,type:'added',after:b[key]});else if(!Object.hasOwn(b,key))add({path:next,type:'removed',before:a[key]});else visit(a[key],b[key],next,depth+1);}
 }
 visit(a,b,'',0);return changes;
}
