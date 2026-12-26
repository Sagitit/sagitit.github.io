(()=>{
const $=selector=>document.querySelector(selector);
const root=document.documentElement;
const motion=matchMedia('(prefers-reduced-motion:reduce)');
const hero=$('.vista'), orbit=$('.orb'), scene=$('.land');
const pause=$('.pause');
let stopped=motion.matches,visible=true,frame,dx=0,dy=0,targetX=0,targetY=0;
const ease='cubic-bezier(.22,.84,.24,1)';
const layers=[...document.querySelectorAll('.range')];
function render(){
  frame=0;
  if(stopped||!visible)return;
  dx+=(targetX-dx)*.06;dy+=(targetY-dy)*.06;
  const scroll=Math.min(hero.offsetHeight,Math.max(0,scrollY));
  layers.forEach((el,i)=>{
    el.style.transform='translate3d('+dx*(i+1)*3+'px,'+(scroll*Number(el.dataset.depth)+dy*(i+1)*2)+'px,0)';
  });
  orbit.style.translate=dx+'px '+(scroll*.42)+'px';
  $('.mast').style.translate='0 '+scroll*.23+'px';
  $('.mast').style.opacity=Math.max(0,1-scroll/hero.offsetHeight*1.8);
  if(Math.abs(targetX-dx)+Math.abs(targetY-dy)>.001)request();
}
function request(){if(!frame&&!stopped&&visible)frame=requestAnimationFrame(render)}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;scene.style.display=visible?'':'none';request()}).observe(hero);
window.addEventListener('scroll',request,{passive:true});
hero.onpointermove=e=>{if(e.pointerType==='mouse'){targetX=1-2*e.clientX/innerWidth;targetY=1-2*e.clientY/innerHeight;request()}};
hero.onpointerleave=()=>{targetX=targetY=0;request()};
function setPause(off){
  stopped=off;root.classList.toggle('paused',off);root.classList.toggle('moving',!off);
  pause.setAttribute('aria-pressed',String(off));
  pause.querySelector('path').setAttribute('d',off?'M7 4l12 8-12 8Z':'M8 6v12m8-12v12');
  pause.querySelector('span').textContent=off?'Resume motion':'Pause motion';
  if(off){
    layers.forEach(l=>l.style.transform='');
    $('.mast').style.cssText='';orbit.style.translate='';
    document.getAnimations().forEach(a=>{if(a instanceof CSSAnimation)return;if(a.effect?.getTiming().iterations===1)a.finish()});
  }else request();
}
pause.onclick=()=>setPause(!stopped);
motion.onchange=()=>setPause(motion.matches);
setPause(stopped);
function flyIn(el,opts,duration,delay=0){
 if(!stopped)el.animate(opts,{duration,delay,easing:ease,fill:'backwards'});
}
document.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
 const idx=btn.dataset.mode;
 if(root.dataset.sky===idx)return;
 root.dataset.sky=idx;
 $('.scenes').style.setProperty('--mode',idx);
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
 flyIn(btn.querySelector('svg'),[{transform:'rotate(-65deg) scale(.5)'},{transform:'none'}],540);
});
const canvas=$('.stars');
canvas.width=2000;canvas.height=1200;const pen=canvas.getContext('2d');
for(let i=0;i<1150;i++){pen.beginPath();pen.fillStyle='rgba(245,250,255,'+(.25+Math.random()*.7)+')';pen.arc(Math.random()*2000,Math.random()*780,Math.random()**3*1.7+.25,0,Math.PI*2);pen.fill()}
for(const [size,h,start] of [[28,41,-9],[19,40,-8],[17,43,-7.2],[19,38,-6.4],[13,45,-6],[16,44,-4.9],[13,39,-4.2]]){
 $('.flock').insertAdjacentHTML('beforeend','<svg class="bird" viewBox="0 0 30 16" style="--size:'+size+'px;top:'+h+'%;--start:'+start+'s;--dur:60s"><path d="M1 3Q11 4 15 10Q20 3 29 3"/></svg>');
}
const movie=$('#movie'),video=$('#trailer video'),home=video.parentElement;
$('.watch').onclick=()=>{
 $('#movie div').append(video);movie.showModal();video.currentTime=0;video.play().catch(()=>{});
 flyIn(movie,[{opacity:0,transform:'scale(.86)'},{opacity:1,transform:'scale(1)'}],430);
};
movie.onclick=e=>{if(e.target===movie||e.target.closest('button'))movie.close()};
movie.onclose=()=>{video.pause();home.append(video)};
document.querySelectorAll('.feature .copy').forEach((el,i)=>el.dataset.no=String(i+1).padStart(2,'0')+'   /   '+el.closest('section').id);
document.querySelectorAll('.mast .eyeline,#title>*,.mast p,.get-row').forEach((el,i)=>flyIn(el,[{opacity:0,transform:'translateY(25px) rotateX(-38deg)'},{opacity:1,transform:'none'}],720,80*i));
layers.forEach((el,i)=>flyIn(el,[{translate:'0 '+(4+3*i)+'%'},{translate:'0 0'}],1200,90*i));
document.querySelectorAll('#s-hero .isl').forEach((el,i)=>flyIn(el,[{opacity:0,translate:'0 60px',scale:'.83'},{opacity:1,translate:'0 0',scale:'1'}],820,460+i*90));
document.querySelectorAll('#s-hero .app').forEach((el,i)=>flyIn(el,[{opacity:0,translate:((i-3.5)*47)+'px '+(-120-Math.sin(i*1.1)*42)+'px',rotate:((i-3.5)*19)+'deg',scale:'.5'},{opacity:1,translate:'0 6px',scale:'1.04 .9',rotate:'3deg',offset:.59},{translate:'0 -7px',rotate:'-3deg',scale:1,offset:.8},{translate:'0 0',rotate:'0deg',scale:'1'}],780,420+i*55));
const reveal=new IntersectionObserver(items=>items.forEach(item=>{
 if(!item.isIntersecting)return;
 const el=item.target;
 reveal.unobserve(el);
 flyIn(el,[{opacity:0,translate:'0 38px',scale:'.975'},{opacity:1,translate:'0 0',scale:'1'}],700);
}),{rootMargin:'0px 0px 50px'});
document.querySelectorAll('.feature .copy,.tile,.wide .copy,.band,.fact,.close-card').forEach(el=>reveal.observe(el));
})();
document.querySelectorAll('#profiles a[href^="media/"]').forEach(link=>{
 link.onclick=e=>{
 e.preventDefault();
 const box=document.createElement('dialog'),close=document.createElement('button');
 box.className='capture-view';box.setAttribute('aria-label','Settings preview');
 const isFilm=link.pathname.endsWith('.mp4');
 const media=document.createElement(isFilm?'video':'img');
 if(isFilm){media.muted=true;media.controls=true;media.autoplay=true}
 else media.alt=link.querySelector('img')?.alt||'Settings';
 media.src=link.href;close.textContent='Close ×';
 box.append(close,media);document.body.append(box);
 box.onclick=e=>{if(e.target!==media)box.close()};
 box.onclose=()=>{if(isFilm)media.pause();box.remove()};
 box.showModal();
 };
});
