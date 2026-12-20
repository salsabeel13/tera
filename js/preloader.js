/* Preloader: draws the car on the ring while the real assets load, then opens the page.
   Exposes window.terraPre (a Promise) so main.js can start the hero once the loader is opening. */
(function(){
  var pre=document.getElementById('pre'); if(!pre)return;
  var iris=document.querySelector('.pre-iris'), num=document.getElementById('preN'), msg=document.getElementById('preMsg');
  var resolve, ready=new Promise(function(r){resolve=r}); window.terraPre=ready;
  var rm=matchMedia('(prefers-reduced-motion:reduce)').matches, t0=performance.now(), hero=false, win=false, fnt=false, p=0, last=-1, done=false;
  var words=[[88,'Final polish'],[60,'Stitching the leather'],[30,'Fitting the engine'],[0,'Stamping the body']];
  var img=new Image(); img.onload=img.onerror=function(){hero=true}; img.src='images/car-hero.webp';
  if(document.readyState==='complete')win=true; else window.addEventListener('load',function(){win=true});
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){fnt=true},function(){fnt=true});
  /* hold the page still, and keep the first touch or scroll from cancelling the intro behind the loader */
  var evs=['wheel','touchstart','touchmove','keydown','pointerdown'], keys={' ':1,ArrowUp:1,ArrowDown:1,PageUp:1,PageDown:1,Home:1,End:1};
  function blk(e){e.stopImmediatePropagation();if(e.type==='keydown'){if(keys[e.key])e.preventDefault();}else if(e.type==='wheel'||e.type==='touchmove')e.preventDefault();}
  evs.forEach(function(n){window.addEventListener(n,blk,{capture:true,passive:false})});
  function fin(){evs.forEach(function(n){window.removeEventListener(n,blk,true)});pre.remove();if(iris)iris.remove();resolve();}
  function open(){
    pre.classList.add('done'); msg.textContent='Ready';
    if(rm){setTimeout(function(){pre.style.transition='opacity .3s';pre.style.opacity=0;resolve();setTimeout(fin,320)},150);return;}
    setTimeout(function(){
      var s=performance.now(), dur=1150, R=Math.hypot(innerWidth,innerHeight)/2+90;
      setTimeout(resolve,320);
      (function step(now){
        var k=Math.min(1,(now-s)/dur), r=(1-Math.pow(1-k,3))*R;
        pre.style.setProperty('--r',r.toFixed(1)+'px');
        iris.style.width=iris.style.height=(2*r)+'px'; iris.style.opacity=k<.85?1:(1-k)/.15;
        if(k<1)requestAnimationFrame(step);else fin();
      })(s);
    },560);
  }
  function frame(now){
    var el=now-t0, cap=(hero?55:0)+(win?25:0)+(fnt?20:0), goal=Math.min(cap,Math.min(100,el/(rm?400:1900)*100));
    if(el>9000)goal=100;
    p+=(goal-p)*(rm?.35:.08); if(goal>=100&&100-p<.2)p=100;
    pre.style.setProperty('--p',p.toFixed(2));
    var n=Math.round(p);
    if(n!==last){last=n;num.textContent=String(n).padStart(3,'0');for(var i=0;i<words.length;i++)if(n>=words[i][0]){if(!done&&msg.textContent!==words[i][1])msg.textContent=words[i][1];break;}}
    if(p>=100){done=true;open();return;}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
