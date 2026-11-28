// Crop and path coordinates use the half-size (836 × 470.5) artboard.
const palette = { bg:'#08151f', panel:'#10232f', text:'#eff6f7', muted:'#a6bdc6', gold:'#f4ca80', cyan:'#74d9d6' };

function label(c, s, x, y, size=16, color=palette.text, bold=false) {
  c.fillStyle=color;
  c.font=(bold?'600 ':'400 ')+size+'px system-ui, sans-serif';
  c.fillText(s,x,y);
}
function panel(c, x, y, w, h) {
  c.fillStyle=palette.panel;
  c.fillRect(x,y,w,h);
  c.strokeStyle='#29424e';
  c.lineWidth=1;
  c.strokeRect(x+.5,y+.5,w-1,h-1);
}
function crop(c,img,src,x,y,w,h) {
  if (img && img.complete!==false && (img.naturalWidth ?? img.width)>0)
    c.drawImage(img,...src.map(n=>n*2),x,y,w,h);
}
function point(p,f) {
  const q=Math.max(0,Math.min(.999999,f))*(p.length-1);
  const i=Math.floor(q),a=p[i],b=p[i+1],n=q-i;
  return [a[0]+(b[0]-a[0])*n,a[1]+(b[1]-a[1])*n,Math.atan2(b[1]-a[1],b[0]-a[0])];
}
function cell(c,p,f,size,alpha) {
  const [x,y,angle]=point(p,f);
  c.save(); c.translate(x,y); c.rotate(angle); c.globalAlpha=alpha;
  c.beginPath(); c.ellipse(0,0,size, size*.55,0,0,Math.PI*2);
  c.fillStyle='#ff776b'; c.fill(); c.strokeStyle='#ffb19b'; c.lineWidth=.6; c.stroke();
  c.beginPath(); c.ellipse(0,0,size*.56,size*.22,0,0,Math.PI*2);
  c.fillStyle='#aa2939'; c.fill(); c.restore();
}
const capPaths=[
  [[64,173],[85,172],[107,169],[130,157],[151,153],[172,154],[189,149],[207,147],[228,154],[248,149],[265,148],[285,153],[308,166],[333,171],[349,173]],
  [[64,173],[85,174],[106,174],[126,178],[146,181],[167,172],[187,166],[206,168],[225,175],[246,176],[266,168],[287,169],[307,177],[326,180],[347,182],[365,174]],
  [[64,190],[76,205],[98,214],[120,216],[140,215],[158,207],[179,202],[199,204],[218,211],[237,211],[257,201],[278,194],[296,191],[321,185],[346,182],[365,174]],
  [[64,190],[76,205],[98,214],[120,216],[140,218],[160,225],[180,233],[201,238],[220,241],[238,234],[254,226],[275,223],[295,224],[315,224],[330,219],[346,211],[359,193],[366,178]],
  [[64,190],[76,207],[98,216],[119,224],[131,241],[143,255],[160,265],[177,268],[196,262],[214,254],[233,249],[251,254],[269,257],[286,254],[300,239],[314,225],[333,219],[349,208],[364,183]]
];
const tissueTiles=new WeakMap();
function tissueTile(img) {
  if (!img || !img.complete || !img.naturalWidth || typeof document==='undefined') return null;
  if (tissueTiles.has(img)) return tissueTiles.get(img);
  // Remove the erythrocytes printed into the atlas by interpolating the adjacent
  // lumen texture. Red cells on the following animation layer can then stop or vanish.
  const tile=document.createElement('canvas'), W=303,H=136;
  tile.width=W;tile.height=H;
  const k=tile.getContext('2d',{willReadFrequently:true});
  crop(k,img,[63,139,W,H],0,0,W,H);
  try {
    const pixels=k.getImageData(0,0,W,H), d=pixels.data;
    let mask=new Uint8Array(W*H);
    for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++) {
      const i=y*W+x,r=d[i*4],g=d[i*4+1],b=d[i*4+2];
      if(x>38 && r-g>48 && r>g*2.25 && r>b*1.85) {
        for(let row=-1;row<=1;row++) for(let col=-1;col<=1;col++) mask[i+row*W+col]=1;
      }
    }
    for(let pass=0;pass<16;pass++) {
      const next=mask.slice();let count=0;
      for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++) {
        const i=y*W+x;if(!mask[i])continue;
        const neighbours=[i-1,i+1,i-W,i+W].filter(n=>!mask[n]);
        if(!neighbours.length)continue;
        for(let band=0;band<3;band++) {
          let sum=0;for(const n of neighbours)sum+=d[n*4+band];
          d[i*4+band]=sum/neighbours.length;
        }
        next[i]=0;count++;
      }
      mask=next;if(!count)break;
    }
    k.putImageData(pixels,0,0);
  } catch { /* File-URL previews can block pixel reads on the locally loaded artwork. */ }
  tissueTiles.set(img,tile);return tile;
}
// With a severe disturbance A has a finite no-flow interval every cycle.
// The integrated phase is continuous across pauses and cycle boundaries.
function branchFlow(index, severity, t) {
  const speed=.137+index*.003;
  if(index<2)return {phase:t*speed*(1+severity*.9),density:1};
  if(index===2) {
    const pauseFraction=Math.max(0,(severity-.2)/.8)*.66;
    const period=3.4, moving=period*(1-pauseFraction), elapsed=t%period;
    const progress=Math.floor(t/period)*moving+Math.min(elapsed,moving);
    return {phase:progress*speed, density:1, intermittent:pauseFraction>.001, paused:elapsed>=moving};
  }
  const remaining=Math.max(0,1-severity/(index===4?.78:.94));
  return {phase:t*speed*remaining, density:remaining, stopped:remaining===0};
}
function site(c,path,f,letter,color) {
  const [x,y]=point(path,f);
  c.beginPath();c.arc(x,y,6.1,0,2*Math.PI);c.fillStyle='#10232f';c.fill();
  c.lineWidth=1;c.strokeStyle=color;c.stroke();
  c.save();c.textAlign='center';c.textBaseline='middle';
  label(c,letter,x,y,8,color,true);c.restore();
}
function tracer(c,path,t,severity) {
  const position=time=>(branchFlow(2,severity,Math.max(0,time)).phase+.42)%1;
  const f=position(t),start=position(t-.46);
  // A recent trajectory distinguishes movement from a stationary cell.
  if(start<f) {
    c.beginPath();c.lineCap='round';c.lineWidth=1.6;c.strokeStyle=palette.gold;
    for(let j=0;j<=8;j++) {
      const [x,y]=point(path,start+(f-start)*j/8);
      if(j)c.lineTo(x,y);else c.moveTo(x,y);
    }
    c.stroke();
  }
  const [x,y]=point(path,f);
  cell(c,path,f,3.5,1);
  c.beginPath();c.arc(x,y,5.1,0,Math.PI*2);c.strokeStyle=palette.gold;c.lineWidth=1.3;c.stroke();
}
function capillaryPanel(c,img,x,amount,t,mark=true) {
  const sx=63, sy=139, sw=303, sh=136, ww=457, hh=186, y=75;
  c.save(); c.beginPath(); c.rect(x,y,ww,hh); c.clip();
  const tile=tissueTile(img);
  if(tile)c.drawImage(tile,x,y,ww,hh);else crop(c,img,[sx,sy,sw,sh],x,y,ww,hh);
  c.translate(x-sx*ww/sw,y-sy*hh/sh); c.scale(ww/sw,hh/sh);
  capPaths.forEach((path,i)=>{
    // Overlay the printed cells with lumen colour so a stalled channel empties.
    c.lineJoin='round'; c.lineCap='round'; c.lineWidth=2.3;
    c.strokeStyle=i>=3?'rgba(94,52,102,.65)':'rgba(132,62,98,.48)';
    c.beginPath(); path.forEach(([a,b],j)=>j?c.lineTo(a,b):c.moveTo(a,b)); c.stroke();
    const flow=branchFlow(i,amount,t);
    if(flow.density>.025) for(let n=0;n<8;n++)cell(c,path,(flow.phase+n/8+i*.037)%1,2.35,flow.density);
  });
  if(mark){
    tracer(c,capPaths[2],t,amount);
    site(c,capPaths[2],.50,'A',palette.gold);
    site(c,capPaths[4],.50,'B',palette.cyan);
  }
  c.restore();
}
function finger(c,img,x,y,w,h,blanch) {
  c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip();
  crop(c,img,[153,330,64,55],x,y,w,h);
  c.globalAlpha=blanch;
  crop(c,img,[244,330,64,55],x,y,w,h);
  c.restore();
}
function micro(c,o) {
  const {img,t,u}=o, ru=o.lang!=='en';
  for(let i=0;i<2;i++) {
    const x=15+i*493, a=i?u:0, recovery=2+3*a;
    panel(c,x,10,477,478);
    label(c,i?(ru?'Исследуемая ткань':'Study tissue'):(ru?'Эталонная ткань':'Reference tissue'),x+10,38,21,palette.text,true);
    label(c,ru?'Среднее АД 70 мм рт. ст.':'MAP 70 mmHg',x+10,62,15,palette.cyan);
    capillaryPanel(c,img,x+10,a,t);
    const branchA=branchFlow(2,a,t),branchB=branchFlow(4,a,t);
    const aText=branchA.paused?(ru?'Прерывистый поток · пауза':'Intermittent flow · paused'):
      branchA.intermittent?(ru?'Прерывистый поток · клетка движется':'Intermittent flow · cell moving'):
      (ru?'Меченая клетка · непрерывный поток':'Marked cell · continuous flow');
    const bText=branchB.stopped?(ru?'Клетки к ткани не поступают':'No red cells reach this tissue'):
      a>.2?(ru?'Клетки поступают реже':'Red cells reach this tissue less often'):
      (ru?'Клетки регулярно достигают ткани':'Red cells reach this tissue regularly');
    label(c,'A   '+aText,x+10,281,15,palette.gold);
    label(c,'B   '+bText,x+10,302,15,palette.cyan);
    const cycle=t%10, elapsed=Math.max(0,cycle-2), pressing=cycle>=.5&&cycle<2;
    const fade=cycle<.5?0:pressing?Math.min(1,(cycle-.5)/.25):Math.max(0,1-elapsed/recovery);
    finger(c,img,x+12,311,153,132,fade);
    label(c,ru?'Капиллярное наполнение':'Capillary refill',x+179,338,17,palette.text,true);
    const phase=cycle<.5?(ru?'До нажатия':'Before pressure'):pressing?(ru?'Сдавление':'Under pressure'):elapsed<recovery?(ru?'После отпускания':'After release'):(ru?'Цвет восстановился':'Colour recovered');
    label(c,phase,x+179,368,16,palette.muted);
    label(c,(ru?'Время возврата цвета ≈ ':'Refill time ≈ ')+recovery.toFixed(1)+(ru?' с':' s'),x+179,397,15,palette.gold);
    c.fillStyle='#2b414d'; c.fillRect(x+180,416,240,5); c.fillStyle=palette.cyan;
    c.fillRect(x+180,416,240*(1-fade),5);
    label(c,ru?'Модельная проба · повтор каждые 10 с':'Simulated test · repeats every 10 s',x+12,471,14,palette.muted);
  }
}
const venPaths=[
 [[42,146],[64,165],[85,174],[108,177],[130,169],[148,158],[170,154],[193,157],[215,172],[239,179],[265,173],[288,187],[309,193],[338,193],[368,192],[396,183],[419,170],[437,151]],
 [[42,146],[64,166],[85,177],[103,188],[121,196],[144,197],[163,204],[182,213],[201,215],[221,210],[240,205],[267,208],[291,208],[318,205],[340,204],[365,201],[389,194],[415,181],[438,161]],
 [[42,146],[60,166],[80,178],[95,185],[107,202],[121,216],[141,224],[156,231],[177,236],[197,239],[220,231],[242,226],[263,222],[281,213],[304,208],[326,205],[351,205],[377,201],[405,188],[436,163]]
];
function venule(c,o,edema) {
  const {img,u,t}=o, sx=9,sy=145,sw=435,sh=127, x=28,y=101,w=555,h=188;
  c.save(); c.beginPath();c.rect(x,y,w,h); c.clip();
  const scale=1+u*.17;
  // Anchor the enlarged venous end to its centre while the feeder is unchanged.
  for(let i=0;i<sw;i+=5) {
    const strip=Math.min(5,sw-i), local=i/sw, mult=1+(scale-1)*Math.pow(local,3);
    crop(c,img,[sx+i,sy,strip,sh],x+i*w/sw,y-(mult-1)*h*.45,strip*w/sw+.3,h*mult);
  }
  c.translate(x-sx*w/sw,y-sy*h/sh);c.scale(w/sw,h/sh);
  venPaths.forEach((p,i)=>{
    const mapped=p.map(([a,b])=>{
      const factor=1+(scale-1)*Math.pow(Math.max(0,(a-sx)/sw),3);
      return [a,sy+(b-sy-sh*.45)*factor+sh*.45];
    });
    for(let j=0;j<6;j++)cell(c,mapped,(t*(.16-.068*u)+j/6+i*.03)%1,2.5,.81);
  });
  for(let i=0;i<10;i++){
    const a=139+i*27,b=253+Math.sin(i*1.8)*9;
    const g=c.createRadialGradient(a,b,0,a,b,19);
    g.addColorStop(0,'rgba(119,201,250,'+(edema*.54)+')');g.addColorStop(1,'rgba(119,201,250,0)');
    c.fillStyle=g;c.fillRect(a-19,b-19,38,38);
  }
  c.restore();
}
function velocity(phase,u) {
  const pulse=(1+Math.cos(phase*Math.PI*2))*.5;
  return (18-12*u)+(2+20*u)*pulse;
}
function spectrum(c,x,y,w,h,t,u,ru) {
  const top=40,span=5;
  c.save(); c.beginPath();c.rect(x,y,w,h); c.clip();
  c.fillStyle='#06121c';c.fillRect(x,y,w,h);
  c.lineWidth=1;c.strokeStyle='#304854';
  for(let i=0;i<=4;i++){const Y=y+i*h/4; c.beginPath();c.moveTo(x,Y);c.lineTo(x+w,Y);c.stroke();}
  const curve=(i)=>y+h-velocity((t-span+span*i/w)*1.1,u)*h/top;
  c.beginPath(); c.moveTo(x,y+h);
  for(let i=0;i<=w;i+=2)c.lineTo(x+i,curve(i));
  c.lineTo(x+w,y+h); c.closePath();
  const fill=c.createLinearGradient(0,y,0,y+h); fill.addColorStop(0,'#6fcfcf');fill.addColorStop(1,'rgba(67,142,158,.10)');
  c.fillStyle=fill;c.fill();c.beginPath();
  for(let i=0;i<=w;i+=2){if(i)c.lineTo(x+i,curve(i));else c.moveTo(x+i,curve(i));}
  c.strokeStyle=palette.cyan;c.lineWidth=2.4;c.stroke(); c.restore();
  label(c,'40',x-24,y+9,13,palette.muted); label(c,'0',x-15,y+h,13,palette.muted);
  label(c,ru?'−5 с':'−5 s',x,y+h+19,13,palette.muted);label(c,ru?'сейчас':'now',x+w-48,y+h+19,13,palette.muted);
}
function congestion(c,o) {
  const {t,u}=o,ru=o.lang!=='en';
  // Each frame represents a constant congestion level applied at scenario time zero.
  // The same time and severity reproduce the tissue fluid signal in a shared still.
  const edema=u*(-Math.expm1(-t/13));
  panel(c,15,10,581,477);panel(c,606,10,379,477);
  label(c,ru?'Капилляры и венула':'Capillaries and venule',28,42,22,palette.text,true);
  label(c,ru?'От артериального притока к венозному оттоку':'From arterial inflow to venous outflow',28,75,16,palette.muted);
  venule(c,o,edema);
  label(c,ru?'Венозное полнокровие':'Venous distension',28,327,18,palette.text,true);
  label(c,ru?'Изменение кровенаполнения · ранний ответ':'Change in filling · early response',28,353,15,palette.muted);
  label(c,ru?'Интерстициальная жидкость':'Interstitial fluid',28,394,18,palette.text,true);
  label(c,ru?'Заданный застой с начала сцены · время ускорено':'Selected congestion since scene start · time compressed',28,420,15,palette.muted);
  c.fillStyle='#2b414d';c.fillRect(29,440,540,6);c.fillStyle='#82badf';c.fillRect(29,440,540*edema,6);
  label(c,ru?'Воротная вена':'Portal vein',623,42,22,palette.text,true);
  label(c,ru?'Скорость кровотока, см/с':'Flow velocity, cm/s',623,76,16,palette.muted);
  spectrum(c,653,107,311,183,t,u,ru);
  const vMax=velocity(0,u),vMin=velocity(.5,u),pf=(vMax-vMin)/vMax;
  label(c,ru?'Пульсация потока':'Flow pulsatility',623,358,17,palette.text,true);
  label(c,Math.round(100*pf)+' %',623,398,30,palette.gold,true);
  label(c,'(Vmax − Vmin) / Vmax',623,425,15,palette.muted);
  label(c,ru?'Поток направлен к печени':'Forward flow toward the liver',623,463,15,palette.cyan);
}
export function drawMicro(ctx,{scene,t,u,lang,img,w=1000,h=500}) {
  ctx.save();ctx.scale(w/1000,h/500);ctx.fillStyle=palette.bg;ctx.fillRect(0,0,1000,500);
  const o={t:Math.max(0,t||0),u:Math.max(0,Math.min(1,u||0)),lang,img};
  if(Number(scene)===3)micro(ctx,o);else if(Number(scene)===4)congestion(ctx,o);
  ctx.restore();
}


export function practiceVessels(c,img,t,state,venous) {
  c.save();
  if(venous){
    c.scale(400/555,190/188);c.translate(-28,-101);
    venule(c,{img,u:state.congestion,t},0);
  }else{
    c.scale(400/457,190/186);c.translate(0,-75);
    capillaryPanel(c,img,0,0,t*(.35+state.perfusion),false);
  }
  c.restore();
}

export function caseMicro(c,img,t,refill,heterogeneous) {
  c.save();c.scale(400/457,1);c.translate(0,-75);
  capillaryPanel(c,img,0,heterogeneous?1:0,t,heterogeneous);
  c.restore();
  if(refill){
    const elapsed=t%(refill+3);
    const blanch=elapsed<1?elapsed:Math.max(0,1-(elapsed-1)/refill);
    c.fillStyle=palette.bg;c.fillRect(280,106,120,84);
    finger(c,img,283,109,115,80,blanch);
  }
}
