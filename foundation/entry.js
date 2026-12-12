export async function mountValley(read){
  const root=document.createElement('section');
  root.id='valley';root.setAttribute('aria-label','Ивовый Брод');
  root.innerHTML=`<div class="veil"></div><nav><a href="?v=093"><span class="back" aria-hidden="true">‹</span> Колония</a><span class="day"></span></nav>
    <footer><div><div class="view" aria-live="polite"></div><h1>Ивовый Брод</h1></div><div class="controls">
    <button class="prev" aria-label="Предыдущий ракурс">‹</button><button class="next" aria-label="Следующий ракурс">›</button></div></footer>
    <div role="status" class="notice">Открываем долину…</div>`;
  root.querySelector('a').href=document.querySelector('meta[name="lwe-home"]')?.content||'?v=093';
  document.body.append(root);
  try{const {startValley}=await import('./valley.js');await startValley(read)}
  catch(e){root.dataset.status='fallback';root.querySelector('.notice').textContent='Панорама недоступна. Кнопка «Колония» откроет базовую версию.';console.error(e)}
}
