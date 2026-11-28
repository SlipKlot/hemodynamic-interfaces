// All coordinates used to locate anatomical landmarks are at half the reference
// artwork's 1672 × 941 resolution. The cached textures retain the native pixels.
const textures = new WeakMap();
const colors = { ink: '#e6efed', muted: '#a7b9bf', line: '#31454b', gold: '#f2ba75', vein: '#81c5e5', artery: '#fa9989' };
const tau = 2 * Math.PI;
const smooth = v => v * v * (3 - 2 * v);

function label(c, str, x, y, size = 15, color = colors.ink, align = 'left') {
  c.fillStyle = color;
  c.font = '500 ' + size + 'px system-ui, sans-serif';
  c.textAlign = align;
  c.fillText(str, x, y);
}

function line(c, points, color, width = 1) {
  c.beginPath();
  points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function texture(img, scene) {
  if (textures.has(img)) return textures.get(img);
  const cv = document.createElement('canvas');
  const area = scene === 1 ? [0, 30, 580, 374] : [0, 38, 293, 265];
  const [ox, oy, w, h] = area;
  cv.width = w * 2;
  cv.height = h * 2;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, ox*2, oy*2, w*2, h*2, 0, 0, w*2, h*2);
  // Remove the baked-in captions and trend contours before drawing the live
  // overlays. A frontier fill extends adjacent raster colors into each mask.
  const frame = g.getImageData(0, 0, cv.width, cv.height);
  const mask = new Uint8Array(cv.width * cv.height);
  const rect = (x, y, width, height) => {
    const left = Math.max(0, Math.floor((x-ox)*2));
    const right = Math.min(cv.width, Math.ceil((x+width-ox)*2));
    for (let j = Math.max(0, Math.floor((y-oy)*2)); j < Math.min(cv.height, Math.ceil((y+height-oy)*2)); j++) {
      mask.fill(1, j*cv.width+left, j*cv.width+right);
    }
  };
  function maskLight(box, mode) {
    const [x,y,width,height]=box;
    for(let j=Math.max(0,2*(y-oy));j<Math.min(cv.height,2*(y+height-oy));j++) {
      for(let i=Math.max(0,2*(x-ox));i<Math.min(cv.width,2*(x+width-ox));i++) {
        const k=4*(j*cv.width+i), r=frame.data[k], v=frame.data[k+1], b=frame.data[k+2];
        const mark=mode==='contour' ? (r>217 && v>135) : Math.min(r,v,b)>142;
        if(mark) rect(ox+i/2-.65,oy+j/2-.65,1.8,1.8);
      }
    }
  }
  if(scene===1) {
    for(const box of [[184,79,52,26],[360,97,52,37],[327,202,80,26],
      [239,279,39,14],[353,298,56,25],[447,280,53,17],[536,223,43,41],
      [310,362,130,32],[34,177,20,17],[86,240,20,17],[144,149,22,14],[144,217,20,18],
      [246,90,14,14],[491,126,15,12],[549,271,15,19],[219,204,30,14],
      [152,326,24,14],[46,301,20,22]]) maskLight(box,'text');
  } else {
    maskLight([126,104,125,165],'contour');
  }
  const pixels = frame.data, stride = cv.width, len = mask.length;
  const queue = new Int32Array(len);
  let tail=0, head=0;
  for(let p=0;p<len;p++) {
    if(!mask[p]) continue;
    if ((p%stride && !mask[p-1]) || (p%stride<stride-1 && !mask[p+1]) ||
        (p>=stride && !mask[p-stride]) || (p+stride<len && !mask[p+stride])) {
      queue[tail++]=p; mask[p]=2;
    }
  }
  while(head<tail) {
    const p=queue[head++], row=Math.floor(p/stride), col=p%stride;
    const neighbours=[];
    if(col) neighbours.push(p-1);
    if(col+1<stride) neighbours.push(p+1);
    if(row) neighbours.push(p-stride);
    if(p+stride<len) neighbours.push(p+stride);
    let r=0,g=0,b=0,n=0;
    for(const k of neighbours) if(!mask[k]) {
      r+=pixels[4*k]; g+=pixels[4*k+1]; b+=pixels[4*k+2]; n++;
    }
    if(n) { pixels[4*p]=r/n; pixels[4*p+1]=g/n; pixels[4*p+2]=b/n; }
    mask[p]=0;
    for(const k of neighbours) if(mask[k]===1) {mask[k]=2; queue[tail++]=k;}
  }
  g.putImageData(frame,0,0);
  const result={cv,area};
  textures.set(img,result);
  return result;
}

export function cycle(scene,u,phase) {
  const ed=scene===1 ? 114+18*u : 130;
  const es=scene===1 ? 54+3*u : 52+19*u;
  const endPressure=scene===1 ? 94+6*u : 100+41*u;
  const filling=scene===1 ? 7+3*u : 9;
  let v,p,velocity=0;
  if(phase<.46) {
    const q=smooth(phase/.46);
    v=es+(ed-es)*q; p=3+(filling-3)*q*q;
  } else if(phase<.53) {
    const q=smooth((phase-.46)/.07);
    v=ed; p=filling+(endPressure*.80-filling)*q;
  } else if(phase<.84) {
    const q=(phase-.53)/.31;
    v=ed-(ed-es)*(.5-.5*Math.cos(Math.PI*q));
    p=endPressure*(.80+.20*q+.26*Math.sin(Math.PI*q));
    velocity=Math.sin(Math.PI*q)*(ed-es)*Math.PI/(2*3*.31*.84*100);
  } else {
    const q=smooth((phase-.84)/.16);
    v=es; p=endPressure+(3-endPressure)*q;
  }
  return {ed,es,v,p,velocity};
}

function dot(c,x,y,r,color) {
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
}

// Smooth quadratic streamlines with beads moving only in the indicated phase.
function stream(c,points,q,color,count=4) {
  if(q<0 || q>1) return;
  const [[a,b],[d,e],[f,g]]=points;
  for(let i=0;i<count;i++) {
    const k=(q*1.2-i*.14);
    if(k<0 || k>1) continue;
    const j=1-k;
    const x=j*j*a+2*j*k*d+k*k*f, y=j*j*b+2*j*k*e+k*k*g;
    c.save();c.globalAlpha=.9;c.shadowColor=color;c.shadowBlur=4;
    dot(c,x,y,2.25,color);c.restore();
  }
}

function plaque(c,x,y,w,h,str,size=10) {
  c.fillStyle='#0b1820';c.strokeStyle='#465960';c.lineWidth=.8;
  c.beginPath();c.roundRect(x,y,w,h,4);c.fill();c.stroke();
  label(c,str,x+w/2,y+h/2+size*.34,size,'#eaf0ed','center');
}

// Two separable raster warps move the original bronchovascular markings and
// pleural borders together. The trachea, upper lung apices and patch edges
// remain anchored; basal excursion is larger than hilar excursion.
const lungSurfaces = new WeakMap();
const inspirationSeconds=1.65, breathSeconds=4.3;
export function breathing(time) {
  const elapsed=((time%breathSeconds)+breathSeconds)%breathSeconds;
  const inspiration=elapsed<inspirationSeconds;
  return {inspiration, expansion:inspiration?smooth(elapsed/inspirationSeconds):1-smooth((elapsed-inspirationSeconds)/(breathSeconds-inspirationSeconds))};
}
function drawBreathingLungs(c,cv,time) {
  const x0=268, y0=32, width=238, height=181;
  const inflate=breathing(time).expansion;
  if(inflate<.001) return;
  let surface=lungSurfaces.get(cv);
  if(!surface) {
    const buffer=document.createElement('canvas');
    buffer.width=width*2;buffer.height=height*2;
    surface={buffer,g:buffer.getContext('2d')};
    lungSurfaces.set(cv,surface);
  }
  const {buffer,g}=surface;
  const xKnots=[268,284,313,345,378,396,435,467,486,506];
  const lateral=[0,-2,-7,-3,0,1,5,8,3,0];
  const row=4;
  for(let y=y0;y<y0+height;y+=row) {
    const dh=Math.min(row,y0+height-y);
    const strength=Math.min(1,Math.max(0,(y-39)/92),Math.max(0,(213-y)/29))*inflate;
    const start=(y-y0)*2;
    for(let i=0;i<xKnots.length-1;i++) {
      const from=xKnots[i],to=xKnots[i+1];
      const a=from+lateral[i]*strength,b=to+lateral[i+1]*strength;
      g.drawImage(cv,from*2,(y-30)*2,(to-from)*2,dh*2,
        (a-x0)*2,start,(b-a)*2+.18,dh*2);
    }
  }
  const yKnots=[32,52,87,115,153,189,213], descent=[0,0,1,3,8,13,0];
  const column=4;
  for(let x=x0;x<x0+width;x+=column) {
    const dw=Math.min(column,x0+width-x);
    const lobe=Math.max(
      Math.exp(-Math.pow((x-317)/35,2)),Math.exp(-Math.pow((x-449)/35,2))
    );
    const taper=Math.min(1,(x-x0)/14,(x0+width-x)/14);
    const strength=inflate*lobe*taper;
    for(let i=0;i<yKnots.length-1;i++) {
      const from=yKnots[i],to=yKnots[i+1];
      const a=from+descent[i]*strength,b=to+descent[i+1]*strength;
      c.drawImage(buffer,(x-x0)*2,(from-y0)*2,dw*2,(to-from)*2,
        x,a,dw+.10,b-a+.10);
    }
  }
}

// Landmarks trace three visible channels from the feeding arteriole (left)
// into the collecting venule (right). Arc length keeps cell speed continuous
// through each bifurcation. The small discs are enlarged for visibility.
const capillaryLandmarks = [
  [[279,304],[296,300],[312,296],[323,290],[334,283],[345,275],[357,272],[371,270],[383,272],[397,275],[409,280],[420,286],[428,293],[436,298],[453,301]],
  [[280,305],[297,300],[311,297],[326,296],[339,301],[351,299],[364,291],[376,292],[385,294],[399,290],[411,287],[420,289],[430,295],[439,300],[454,302]],
  [[280,311],[292,316],[306,315],[315,316],[322,321],[330,329],[340,333],[350,332],[359,335],[371,342],[383,341],[391,334],[400,330],[409,328],[417,321],[426,313],[434,305],[441,302],[454,303]],
];

function traceBranch(knots) {
  const samples=[], lengths=[];
  let total=0;
  for(let i=0;i<knots.length-1;i++) {
    const p0=knots[Math.max(0,i-1)],p1=knots[i],p2=knots[i+1],p3=knots[Math.min(knots.length-1,i+2)];
    for(let j=0;j<6;j++) {
      const f=j/6, f2=f*f, f3=f2*f;
      const xy=[0,1].map(d=>.5*(2*p1[d]+(-p0[d]+p2[d])*f+
        (2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*f2+(-p0[d]+3*p1[d]-3*p2[d]+p3[d])*f3));
      if(samples.length) total+=Math.hypot(xy[0]-samples.at(-1)[0],xy[1]-samples.at(-1)[1]);
      samples.push(xy);lengths.push(total);
    }
  }
  const last=knots.at(-1);
  total+=Math.hypot(last[0]-samples.at(-1)[0],last[1]-samples.at(-1)[1]);
  samples.push(last);lengths.push(total);
  return {samples,lengths,total};
}

const capillaryBranches=capillaryLandmarks.map(traceBranch);
function drawCapillaryCells(c,time,preload) {
  capillaryBranches.forEach(({samples,lengths,total},branch)=>{
    const speed=(24+preload*6)*[1,.92,.80][branch];
    const distance=time*speed+1.1*Math.sin(tau*time/.84);
    for(let cell=0;cell<5;cell++) {
      const target=((distance+cell*total/5+branch*12)%total+total)%total;
      let a=0,b=lengths.length-1;
      while(b-a>1) {
        const mid=(a+b)>>1;
        if(lengths[mid]<=target) a=mid; else b=mid;
      }
      const f=(target-lengths[a])/(lengths[b]-lengths[a]);
      const [x,y]=samples[a],dx=samples[b][0]-x,dy=samples[b][1]-y;
      const along=target/total;
      c.save();c.translate(x+f*dx,y+f*dy);c.rotate(Math.atan2(dy,dx));
      c.fillStyle=along<.45?'#ffac8f':'#e992ae';
      c.strokeStyle='#752c41';c.lineWidth=.72;
      c.beginPath();c.ellipse(0,0,3.0,1.8,0,0,tau);c.fill();c.stroke();
      c.beginPath();c.ellipse(0,0,1.28,.65,0,0,tau);c.fillStyle='#a9485b';c.fill();
      c.restore();
    }
  });
}

function imageAnatomy(c,img,scene,phase,u,lv,ru,t,showVolumes=true) {
  if(!img || !img.complete || !img.naturalWidth) return;
  const {cv,area:[ox,oy,w,h]}=texture(img,scene);
  const scale=scene===1 ? 1.10 : 1.52;
  const left=scene===1 ? 12 : 94;
  const top=scene===1 ? 54 : 54;
  c.save();c.translate(left-ox*scale,top-oy*scale);c.scale(scale,scale);
  // Rows are locally stretched around the LV cavity. Chamber base, external
  // vessels and the far field remain anchored to their reference landmarks.
  const cx=scene===1 ? 153 : 176;
  const cy=scene===1 ? 222 : 174;
  const radius=scene===1 ? 38 : 74;
  const height=scene===1 ? 65 : 89;
  const displacement=(lv.v-105)*(scene===1?.15:.31);
  const strip=2;
  for(let y=oy;y<oy+h;y+=strip) {
    const row=Math.min(strip,oy+h-y);
    const dy=(y-cy)/height;
    if(Math.abs(dy)>=1) {
      c.drawImage(cv,0,(y-oy)*2,w*2,row*2,ox,y,w,row);
      continue;
    }
    const mid=cx+(y-cy)*(scene===1 ? .15 : .45);
    const bounds=[ox,mid-radius,mid-radius*.57,mid,mid+radius*.57,mid+radius,ox+w];
    const dx=displacement*(1-dy*dy);
    const dest=bounds.map((v,i)=>v+(i===2?-dx:i===4?dx:0));
    for(let i=0;i<bounds.length-1;i++) {
      c.drawImage(cv,(bounds[i]-ox)*2,(y-oy)*2,(bounds[i+1]-bounds[i])*2,row*2,
        dest[i],y,dest[i+1]-dest[i],row+.12);
    }
  }
  const filling=phase/.46, ejecting=(phase-.53)/.31;
  if(scene===1) {
    drawBreathingLungs(c,cv,t);
    drawCapillaryCells(c,t,u);
    stream(c,[[43,176],[48,217],[106,253]],filling,colors.vein);
    stream(c,[[148,161],[133,191],[161,250]],filling,colors.artery);
    stream(c,[[107,246],[86,196],[101,158]],ejecting,colors.vein);
    stream(c,[[106,151],[132,100],[216,94]],ejecting,colors.vein);
    // LV ejection crosses the outflow tract towards the ascending aortic root.
    stream(c,[[161,244],[133,198],[117,181]],ejecting,colors.artery);
    stream(c,[[82,140],[55,107],[90,79]],ejecting,colors.artery);
    stream(c,[[201,228],[248,192],[285,229]],ejecting,colors.artery);
    stream(c,[[213,327],[167,346],[90,331]],(phase+.25)%1,colors.vein);
    plaque(c,130,46,155,22,ru?'ПЖ → лёгочная артерия':'RV → pulmonary artery',11);
    plaque(c,201,174,96,22,ru?'ЛЖ → артерии':'LV → arteries',10);
    plaque(c,229,247,123,23,ru?'Артериола → капилляры':'Arteriole → capillaries',9.5);
    plaque(c,412,249,120,23,ru?'Капилляры → венула':'Capillaries → venule',9.5);
    c.fillStyle='#07151f';c.fillRect(5,338,126,63);
    label(c,ru?'Артериальная кровь':'Arterial blood',16,361,10,colors.artery);
    label(c,ru?'Венозная кровь':'Venous blood',16,380,10,colors.vein);
    label(c,ru?'ПП':'RA',43,190,11,'#fff','center');
    label(c,ru?'ПЖ':'RV',97,249,11,'#fff','center');
    label(c,ru?'ЛП':'LA',153,157,11,'#fff','center');
    label(c,ru?'ЛЖ':'LV',156,230,11,'#fff','center');
    label(c,ru?'Лёгкие':'Lungs',384,115,13,'#fff','center');
    label(c,ru?'Ткань':'Tissue',377,368,13,'#fff','center');
  } else {
    stream(c,[[200,219],[156,162],[143,108]],ejecting,colors.gold,6);
    const cavityLeft=162-displacement*.82;
    label(c,ru?'ЛЖ':'LV',cavityLeft+20,197,15,'#fff','center');
    plaque(c,24,62,73,36,ru?'Клапан аорты':'Aortic valve',8.5);
    c.fillStyle='#07151f';c.fillRect(225,38,69,20);
    c.fillStyle='#0a161e';c.fillRect(6,232,133,64);
    if(showVolumes){
      label(c,(ru?'КДО  ':'EDV  ')+Math.round(lv.ed)+(ru?' мл':' mL'),14,255,12);
      label(c,(ru?'КСО  ':'ESV  ')+Math.round(lv.es)+(ru?' мл':' mL'),14,277,12,colors.gold);
    }
  }
  c.restore();
}

// The PLR views use the practice patient's chamber index and forward stroke volume.
export function caseCirculation(c,img,t,state,lang) {
  const phase=t/.84%1, lv=cycle(1,state.lvSize,phase);
  c.save();c.translate(31,0);c.scale(.51,.51);c.translate(0,-48);
  imageAnatomy(c,img,1,phase,state.lvSize,lv,lang==='ru',t);
  c.restore();
}

export function practiceLV(c,img,t,state,lang) {
  const phase=(t/.84)%1;
  const ed=85+80*state.lvSize, es=ed-state.sv;
  const fraction=phase<.46?smooth(phase/.46):phase<.53?1:phase<.84?(1+Math.cos(Math.PI*(phase-.53)/.31))/2:0;
  c.save();c.beginPath();c.rect(0,0,213,190);c.clip();
  c.translate(-32,-24);c.scale(.45,.45);
  imageAnatomy(c,img,2,phase,0,{ed,es,v:es+fraction*state.sv},lang==='ru',t,false);
  c.restore();
  const x=222, width=166, baseline=148, duration=.31*.84;
  label(c,lang==='ru'?'Допплер ВТЛЖ':'LVOT Doppler',x,40,16,colors.ink);
  label(c,lang==='ru'?'Скорость, см/с':'Velocity, cm/s',x,61,11,colors.muted);
  const curve=[];
  for(let i=0;i<=width;i++){
    const beat=(((t-(1-i/width)*1.7)/.84)%1+1)%1;
    const speed=beat>=.53&&beat<.84?Math.sin(Math.PI*(beat-.53)/.31)*state.vti*Math.PI/(2*duration):0;
    curve.push([x+i,baseline-.72*speed]);
  }
  line(c,[[x,baseline],[x+width,baseline]],colors.line);
  line(c,curve,'#89d7df',2);
}

function charts(c,scene,u,phase,ru,referenceU=0) {
  const x=713, y=76, width=248, height=184;
  const px=v=>x+(v-36)/111*width, py=p=>y+height-p/178*height;
  for(const p of [0,50,100,150]) {
    line(c,[[x,py(p)],[x+width,py(p)]],colors.line);
    label(c,''+p,x-10,py(p)+4,11,colors.muted,'right');
  }
  for(const v of [50,90,130]) {
    line(c,[[px(v),y],[px(v),y+height]],colors.line);
    label(c,''+v,px(v),y+height+17,11,colors.muted,'center');
  }
  label(c,ru?'Давление ЛЖ, мм рт. ст.':'LV pressure, mmHg',x-20,60,13,colors.muted);
  label(c,ru?'Объём ЛЖ, мл':'LV volume, mL',x+width,297,13,colors.muted,'right');
  const loop = (intensity,col,weight) => {
    const points=[];
    for(let i=0;i<=200;i++) {
      const m=cycle(scene,intensity,i/200);
      points.push([px(m.v),py(m.p)]);
    }
    line(c,points,col,weight);
  };
  c.save();c.setLineDash([4,5]);loop(scene===2?referenceU:0,'#81929a',1.5);c.restore();
  loop(u,colors.gold,2.5);
  const m=cycle(scene,u,phase);
  dot(c,px(m.v),py(m.p),5,'#fff1c5');

  const yBase=419, start=705, widthD=254;
  label(c,ru?'ВТЛЖ · модуль скорости, м/с':'LVOT · speed magnitude, m/s',start,335,14);
  const yD=v=>yBase-v*42;
  for(const v of [0,1]) {
    line(c,[[start,yD(v)],[start+widthD,yD(v)]],colors.line);
    label(c,''+v,start-7,yD(v)+3,10,colors.muted,'right');
  }
  const trace=[];
  for(let i=0;i<=200;i++) trace.push([start+i/200*widthD,yD(cycle(scene,u,i/200).velocity)]);
  c.beginPath();c.moveTo(start,yBase);trace.forEach(([a,b])=>c.lineTo(a,b));
  c.closePath();c.fillStyle='rgba(120,195,211,.18)';c.fill();
  line(c,trace,'#89d7df',2);
  const cursor=start+phase*widthD;
  line(c,[[cursor,350],[cursor,yBase]],'#657981');
  dot(c,cursor,yD(m.velocity),3.5,'#d3fbfb');
  label(c,'VTI  '+((m.ed-m.es)/3).toFixed(1)+(ru?' см':' cm'),start,450,17,'#b0e9eb');
  label(c,(ru?'УО  ':'SV  ')+Math.round(m.ed-m.es)+(ru?' мл':' mL'),start+widthD,450,17,colors.gold,'right');
}

export function drawHeart(ctx,{scene,t,u,lang,img,w=1000,h=500,referenceU=0}) {
  const c=ctx, ru=lang!=='en';
  scene=Number(scene);
  u=Math.max(0,Math.min(1,u));
  const phase=((t/.84)%1+1)%1;
  c.save();c.scale(w/1000,h/500);
  c.fillStyle='#0a171f';c.fillRect(0,0,1000,500);
  c.fillStyle='#10212a';c.fillRect(663,12,325,475);
  const m=cycle(scene,u,phase);
  imageAnatomy(c,img,scene,phase,u,m,ru,t);
  label(c,scene===1?(ru?'Два круга кровообращения':'Pulmonary and systemic circulation'):(ru?'Левый желудочек и аорта':'Left ventricle and aorta'),23,33,19);
  label(c,ru?'Петля давление–объём':'Pressure–volume loop',688,37,18);
  const stage=phase<.46?0:phase<.53?1:phase<.84?2:3;
  const names=ru?['Наполнение','Изоволюмическое сокращение','Изгнание','Изоволюмическое расслабление']:
    ['Filling','Isovolumic contraction','Ejection','Isovolumic relaxation'];
  label(c,names[stage],24,484,15,colors.gold);
  charts(c,scene,u,phase,ru,referenceU);
  c.restore();
}
