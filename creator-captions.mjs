export function captionExport(chunks, duration, format) {
  if (!['txt','srt','vtt'].includes(format) || !Number.isFinite(duration) || duration <= 0) throw new Error('Invalid export settings.');
  const stamp = seconds => {
    const ms = Math.round(seconds * 1000);
    const pad = (value, length = 2) => String(value).padStart(length, '0');
    return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)}${format === 'srt' ? ',' : '.'}${pad(ms % 1000, 3)}`;
  };
  const cues = chunks.flatMap(({text,timestamp}) => {
    const line = String(text ?? '').trim().replace(/\s+/g, ' ');
    const [start,end] = timestamp || [];
    if (!line || !Number.isFinite(start)) return [];
    const from = Math.max(0,start), to = Math.min(duration, Number.isFinite(end) ? end : duration);
    if (Math.round(to * 1000) <= Math.round(from * 1000)) return [];
    return [{line,from,to}];
  }).sort((a,b) => a.from-b.from);
  if (format === 'txt') return cues.map(cue => cue.line).join('\n') + '\n';
  const blocks = cues.map(({line,from,to}, index) => {
    const text = line.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    return `${format === 'srt' ? `${index+1}\n` : ''}${stamp(from)} --> ${stamp(to)}\n${text}`;
  });
  return (format === 'vtt' ? 'WEBVTT\n\n' : '') + blocks.join('\n\n') + '\n';
}
