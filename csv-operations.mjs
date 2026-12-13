import {parseCsv} from './csv-data.mjs';
import {csvText} from './tabular-export.mjs';
export function formatCsv(input) {return csvText(parseCsv(input));}
export async function splitCsv(input,count) {
 if(!Number.isInteger(count)||count<1||count>100000)throw new Error('Rows per file must be an integer from 1 to 100,000.');
 const [header,...rows]=parseCsv(input);if(!rows.length)throw new Error('CSV must contain data records below the header.');
 const {zipSync}=await import('/vendor/zip.mjs'),files={},encoder=new TextEncoder();
 for(let i=0;i<rows.length;i+=count){files[`formatnest-csv-part-${i/count+1}.csv`]=encoder.encode(csvText([header,...rows.slice(i,i+count)]));if(Object.keys(files).length>1000)throw new Error('Use larger parts: at most 1,000 output files are supported.');}
 return {text:`${Object.keys(files).length} CSV files created. Quoted multiline records stay intact.`,download:{content:zipSync(files),name:'formatnest-csv-split.zip',type:'application/zip'}};
}
