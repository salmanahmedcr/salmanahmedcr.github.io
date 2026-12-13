export async function mountAdSense(container,cmpAllowsAds){
 // The callback must come from an owner-configured certified CMP, not the
 // optional-analytics preference UI. No ads are requested without it.
 if(typeof cmpAllowsAds!=='function'||await cmpAllowsAds()!==true)return false;
 const response=await fetch('/public-config.json');if(!response.ok)return false;const {adsense}=await response.json();
 if(!adsense?.enabled||!/^ca-pub-\d{16}$/.test(adsense.publisherId)||!/^\d+$/.test(adsense.slotId))return false;
 const ins=document.createElement('ins');ins.className='adsbygoogle';ins.style.display='block';ins.dataset.adClient=adsense.publisherId;ins.dataset.adSlot=adsense.slotId;ins.dataset.adFormat='auto';ins.dataset.fullWidthResponsive='true';container.setAttribute('aria-label','Advertisement');container.replaceChildren(ins);
 if(!document.querySelector('[data-formatnest-adsense]')){const script=document.createElement('script');script.async=true;script.crossOrigin='anonymous';script.dataset.formatnestAdsense='';script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+adsense.publisherId;document.head.append(script);}
 (window.adsbygoogle=window.adsbygoogle||[]).push({});return true;
}
