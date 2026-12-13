export function archiveEntries(files){
 if(!files.length||files.length>100)throw new Error('Choose between 1 and 100 files.');
 if(files.some(f=>f.bytes.length>50*1024*1024)||files.reduce((n,f)=>n+f.bytes.length,0)>100*1024*1024)throw new Error('Limit: 50 MB per file and 100 MB total.');
 const entries=Object.create(null);
 for(const file of files){
  const base=(file.name.split(/[\\/]/).pop()||'file').replace(/[\x00-\x1f]/g,'_');
  let name=base==='.'||base==='..'?'file':['__proto__','constructor','prototype'].includes(base)?'file-'+base:base,index=2;
  while(Object.hasOwn(entries,name))name=`${index++}-${base}`;
  entries[name]=file.bytes;
 }
 return entries;
}
export async function removePdfMetadata(bytes,lib){
 if(bytes.length>20*1024*1024)throw new Error('Choose a PDF no larger than 20 MB.');
 if(!new TextDecoder().decode(bytes.slice(0,1024)).includes('%PDF-'))throw new Error('This file does not have a PDF header.');
 const {PDFDocument,PDFName,PDFRef}=lib;
 const doc=await PDFDocument.load(bytes,{updateMetadata:false});
 if(doc.getPageCount()>200)throw new Error('Limit: 200 pages.');
 const info=doc.context.trailerInfo.Info;
 const metadata=doc.catalog.get(PDFName.of('Metadata'));
 if(info instanceof PDFRef)doc.context.delete(info);
 delete doc.context.trailerInfo.Info;
 doc.catalog.delete(PDFName.of('Metadata'));
 if(metadata instanceof PDFRef)doc.context.delete(metadata);
 return doc.save({useObjectStreams:true});
}
