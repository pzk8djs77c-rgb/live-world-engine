export async function mountValley(read,actions={}){
  const badge=document.getElementById('world-build');if(badge)badge.textContent='v0.21.2-dev · 212';
  document.title='Ивовый Брод · Жизнь деревни · v0.21.2-dev';
  const live=new URLSearchParams(location.search).get('live')!=='0';
  const root=document.createElement('section');
  root.id='valley';root.setAttribute('aria-label','Ивовый Брод');
  root.innerHTML=`<div class="veil"></div><nav><a href="?v=093"><span class="back" aria-hidden="true">‹</span> Колония</a><select class="season" aria-label="Время года"><option value="auto">По календарю</option><option value="spring">Весна</option><option value="summer">Лето</option><option value="autumn">Осень</option><option value="winter">Зима</option></select><span class="day"></span></nav>
    <footer><div><div class="view" aria-live="polite"></div><h1>Ивовый Брод</h1></div><div class="controls">
    <button class="prev" aria-label="Предыдущий ракурс">‹</button><button class="next" aria-label="Следующий ракурс">›</button></div></footer>
    <div role="status" class="notice">Открываем долину…</div>`;
  root.querySelector('a').href=document.querySelector('meta[name="lwe-home"]')?.content||'?v=093';
  if(live){const panel=document.createElement('details');panel.className='live-panel';panel.innerHTML='<summary>Мир</summary><div class="live-stats"></div><div class="live-actions"><button class="live-pause" aria-label="Пауза">Ⅱ</button><button class="live-speed" aria-label="Скорость">×1</button><button class="live-step" aria-label="Следующий день">+ день</button></div><small>Пробный режим · без записи сохранения</small>';root.append(panel);panel.querySelector('.live-pause').onclick=actions.pause;panel.querySelector('.live-speed').onclick=actions.speed;panel.querySelector('.live-step').onclick=actions.step;}
  document.body.append(root);
  try{const {startValley}=await import('./hearth-render-212.js');await startValley(read,live)}
  catch(e){root.dataset.status='fallback';root.querySelector('.notice').textContent='Панорама недоступна. '+('Ошибка: '+String(e?.message??e).slice(0,300)+'. ')+'Кнопка «Колония» откроет базовую версию.';console.error(e)}
}
