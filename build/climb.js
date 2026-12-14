// Trail coordinates live in a single SVG design space, independent of screen DPI.
const $=q=>document.querySelector(q);
const climb=$('#ascent'), world=$('.world'), hiker=$('.climber'), path=$('#track');
const start=$('#start'), copy=$('.brief'), ink=$('#travelled');
const choices=[...climb.querySelectorAll('[data-level]')];
const stops=JSON.parse($('#levels').textContent);
const markers=[...world.querySelectorAll('.pin')];
const length=path.getTotalLength();
const last=stops.length-1;
const count=640;
const points=Array.from({length:count+1},(_,i)=>path.getPointAtLength(i*length/count));
const clamp=(v,max=1)=>Math.max(0,Math.min(max,v));
function closest({x,y}){
  let min=Infinity, at=0;
  points.forEach((p,i)=>{
    const d=(x-p.x)**2+(y-p.y)**2;
    if(d<min){min=d;at=i}
  });
  return at/count;
}
stops.forEach(s=>s.t=closest(s));
function nearest(t){
  return stops.reduce((i,s,j)=>Math.abs(s.t-t)<Math.abs(stops[i].t-t)?j:i,0);
}
const reduced=()=>document.documentElement.classList.contains('motion-off');
let active=0,t=0,moving=null,held=null,rig,loading,stride=0;
let tiltX=0,tiltY=0,offsetX=0,offsetY=0,frame=0,previous=0;
let visible=true,auto=false,timer,pausedAt=null;
const feet=s=>s.height.toLocaleString('en-US')+' ft';
function prepare(){
  if(reduced()||loading) return;
  loading=import('./mountaineer.js?v=87c1ef0452').then(m=>{rig=m.createWalker(hiker)}).catch(()=>{});
}
function label(){
  const [word,arrow]=start.children;
  const instructions=auto ? ['Pause climb','Ⅱ'] : !climb.hasAttribute('data-show') ? ['Start the climb','↑'] :
    pausedAt!==null ? ['Resume climb','↑'] : active===last ? ['Start over','↺'] : ['Next level','↑'];
  word.textContent=instructions[0];
  arrow.textContent=instructions[1];
}
function describe(i) {
  active=i;
  climb.dataset.show=String(i);
  const s=stops[i];
  copy.hidden=false;
  copy.querySelector('.altitude').textContent=`${s.role} · ${s.lens} · ${feet(s)}`;
  copy.querySelector('h2').textContent=s.question;
  copy.querySelector('p').textContent=s.insight;
  choices.forEach(a=>a.setAttribute('aria-pressed',String(+a.dataset.level===i)));
  hiker.setAttribute('aria-valuenow',String(i+1));
  hiker.setAttribute('aria-valuetext',`Level ${i+1}, ${s.role}, ${feet(s)}`);
  label();
}
// The chosen destination may be ahead of the walker. Reveal artwork at the
// actual trail position, including on the way back down or after a drag.
function showMilestones(position, walking) {
  const started=climb.hasAttribute('data-show');
  markers.forEach((pin,i)=>{
    const distance=position-stops[i].t;
    const badge=!started ? '' :
      !walking && Math.abs(distance)<.0001 ? 'here' :
      distance>0 ? 'passed' : '';
    if(badge) {
      if(pin.dataset.badge!==badge) pin.dataset.badge=badge;
    } else if(pin.hasAttribute('data-badge')) pin.removeAttribute('data-badge');
  });
}
function camera(){
  const depth=reduced()?0:t*.065;
  world.style.transform=`translate3d(${offsetX*.3}%,${offsetY*.32}%,0) rotateX(${-offsetY*.49}deg) rotateY(${offsetX*.55}deg) scale(${1.015+depth})`;
  hiker.style.setProperty('--lean',offsetX*5+'deg');
}
function pose(next,walk) {
  const point=path.getPointAtLength(next*length);
  const first=clamp(stops.findLastIndex(v=>v.t<=next),last-1);
  const a=stops[first],b=stops[first+1], k=(next-a.t)/(b.t-a.t);
  const size=a.size+(b.size-a.size)*k;
  const delta=next-t;
  t=next;
  hiker.style.left=point.x/17.74+'%';
  hiker.style.top=point.y/8.87+'%';
  hiker.style.width=size/17.74+'%';
  ink.style.strokeDashoffset=1-t;
  showMilestones(t,walk);
  if(rig && walk && !reduced()){
    const direction=moving?Math.sign(moving.to-moving.from):Math.sign(delta)||1;
    const dx=points[Math.min(count,Math.round(t*count)+8)].x-points[Math.max(0,Math.round(t*count)-8)].x;
    stride+=Math.abs(delta)*length*2*Math.PI/(size*.74);
    rig.draw(stride,direction*Math.max(-1,Math.min(1,dx/14)),direction);
    hiker.classList.add('walking');
  } else hiker.classList.remove('walking');
  camera();
}
function request() {
  if(!frame && visible && !document.hidden && !climb.inert && !$('dialog[open]')) frame=requestAnimationFrame(tick);
}
function tick(now){
  frame=0;
  const dt=Math.min(50,now-previous);
  previous=now;
  offsetX+=(tiltX-offsetX)*(1-Math.exp(-dt/155));
  offsetY+=(tiltY-offsetY)*(1-Math.exp(-dt/155));
  if(moving){
    // Use real elapsed time so a lower frame rate cannot slow down the climb.
    const u=clamp((now-moving.began)/moving.duration);
    const p=.5-.5*Math.cos(u*Math.PI);
    const newT=u===1?moving.to:moving.from+(moving.to-moving.from)*p;
    if(auto && u===1) describe(nearest(moving.to));
    pose(newT,u<1);
    if(u===1){
      moving=null;
      if(auto) queueNext();
    }
  } else camera();
  if(moving || Math.abs(offsetX-tiltX)+Math.abs(offsetY-tiltY)>.003)request();
}
function stopAuto(){
  clearTimeout(timer);
  auto=false;
  label();
}
function go(i,guided=false){
  i=clamp(i,last);
  if(!guided){pausedAt=null;stopAuto()}
  if(!guided || !climb.hasAttribute('data-show'))describe(i);
  const target=stops[i].t, gap=Math.abs(target-t);
  if(gap<.002 || reduced() || !visible || document.hidden){
    moving=null;pose(target,false);
    if(auto) {
      if(active!==i)describe(i);
      queueNext();
    }
    return;
  }
  prepare();
  moving={from:t,to:target,began:performance.now(),duration:Math.min(5000,620+gap*(guided?5400:4000))};
  request();
}
function queueNext() {
  clearTimeout(timer);
  if(active===last || !auto) {stopAuto();return}
  timer=setTimeout(()=>{ if(auto)go(active+1,true) },active===0?3000:4600);
}
start.onclick=()=>{
  if(auto){
    pausedAt=moving ? nearest(moving.to) : active;
    stopAuto();
    moving=null;
    pose(t,false);
    return;
  }
  if(pausedAt!==null && !reduced()){
    const destination=pausedAt;
    pausedAt=null;auto=true;
    label();go(destination,true);
  } else if(!climb.hasAttribute('data-show')){
    auto=!reduced();
    prepare();
    go(0,true);
  } else if(active===last) {
    go(0);
    climb.removeAttribute('data-show');
    copy.hidden=true;
    showMilestones(t,false);
    label();
  } else go(active+1);
};
function keys(e){
  const value={ArrowUp:active+1,ArrowRight:active+1,ArrowDown:active-1,ArrowLeft:active-1,Home:0,End:last}[e.key];
  if(value===undefined)return;
  e.preventDefault();
  go(value);
  if(e.currentTarget!==hiker){
    const kind=e.currentTarget.classList.contains('pin')?'.pin':'.stage-link';
    $(kind+'[data-level="'+active+'"]').focus({preventScroll:true});
  }
}
for(const a of choices){
  a.onclick=()=>{
    go(+a.dataset.level);
    const nav=$('.summit-nav').offsetHeight;
    const fits=climb.offsetHeight+nav<=innerHeight+20;
    const context=fits?climb:copy;
    if(context.getBoundingClientRect().top<nav-8) {
      context.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
    }
  };
  a.onkeydown=keys;
}
hiker.onkeydown=keys;
hiker.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0)return;
  prepare();stopAuto();moving=null;
  const rect=hiker.getBoundingClientRect();
  held={id:e.pointerId,x:e.clientX,y:e.clientY,dx:rect.left+rect.width*.5-e.clientX,dy:rect.top+rect.height*.96-e.clientY,drag:false};
  hiker.setPointerCapture(e.pointerId);
};
hiker.onpointermove=e=>{
  if(e.pointerId!==held?.id)return;
  if(!held.drag && Math.hypot(e.clientX-held.x,e.clientY-held.y)<4)return;
  held.drag=true;
  const rect=world.getBoundingClientRect();
  const p=closest({x:(e.clientX+held.dx-rect.left)*1774/rect.width,y:(e.clientY+held.dy-rect.top)*887/rect.height});
  if(Math.abs(p-t)>.0005)pose(p,true);
  hiker.setAttribute('aria-valuenow',String(nearest(p)+1));
  hiker.setAttribute('aria-valuetext',stops[nearest(p)].role);
};
hiker.onpointerup=hiker.onpointercancel=hiker.onlostpointercapture=e=>{
  if(e.pointerId!==held?.id)return;
  const i=held.drag?nearest(t):active;
  held=null;go(i);
};
climb.addEventListener('pointerover',e=>{
  if(e.target.closest('button,.climber')) prepare();
},{passive:true});
climb.onpointermove=e=>{
  if(held || e.pointerType!=='mouse'||reduced())return;
  const r=climb.getBoundingClientRect();
  tiltX=2*(e.clientX-r.left)/r.width-1;
  tiltY=2*(e.clientY-r.top)/r.height-1;
  request();
};
climb.onpointerleave=()=>{tiltX=tiltY=0;request()};
document.addEventListener('motionchange',()=>{
  if(reduced()){
    pausedAt=null;stopAuto();moving=null;
    tiltX=tiltY=offsetX=offsetY=0;
    pose(stops[active].t,false);
  }
});
function visibility(){
  const paused=!visible || document.hidden || climb.inert || !!$('dialog[open]');
  climb.classList.toggle('rest',paused);
  if(paused){
    if(moving) {
      if(auto)describe(nearest(moving.to));
      pose(moving.to,false);
      moving=null;
    }
    if(auto && active!==last) pausedAt=active;
    stopAuto();
    cancelAnimationFrame(frame);
    frame=0;
  } else request();
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()}).observe(climb);
document.addEventListener('visibilitychange',visibility);
const monitor=new MutationObserver(visibility);
for(const el of [climb,...document.querySelectorAll('dialog')])monitor.observe(el,{attributes:true,attributeFilter:['inert','open']});
pose(0,false);
