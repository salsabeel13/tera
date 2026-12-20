/* Terra landing page: booking dialog, puzzle hero build, camera tour, 360 turntable, interior explorer, finale. Needs GSAP + ScrollTrigger (loaded in index.html). */
(function(){
  var root=document.documentElement, dlg=document.getElementById('dlg'), frm=document.getElementById('frm'), opener=null;
  var nameInput=frm.elements.n, emailInput=frm.elements.e, dateInput=frm.elements.d;
  function localToday(){
    var now=new Date(), year=now.getFullYear(), month=String(now.getMonth()+1).padStart(2,'0'), day=String(now.getDate()).padStart(2,'0');
    return year+'-'+month+'-'+day;
  }
  dateInput.min=localToday();
  function openD(e){opener=e.currentTarget;dlg.classList.remove('sent');frm.reset();nameInput.setCustomValidity('');dateInput.setCustomValidity('');dateInput.min=localToday();dlg.showModal();requestAnimationFrame(function(){dlg.classList.add('in')});}
  function closeD(){dlg.classList.remove('in');dlg.close();if(opener)opener.focus();}
  document.querySelectorAll('[data-book]').forEach(function(b){b.addEventListener('click',openD)});
  dlg.querySelectorAll('[data-close]').forEach(function(b){b.addEventListener('click',closeD)});
  dlg.addEventListener('click',function(e){if(e.target===dlg)closeD()});
  dlg.addEventListener('close',function(){dlg.classList.remove('in')});
  nameInput.addEventListener('input',function(){nameInput.setCustomValidity('')});
  dateInput.addEventListener('input',function(){dateInput.setCustomValidity('')});
  frm.addEventListener('submit',function(e){e.preventDefault();
    nameInput.value=nameInput.value.trim();
    emailInput.value=emailInput.value.trim();
    nameInput.setCustomValidity(nameInput.value?'':'Please enter your full name.');
    dateInput.setCustomValidity(dateInput.value && dateInput.value>=dateInput.min?'':'Please choose today or a future date.');
    if(!frm.checkValidity()){frm.reportValidity();return;}
    dlg.classList.add('sent');dlg.querySelector('.done .btn').focus();});

  var board=document.querySelector('.board'), loose=document.querySelector('.loose');
  function jig(){
    var cs=getComputedStyle(board), pw=parseFloat(cs.getPropertyValue('--pw')), ph=parseFloat(cs.getPropertyValue('--ph'));
    var cw=pw*1000, ch=ph*562.5, t=Math.min(cw,ch)*.26, bw=cw+2*t, bh=ch+2*t, S=[1,1,-1,-1];
    function edge(ax,ay,dx,dy,nx,ny,L,s){
      function P(u,v){return ((ax+dx*L*u-nx*v*s*t)/bw).toFixed(4)+' '+((ay+dy*L*u-ny*v*s*t)/bh).toFixed(4);}
      return 'L'+P(.36,0)+'C'+P(.4,0)+','+P(.42,-.2)+','+P(.38,-.45)+'C'+P(.34,-.75)+','+P(.42,-1)+','+P(.5,-1)+
        'C'+P(.58,-1)+','+P(.66,-.75)+','+P(.62,-.45)+'C'+P(.58,-.2)+','+P(.6,0)+','+P(.64,0)+'L'+P(1,0);
    }
    var d='M'+(t/bw).toFixed(4)+' '+(t/bh).toFixed(4)+edge(t,t,1,0,0,-1,cw,S[0])+edge(t+cw,t,0,1,1,0,ch,S[1])+edge(t+cw,t+ch,-1,0,0,1,cw,S[2])+edge(t,t+ch,0,-1,-1,0,ch,S[3])+'Z';
    var old=document.getElementById('fzs');if(old)old.remove();
    var v=document.createElementNS('http://www.w3.org/2000/svg','svg');v.id='fzs';v.setAttribute('width','0');v.setAttribute('height','0');v.setAttribute('aria-hidden','true');v.style.position='absolute';
    v.innerHTML='<defs><clipPath id="fz" clipPathUnits="objectBoundingBox"><path d="'+d+'"/></clipPath></defs>';document.body.appendChild(v);
  }
  var rp=document.getElementById('replay'); if(rp)rp.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
  jig(); matchMedia('(max-aspect-ratio:1/1)').addEventListener('change',jig);
  loose.addEventListener('click',function(){
    if(root.classList.contains('anim')){loose.dispatchEvent(new Event('terra-snap'));setTimeout(function(){openD({currentTarget:loose})},420);}
    else openD({currentTarget:loose});
  });

  if(!window.gsap||!window.ScrollTrigger){root.classList.remove('anim');return;}
  gsap.registerPlugin(ScrollTrigger);
  var stage=document.getElementById('stage'), field=document.querySelector('.field'), specs=document.querySelector('.specs');

  gsap.matchMedia().add({
    small:'(max-width:760px),(max-aspect-ratio:1/1)',
    calm:'(prefers-reduced-motion:reduce)',
    fine:'(hover:hover) and (pointer:fine)'
  },function(ctx){
    var c=ctx.conditions; if(c.calm)return;
    var C=c.small?4:6, R=c.small?3:4, n=C*R, slices=[], seed=7, x, y, i;
    var rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647;};
    root.classList.add('anim'); stage.style.setProperty('--c',C); stage.style.setProperty('--r',R);
    /* jigsaw geometry in abstract units; each piece is its cell plus a tab margin t */
    var cw=1000/C, ch=562.5/R, t=Math.min(cw,ch)*.26, bw=cw+2*t, bh=ch+2*t, H=[], V=[];
    for(y=0;y<R;y++){H[y]=[];V[y]=[];for(x=0;x<C;x++){H[y][x]=rnd()<.5?1:-1;V[y][x]=rnd()<.5?1:-1;}}
    function edge(ax,ay,dx,dy,nx,ny,L,s){
      function P(u,v){return ((ax+dx*L*u-nx*v*s*t)/bw).toFixed(4)+' '+((ay+dy*L*u-ny*v*s*t)/bh).toFixed(4);}
      if(!s)return 'L'+P(1,0);
      return 'L'+P(.36,0)+'C'+P(.4,0)+','+P(.42,-.2)+','+P(.38,-.45)+'C'+P(.34,-.75)+','+P(.42,-1)+','+P(.5,-1)+
        'C'+P(.58,-1)+','+P(.66,-.75)+','+P(.62,-.45)+'C'+P(.58,-.2)+','+P(.6,0)+','+P(.64,0)+'L'+P(1,0);
    }
    var svg=document.createElementNS('http://www.w3.org/2000/svg','svg'), defs='';
    svg.setAttribute('width','0');svg.setAttribute('height','0');svg.setAttribute('aria-hidden','true');svg.style.position='absolute';
    for(y=0;y<R;y++)for(x=0;x<C;x++){
      var id='pz'+(y*C+x), top=y?-V[y-1][x]:0, rt=x<C-1?H[y][x]:0, bt=y<R-1?V[y][x]:0, lf=x?-H[y][x-1]:0;
      var d='M'+(t/bw).toFixed(4)+' '+(t/bh).toFixed(4)+edge(t,t,1,0,0,-1,cw,top)+edge(t+cw,t,0,1,1,0,ch,rt)+edge(t+cw,t+ch,-1,0,0,1,cw,bt)+edge(t,t+ch,0,-1,-1,0,ch,lf)+'Z';
      defs+='<clipPath id="'+id+'" clipPathUnits="objectBoundingBox"><path d="'+d+'"/></clipPath>';
      var p=document.createElement('div'), k=document.createElement('i');
      p.className='pc';p.style.setProperty('--x',x);p.style.setProperty('--y',y);k.style.clipPath='url(#'+id+')';
      p.appendChild(k);stage.insertBefore(p,stage.querySelector('.flash'));slices.push(p);
    }
    svg.innerHTML='<defs>'+defs+'</defs>';document.body.appendChild(svg);

    var copyIn=gsap.from('.copy',{opacity:0,y:24,duration:1.1,ease:'expo.out',paused:true});
    Promise.resolve(window.terraPre).then(function(){copyIn.play()});
    var tl=gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:'+='+(c.small?230:380)+'%',pin:true,scrub:.6,anticipatePin:1}});
    var W=stage.offsetWidth, vh=window.innerHeight, step=c.small?.17:.11, dur=2;
    var keys=slices.map(function(){return rnd()}), order=slices.map(function(_,i){return i}).sort(function(a,b){return keys[a]-keys[b]});
    slices.forEach(function(s,i){
      var ang=rnd()*6.283, r=(.55+rnd()*.5)*Math.max(W,vh)*.6, st=order.indexOf(i)*step;
      tl.fromTo(s,{x:Math.cos(ang)*r,y:Math.sin(ang)*r*.8,rotation:(rnd()-.5)*(c.small?40:70),scale:1.12},{x:0,y:0,rotation:0,scale:1,duration:dur,ease:'power3.out'},st)
        .fromTo(s,{opacity:0},{opacity:1,duration:.7,ease:'none'},st);
    });
    /* the hint and ring belong to scroll position, not to timeline time, so the intro below can't hide them */
    gsap.to('.ring',{opacity:0,ease:'none',immediateRender:false,scrollTrigger:{trigger:document.body,start:0,end:500,scrub:true}});
    var fadeHint=function(){var y=window.scrollY;if(y>0||hintShown)gsap.set('.hint',{opacity:Math.max(0,1-y/160),y:Math.min(12,y/13),overwrite:'auto'})};
    var hintShown=false;
    window.addEventListener('scroll',fadeHint,{passive:true});
    var lock=(n-1)*step+dur;                                   // all slices home
    tl.to('.full',{opacity:1,duration:.05},lock)
      .to(slices,{opacity:0,duration:.05},lock+.1)
      .fromTo('.flash',{opacity:0},{opacity:1,duration:.3,ease:'power2.out'},lock)
      .to('.flash',{opacity:0,duration:.7,ease:'power2.in'},lock+.3);
    var sw0=lock+.9;                                           // light sweep
    tl.fromTo('.sweep',{opacity:0,xPercent:-120},{opacity:1,xPercent:420,duration:1.8,ease:'power2.inOut'},sw0)
      .to('.sweep',{opacity:0,duration:.3},sw0+1.5);
    var cards=gsap.utils.toArray('.card'), t0=sw0+1.9;         // spec cards, one by one
    tl.fromTo(cards,{opacity:0,y:26},{opacity:1,y:0,duration:.7,ease:'power3.out',stagger:.6},t0);
    gsap.utils.toArray('[data-n]').forEach(function(el,j){
      var v={x:0},d=+el.dataset.d||0;
      tl.to(v,{x:+el.dataset.n,duration:1.1,ease:'power2.out',onUpdate:function(){el.textContent=v.x.toFixed(d)}},t0+cards.indexOf(el.closest('.card'))*.6);
    });
    tl.to({},{duration:.8});                                   // hold the finished frame

    /* intro: don't leave the first screen empty. Play the first ~30% of the build on its own,
       stop, and let the scroll cue invite the visitor to finish it. Any user input hands control back. */
    var introT=lock*.3, touched=false, introOn=false, intro=null;
    function startIntro(){
      if(touched||window.scrollY>5)return;
      intro=tl.tweenTo(introT,{duration:2.8,ease:'power2.out',delay:.3,onStart:function(){introOn=true},onComplete:function(){introOn=false;showHint()}});
    }
    var hi=new Image(); hi.src='images/car-hero.webp';           // wait for the photo, so the pieces never fly in empty
    Promise.all([hi.decode?hi.decode().catch(function(){}):0,window.terraPre||0]).then(startIntro,startIntro);
    function showHint(){if(window.scrollY>5)return;hintShown=true;gsap.to('.hint',{opacity:1,y:0,duration:.9,ease:'power2.out',overwrite:'auto'})}
    gsap.set('.hint',{y:10});gsap.delayedCall(.3,showHint);                         // the cue is there from the very start
    var stopIntro=function(){touched=true;if(intro)intro.kill();introOn=false};
    var evs=['wheel','touchstart','keydown','pointerdown'];
    evs.forEach(function(e){window.addEventListener(e,stopIntro,{once:true,passive:true})});
    if(window.scrollY>5){stopIntro();}                     // reloaded half-way down: skip it
    var onRefresh=function(){if(!touched&&!introOn&&intro&&intro.progress()===1&&window.scrollY<5)tl.time(introT)};
    ScrollTrigger.addEventListener('refresh',onRefresh);

    /* tour: the camera flies over the photo, the marker stays put */
    var tour=document.getElementById('tour'), pin=tour.querySelector('.pin'), cam=tour.querySelector('.cam'), mb=tour.querySelector('.mini b'),
        mk=tour.querySelector('.mk'), ln=tour.querySelector('.ln'), tt=tour.querySelector('.tt'), lis=gsap.utils.toArray('.stops li');
    var spot=tour.querySelector('.spot'), Wc=cam.offsetWidth, Hc=cam.offsetHeight, vw=pin.clientWidth, vh=pin.clientHeight, MW=mb.parentNode.clientWidth, MH=mb.parentNode.clientHeight;
    var tx=c.small?0:-.2*vw, ty=c.small?-.03*vh:0, zoom=c.small?1.9:1.7;
    pin.style.setProperty('--tx',tx+'px'); pin.style.setProperty('--ty',ty+'px');
    function pose(fx,fy,k){return{scale:k,x:tx-k*(fx-.5)*Wc,y:ty-k*(fy-.5)*Hc};}
    function mapv(q){var fw=Math.min(1,vw/(Wc*q.scale)),fh=Math.min(1,vh/(Hc*q.scale));return{x:(.5-q.x/(q.scale*Wc)-fw/2)*MW,y:(.5-q.y/(q.scale*Hc)-fh/2)*MH,scaleX:fw,scaleY:fh};}
    var home={scale:1,x:0,y:0}, T=.6, L=gsap.timeline({scrollTrigger:{trigger:pin,start:'top top',end:'+='+(c.small?500:650)+'%',pin:true,scrub:.7}});
    gsap.set(mb,mapv(home));
    L.to(tt,{opacity:0,duration:.5},T);
    lis.forEach(function(li){
      var q=pose(+li.dataset.fx,+li.dataset.fy,zoom), ir={immediateRender:false};
      L.to(cam,{x:q.x,y:q.y,scale:q.scale,duration:1.3,ease:'power2.inOut'},T)
       .to(mb,Object.assign({duration:1.3,ease:'power2.inOut'},mapv(q)),T)
       .fromTo(mk,{opacity:0,scale:.4},Object.assign({opacity:1,scale:1,duration:.4},ir),T+1.1)
       .fromTo(ln,{opacity:1,scaleX:0},Object.assign({scaleX:1,duration:.6,ease:'power2.out'},ir),T+1.2)
       .fromTo(li,{opacity:0,y:18},Object.assign({opacity:1,y:0,duration:.5},ir),T+1.3)
       .fromTo(spot,{opacity:0},Object.assign({opacity:1,duration:.5},ir),T+1.1);
      T+=2.7;
      L.to([li,mk,ln,spot],{opacity:0,duration:.4},T-.4);
    });
    L.to(cam,{x:0,y:0,scale:1,duration:1.4,ease:'power2.inOut'},T).to(mb,Object.assign({duration:1.4,ease:'power2.inOut'},mapv(home)),T).to({},{duration:.5});

    /* hotspots: place the label and draw the leader line from its offset */
    function placeHs(scope){
      var k=c.small?.62:1;
      gsap.utils.toArray('.hs',scope).forEach(function(h){
        if(!h.dataset.side)h.dataset.side=h.className.replace('hs','').trim();
        var dx=+h.dataset.dx*k, dy=+h.dataset.dy*k, em=h.querySelector('em'), u=h.querySelector('u');
        h.classList.remove('l','r','c'); h.classList.add(h.dataset.side);
        if(c.small&&h.closest('.rv')){            // narrow screens: label straight above or below the dot, never past the edge
          var i=[].indexOf.call(h.parentNode.querySelectorAll('.hs'),h);
          dx=0; dy=h.dataset.m?+h.dataset.m:(i%2?-40:42); h.classList.remove('l','r','c'); h.classList.add('c');
        }
        /* keep the label inside the picture (and inside the screen) */
        var box=h.closest('.rv,.cv'), ew=em.offsetWidth, eh=em.offsetHeight;
        if(box&&ew){
          var pr=box.parentNode.getBoundingClientRect(), BW=box.offsetWidth, BH=box.offsetHeight, sd=(c.small&&h.closest('.rv'))?'c':h.dataset.side,
              hx=parseFloat(h.style.getPropertyValue('--x'))*BW, hy=parseFloat(h.style.getPropertyValue('--y'))*BH,
              mn=Math.max(0,-pr.left)+8, mx=Math.min(BW,innerWidth-pr.left)-8,
              lf=sd==='l'?hx+dx-ew:sd==='r'?hx+dx:hx+dx-ew/2;
          if(lf<mn)dx+=mn-lf;else if(lf+ew>mx)dx-=lf+ew-mx;
          dy=Math.min(BH-eh/2-6,Math.max(eh/2+6,hy+dy))-hy;
        }
        em.style.left=dx+'px'; em.style.top=dy+'px';
        u.style.width=Math.hypot(dx,dy)+'px'; u.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
      });
    }

    /* exterior: a turntable. The dial turns with the scroll, the car swings round, parts light up. */
    var rot=document.getElementById('rot'), dragOff=[];
    if(rot){
      /* the far side of the car: mirror the photos we have, so the turn can go the whole way round */
      var rstage=rot.querySelector('.rstage'), rsrc=gsap.utils.toArray('.rv',rot), clones=[];
      [[2,215],[1,270],[0,325]].forEach(function(m){
        var k=rsrc[m[0]].cloneNode(true);
        k.dataset.deg=m[1]; k.classList.add('flip'); k.setAttribute('aria-hidden','true');
        k.querySelectorAll('img').forEach(function(im){im.alt=''});
        gsap.utils.toArray('.hs',k).forEach(function(h){
          h.style.setProperty('--x',(1-parseFloat(h.style.getPropertyValue('--x'))).toFixed(3));
          h.className=h.className.replace(/\b(l|r)\b/,function(s){return s==='l'?'r':'l'});
          h.dataset.dx=String(-h.dataset.dx);
        });
        rstage.insertBefore(k,rstage.querySelector('.rsw')); clones.push(k);
      });
      dragOff.push(function(){clones.forEach(function(k){k.remove()})});
      var rv=gsap.utils.toArray('.rv',rot), degs=rv.map(function(v){return +v.dataset.deg}), names=rv.map(function(v){return v.dataset.name}),
          dv=rot.querySelector('.dv'), dn=rot.querySelector('.dname'), ticks=rot.querySelector('.ticks'), sw=rot.querySelector('.rsw'), PX=6, lastN=-1, st={d:degs[0]};
      ticks.innerHTML='';
      for(var d=-60;d<=420;d+=5){
        var tk=document.createElement('s'); tk.style.left=(d*PX)+'px'; if(d%15===0)tk.className='m';
        if(d%45===0){var lb=document.createElement('b');lb.textContent=((d%360)+360)%360;tk.appendChild(lb);}
        ticks.appendChild(tk);
      }
      var wrap=function(a){return ((a%360)+360)%360;};
      var setDial=function(){
        var a=wrap(st.d);
        ticks.style.transform='translateX('+(-a*PX)+'px)'; dv.textContent=String(Math.round(a)%360).padStart(3,'0');
        var n=0,best=1e9; degs.forEach(function(g,i){var q=Math.abs(wrap(g-a+180)-180);if(q<best){best=q;n=i;}});
        if(n!==lastN){lastN=n;dn.textContent=names[n];}
      };
      setDial(); placeHs(rot);
      /* one angle drives everything: scroll sets a base angle that passes through every view,
         dragging (or the arrow keys) adds a free offset on top, so the car can be turned any way, any number of times */
      var rpin=rot.querySelector('.rpin'), dh=rot.querySelector('.dh'), A=degs.slice(), N=A.length, small=c.small, blur=small?0:6,
          base=A[0], spin=0, vel=0, drag=null, seg=[], tm=0, TR=1.1, ease=gsap.parseEase('power2.inOut'), q, hsAll=rv.map(function(v){return gsap.utils.toArray('.hs',v)}), hsO=[];
      var D0v=.9; seg.push([0,D0v,A[0],A[0]]); tm=D0v;
      for(q=0;q<N;q++){var to=q<N-1?A[q+1]:A[0]+360; seg.push([tm,tm+TR,A[q],to]); tm+=TR; seg.push([tm,tm+D0v,to,to]); tm+=D0v;}
      var total=tm;
      var baseAt=function(p){
        var x=p*total, s=seg[seg.length-1], j;
        for(j=0;j<seg.length;j++){if(x<=seg[j][1]){s=seg[j];break;}}
        var u=s[1]>s[0]?Math.min(1,Math.max(0,(x-s[0])/(s[1]-s[0]))):1;
        return s[2]+(s[3]-s[2])*ease(u);
      };
      var render=function(){
        var a=wrap(st.d), lo=0, j;
        for(j=0;j<N;j++){if(wrap(a-A[j])<wrap(A[(j+1)%N]-A[j])){lo=j;break;}}
        var hi=(lo+1)%N, w=wrap(a-A[lo])/wrap(A[hi]-A[lo]);
        w=Math.min(1,Math.max(0,(w-.2)/.6)); w=w*w*(3-2*w);
        rv.forEach(function(v,k){
          if(k===lo)gsap.set(v,{opacity:1-w,xPercent:-7*w,scale:1-.05*w,filter:blur*w>.2?'blur('+(blur*w).toFixed(1)+'px)':'none'});
          else if(k===hi)gsap.set(v,{opacity:w,xPercent:7*(1-w),scale:1+.05*(1-w),filter:blur*(1-w)>.2?'blur('+(blur*(1-w)).toFixed(1)+'px)':'none'});
          else gsap.set(v,{opacity:0});
          var dd=Math.abs(wrap(a-A[k]+180)-180), o=Math.min(1,Math.max(0,1-(dd-3)/9));
          if(o!==hsO[k]){hsO[k]=o;gsap.set(hsAll[k],{opacity:o,scale:.4+.6*o});}
        });
        var sp=Math.sin(Math.PI*w); gsap.set(sw,{xPercent:-160+680*w,opacity:.9*sp});
        setDial();
      };
      var rst=ScrollTrigger.create({trigger:rpin,start:'top top',end:'+='+(small?420:520)+'%',pin:true,
        onUpdate:function(s){base=baseAt(s.progress)},onRefresh:function(s){base=baseAt(s.progress)}});
      base=baseAt(rst.progress); st.d=base+spin; render();
      var tick=function(time,dt){
        var f=Math.min(dt,64)/16.67;
        if(Math.abs(vel)>.02){spin+=vel*f;vel*=Math.pow(.94,f);}else vel=0;
        var diff=base+spin-st.d;
        if(Math.abs(diff)>.01){st.d+=diff*(1-Math.pow(1-(drag?.3:.16),f));render();}
        else if(diff!==0){st.d=base+spin;render();}
      };
      gsap.ticker.add(tick);
      var perPx=function(){return 360/(rpin.clientWidth*(small?1.2:1.6));};
      var down=function(e){
        if(!rst.isActive||(e.pointerType==='mouse'&&e.button!==0))return;
        vel=0;drag={x:e.clientX,last:e.clientX,t:performance.now(),moved:false};
        try{rpin.setPointerCapture(e.pointerId)}catch(_){}
      };
      var move=function(e){
        if(!drag)return;
        if(!drag.moved){if(Math.abs(e.clientX-drag.x)<5)return;drag.moved=true;rpin.classList.add('dragging');if(dh)dh.classList.add('used');}
        var now=performance.now(), dt=Math.max(1,now-drag.t), dg=(e.clientX-drag.last)*perPx();
        drag.last=e.clientX;drag.t=now;spin-=dg;vel=vel*.6+(-dg/dt*16.67)*.4;
      };
      var up=function(e){
        if(!drag)return;
        var moved=drag.moved, idle=performance.now()-drag.t;
        drag=null;rpin.classList.remove('dragging');
        try{rpin.releasePointerCapture(e.pointerId)}catch(_){}
        if(!(moved&&e.type==='pointerup'&&idle<90))vel=0;
      };
      var key=function(e){
        if(!rst.isActive||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;
        spin+=e.key==='ArrowRight'?20:-20; if(dh)dh.classList.add('used');
      };
      var noDrag=function(e){e.preventDefault()};
      rpin.addEventListener('pointerdown',down);rpin.addEventListener('pointermove',move);
      rpin.addEventListener('pointerup',up);rpin.addEventListener('pointercancel',up);rpin.addEventListener('dragstart',noDrag);
      window.addEventListener('keydown',key);
      dragOff.push(function(){
        gsap.ticker.remove(tick);
        rpin.removeEventListener('pointerdown',down);rpin.removeEventListener('pointermove',move);
        rpin.removeEventListener('pointerup',up);rpin.removeEventListener('pointercancel',up);rpin.removeEventListener('dragstart',noDrag);
        window.removeEventListener('keydown',key);
        rpin.classList.remove('dragging');
        gsap.set(rv.concat([sw]),{clearProps:'all'});
      });
    }

    /* interior: one picture is revealed at a time, the chapter text follows, parts light up */
    var cab=document.getElementById('cab');
    if(cab){
      var cv=gsap.utils.toArray('.cv',cab), items=gsap.utils.toArray('.cl li',cab), bars=gsap.utils.toArray('.cprog i',cab);
      placeHs(cab);
      var C=gsap.timeline({scrollTrigger:{trigger:cab.querySelector('.cpin'),start:'top top',end:'+='+(c.small?320:420)+'%',pin:true,scrub:.7}});
      var u=.2;
      cv.forEach(function(v,k){
        var img=v.querySelector('img'), hs=gsap.utils.toArray('.hs',v), tin=u;
        if(k){
          C.fromTo(v,{clipPath:'inset(0% 100% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1,ease:'power2.inOut',immediateRender:false},u)
           .to(items[k-1],{opacity:0,y:-14,duration:.4},u)
           .fromTo(items[k],{opacity:0,y:16},{opacity:1,y:0,duration:.6,immediateRender:false},u+.4)
           .to(bars[k-1],{opacity:.25,duration:.3},u).to(bars[k],{opacity:1,duration:.3},u);
          tin=u+.7;
        }
        C.fromTo(img,{scale:1.14},{scale:1.02,duration:2.9,ease:'none',immediateRender:k===0},u);
        C.fromTo(hs,{opacity:0,scale:.4},{opacity:1,scale:1,duration:.5,ease:'back.out(2)',stagger:.18,immediateRender:false},tin+.3);
        u+=2.9;
        if(k<cv.length-1)C.to(hs,{opacity:0,duration:.25},u-.1);
      });
      C.to({},{duration:.8});
    }

    /* finale: the loose piece flies in, then snaps home on hover, focus or tap */
    var lw=loose.offsetWidth, lh=loose.offsetHeight, locked=false;
    var ready={x:lw*(c.small?.1:.75),y:lh*(c.small?.5:.85),rotation:c.small?6:9};
    gsap.set(loose,Object.assign({opacity:0},ready));
    ScrollTrigger.create({trigger:board,start:'top 62%',once:true,onEnter:function(){
      gsap.fromTo(loose,{x:ready.x+lw*.6,y:ready.y+lh*.8,rotation:32,opacity:0},Object.assign({opacity:1,duration:1.3,ease:'power3.out',overwrite:'auto',onUpdate:fix},ready));}});
    var lab=loose.querySelector('span'), fix=function(){lab.style.rotate=(-gsap.getProperty(loose,'rotation'))+'deg'};
    function snap(done){return gsap.to(loose,{x:0,y:0,rotation:0,opacity:1,duration:.55,ease:'back.out(1.4)',overwrite:'auto',onUpdate:fix,onComplete:typeof done==='function'?done:null});}
    function release(){if(!locked)gsap.to(loose,Object.assign({duration:.7,ease:'power3.out',overwrite:'auto',onUpdate:fix},ready));}
    function burst(){
      gsap.fromTo('.burst',{scale:.2,opacity:.95},{scale:4.2,opacity:0,duration:1,ease:'power2.out'});
      gsap.fromTo('.shot',{filter:'brightness(1.5)'},{filter:'brightness(1)',duration:1,ease:'power2.out'});
      gsap.to('.hole',{opacity:0,duration:.3});
    }
    var onSnap=function(){locked=true;snap(burst);};
    loose.addEventListener('terra-snap',onSnap);loose.addEventListener('focus',snap);loose.addEventListener('blur',release);

    var rePl=function(){placeHs(document.getElementById('rot'));placeHs(document.getElementById('cab'));};
    ScrollTrigger.addEventListener('refresh',rePl);
    var off=[function(){window.removeEventListener('scroll',fadeHint)},function(){ScrollTrigger.removeEventListener('refresh',rePl)},function(){ScrollTrigger.removeEventListener('refresh',onRefresh);evs.forEach(function(e){window.removeEventListener(e,stopIntro)})}];
    if(c.fine){
      var fx=gsap.quickTo(field,'x',{duration:.9,ease:'power3.out'}),fy=gsap.quickTo(field,'y',{duration:.9,ease:'power3.out'}),
          sx=gsap.quickTo(specs,'x',{duration:1.1,ease:'power3.out'}),sy=gsap.quickTo(specs,'y',{duration:1.1,ease:'power3.out'});
      var mv=function(e){var a=e.clientX/innerWidth-.5,b=e.clientY/innerHeight-.5;fx(a*-18);fy(b*-10);sx(a*8);sy(b*5);};
      window.addEventListener('pointermove',mv,{passive:true});
      off.push(function(){window.removeEventListener('pointermove',mv)});
      loose.addEventListener('pointerenter',snap);loose.addEventListener('pointerleave',release);
    }
    return function(){dragOff.forEach(function(f){f()});off.forEach(function(f){f()});slices.forEach(function(s){s.remove()});svg.remove();root.classList.remove('anim');gsap.set([field,specs,loose,cam],{clearProps:'all'});};
  });
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){ScrollTrigger.refresh()});
})();
