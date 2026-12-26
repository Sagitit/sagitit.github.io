  const shape = (inner) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const ART = {
    files: ['#9a7bf0', '#6b45cf', '#b79cff', shape('<path fill="currentColor" stroke="none" opacity=".62" d="M2 7a3 3 0 0 1 3-3h4l2.5 3H19a3 3 0 0 1 3 3v2H2z"/><rect fill="currentColor" stroke="none" x="2" y="9.5" width="20" height="11" rx="3"/>')],
    timer: ['#f27f9d', '#cf4470', '#ff9ab4', shape('<circle cx="12" cy="13.5" r="8"/><path d="M12 13.5V9M9.5 2h5"/>')],
    chat: ['#f6a552', '#d9742a', '#ffb870', shape('<path fill="currentColor" stroke="none" d="M6 3h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-4l-6 5v-5H6a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z"/><path class="cut" stroke-width="2" d="M7 8.2h10M7 12h6"/>')],
    games: ['#4fb58d', '#237a5c', '#74dbb2', shape('<rect x="2" y="6" width="20" height="13" rx="6"/><path d="M8 10.2v4.6M5.7 12.5h4.6"/><path stroke-width="3" d="M15 14h.01M18 11h.01"/>')],
    music: ['#3e4a78', '#222a4d', '#9fb2ff', shape('<path stroke-width="3" d="M3.5 10v4M9.2 5v14M14.8 8v8M20.5 10.5v3"/>')],
    browser: ['#57a9ee', '#2a6fc4', '#7fc2ff', shape('<circle cx="12" cy="12" r="9.5"/><path stroke-width="2" d="M2.5 12h19M12 2.5c5.5 5.5 5.5 13.5 0 19M12 2.5c-5.5 5.5-5.5 13.5 0 19"/>')],
    notes: ['#5fc2c9', '#2b8b98', '#86e3e8', shape('<path fill="currentColor" stroke="none" d="M6.5 2H14l6 6v11a3 3 0 0 1-3 3H6.5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3z"/><path class="cut" stroke-width="2" d="M7.5 11.5h8M7.5 16h5"/>')],
    mail: ['#e76f5c', '#b8402f', '#ff9584', shape('<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="M3 7l9 6.5L21 7"/>')],
  };

const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const tabs = [...document.querySelectorAll("nav a")];
const panels = [...document.querySelectorAll("section")];
const reduce = matchMedia("(prefers-reduced-motion:reduce)");
let motion = !reduce.matches;
let current = location.hash === "#afterimage" ? 1 : 0;
let entrance;
function setMotion(enabled) {
  motion = enabled;
  root.classList.toggle("still",!enabled);
  root.classList.toggle("animate",enabled);
  $(".motion").setAttribute("aria-pressed",String(enabled));
  $(".motion span:last-child").textContent=enabled?"on":"off";
  if (!enabled) {
    entrance?.revert();
    $(".monitor").style.transform="";
    clearLift();
  }
}
function show(next, animate=false) {
  entrance?.revert();
  current=next;
  root.classList.toggle("gallery",!!next);
  panels.forEach((panel,i)=>{
    panel.hidden=i!==next;
    if(i===next) tabs[i].setAttribute("aria-current","true");
    else tabs[i].removeAttribute("aria-current");
  });
  $(".count strong").textContent="0"+(1+next);
  $(".sr").textContent=tabs[next].textContent+" · "+(next+1)+" of 2";
  if(animate && motion && window.anime) {
    const panel=panels[next];
    entrance=anime.createTimeline({defaults:{ease:"out(4)"}})
      .add(panel.querySelector(".scene"),{x:[next?55:-55,0],rotate:[next?5:-5,0],opacity:[0,1],duration:590},0)
      .add(panel.querySelectorAll(".copy>*"),{y:[18,0],opacity:[0,1],duration:440,delay:anime.stagger(38)},0);
  }
}
function choose(i,animate=true){
  if(i===current)return;
  history.replaceState(null,"",tabs[i].hash);
  show(i,animate);
}
tabs.forEach((tab,i)=>tab.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();choose(i,!!e.detail);
});
document.querySelectorAll(".pager button").forEach(btn=>btn.onclick=e=>choose(1-current,!!e.detail));
window.onhashchange=()=>show(location.hash==="#afterimage"?1:0);
window.addEventListener("keydown",e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(["ArrowLeft","ArrowRight"].includes(e.key)){
    e.preventDefault();
    if(panels[current].contains(document.activeElement))$(".pager button").focus({preventScroll:true});
    choose(1-current,false);
  }
  if(e.key==="Escape") closeApp();
});
let start;
$("main").addEventListener("touchstart",e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
$("main").addEventListener("touchend",e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>Math.max(55,1.6*Math.abs(dy)))choose(1-current);
  start=null;
},{passive:true});
$(".motion").onclick=()=>{
  setMotion(!motion);
  try{localStorage.setItem("sagitit.motion",String(motion))}catch{}
};
reduce.onchange=()=>setMotion(!reduce.matches);
function tick(){
  const now=new Date();
  $("#day").textContent=now.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});
  $("time").textContent=now.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
  setTimeout(tick,60000-now%60000);
}
tick();
const dock=$(".dock"), peek=$(".peek");
const apps=["files","browser","chat","music","games","timer","mail"];
const labels=["Files","Browser","Messages","Audio","Games","Timer","Mail"];
const previews=["Workspace","New tab","Hello!","▂▅▇▃▆▂","▶  Start","05:00","Inbox"];
function closeApp(){
  peek.hidden=true;
  $(".clock").hidden=false;
  for (const btn of dock.children)btn.setAttribute("aria-pressed","false");
}
$(".peek button").classList.add("close");
$(".peek button").onclick=closeApp;
const choices=$(".choices");
for(const [file,name] of [["cobalt-wide","Cobalt"],["reef-wide","Reef"],["sunspun-wide","Sunspun"],["polar-silence","Polar Silence"]]){
  const button=document.createElement("button");
  button.setAttribute("aria-label","Set wallpaper to "+name);
  button.setAttribute("aria-pressed",String(file==="cobalt-wide"));
  const thumb=new Image();
  thumb.alt="";
  thumb.src="assets/"+file+".webp";
  button.append(thumb);
  button.onclick=()=>{
    const wallpaper=$(".display>img");
    wallpaper.src=thumb.src;
    wallpaper.alt=name+" wallpaper";
    for(const other of choices.children)other.setAttribute("aria-pressed",String(other===button));
    closeApp();
    dock.firstElementChild.focus({preventScroll:true});
  };
  choices.append(button);
}
apps.forEach((name,i)=>{
  const [top,bottom,,art]=ART[name];
  const btn=document.createElement("button");
  btn.className="app";
  btn.setAttribute("aria-label","Preview "+labels[i]);
  btn.setAttribute("aria-pressed","false");
  btn.style.setProperty("--a",top);btn.style.setProperty("--b",bottom);
  btn.innerHTML=art;
  btn.onclick=e=>{
    const open=btn.getAttribute("aria-pressed")==="true";
    closeApp();
    if(open)return;
    btn.setAttribute("aria-pressed","true");
    $(".mini").hidden=i===0;
    choices.hidden=i!==0;
    $(".mini").textContent=previews[i];
    $(".peek b").textContent=i===0?"Choose wallpaper":labels[i];
    $(".clock").hidden=true;
    peek.hidden=false;
    if(motion&&e.detail)peek.animate([{transform:"translateY(35%) scale(.6)",opacity:0},{transform:"none",opacity:1}],{duration:280,easing:"cubic-bezier(.23,1,.32,1)"});
  };
  dock.append(btn);
});
function clearLift(){for(const b of dock.children)b.style.removeProperty("--lift")}
dock.onpointermove=e=>{
  if(!motion||e.pointerType!=="mouse")return;
  const bounds=dock.getBoundingClientRect();
  const pos=(e.clientX-bounds.left)/bounds.width*apps.length-.5;
  [...dock.children].forEach((b,i)=>b.style.setProperty("--lift",Math.exp(-((pos-i)**2)*1.35)));
};
dock.onpointerleave=clearLift;
$("#dock .scene").onpointermove=e=>{
  if(!motion||e.pointerType!=="mouse")return;
  const rect=e.currentTarget.getBoundingClientRect();
  $(".monitor").style.transform="rotateX("+(12-8*(e.clientY-rect.top)/rect.height)+"deg) rotateY("+(-18+8*(e.clientX-rect.left)/rect.width)+"deg) rotateZ(-7deg)";
};
$("#dock .scene").onpointerleave=()=>$(".monitor").style.transform="";
const stack=$(".prints");
stack.onclick=e=>{
  const top=stack.firstElementChild;
  stack.append(top);
  $(".caption span").textContent=stack.firstElementChild.alt;
  if(motion&&e.detail)top.animate([{opacity:.15,translate:"14% -7%"},{opacity:1,translate:"0 0"}],{duration:400,easing:"ease-out"});
};
try{if(localStorage.getItem("sagitit.motion")==="false")motion=false}catch{}
setMotion(motion);
show(current);
root.classList.add("ready");
