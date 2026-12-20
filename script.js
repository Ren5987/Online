const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- Greeter: runs on every load/refresh ---- */
(()=>{
  const g=$('#greeter'),txt=$('#greetText'),img=$('#greetImg'),box=$('.greet-box');
  img.addEventListener('error',()=>{img.style.display='none';$('#greetFallback').style.display='block'});
  const hours=new Date().getHours();
  const part=hours<12?'Good morning':hours<18?'Good afternoon':'Good evening';
  const msg=`${part}! Welcome to my portfolio`;
  const burst=()=>{
    if(reduce)return;
    const cols=['#22d3ee','#a78bfa','#ff6b8b','#fbbf24','#34d399'];
    for(let k=0;k<24;k++){
      const s=document.createElement('span');s.className='spark';
      const a=Math.random()*Math.PI*2,d=90+Math.random()*140;
      s.style.setProperty('--dx',Math.cos(a)*d+'px');
      s.style.setProperty('--dy',Math.sin(a)*d+'px');
      s.style.setProperty('--k',cols[k%cols.length]);
      box.appendChild(s);setTimeout(()=>s.remove(),1200);
    }
  };
  let i=0;
  setTimeout(function type(){
    txt.textContent=msg.slice(0,++i);
    if(i<msg.length)return setTimeout(type,45);
    $('.bubble .caret').style.display='none';
    txt.insertAdjacentHTML('beforeend','<span class="wave">👋</span>');
    burst();
  },900);
  document.body.style.overflow='hidden';
  const close=()=>{g.classList.add('out');document.body.style.overflow='';};
  $('#enterBtn').onclick=close;
  setTimeout(close,7000);
})();


/* ---- Typed roles ---- */
(()=>{
  const roles=['intelligent models','RAG systems','computer vision apps','data-driven products'];
  let r=0,c=0,del=false;const el=$('#typed');
  (function tick(){
    const w=roles[r];c+=del?-1:1;el.textContent=w.slice(0,c);
    let d=del?35:80;
    if(!del&&c===w.length){del=true;d=1400}else if(del&&c===0){del=false;r=(r+1)%roles.length;d=300}
    setTimeout(tick,d);
  })();
})();

/* ---- Neural-network background ---- */
(()=>{
  const cv=$('#net'),x=cv.getContext('2d');let W,H,pts=[];const m={x:-999,y:-999};
  const size=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight;
    pts=Array.from({length:Math.min(90,Math.floor(W*H/16000))},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4}))};
  size();addEventListener('resize',size);
  addEventListener('pointermove',e=>{m.x=e.clientX;m.y=e.clientY;
    const c=$('#cursor');c.style.left=e.clientX+'px';c.style.top=e.clientY+'px'});
  (function draw(){
    x.clearRect(0,0,W,H);
    for(const p of pts){
      if(!reduce){p.x+=p.vx;p.y+=p.vy}
      if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
      x.fillStyle='rgba(34,211,238,.7)';x.beginPath();x.arc(p.x,p.y,1.6,0,7);x.fill();
    }
    for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){
      const a=pts[i],b=pts[j],d=Math.hypot(a.x-b.x,a.y-b.y);
      if(d<130){x.strokeStyle=`rgba(167,139,250,${(1-d/130)*.35})`;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}
    }
    for(const p of pts){const d=Math.hypot(p.x-m.x,p.y-m.y);
      if(d<170){x.strokeStyle=`rgba(255,107,139,${1-d/170})`;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(m.x,m.y);x.stroke()}}
    requestAnimationFrame(draw);
  })();
})();

/* ---- Scroll progress, reveal, skill bars, counters ---- */
addEventListener('scroll',()=>{
  const h=document.documentElement;$('#progress').style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%';
},{passive:true});
$$('.card li').forEach(li=>li.style.setProperty('--w',li.dataset.level+'%'));
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;e.target.classList.add('in');
  $$('[data-count]',e.target).forEach(n=>{const t=+n.dataset.count;let v=0;const s=setInterval(()=>{n.textContent=++v;if(v>=t)clearInterval(s)},120)});
  io.unobserve(e.target);
}),{threshold:.2});
$$('.reveal').forEach(el=>io.observe(el));

/* ---- Spotlight glow follows mouse on cards ---- */
$$('.spot').forEach(c=>c.addEventListener('pointermove',e=>{
  const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')}));

/* ---- Cursor glow takes the colour of what you hover ---- */
document.addEventListener('pointerover',e=>{
  const t=e.target.closest('.card,.proj');
  $('#cursor').style.background=t?`radial-gradient(circle,color-mix(in srgb,${getComputedStyle(t).getPropertyValue('--c')} 28%,transparent),transparent 65%)`:'';
});

/* ---- 3D revolving projects (works with any number of cards) ---- */
(()=>{
  const ring=$('#ring'),cards=[...ring.children],scene=$('#scene'),n=cards.length,seg=360/n;
  let angle=0,target=0,R=0,hover=false,drag=false,lastX=0;
  const layout=()=>{const w=cards[0].offsetWidth;
    R=Math.max(Math.round(w/2/Math.tan(Math.PI/n))+50,Math.round(w*.75));
    cards.forEach((c,i)=>c.style.transform=`rotateY(${i*seg}deg) translateZ(${R}px)`)};
  layout();addEventListener('resize',layout);
  scene.addEventListener('pointerenter',()=>hover=true);
  scene.addEventListener('pointerleave',()=>{hover=false;drag=false;scene.classList.remove('drag')});
  scene.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;scene.classList.add('drag')});
  addEventListener('pointerup',()=>{drag=false;scene.classList.remove('drag')});
  addEventListener('pointermove',e=>{if(!drag)return;target+=(e.clientX-lastX)*.45;lastX=e.clientX});
  const step=d=>target=Math.round(target/seg)*seg+d*seg;
  $('#next').onclick=()=>step(-1);$('#prev').onclick=()=>step(1);
  (function tick(){
    if(!hover&&!drag&&!reduce)target-=.22;
    angle+=(target-angle)*.1;
    ring.style.transform=`translateZ(-${R}px) rotateY(${angle}deg)`;
    cards.forEach((c,i)=>{const a=(((i*seg+angle)%360)+360)%360,d=Math.min(a,360-a)/180;
      c.style.opacity=1-.7*d;c.style.pointerEvents=d<.3?'auto':'none'});
    requestAnimationFrame(tick);
  })();
})();

/* ---- Mobile menu ---- */
(()=>{
  const b=$('#burger'),nav=$('#nav');
  if(!b||!nav)return; // no #burger button in the HTML, so skip instead of crashing the whole script
  const set=o=>{nav.classList.toggle('open',o);b.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Open menu')};
  b.onclick=()=>set(!nav.classList.contains('open'));
  $$('a',nav).forEach(a=>a.addEventListener('click',()=>set(false)));
  addEventListener('resize',()=>innerWidth>820&&set(false));
  addEventListener('keydown',e=>e.key==='Escape'&&set(false));
})();


/* ---- Dark / Light Mode Toggle ---- */
(()=>{
  const btn = $('#themeToggle');
  const icon = $('#themeIcon');
  const text = $('#themeText');

  if (!btn) return;

  // localStorage can throw (private mode / blocked storage), so guard it
  const store = {
    get(){ try { return localStorage.getItem('portfolio-theme'); } catch (_) { return null; } },
    set(v){ try { localStorage.setItem('portfolio-theme', v); } catch (_) {} }
  };

  let timer;
  const setTheme = (theme, animate) => {
    const isLight = theme === 'light';

    // fade colours only during the switch so other transitions stay intact
    if (animate && !reduce) {
      document.body.classList.add('theme-anim');
      clearTimeout(timer);
      timer = setTimeout(() => document.body.classList.remove('theme-anim'), 450);
    }

    document.body.classList.toggle('light-mode', isLight);

    icon.textContent = isLight ? '🌙' : '☀️';
    text.textContent = isLight ? 'Dark' : 'Light';
    btn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    btn.setAttribute('aria-pressed', String(isLight));

    store.set(theme);
  };

  // Apply saved theme (default: dark)
  setTheme(store.get() === 'light' ? 'light' : 'dark', false);

  btn.addEventListener('click', () => {
    setTheme(document.body.classList.contains('light-mode') ? 'dark' : 'light', true);
  });
})();


/* ---- Contact form -> sends directly through Formspree ---- */
const mailForm = $('#mailForm');
if (mailForm) {
  const formStatus = $('#formStatus');
  const sendMessageBtn = $('#sendMessageBtn');

  mailForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Replace this URL with the endpoint supplied by your Formspree account.
    const formspreeEndpoint = 'https://formspree.io/f/meakepkn';

    if (formspreeEndpoint.includes('YOUR_FORM_ID')) {
      formStatus.textContent = 'Contact form setup needed: add your Formspree form ID in script.js.';
      return;
    }

    const originalButtonText = sendMessageBtn.textContent;
    sendMessageBtn.disabled = true;
    sendMessageBtn.textContent = 'Sending...';
    formStatus.textContent = 'Sending your message...';

    try {
      const response = await fetch(formspreeEndpoint, {
        method: 'POST',
        body: new FormData(mailForm),
        headers: { Accept: 'application/json' }
      });

      if (response.ok) {
        mailForm.reset();
        formStatus.textContent = 'Thank you! Your message has been sent successfully.';
      } else {
        let errorMessage = 'Sorry, your message could not be sent. Please try again.';
        try {
          const result = await response.json();
          if (result.errors?.length) {
            errorMessage = result.errors.map(error => error.message).join(' ');
          }
        } catch (_) {}
        formStatus.textContent = errorMessage;
      }
    } catch (error) {
      formStatus.textContent = 'Network error. Please check your connection and try again.';
    } finally {
      sendMessageBtn.disabled = false;
      sendMessageBtn.textContent = originalButtonText;
    }
  });
}
$('#yr').textContent=new Date().getFullYear();

const hs=document.querySelector('.hero-stickers'),intro=document.querySelector('#intro');
if(hs&&!reduce){
  const mouseOnly=matchMedia('(hover:hover) and (pointer:fine)');
  const phone=matchMedia('(max-width:900px)');

  /* Parallax follows the mouse only. Finger movement on a phone would nudge the layout. */
  intro.addEventListener('pointermove',e=>{
    if(!mouseOnly.matches)return;
    hs.style.setProperty('--mx',((e.clientX/innerWidth)-.5)*-30+'px');
    hs.style.setProperty('--my',((e.clientY/innerHeight)-.5)*-30+'px');
  });

  hs.querySelectorAll('img').forEach(s=>s.addEventListener('click',()=>{
    if(s.dataset.busy)return;              // ignore taps while it is still animating
    s.dataset.busy='1';
    const done=()=>{delete s.dataset.busy};

    /* Phones: a gentle pop, no spinning. Desktop: the full spin. */
    const frames=phone.matches
      ? [{scale:1},{scale:1.12},{scale:.96},{scale:1}]
      : [{rotate:'0deg',scale:1},{rotate:'360deg',scale:1.2},{rotate:'360deg',scale:1}];

    const anim=s.animate(frames,{duration:phone.matches?450:700,easing:'ease-in-out'});
    anim.onfinish=done;
    anim.oncancel=done;
  }));
}


/* ---- Drag stickers (touch screens only) ---- */
(()=>{
  const area=document.querySelector('#intro');
  document.querySelectorAll('.hero-stickers img').forEach(s=>{
    let sx,sy,ox=0,oy=0,minX,maxX,minY,maxY,moved=false;
    s.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='touch')return;          // mouse and pen never drag
      s.setPointerCapture(e.pointerId);
      sx=e.clientX;sy=e.clientY;moved=false;
      const a=area.getBoundingClientRect(),r=s.getBoundingClientRect();
      minX=a.left-r.left;maxX=a.right-r.right;
      minY=a.top-r.top;maxY=a.bottom-r.bottom;
      s.classList.add('dragging');
    });
    s.addEventListener('pointermove',e=>{
      if(!s.classList.contains('dragging'))return;
      let dx=e.clientX-sx,dy=e.clientY-sy;
      if(!moved&&Math.abs(dx)+Math.abs(dy)<=6)return;
      moved=true;
      dx=Math.min(maxX,Math.max(minX,dx));dy=Math.min(maxY,Math.max(minY,dy));
      s.style.transform=`translate(${ox+dx}px,${oy+dy}px)`;
      s._dx=ox+dx;s._dy=oy+dy;
    });
    const end=()=>{
      if(!s.classList.contains('dragging'))return;
      s.classList.remove('dragging');
      ox=s._dx??ox;oy=s._dy??oy;
    };
    s.addEventListener('pointerup',end);
    s.addEventListener('pointercancel',end);
    s.addEventListener('click',e=>{if(moved){e.stopImmediatePropagation();moved=false}},true);
  });
})();