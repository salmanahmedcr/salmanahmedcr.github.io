(() => {
  const slug = location.pathname.split("/").pop().replace(/\.html$/, "");
  fetch('/tool-bundles/routes.json').then(response=>{if(!response.ok)throw new Error('Tool index unavailable.');return response.json();}).then(routes=>{
    const category=routes[slug];if(!category)throw new Error('Tool route unavailable.');
    return import(`/tool-bundles/${category}.js`);
  }).catch(()=>{
    const script=document.createElement('script');script.src='/tool-page.min.js';script.defer=true;script.onload=()=>{for(const control of document.querySelectorAll('[data-runtime-pending]')){control.disabled=false;control.removeAttribute('data-runtime-pending');}};document.head.append(script);
  });
})();
