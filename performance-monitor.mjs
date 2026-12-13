import {onCLS,onINP,onLCP} from '/vendor/web-vitals.mjs';
export function monitorVitals(report) {
  const emit=({name,value,rating,id,navigationType})=>report('web_vital',{
    metric:name,value:Math.round(value*1000)/1000,rating,metric_id:id,
    navigation_type:navigationType,page_path:location.pathname,
    device_class:innerWidth<768?'mobile':'desktop'
  });
  onCLS(emit);onINP(emit);onLCP(emit);
}
