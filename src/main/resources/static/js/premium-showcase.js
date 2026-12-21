(() => {
  'use strict';

  const canvas = document.getElementById('objectCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const stage = document.getElementById('showcase');
  const nameNode = document.getElementById('modelName');
  const descriptionNode = document.getElementById('modelDescription');
  const numberNode = document.getElementById('modelNumber');
  const choices = Array.from(document.querySelectorAll('.object-choice'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const C = {
    ink: '#10152e', navy: '#19234f', blue: '#5268ff', blueLight: '#a9b5ff',
    orange: '#ff7136', orangeLight: '#ffb07c', silver: '#bbc5d5', steel: '#74839c',
    white: '#f4f5fb', black: '#171c2d', aqua: '#50c7c5', aquaDark: '#218f9d',
    green: '#7bd5b0', gold: '#d7ad62', red: '#e66b69'
  };

  function mesh() { return { vertices: [], faces: [] }; }
  function face(m, ids, color) { m.faces.push({ ids, color }); }

  function addBox(m, x, y, z, w, h, d, color, accent) {
    const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2;
    const start=m.vertices.length;
    m.vertices.push([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1], [x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0], [x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1], [x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0], [x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1], [x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1]);
    const a=accent||color;
    face(m,[start,start+1,start+2,start+3],color);
    face(m,[start+4,start+5,start+6,start+7],shade(color,.72));
    face(m,[start+8,start+9,start+10,start+11],shade(color,.82));
    face(m,[start+12,start+13,start+14,start+15],shade(a,1.12));
    face(m,[start+16,start+17,start+18,start+19],shade(color,.62));
    face(m,[start+20,start+21,start+22,start+23],shade(color,.9));
  }

  function addCylinderY(m, x, y, z, radius, height, color, segments=24) {
    const base=m.vertices.length, top=[], bottom=[];
    for(let i=0;i<segments;i++){
      const a=i/segments*Math.PI*2, px=x+Math.cos(a)*radius, pz=z+Math.sin(a)*radius;
      bottom.push([px,y-height/2,pz]); top.push([px,y+height/2,pz]);
    }
    m.vertices.push(...bottom,...top);
    for(let i=0;i<segments;i++) face(m,[base+i,base+(i+1)%segments,base+segments+(i+1)%segments,base+segments+i],shade(color,.9+(i%4)*.035));
    face(m,Array.from({length:segments},(_,i)=>base+segments+i).reverse(),shade(color,1.13));
    face(m,Array.from({length:segments},(_,i)=>base+i),shade(color,.68));
  }

  function addTubeBetween(m, a, b, radius, color, segments=12) {
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    const len=Math.hypot(dx,dy,dz)||1, axis=[dx/len,dy/len,dz/len];
    let ref=Math.abs(axis[1])<.88?[0,1,0]:[1,0,0];
    let u=normalize(cross(axis,ref)),v=normalize(cross(axis,u));
    const base=m.vertices.length, ringA=[],ringB=[];
    for(let i=0;i<segments;i++){
      const t=i/segments*Math.PI*2, c=Math.cos(t)*radius,s=Math.sin(t)*radius;
      const off=[u[0]*c+v[0]*s,u[1]*c+v[1]*s,u[2]*c+v[2]*s];
      ringA.push([a[0]+off[0],a[1]+off[1],a[2]+off[2]]);
      ringB.push([b[0]+off[0],b[1]+off[1],b[2]+off[2]]);
    }
    m.vertices.push(...ringA,...ringB);
    for(let i=0;i<segments;i++) face(m,[base+i,base+(i+1)%segments,base+segments+(i+1)%segments,base+segments+i],shade(color,.78+(i%5)*.06));
    face(m,Array.from({length:segments},(_,i)=>base+segments+i),shade(color,1.18));
    face(m,Array.from({length:segments},(_,i)=>base+i).reverse(),shade(color,.65));
  }

  function addCurveTube(m, points, radius, color) {
    for(let i=0;i<points.length-1;i++) addTubeBetween(m,points[i],points[i+1],radius,color,10);
  }

  function addTorusXY(m, x, y, z, major, minor, color, segMajor=32, segMinor=10) {
    const base=m.vertices.length;
    for(let i=0;i<segMajor;i++){
      const u=i/segMajor*Math.PI*2;
      for(let j=0;j<segMinor;j++){
        const v=j/segMinor*Math.PI*2;
        const r=major+minor*Math.cos(v);
        m.vertices.push([x+r*Math.cos(u),y+r*Math.sin(u),z+minor*Math.sin(v)]);
      }
    }
    for(let i=0;i<segMajor;i++) for(let j=0;j<segMinor;j++){
      const a=base+i*segMinor+j,b=base+((i+1)%segMajor)*segMinor+j,c=base+((i+1)%segMajor)*segMinor+(j+1)%segMinor,d=base+i*segMinor+(j+1)%segMinor;
      face(m,[a,b,c,d],shade(color,.82+Math.sin(j/segMinor*Math.PI*2)*.16));
    }
  }

  function addSphere(m,x,y,z,rx,ry,rz,color,seg=18,rings=10){
    const base=m.vertices.length;
    for(let r=0;r<=rings;r++){
      const v=r/rings*Math.PI;
      for(let s=0;s<seg;s++){
        const u=s/seg*Math.PI*2;
        m.vertices.push([x+rx*Math.sin(v)*Math.cos(u),y+ry*Math.cos(v),z+rz*Math.sin(v)*Math.sin(u)]);
      }
    }
    for(let r=0;r<rings;r++) for(let s=0;s<seg;s++){
      const a=base+r*seg+s,b=base+r*seg+(s+1)%seg,c=base+(r+1)*seg+(s+1)%seg,d=base+(r+1)*seg+s;
      face(m,[a,b,c,d],shade(color,.78+.2*Math.cos((s/seg)*Math.PI*2)));
    }
  }

  function normalize(v){const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];}
  function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
  function shade(hex,factor){
    const n=parseInt(hex.slice(1),16),r=Math.min(255,Math.max(0,Math.round(((n>>16)&255)*factor))),g=Math.min(255,Math.max(0,Math.round(((n>>8)&255)*factor))),b=Math.min(255,Math.max(0,Math.round((n&255)*factor)));
    return `#${[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('')}`;
  }

  function makeModel(key){
    const m=mesh();
    if(key==='headphones'){
      const arc=[];for(let i=0;i<=32;i++){const t=Math.PI-i/32*Math.PI;arc.push([Math.cos(t)*.98,.03+Math.sin(t)*1.18,.02]);}
      addCurveTube(m,arc,.105,C.black);
      addBox(m,-.99,-.27,.02,.57,.95,.48,C.black,C.steel);
      addBox(m,.99,-.27,.02,.57,.95,.48,C.black,C.steel);
      addBox(m,-.99,-.27,.285,.38,.69,.035,C.steel);
      addBox(m,.99,-.27,.285,.38,.69,.035,C.steel);
      addBox(m,-.99,-.27,.31,.22,.52,.025,C.black);
      addBox(m,.99,-.27,.31,.22,.52,.025,C.black);
      addBox(m,0,.93,.01,.38,.12,.24,C.silver);
    } else if(key==='phone'){
      addBox(m,0,0,0,1.58,3.25,.2,C.black,C.steel);
      addBox(m,0,0,.112,1.43,3.08,.028,'#303b60');
      addBox(m,0,-.03,.132,1.32,2.93,.018,'#4b67c8');
      addBox(m,-.28,.83,.15,.47,.07,.012,'#8ca7fa');
      addBox(m,.26,.83,.15,.47,.07,.012,'#8ca7fa');
      addBox(m,0,-.15,.15,1.14,1.45,.018,'#22346e');
      addBox(m,0,-.89,.151,.34,.035,.012,'#d8e2ff');
      addSphere(m,-.49,1.43,.13,.09,.09,.035,C.steel,14,8);
      addSphere(m,-.25,1.43,.13,.09,.09,.035,C.blue,14,8);
      addBox(m,.79,.36,0,.035,.55,.08,C.silver);
      addBox(m,.79,-.28,0,.035,.34,.08,C.silver);
    } else if(key==='id'){
      const loop=[];for(let i=0;i<=28;i++){const t=i/28*Math.PI*2;loop.push([Math.cos(t)*.4,1.42+Math.sin(t)*.48,.0]);}
      addCurveTube(m,loop,.065,C.orange);
      addTubeBetween(m,[0,1.0,0],[0,.76,0],.07,C.gold,10);
      addBox(m,0,-.12,.0,2.15,1.58,.12,C.silver,C.blue);
      addBox(m,0,-.12,.075,2.0,1.43,.035,'#253b86');
      addBox(m,-.48,.18,.1,.44,.55,.025,'#b9caff');
      addSphere(m,-.48,.31,.12,.13,.13,.025,C.orange,14,8);
      addBox(m,.35,.39,.105,.75,.08,.015,C.white);
      addBox(m,.35,.18,.105,.75,.045,.015,'#91a6ef');
      addBox(m,.2,-.05,.105,1.05,.045,.015,'#91a6ef');
      addBox(m,.22,-.29,.105,.92,.045,.015,'#91a6ef');
      addBox(m,0,-.64,.105,1.56,.12,.018,C.orange);
    } else if(key==='keys'){
      addTorusXY(m,-.62,.43,.0,.48,.105,C.gold,36,12);
      addTorusXY(m,-.62,.43,.015,.28,.035,C.silver,28,8);
      addTubeBetween(m,[-.08,.02,0],[1.22,-.42,0],.09,C.silver,14);
      addBox(m,.54,-.19,.01,.16,.47,.17,C.silver);
      addBox(m,.95,-.32,.01,.16,.38,.17,C.gold);
      addTubeBetween(m,[-.02,-.05,.04],[.96,-.36,.04],.052,C.gold,10);
      addTubeBetween(m,[.15,.0,.04],[.15,-.29,.04],.085,C.silver,10);
      addTubeBetween(m,[.71,-.22,.04],[.71,-.49,.04],.08,C.gold,10);
      addTorusXY(m,-.46,.65,.08,.12,.04,C.orange,20,8);
    } else if(key==='bottle'){
      addCylinderY(m,0,-.12,0,.63,2.32,C.aqua,32);
      addCylinderY(m,0,1.12,0,.35,.34,C.aquaDark,24);
      addCylinderY(m,0,1.39,0,.39,.28,C.black,24);
      addCylinderY(m,0,-.12,.0,.645,.12,C.aquaDark,32);
      addBox(m,0,.12,.64,.68,.46,.035,'#83e0dc');
      addBox(m,0,-.12,.65,.68,.08,.025,C.white);
      addBox(m,0,-.33,.65,.68,.08,.025,C.white);
      addTubeBetween(m,[.26,1.52,0],[.83,1.78,0],.055,C.orange,10);
      addTubeBetween(m,[.83,1.78,0],[1.0,1.45,0],.055,C.orange,10);
    } else if(key==='watch'){
      addBox(m,0,1.05,0,.86,1.14,.24,C.black,C.silver);
      addBox(m,0,-1.05,0,.86,1.14,.24,C.black,C.silver);
      addBox(m,0,0,.02,1.52,1.54,.42,C.gold,C.silver);
      addBox(m,0,0,.245,1.34,1.36,.045,'#151b30');
      addTubeBetween(m,[0,0,.255],[0,0,.325],.50,'#222b49',32);
      addTorusXY(m,0,0,.34,.47,.045,C.silver,32,10);
      addTubeBetween(m,[0,.02,.33],[0,.42,.34],.024,C.white,8);
      addTubeBetween(m,[0,.02,.34],[.3,-.2,.34],.022,C.orange,8);
      addSphere(m,0,.02,.36,.06,.06,.035,C.white,12,8);
      addBox(m,.79,.18,0,.16,.36,.2,C.gold);
      addBox(m,0,1.12,.14,.33,.13,.08,C.orange);
      addBox(m,0,-1.12,.14,.33,.13,.08,C.orange);
    }
    return m;
  }

  const models={
    headphones:{name:'STUDIO HEADPHONES',desc:'A sound worth finding again.',short:'Headphones',num:'01'},
    phone:{name:'SMARTPHONE',desc:'A thousand memories in one place.',short:'Phone',num:'02'},
    id:{name:'STUDENT ID',desc:"More than a card. It is your campus identity.",short:'Student ID',num:'03'},
    keys:{name:'KEY RING',desc:'The little thing that gets you home.',short:'Keys',num:'04'},
    bottle:{name:'WATER BOTTLE',desc:'Refill. Reuse. Return.',short:'Bottle',num:'05'},
    watch:{name:'WRIST WATCH',desc:'Time matters. So do the things we carry.',short:'Watch',num:'06'}
  };

  let activeKey='headphones';
  let activeMesh=makeModel(activeKey);
  let yaw=-.42,pitch=-.14,dragging=false,lastX=0,lastY=0,autoSpin=true;
  let width=0,height=0,dpr=1,lastFrame=0,raf=0;
  let transition=0;

  function choose(key){
    if(!models[key]||key===activeKey)return;
    activeKey=key;activeMesh=makeModel(key);transition=1;
    const meta=models[key];
    nameNode.textContent=meta.name;descriptionNode.textContent=meta.desc;numberNode.textContent=meta.num;
    choices.forEach(btn=>{const on=btn.dataset.model===key;btn.classList.toggle('is-active',on);btn.setAttribute('aria-pressed',String(on));});
    autoSpin=true;
  }
  choices.forEach(btn=>btn.addEventListener('click',()=>choose(btn.dataset.model)));

  function resize(){
    const rect=stage.getBoundingClientRect();
    width=Math.max(1,rect.width);height=Math.max(1,rect.height);
    dpr=Math.min(window.devicePixelRatio||1,1.5);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  const observer=new ResizeObserver(resize);observer.observe(stage);resize();

  canvas.addEventListener('pointerdown',e=>{dragging=true;autoSpin=false;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;yaw+=dx*.009;pitch=Math.max(-.72,Math.min(.72,pitch+dy*.007));});
  const stopDrag=()=>{dragging=false;};
  canvas.addEventListener('pointerup',stopDrag);canvas.addEventListener('pointercancel',stopDrag);canvas.addEventListener('lostpointercapture',stopDrag);
  canvas.addEventListener('pointerleave',()=>{if(!dragging)autoSpin=true;});
  stage.addEventListener('dblclick',()=>{yaw=-.42;pitch=-.14;autoSpin=true;});

  function rotatePoint(p,ry,rx){
    const cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);
    const x=p[0]*cy+p[2]*sy,z=-p[0]*sy+p[2]*cy;
    return [x,p[1]*cx-z*sx,p[1]*sx+z*cx];
  }
  function shadeFace(hex,normal){
    const light=normalize([-.42,.75,.58]);
    const diff=Math.max(0,normal[0]*light[0]+normal[1]*light[1]+normal[2]*light[2]);
    return shade(hex,.48+diff*.66);
  }
  function project(p,scale,camera,cx,cy){
    const zf=camera-p[2];const persp=camera/Math.max(2.5,zf);
    return [cx+p[0]*scale*persp,cy-p[1]*scale*persp];
  }
  function draw(time){
    if(!width||!height)return;
    ctx.clearRect(0,0,width,height);
    const cx=width*.5,cy=height*.49;
    const fit=Math.min(width*.26,height*.235);
    const camera=7.6;

    // Soft studio floor shadow and a quiet measurement reticle.
    ctx.save();ctx.translate(cx,height*.77);ctx.scale(1,.28);const sh=ctx.createRadialGradient(0,0,1,0,0,fit*2.45);sh.addColorStop(0,'rgba(0,0,0,.38)');sh.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=sh;ctx.beginPath();ctx.arc(0,0,fit*2.45,0,Math.PI*2);ctx.fill();ctx.restore();

    if(autoSpin&&!dragging&&!reducedMotion)yaw+=.0018;
    const rx=pitch+Math.sin(time*.00045)*.025;
    const transformed=activeMesh.vertices.map(p=>rotatePoint(p,yaw,rx));
    const renderFaces=[];
    for(const f of activeMesh.faces){
      const v=f.ids.map(i=>transformed[i]);
      if(v.some(p=>!p))continue;
      const n=normalize(cross([v[1][0]-v[0][0],v[1][1]-v[0][1],v[1][2]-v[0][2]],[v[2][0]-v[0][0],v[2][1]-v[0][1],v[2][2]-v[0][2]]));
      const depth=v.reduce((sum,p)=>sum+p[2],0)/v.length;
      renderFaces.push({v,depth,color:shadeFace(f.color,n)});
    }
    renderFaces.sort((a,b)=>a.depth-b.depth);
    const pop=transition>0?1+(1-transition)*.045:1;
    for(const f of renderFaces){
      ctx.beginPath();
      f.v.forEach((p,i)=>{const q=project(p,fit*pop,camera,cx,cy);if(i===0)ctx.moveTo(q[0],q[1]);else ctx.lineTo(q[0],q[1]);});
      ctx.closePath();ctx.fillStyle=f.color;ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.075)';ctx.lineWidth=.65;ctx.stroke();
    }
    if(transition>0)transition=Math.max(0,transition-.055);
  }

  function loop(t){
    raf=requestAnimationFrame(loop);
    if(t-lastFrame<28)return;
    lastFrame=t;draw(t);
  }
  if(!reducedMotion)raf=requestAnimationFrame(loop);else draw(0);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);}else if(!reducedMotion){lastFrame=0;raf=requestAnimationFrame(loop);}});
})();
