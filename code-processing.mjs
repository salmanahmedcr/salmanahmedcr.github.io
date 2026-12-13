export async function processCode(kind,source,load=path=>import(path)) {
 if(!source.trim())throw new Error('Enter source code first.');
 if(source.length>200000)throw new Error('Use at most 200,000 characters.');
 if(kind==='html-minifier'){const {minify}=await load('/vendor/formatters/html-minifier.mjs');return minify(source,{removeAttributeQuotes:true,collapseWhitespace:false,removeComments:false,minifyCSS:false,minifyJS:false,caseSensitive:true,keepClosingSlash:true});}
 if(kind==='css-minifier'){const {minify}=await load('/vendor/formatters/csso.mjs');return minify(source,{restructure:false}).css;}
 const parser=kind==='html-formatter'?'html':kind==='css-formatter'?'css':kind==='javascript-formatter'?'babel':null;
 if(!parser)throw new Error('Unsupported code operation.');
 const prettier=await load('/vendor/formatters/standalone.mjs');
 const names=parser==='html'?['html']:parser==='css'?['postcss']:['babel','estree'];
 const plugins=[];for(const name of names)plugins.push(await load('/vendor/formatters/'+name+'.mjs'));
 return prettier.format(source,{parser,plugins,htmlWhitespaceSensitivity:'strict',embeddedLanguageFormatting:'off',printWidth:90});
}
