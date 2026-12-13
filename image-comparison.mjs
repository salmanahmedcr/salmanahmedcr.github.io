export function mountComparison(container,original,output) {
  const urls=[URL.createObjectURL(original),URL.createObjectURL(output)];
  container.classList.add('image-comparison');
  container.innerHTML=`<div class="comparison-file-details" aria-label="Compared image details"></div><div class="comparison-stage"><img src="${urls[0]}" alt="First image"><div class="comparison-overlay"><img src="${urls[1]}" alt="Second image"></div></div><div class="comparison-controls"><label>View<select aria-label="Comparison view"><option value="overlay">Overlay slider</option><option value="side-by-side">Side by side</option></select></label><label class="comparison-divider-control">Before / after<input type="range" min="0" max="100" value="50" aria-label="Before and after divider"></label><label>Zoom<input type="range" min="1" max="4" value="1" step="0.1" aria-label="Synchronized preview zoom"></label></div>`;
  const details=container.querySelector('.comparison-file-details');
  [original,output].forEach((file,index)=>{
    const item=document.createElement('div'),name=document.createElement('strong'),meta=document.createElement('span'),preview=container.querySelectorAll('.comparison-stage img')[index];
    item.className='comparison-file-detail';name.textContent=file.name||`Image ${index+1}`;meta.textContent=`${(file.size/1024).toFixed(1)} KB · Loading dimensions`;
    item.append(name,meta);details.append(item);
    const update=()=>{meta.textContent=`${preview.naturalWidth} × ${preview.naturalHeight} px · ${(file.size/1024).toFixed(1)} KB`;};
    if(preview.complete&&preview.naturalWidth)update();else preview.addEventListener('load',update,{once:true});
  });
  const sliders=container.querySelectorAll('input[type="range"]'),view=container.querySelector('select[aria-label="Comparison view"]'),stage=container.querySelector('.comparison-stage'),divider=document.createElement('span');divider.className='comparison-divider';divider.setAttribute('aria-hidden','true');stage.append(divider);
  const update=()=>{container.querySelector('.comparison-overlay').style.clipPath=`inset(0 0 0 ${sliders[0].value}%)`;divider.style.left=sliders[0].value+'%';};
  sliders[0].addEventListener('input',update);
  view.addEventListener('change',()=>{const sideBySide=view.value==='side-by-side';container.classList.toggle('comparison-side-by-side',sideBySide);container.querySelector('.comparison-divider-control').hidden=sideBySide;});
  const move=event=>{const rect=stage.getBoundingClientRect();sliders[0].value=Math.max(0,Math.min(100,(event.clientX-rect.left)/rect.width*100));update();};
  stage.addEventListener('pointerdown',event=>{stage.setPointerCapture(event.pointerId);move(event);});stage.addEventListener('pointermove',event=>{if(stage.hasPointerCapture(event.pointerId))move(event);});
  sliders[1].addEventListener('input',()=>container.querySelectorAll('img').forEach(img=>img.style.transform=`scale(${sliders[1].value})`));
  return ()=>urls.forEach(url=>URL.revokeObjectURL(url));
}
