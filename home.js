(() => {
  const svg = document.querySelector('.playground');
  const ball = svg.querySelector('#ball');
  const trace = svg.querySelector('#trace');
  const trail = svg.querySelector('#trail');
  const bug = svg.querySelector('#walker');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bricks = [
    {x:148, y:92, color:'#ffcc39'},
    {x:265, y:156, color:'#ff8075'},
    {x:346, y:116, color:'#b095ef'}
  ];
  const move = (node,x,y,angle=0) => node.setAttribute('transform', 'translate('+x+' '+y+') rotate('+angle+')');
  bricks.forEach((brick,i) => {
    const group = document.createElementNS(svg.namespaceURI,'g');
    group.setAttribute('class','brick');
    group.setAttribute('role','button');
    group.setAttribute('tabindex','0');
    group.setAttribute('aria-label','消除磚塊 / Break brick '+(i+1));
    move(group,brick.x,brick.y);
    group.innerHTML = '<rect x="-40" y="-17" width="80" height="58" fill="transparent"/><rect x="-36" width="72" height="24" rx="5" fill="'+brick.color+'"/>';
    function pop() {
      if (brick.gone) return;
      brick.gone = true;
      group.classList.add('gone');
      group.setAttribute('aria-disabled','true');
      setTimeout(() => {
        brick.gone = false;
        group.classList.remove('gone');
        group.removeAttribute('aria-disabled');
      },2500);
    }
    group.addEventListener('click',pop);
    group.addEventListener('keydown',e => {
      if (e.key==='Enter' || e.key===' ') { e.preventDefault(); pop(); }
    });
    svg.append(group);
  });

  // Each arc lands one ball radius above the next intact brick.
  const stops = [bricks[0],bricks[1],bricks[2],bricks[1]];
  const length = trail.getTotalLength();
  let index=1, start=stops[0], end=stops[1], elapsed=440, clock=0, last=0, frame, visible=false;
  const facing = bug.querySelector("use");
  function tick(now) {
    const delta = last ? Math.min(now-last,50) : 0;
    last=now;
    elapsed+=delta;
    clock+=delta;
    if (elapsed>=1080) {
      elapsed-=1080;
      start=end;
      for(let n=0;n<stops.length;n++) {
        index=(index+1)%stops.length;
        if(!stops[index].gone && stops[index]!==start) break;
      }
      end=stops[index].gone ? {x:220,y:232} : stops[index];
    }
    const t=elapsed/1080;
    function point(u) {
      return [start.x+(end.x-start.x)*u, start.y-18+(end.y-start.y)*u-Math.min(284,2*(start.y+end.y-88))*u*(1-u)];
    }
    const pos=point(t);
    move(ball,...pos,12*Math.sin(t*Math.PI));
    const tail=[];
    for(let j=0;j<=14;j++) tail.push(point(Math.max(0,t-.46+j*.03)));
    trace.setAttribute('d','M'+tail.join(' L'));
    const phase=clock/4200-1;
    const p=trail.getPointAtLength(length*(.5+.41*Math.sin(phase)));
    move(bug,p.x,p.y-Math.abs(Math.sin(clock/100))*3,4*Math.sin(clock/100));
    facing.setAttribute('transform',Math.cos(phase)<0?'scale(-1 1)':'');
    frame=requestAnimationFrame(tick);
  }
  function play() {
    cancelAnimationFrame(frame);
    last=0;
    if (visible && !reduced.matches && !document.hidden) frame=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; play();}).observe(svg);
  reduced.addEventListener('change',play);
  document.addEventListener('visibilitychange',play);
})();
