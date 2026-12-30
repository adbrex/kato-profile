(() => {
  const nav = document.querySelector('.rail nav');
  const items = Array.from(nav.querySelectorAll('a')).map(a => ({a, target:document.querySelector(a.hash)})).filter(i=>i.target);
  let last,queued=false;
  function current(){
    queued=false;
    const top = Math.min(170,innerHeight*.25);
    const here = items.filter(i=>i.target.getBoundingClientRect().top<=top).pop();
    if(here===last)return;
    if(last)last.a.removeAttribute('aria-current');
    if(here){
      here.a.setAttribute('aria-current','location');
      const menu=nav.getBoundingClientRect(), link=here.a.getBoundingClientRect();
      if(link.bottom>menu.bottom || link.top<menu.top)nav.scrollTop+=link.top-menu.top-menu.height/2;
    }
    last=here;
  }
  function watch(){ if(!queued){queued=true;requestAnimationFrame(current)} }
  if(nav){addEventListener('scroll',watch,{passive:true});addEventListener('resize',watch);current()}
  const dialog=document.getElementById('viewer');
  if(dialog && typeof dialog.showModal==='function'){
    const pop=dialog.querySelector('div'), desc=dialog.querySelector('p');
    let opener=null;
    function zoom(pic){
      opener=pic;
      const enlarged = new Image();
      enlarged.src=pic.src;
      enlarged.alt=pic.alt;
      pop.replaceChildren(enlarged);
      const cap=pic.closest('figure').querySelector('figcaption');
      desc.textContent=cap?cap.textContent:pic.alt;
      dialog.showModal()
    }
    document.querySelectorAll('.images img').forEach(pic=>{
      pic.tabIndex=0;
      pic.setAttribute('aria-haspopup','dialog');
      pic.setAttribute('role','button');
      pic.setAttribute('aria-label','写真を拡大　'+pic.alt);
      pic.addEventListener('click',()=>zoom(pic));
      pic.addEventListener('keydown',ev=>{
        if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); zoom(pic) }
      });
    });
    dialog.addEventListener('click',ev=>{
      if(ev.target===dialog && !dialog.contains(document.elementFromPoint(ev.clientX,ev.clientY)))dialog.close();
      else if(ev.target===dialog){
        const r=dialog.getBoundingClientRect();
        if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close();
      }
    });
    dialog.addEventListener('close',()=>{pop.replaceChildren();if(opener)opener.focus({preventScroll:true})})
  }
  const letter=document.querySelectorAll('.actions a.primary');
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{threshold:1});
    letter.forEach(a=>io.observe(a));
  }
  const faq = Array.from(document.querySelectorAll('.story details'));
  let prior=[];
  addEventListener('beforeprint',()=>{prior=faq.filter(f=>f.open);faq.forEach(f=>f.open=true)});
  addEventListener('afterprint',()=>faq.forEach(f=>f.open=prior.includes(f)));
})();
