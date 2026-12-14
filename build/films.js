const $=q=>document.querySelector(q), doc=document.documentElement;
const cinema=$('.cinema'), box=$('#hios-feature-film'), main=$('#full-film'), back=$('#return');
const original=$('#original'), short=original.querySelector('video'), excerpt=$('#excerpt');
const motion=$('#motion'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
let stopped=reduce.matches || !!navigator.connection?.saveData;
let onScreen=false;
function preview(){
  if (!onScreen || stopped || document.hidden || !cinema.hidden || $('dialog[open]')) {
    excerpt.pause(); return;
  }
  if (!excerpt.hasAttribute('src')) excerpt.src='/assets/hero/humanos-preview-from-10.mp4';
  excerpt.muted=true;
  excerpt.play().catch(()=>{});
}
function setMotion(off) {
  stopped=off;
  doc.classList.toggle('motion-off',off);
  motion.innerHTML=off?'<span aria-hidden="true">▶</span> Resume motion':'<span aria-hidden="true">Ⅱ</span> Pause motion';
  motion.setAttribute('aria-pressed',String(off));
  document.dispatchEvent(new Event('motionchange'));
  preview();
}
motion.onclick=()=>setMotion(!stopped);
reduce.onchange=()=>setMotion(reduce.matches||!!navigator.connection?.saveData);
setMotion(stopped);
new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting; preview()}).observe(excerpt);
document.addEventListener('visibilitychange',preview);
const observer=new MutationObserver(preview);
document.querySelectorAll('dialog').forEach(dialog=>observer.observe(dialog,{attributes:true,attributeFilter:['open']}));

function play(video,name){
  const mobile=matchMedia('(max-width:820px), (pointer:coarse)').matches;
  const path='/manus-storage/humanos-'+name+(mobile?'-mobile':'')+'.mp4';
  if (video.getAttribute('src')!==path) video.src=path;
  video.muted=false;
  video.currentTime=0;
  video.play().catch(err=>{
    if(video===main && !cinema.hidden && err.name!=='AbortError') $('.play-fail').hidden=false;
  });
}
let trigger;
for (const btn of document.querySelectorAll('[data-watch]')) btn.onclick=()=>{
  trigger=btn;
  $('.play-fail').hidden=true;
  cinema.hidden=false;
  box.classList.add('filming');
  $('#ascent').inert=true;
  preview();
  play(main,'bigger-picture-film');
  $('#hero').scrollIntoView({block:'start',behavior:'instant'});
  back.focus({preventScroll:true});
};
main.onplaying=()=>$('.play-fail').hidden=true;
function exit(ended=false) {
  if(cinema.hidden) return;
  main.pause();
  cinema.hidden=true;
  $('#ascent').inert=false;
  box.classList.remove('filming');
  preview();
  const target=ended?$('#film-takeaways'):trigger;
  target.focus({preventScroll:true});
  (ended || trigger.classList.contains('hios-replay-film') ? target : $('#hero')).scrollIntoView({behavior:stopped?'instant':'smooth',block:'start'});
}
back.onclick=()=>exit();
main.onended=()=>exit(true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement) exit()});
$('#open-original').onclick=()=>{
  exit();
  original.showModal();
  play(short,'original-perspective-lift');
};
original.onclose=()=>{short.pause();preview()};
window.addEventListener('pagehide',()=>{short.pause();main.pause();excerpt.pause()});
