const timestamp = /^(?:(\d{2,6}):)?([0-5]\d):([0-5]\d)[,.](\d{3})$/;

export function convertSubtitles(source, format, offsetMs = 0) {
  if (!Number.isSafeInteger(offsetMs) || Math.abs(offsetMs) > 86400000) throw new Error('Use a whole-millisecond offset within 24 hours.');
  if (!['srt','vtt','txt'].includes(format) || source.length > 500000) throw new Error('Choose a supported output and use at most 500,000 characters.');
  const blocks=source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim().split(/\n[ \t]*\n+/);
  const vtt=/^WEBVTT(?:[ \t]|\n|$)/.test(blocks[0]);
  if(vtt) blocks.shift();
  let skipped=0;
  const millis=value=>{
    const match=timestamp.exec(value);
    return match ? ((Number(match[1]||0)*60+Number(match[2]))*60+Number(match[3]))*1000+Number(match[4]) : NaN;
  };
  const stamp=ms=>{
    const pad=(n,width=2)=>String(n).padStart(width,'0');
    return `${pad(Math.floor(ms/3600000))}:${pad(Math.floor(ms/60000)%60)}:${pad(Math.floor(ms/1000)%60)}${format==='srt'?',':'.'}${pad(ms%1000,3)}`;
  };
  const cues=[];
  for(const block of blocks){
    if(vtt && /^(?:NOTE(?:\s|$)|STYLE(?:\n|$)|REGION(?:\n|$))/.test(block)){skipped++;continue;}
    const lines=block.split('\n');
    if(!lines[0].includes('-->')) lines.shift();
    const timing=/^(\S+)\s+-->\s+(\S+)(?:\s+(.+))?$/.exec(lines.shift()?.trim()||'');
    const start=millis(timing?.[1]||''), end=millis(timing?.[2]||'');
    if(!(end>start) || !lines.some(line=>line.trim())) throw new Error(`Invalid timing or missing text near cue ${cues.length+1}.`);
    if(timing[3]) skipped++;
    if (format !== 'txt' && start + offsetMs < 0) throw new Error(`The offset puts cue ${cues.length + 1} before zero. Use a smaller negative offset.`);
    cues.push({start:start + offsetMs,end:end + offsetMs,text:lines.join('\n')});
  }
  if(!cues.length)throw new Error('No subtitle cues found.');
  const body=cues.map(({start,end,text},i)=>format==='txt'?text:`${format==='srt'?`${i+1}\n`:''}${stamp(start)} --> ${stamp(end)}\n${text}`).join('\n\n');
  return {text:(format==='vtt'?'WEBVTT\n\n':'')+body+'\n',count:cues.length,skipped};
}
