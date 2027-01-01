(() => {
  const svg = document.querySelector('.playground');
  const ball = svg.querySelector('#ball');
  const trace = svg.querySelector('#trace');
  const trail = svg.querySelector('#trail');
  const bug = svg.querySelector('#walker');
  const [chick1, chick2, bunny, king] = ['#chick1','#chick2','#bunny','#king'].map(id => svg.querySelector(id));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bricks = [
    {x:148, y:84, color:'#ffcc39'},
    {x:246, y:120, color:'#ff8075'},
    {x:334, y:84, color:'#b095ef'}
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

  // 2048 Animal Island: two chicks slide together and turn into a bunny, then it starts again.
  const size = (node,x,y,s) => node.setAttribute('transform', 'translate('+x+' '+y+') scale('+s+')');
  const part = (t,from,to) => Math.max(0,Math.min(1,(t-from)/(to-from)));
  function animals(t) {
    const near = part(t,2600,3000)**2, back = part(t,6300,6650), merged = t>=3000 && t<6300;
    const hop = at => 9*Math.sin(Math.PI*part(t,at,at+380));
    const s = t<3000 ? 1 : back;
    size(chick1, 40+(t<3000 ? 29*near : 0), 244-near-hop(700), s);
    size(chick2, 98-(t<3000 ? 29*near : 0), 241+2*near-hop(1100), s);
    const pop = part(t,3000,3420);
    size(bunny, 69, 243-hop(4300), merged ? .8+.2*pop+.3*Math.sin(Math.PI*pop) : t<3000 ? 0 : 1-back);
  }

  // Grabby Kings: the king paces in front of his home. When the bug has come close he runs after it,
  // jumps for joy and walks back. Turn 0 is where the bug turns round; places are parts of the line.
  let lift=5;
  function guard(turn,bugAt,delta) {
    if (turn<0) turn+=2*Math.PI;
    const home=.92, out=.7;
    let at=home, high=5;
    if (turn<1.7) at=Math.min(home,Math.max(out,bugAt+.165)); // after the bug
    else if (turn<2.2) { at=out; high=11; } // it is gone
    else if (turn<3.1) at=out+(home-out)*part(turn,2.2,3.1);
    else if (turn<5.3) at=home-.1*Math.sin(2*Math.PI*part(turn,3.1,5.3))**2;
    else high=9; // here it comes
    lift+=(high-lift)*Math.min(1,delta/200);
    const p=trail.getPointAtLength(length*at);
    move(king,p.x,p.y+3-lift*Math.abs(Math.sin(clock/140)),5*Math.sin(clock/120));
  }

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
    const phase=clock/3500-1;
    const p=trail.getPointAtLength(length*(.555+.215*Math.sin(phase)));
    move(bug,p.x,p.y-Math.abs(Math.sin(clock/100))*3,4*Math.sin(clock/100));
    facing.setAttribute('transform',Math.cos(phase)<0?'scale(-1 1)':'');
    animals(clock%7000);
    guard((phase-Math.PI/2)%(2*Math.PI),.555+.215*Math.sin(phase),delta);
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
