export function countText(input){
 if(typeof input!=='string'||input.length>200000)throw new RangeError('Text exceeds the supported limit.');
 return {words:input.trim()?input.trim().split(/\s+/).length:0,characters:input.length,withoutSpaces:input.replace(/\s/g,'').length};
}
