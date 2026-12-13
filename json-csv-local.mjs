import {formatJsonText} from './json-text.mjs';
import {rowsFromRecords} from './csv-data.mjs';
import {csvText} from './tabular-export.mjs';
export function jsonToCsvLocal(text){
 const parsed=JSON.parse(formatJsonText(text,0));
 const records=Array.isArray(parsed)?parsed:[parsed];
 // Bound the union before allocating a potentially enormous rectangular table.
 const keys=new Set();for(const row of records){if(!row||typeof row!=='object'||Array.isArray(row))throw new Error('Invalid records');for(const key of Object.keys(row)){keys.add(key);if(keys.size>256)throw new RangeError('Column limit');}}
 if(records.length>10000||records.length*keys.size>100000)throw new RangeError('Table limit');
 return csvText(rowsFromRecords(parsed));
}
