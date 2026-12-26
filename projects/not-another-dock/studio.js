(()=>{
 const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const dock=NAD.screens.get('s-settings'), panel=one('.win11'), style=one('#studio-style');
 const hero=all('.scenes [data-mode]');
 const preview=one('.settings-tile .window');
 const chooser=document.createElement('div');
 chooser.className='lighting';chooser.setAttribute('role','group');chooser.setAttribute('aria-label','Landscape lighting');
 hero.forEach((b,i)=>{
   const opt=document.createElement('button');
   opt.innerHTML=b.innerHTML+'<span>'+b.title+'</span>';
   opt.title=b.title;opt.setAttribute('aria-label',b.title);
   opt.onclick=()=>b.click();chooser.append(opt);
 });
 preview.append(chooser);
 const date=document.createElement('div');date.className='lake-clock';date.setAttribute('aria-hidden','true');
 preview.append(date);
 function tick(){
   const now=new Date();
   date.innerHTML='<time>'+now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+'</time>'+now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
 }
 tick();setInterval(tick,10000);
 function sync(){
   [...chooser.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===+document.documentElement.dataset.sky)));
 }
 sync();new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-sky']});
 all('[name="icon-style"]').forEach(r=>style.add(new Option(r.nextElementSibling.textContent,r.value,r.defaultChecked,r.checked)));
 function animateIcons(){
   if(document.documentElement.classList.contains('paused'))return;
   dock.desk.querySelectorAll('.app').forEach((el,i)=>el.animate([{translate:'0 0'},{translate:'0 -14px',rotate:'-6deg',offset:.38},{translate:'0 0',rotate:'0deg'}],{duration:410,delay:i*33,easing:'ease-in-out'}));
 }
 style.onchange=()=>{dock.set('icons',style.value);animateIcons()};
 one('.restore').onclick=()=>{
   panel.querySelectorAll('input,select').forEach(el=>{
      if(el.type==='checkbox') el.checked=el.defaultChecked;
      else if(el===style)el.value='raised';
      else if(el.tagName==='SELECT')el.selectedIndex=0;
      else el.value=el.defaultValue;
      el.dispatchEvent(new Event('input',{bubbles:true}));
   });
   style.onchange();one('.seg button').click();
 };
 const observer=new ResizeObserver(()=>{
   const s=dock.el,ratio=preview.clientHeight/preview.clientWidth;
   const height=String(Math.round((s.clientWidth<560?510:900)*ratio));
   if(!Number.isFinite(+height)||+height<100)return;
   s.dataset.h=s.dataset.hSm=height;dock.fit();
 });
 observer.observe(preview);
})();
