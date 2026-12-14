const $ = q => document.querySelector(q);
const all = q => [...document.querySelectorAll(q)];
const root = document.documentElement;
const theme = $('.lighting');
function display(value) {
  const light = value === 'light';
  root.dataset.theme = light ? 'light' : 'dark';
  theme.title = 'Switch to ' + (light ? 'dark' : 'light') + ' viewing mode';
  theme.setAttribute('aria-label',theme.title);
  $('meta[name="theme-color"]').content = light ? '#ffffff' : '#031535';
}
display(root.dataset.theme);
theme.onclick = () => {
  display(root.dataset.theme === 'light' ? 'dark' : 'light');
  try { localStorage.setItem('myhumanos:theme',root.dataset.theme) } catch {}
};
window.addEventListener('storage',e => { if (e.key==='myhumanos:theme') display(e.newValue) });
window.addEventListener('pageshow',e => {
  if (e.persisted) try {display(localStorage.getItem('myhumanos:theme'))} catch {}
});

const menu=$('#site-nav'), mobile=$('.hamburger'), arrow=$('.nav-arrow'), list=$('#all-lessons');
function lessons(on) {
  arrow.setAttribute('aria-expanded',String(on));
  list.hidden=!on;
}
function toggle(on) {
  mobile.setAttribute('aria-expanded',String(on));
  menu.classList.toggle('is-open',on);
  if (!on) lessons(false);
}
arrow.onclick=()=>lessons(list.hidden);
mobile.onclick=()=>toggle(!menu.classList.contains('is-open'));
document.addEventListener('click',e=>{
  if (e.target.closest('a') || !e.target.closest('#site-nav,.hamburger')) toggle(false);
  else if (!e.target.closest('.module-links')) lessons(false);
});
document.addEventListener('focusin',e=>{
  if (!e.target.closest('#site-nav,.hamburger')) toggle(false);
  if (!e.target.closest('.module-links')) lessons(false);
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape') return;
  if(!list.hidden) {lessons(false);arrow.focus()}
  else if(menu.classList.contains('is-open')) {toggle(false);mobile.focus()}
});
matchMedia('(max-width: 1160px)').addEventListener('change',()=>toggle(false));
for (const a of all('.lesson .sticky a')) {
  if(a.pathname.replace(/\/$/,'')===location.pathname.replace(/\/$/,'')) {
    a.setAttribute('aria-current','page');
    for(let p=a.parentElement;p && !p.matches('.lesson');p=p.parentElement)
      if(p.scrollWidth>p.clientWidth) p.scrollLeft=a.getBoundingClientRect().left-p.getBoundingClientRect().left-16;
  }
}
$('[data-dbr-back-top]').onclick=e=>{
  e.preventDefault();
  $('.identity').focus({preventScroll:true});
  window.scrollTo({top:0,behavior:root.classList.contains('motion-off')?'instant':'auto'});
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
};
for(const dialog of all('dialog')) {
  dialog.querySelector('[data-dismiss]').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if (e.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
  });
}

if ($('#hiosPortal')) {
  const portal=$('#hiosPortal'), reader=$('.hios-portal-content'), select=$('.study-pick select');
  const panels=all('.hios-acc-header'), expand=$('#expand'), float=$('[data-study="current"]');
  const expanded=btn=>btn.getAttribute('aria-expanded')==='true';
  function set(btn,on){
    btn.setAttribute('aria-expanded',String(on));
    document.getElementById(btn.getAttribute('aria-controls')).hidden=!on;
    btn.closest('.hios-acc-card').classList.toggle('open',on);
    btn.querySelector('.hios-acc-chevron').classList.toggle('open',on);
  }
  function update() {
    const on=panels.every(expanded);
    expand.setAttribute('aria-expanded',String(on));
    expand.textContent=on?'Collapse All':'Expand All';
  }
  for(const btn of panels) btn.onclick=()=>{ set(btn,!expanded(btn)); update() };
  expand.onclick=()=>{
    const open=!expanded(expand);
    panels.forEach(btn=>set(btn,open)); update();
  };
  function read(id) {
    const article=$('#hios-acc-'+id);
    select.value=id;
    for (const btn of all('[data-read]')) {
      const current=btn.dataset.read===id;
      btn.classList.toggle('active',current);
      btn.setAttribute('aria-pressed',String(current));
    }
    const title=document.createElement('h3');
    title.className='study-title';
    title.textContent=article.querySelector('.hios-acc-title').textContent;
    reader.replaceChildren(article.querySelector('.hios-acc-index').cloneNode(true),title,
      article.querySelector('.hios-acc-tagline-full').cloneNode(true),article.querySelector('.prose-chapter').cloneNode(true));
    reader.scrollTop=0;
  }
  select.onchange=()=>read(select.value);
  for(const btn of all('[data-read]')) btn.onclick=()=>read(btn.dataset.read);
  for(const btn of all('[data-study]')) btn.onclick=()=>{
    read(btn===float ? select.value : btn.dataset.study);
    portal.showModal();
    $('.hios-nav-item.active').scrollIntoView({block:'nearest',behavior:'instant'});
  };
  // Keep the shortcut clear of the level rail even when the viewport changes mid-climb.
  const rail=$('.resource-line');
  const positionStudy=()=>{float.hidden=rail.getBoundingClientRect().bottom>$('.summit-nav').offsetHeight};
  positionStudy();
  window.addEventListener('scroll',positionStudy,{passive:true});
  window.addEventListener('resize',positionStudy);
  new ResizeObserver(positionStudy).observe($('#hero'));
}
