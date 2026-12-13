export function formatJsonText(text,indent=2){
 if(typeof text!=='string'||text.length>200000||![0,2].includes(indent))throw new RangeError('Unsupported JSON input.');
 const value=JSON.parse(text,(key,value)=>{if(typeof value==='number'&&!Number.isFinite(value))throw new RangeError('Numeric range exceeded.');return value;});
 return JSON.stringify(value,null,indent);
}
