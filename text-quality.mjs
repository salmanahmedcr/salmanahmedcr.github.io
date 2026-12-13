export function slugify(text,{separator='-',unicode=false}={}){
 if(!text.trim())throw new Error('Enter a title or phrase.');
 if(!['-','_'].includes(separator))throw new Error('Choose a supported separator.');
 let normalized=text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
 if(!unicode)normalized=normalized.replace(/[đıœæß]/g,char=>({'đ':'d','ı':'i','œ':'oe','æ':'ae','ß':'ss'}[char]));
 const result=normalized.replace(unicode?/[^\p{L}\p{N}]+/gu:/[^a-z0-9]+/g,separator).replace(new RegExp(`^${separator}+|${separator}+$`,'g'),'');
 if(!result)throw new Error('No supported characters remain. Enable Unicode for non-Latin text.');
 return result;
}
const small=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function group(n,british){let s='';if(n>=100){s=small[Math.floor(n/100)]+' hundred';n%=100;if(n)s+=british?' and ':' ';}return s+(n<20?(n?small[n]:''):tens[Math.floor(n/10)]+(n%10?'-'+small[n%10]:''));}
export function numberWords(input,locale='en-US'){
 if(!['en-US','en-GB','en-CA','en-AU'].includes(locale))throw new Error('Choose a supported English locale.');
 const value=String(input).trim();if(!/^-?\d{1,15}(?:\.\d{1,12})?$/.test(value))throw new Error('Use up to 15 integer digits and 12 decimal digits, without commas or exponent notation.');
 const [integer,decimal]=value.replace(/^-/,'').split('.'),scales=['','thousand','million','billion','trillion'],parts=[];let n=BigInt(integer),i=0;
 while(n){const chunk=Number(n%1000n);if(chunk)parts.unshift(group(chunk,locale!=='en-US')+(scales[i]?' '+scales[i]:''));n/=1000n;i++;}
 const nonzero=BigInt(integer)!==0n||!!decimal?.match(/[1-9]/);
 return (value.startsWith('-')&&nonzero?'minus ':'')+(parts.join(' ')||'zero')+(decimal?' point '+[...decimal].map(d=>small[Number(d)]).join(' '):'');
}
export function decodeJwt(token){
 const parts=token.trim().split('.');if(parts.length!==3||!parts[0]||!parts[1])throw new Error('Use a three-part JWT. Encrypted five-part JWE tokens are not supported.');
 const decode=part=>{if(!/^[\w-]+$/.test(part))throw new Error('JWT contains invalid Base64URL characters.');try{const binary=atob(part.replaceAll('-','+').replaceAll('_','/').padEnd(Math.ceil(part.length/4)*4,'='));const text=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(binary,c=>c.charCodeAt(0)));const value=JSON.parse(text);if(!value||Array.isArray(value)||typeof value!=='object')throw new Error();return value;}catch{throw new Error('JWT header or payload is not a UTF-8 JSON object.');}};
 return {header:decode(parts[0]),payload:decode(parts[1]),warning:'Decoded only. Signature, authenticity, expiry and permissions are not verified.'};
}
export function replaceText(text,find,replacement,{caseSensitive=false,wholeWord=false,regex=false,flags=''}={}){
 if(!find)throw new Error('Enter a search term or pattern.');
 if(text.length>200000||find.length>2000)throw new Error('Use at most 200,000 text characters and a 2,000-character pattern.');
 let pattern=regex?find:find.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 if(wholeWord)pattern=`(?<![\\p{L}\\p{N}_])(?:${pattern})(?![\\p{L}\\p{N}_])`;
 if(flags&&!/^[imsu]*$/.test(flags))throw new Error('Supported additional flags: i, m, s, u.');
 const allFlags=[...new Set(('gu'+(caseSensitive?'':'i')+flags).split(''))].join('');
 let count=0;const output=text.replace(new RegExp(pattern,allFlags),()=>{count++;return replacement;});
 return {output,count};
}
export function regexMatches(text,pattern,flags='g'){
 if(!pattern)throw new Error('Enter a regular-expression pattern.');
 if(text.length>200000||pattern.length>2000)throw new Error('Use at most 200,000 text characters and a 2,000-character pattern.');
 if(!/^[dgimsuvy]*$/.test(flags)||new Set(flags).size!==flags.length)throw new Error('Use valid, non-repeated JavaScript regex flags.');
 const regex=new RegExp(pattern,flags.includes('g')?flags:flags+'g'),matches=[];
 for(const match of text.matchAll(regex)){if(matches.length===10000)throw new Error('More than 10,000 matches. Narrow the pattern or input.');matches.push({index:match.index,value:match[0]});}
 return matches;
}
