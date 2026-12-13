self.onmessage=async({data})=>{
 try{
  const {PDFDocument}=await import('/vendor/pdf-lib.mjs'),output=await PDFDocument.create();let pages=0;
  for(const [index,file] of data.files.entries()){
   if(file.size>50*1024*1024)throw new Error('limit');
   const input=await PDFDocument.load(await file.arrayBuffer());if(input.getPageCount()<1)throw new Error('invalid');pages+=input.getPageCount();if(pages>1000)throw new Error('limit');
   const copied=await output.copyPages(input,input.getPageIndices());copied.forEach(page=>output.addPage(page));self.postMessage({progress:(index+1)/(data.files.length+1)});
  }
  const bytes=await output.save();self.postMessage({bytes,pages},[bytes.buffer]);
 }catch(error){self.postMessage({error:error.message==='limit'?'limit':'invalid'});}
};
