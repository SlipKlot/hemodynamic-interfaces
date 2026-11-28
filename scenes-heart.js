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

function imageAnatomy(c,img,scene,phase,u,lv,ru) {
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
    label(c,(ru?'КДО  ':'EDV  ')+Math.round(lv.ed)+(ru?' мл':' mL'),14,255,12);
    label(c,(ru?'КСО  ':'ESV  ')+Math.round(lv.es)+(ru?' мл':' mL'),14,277,12,colors.gold);
  }
  c.restore();
}

function charts(c,scene,u,phase,ru) {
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
  c.save();c.setLineDash([4,5]);loop(0,'#81929a',1.5);c.restore();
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

export function drawHeart(ctx,{scene,t,u,lang,img,w=1000,h=500}) {
  const c=ctx, ru=lang!=='en';
  scene=Number(scene);
  u=Math.max(0,Math.min(1,u));
  const phase=((t/.84)%1+1)%1;
  c.save();c.scale(w/1000,h/500);
  c.fillStyle='#0a171f';c.fillRect(0,0,1000,500);
  c.fillStyle='#10212a';c.fillRect(663,12,325,475);
  const m=cycle(scene,u,phase);
  imageAnatomy(c,img,scene,phase,u,m,ru);
  label(c,scene===1?(ru?'Два круга кровообращения':'Pulmonary and systemic circulation'):(ru?'Левый желудочек и аорта':'Left ventricle and aorta'),23,33,19);
  label(c,ru?'Петля давление–объём':'Pressure–volume loop',688,37,18);
  const stage=phase<.46?0:phase<.53?1:phase<.84?2:3;
  const names=ru?['Наполнение','Изоволюмическое сокращение','Изгнание','Изоволюмическое расслабление']:
    ['Filling','Isovolumic contraction','Ejection','Isovolumic relaxation'];
  label(c,names[stage],24,484,15,colors.gold);
  charts(c,scene,u,phase,ru);
  c.restore();
}
