import {shortAxis} from './scenes-echo.js';

const lastOptions = new WeakMap();
const pending = new Set();
let source;
let failed = false;
const ink = '#edf4f5';
const subtle = '#b1c6ce';
const mint = '#80dfc8';
const gold = '#f3c987';
const clamp = x => Math.min(1,Math.max(0,Number(x)||0));
function smooth(x) { const v=clamp(x); return v*v*(3-2*v); }

function requestSource(canvas) {
  if(!source) {
    source=new Image();
    function redraw() {
      for(const item of pending) drawCine(item,lastOptions.get(item));
      pending.clear();
    }
    source.onload=redraw;
    source.onerror=()=>{failed=true;redraw();};
    source.src=new URL('assets/05.webp',import.meta.url).href;
  }
  if(!source.naturalWidth&&!failed)pending.add(canvas);
  return source.naturalWidth ? source : null;
}
function ecg(p) {
  // End diastole is at the wrap; the electrical complex precedes shortening.
  function peak(at,sd) {
    const d=p-at-Math.round(p-at);
    return Math.exp(-.5*(d/sd)**2);
  }
  return .15*peak(.85,.025)-.16*peak(.975,.007)+peak(.992,.007)-.24*peak(.013,.011)+.24*peak(.31,.041);
}
function write(ctx,str,x,y,size,color=ink,weight=500,maxWidth) {
  ctx.fillStyle=color;ctx.font=weight+' '+size+'px system-ui, sans-serif';
  if(maxWidth)ctx.fillText(str,x,y,maxWidth);else ctx.fillText(str,x,y);
}

/** Render the specified frame only; the caller owns the playback clock (phase 0..1). */
export function drawCine(canvas,options={}) {
  lastOptions.set(canvas,options);
  const {phase=0,beforeLoad=0,afterLoad=1,lang='ru',paired=true,beforeLabel,afterLabel}=options;
  const img=requestSource(canvas), p=clamp(phase), en=lang==='en';
  const tr=(ru,english)=>en?english:ru;
  const shortening=p<=.4?smooth(p/.4):1-smooth((p-.4)/.34);
  const labels=paired?[beforeLabel||tr('Исходно','Baseline'),afterLabel||tr('После изменения','After change')]:[beforeLabel||tr('Один срез','Single view')];
  const loads=paired?[clamp(beforeLoad),clamp(afterLoad)]:[clamp(beforeLoad)];
  canvas.style.width='100%';canvas.style.display='block';canvas.style.height='auto';
  const width=Math.max(1,Math.round(canvas.getBoundingClientRect().width));
  if(width<=1)return;
  const gap=8,pad=8;
  // Small screens put both images on one row once they can retain readable labels.
  const cols=paired&&width>=500?2:1;
  const rows=Math.ceil(labels.length/cols);
  const tileWidth=(width-pad*2-gap*(cols-1))/cols;
  const imageH=Math.round(Math.min(tileWidth*.65,220));
  const tileH=imageH+31,traceTop=pad+rows*tileH+(rows-1)*gap+5;
  const height=traceTop+65;
  canvas.style.aspectRatio=width+' / '+height;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)) {
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  }
  const c=canvas.getContext('2d');c.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  c.fillStyle='#09151e';c.fillRect(0,0,width,height);
  const phaseName=(p<=.016||p>=.985)?tr('Конец диастолы','End diastole'):
    Math.abs(p-.4)<=.016?tr('Конец систолы','End systole'):p<.4?tr('Систола','Systole'):tr('Диастола','Diastole');
  labels.forEach((str,i)=>{
    const x=pad+(i%cols)*(tileWidth+gap),y=pad+Math.floor(i/cols)*(tileH+gap),l=loads[i];
    c.fillStyle='#11252f';c.fillRect(x,y,tileWidth,tileH);
    write(c,str,x+9,y+21,15,i?gold:mint,600,tileWidth-18);
    const bx=x+1,by=y+29,bw=tileWidth-2,bh=imageH;
    c.fillStyle='#04090e';c.fillRect(bx,by,bw,bh);
    if(!img){write(c,failed?tr('Срез недоступен','Image unavailable'):tr('Загрузка среза…','Loading view…'),x+10,by+32,14,subtle);return;}
    // The renderer is shared with scene 05. Anchor the crop to the same mid-LV plane.
    const s=Math.min(bw/435,bh/327);
    const ox=bx+(bw-435*s)/2,oy=by+(bh-327*s)/2;
    c.save();c.translate(ox,oy);c.scale(s,s);c.translate(-57,-73);
    shortAxis(c,img,l,shortening,lang,15*l*shortening,0,false);
    c.restore();
    write(c,tr('ПЖ','RV'),ox+142*s,oy+131*s,Math.max(12,16*s),ink,650);
    write(c,tr('ЛЖ','LV'),ox+275*s,oy+191*s,Math.max(12,16*s),ink,650);
  });
  const x0=pad+2,x1=width-pad-2,y=traceTop+42;
  write(c,tr('ЭКГ','ECG'),x0,traceTop+15,12,subtle,650);
  write(c,phaseName,x0+55,traceTop+15,13,gold,600,x1-x0-55);
  c.strokeStyle='#345460';c.lineWidth=1;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();
  c.beginPath();
  for(let x=x0;x<=x1;x++){
    const yy=y-22*ecg((x-x0)/(x1-x0));
    if(x===x0)c.moveTo(x,yy);else c.lineTo(x,yy);
  }
  c.strokeStyle=mint;c.lineWidth=1.8;c.stroke();
  const marker=x0+p*(x1-x0);
  c.beginPath();c.moveTo(marker,traceTop+20);c.lineTo(marker,traceTop+57);c.strokeStyle=gold;c.stroke();
  c.fillStyle=gold;c.beginPath();c.arc(marker,y-22*ecg(p),3,0,2*Math.PI);c.fill();
  const accessible=tr('Модельный срез PSAX. ','Simulated PSAX view. ')+labels.join(' / ')+'. '+phaseName+'.';
  if(canvas.getAttribute('aria-label')!==accessible)canvas.setAttribute('aria-label',accessible);
  canvas.setAttribute('role','img');
}
