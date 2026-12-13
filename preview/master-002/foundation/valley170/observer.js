// Existing controls stay in the document, including all simulation actions.
export function observer(root,controls){
 const panel=root.querySelector('.live-panel'),nav=root.querySelector('nav');
 const foot=root.querySelector('footer'),info=foot.firstElementChild;
 const menu=document.createElement('details');
 menu.className='lens';
 menu.innerHTML='<summary aria-label="Камера и времена года"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg></summary>';
 controls.removeAttribute('style');
 controls.prepend(nav.querySelector('.season'));
 controls.append(nav.querySelector('a'));menu.append(controls);nav.append(menu);
 if(panel){
   nav.prepend(panel);
   panel.ontoggle=()=>{if(panel.open)menu.open=false};
   menu.ontoggle=()=>{if(menu.open)panel.open=false};
 }
 const select=controls.querySelector('select:not(.season)');
 if(select){
   select.removeAttribute('style');
   select.options[0].text='Сменить вид';
   info.append(select);
 }
 root.querySelector('canvas').addEventListener('pointerdown',()=>{menu.open=false;if(panel)panel.open=false});
 controls.addEventListener('click',e=>{if(e.target.closest('button'))menu.open=false});
 controls.addEventListener('change',()=>menu.open=false);
}
