import {interfaceIcon} from './vendor/workspace-icons.mjs';
export function setupAppearance(){
 const picker=document.querySelector('.theme-picker');
 if(picker){
  const sync=()=>{const preference=document.documentElement.dataset.themePreference||'system';for(const button of picker.querySelectorAll('[data-theme-value]'))button.setAttribute('aria-pressed',String(button.dataset.themeValue===preference));picker.querySelector('summary').replaceChildren(interfaceIcon(document.documentElement.dataset.theme==='dark'?'moon':'sun'));};
  for(const button of picker.querySelectorAll('[data-theme-value]'))button.addEventListener('click',()=>{window.formatnestSetTheme?.(button.dataset.themeValue);picker.open=false;picker.querySelector('summary').focus();});
  addEventListener('formatnest:theme',sync);
  addEventListener('storage',event=>{if(event.key==='formatnest_theme')window.formatnestSetTheme?.(event.newValue||'system');});
  sync();
 }
 const menus=[...document.querySelectorAll('.theme-picker,.topbar .language-switcher')];
 for(const menu of menus){menu.addEventListener('toggle',()=>{if(menu.open)for(const other of menus)if(other!==menu)other.open=false;});menu.addEventListener('keydown',event=>{if(event.key==='Escape'){menu.open=false;menu.querySelector('summary').focus();}});}
 document.addEventListener('click',event=>{for(const menu of menus)if(!menu.contains(event.target))menu.open=false;});
}
