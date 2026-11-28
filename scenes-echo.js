// Canvas coordinates are logical pixels. Both source illustrations are 1672 × 941.
const C = { bg: '#0a151e', panel: '#10232e', line: '#34505b', white: '#edf5f5', muted: '#a9c1c8', mint: '#7ae2cc', gold: '#f0c27d', red: '#ed8991' };
const TAU = 2 * Math.PI;
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => { const z = clamp(x); return z * z * (3 - 2 * z); };
const tr = (lang, ru, en) => lang === 'en' ? en : ru;
const echoCache = new WeakMap();

function label(c, x, y, str, size = 18, color = C.white, weight = 500) {
  c.fillStyle = color;
  c.font = weight + ' ' + size + 'px system-ui, sans-serif';
  c.fillText(str, x, y);
}
function panel(c, x, y, w, h) {
  c.fillStyle = C.panel; c.fillRect(x, y, w, h);
  c.strokeStyle = C.line; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, h - 1);
}
function line(c, x1, y1, x2, y2, color, width = 1) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
function strokeFn(c, x, y, w, f, color, width) {
  c.beginPath();
  for (let i = 0; i <= w; i++) {
    const py = y + f(i / w);
    if (i === 0) c.moveTo(x, py); else c.lineTo(x + i, py);
  }
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
function dot(c, x, y, r, color) {
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = color; c.fill();
}
function echoTexture(img) {
  if (!img || !img.complete || !img.naturalWidth) return null;
  if (echoCache.has(img)) return echoCache.get(img);
  const src = document.createElement('canvas');
  src.width = 353; src.height = 308;
  const c = src.getContext('2d');
  c.drawImage(img, 785, 212, 353, 308, 0, 0, 353, 308);
  // Replace baked-in English cavity labels with adjacent blood-pool texture.
  c.drawImage(src, 136, 83, 19, 14, 114, 105, 41, 23);
  c.drawImage(src, 218, 148, 25, 12, 214, 162, 39, 24);
  echoCache.set(img, src);
  return src;
}
function ecg(phase) {
  const p = ((phase % 1) + 1) % 1;
  const wave = (mu, sd) => Math.exp(-.5 * ((p - mu) / sd) ** 2);
  return .12 * wave(.08,.022) - .18 * wave(.175,.009) + wave(.19,.009)
    - .27 * wave(.211,.011) + .22 * wave(.5,.055);
}
function ejection(phase) {
  const p = ((phase % 1) + 1) % 1;
  return p > .225 && p < .565 ? Math.sin(Math.PI * (p - .225) / .34) : 0;
}
export function shortAxis(c,img,load,shortening,lang,chamberShift=0,collapse=0,annotate=true) {
  const txt=(ru,en)=>tr(lang,ru,en);
  const texture = echoTexture(img);
  const dx = 57, dy = 73, sx = 1.23, sy = 1.06;
  if (texture) {
    // A row-wise displacement field pins both outer borders while the septal
    // and lateral wall move. Adjacent rows share the same tissue texture.
    for (let row = 0; row < texture.height; row += 2) {
      const local = Math.exp(-.5 * ((row - 168) / 49) ** 2);
      const bow = local * (chamberShift + load * (8 + 19 * shortening) + 4 * shortening);
      const lateral = -local * 10 * shortening;
      const cuts = [0, 70, 150, 241, 305, 353];
      const warp = [0, local*collapse, bow, .3 * bow + lateral * .35, lateral, 0];
      for (let k = 0; k < cuts.length - 1; k++) {
        const width = cuts[k+1] - cuts[k];
        c.drawImage(texture, cuts[k], row, width, 2, dx + sx * (cuts[k]+warp[k]), dy + sy * row,
          sx * (width + warp[k+1]-warp[k]) + .25, sy * 2 + .25);
      }
    }
  }
  if(annotate) {
    label(c, dx+119*sx, dy+124*sy, txt('ПЖ','RV'), 17, C.white, 650);
    label(c, dx+220*sx, dy+181*sy, txt('ЛЖ','LV'), 17, C.white, 650);
  }
}

export function practiceRV(c,img,t,state,lang,profile) {
  const phase=(t/.84)%1;
  const shortening=smooth((phase-.46)/.38)*(1-smooth((phase-.84)/.16));
  c.save();c.translate(44,-40);c.scale(.57,.57);
  shortAxis(c,img,profile==='rv'?1:0,shortening,lang,(state.rvSize-.42)*42,profile==='tamponade'?24*Math.exp(-(((phase-.10)/.075)**2)):0);
  c.restore();
}

function rvScene(c, t, load, lang, img) {
  const txt = (ru,en) => tr(lang,ru,en);
  const phase = ((t * 1.2) % 1 + 1) % 1;
  const shortening = smooth((phase - .19) / .375) * (1 - smooth((phase - .565) / .32));
  panel(c, 16, 16, 515, 466); panel(c, 542, 16, 442, 466);
  label(c, 32, 49, txt('Короткая ось · середина ЛЖ', 'Short axis · mid left ventricle'), 23);
  c.fillStyle = '#04090f'; c.fillRect(32, 68, 483, 336);
  shortAxis(c,img,load,shortening,lang,0);
  label(c, 32, 435, txt('Нагрузка на ПЖ','RV load'), 18, C.muted);
  c.fillStyle = C.line; c.fillRect(32,452,468,5);
  c.fillStyle = C.gold; c.fillRect(32,452,468*load,5); dot(c,32+468*load,454.5,5,C.gold);
  label(c, 560, 49, txt('Один сердечный цикл','One cardiac cycle'), 23);
  const x=563, w=396;
  label(c,x,93,txt('ЭКГ','ECG'),18,C.muted);
  line(c,x,154,x+w,154,C.line);
  strokeFn(c,x,154,w,p=>-42*ecg(p),C.mint,2.5);
  label(c,x,212,txt('Поток в выносящем тракте ПЖ','Right ventricular outflow'),18,C.muted);
  line(c,x,285,x+w,285,C.line);
  strokeFn(c,x,285,w,p=>-(48-20*load)*ejection(p),C.mint,2.5);
  const endX=x+w*.565;
  c.save(); c.setLineDash([4,6]); line(c,endX,110,endX,291,C.gold); c.restore();
  dot(c,endX,285,5,C.gold);
  const cursor=x+w*phase;
  line(c,cursor,105,cursor,165,'rgba(237,245,245,.55)');
  line(c,cursor,230,cursor,293,'rgba(237,245,245,.55)');
  dot(c,cursor,154-42*ecg(phase),3,C.white);
  label(c,x,331,txt('Закрытие клапана лёгочной артерии','Pulmonary valve closure'),18,C.gold);
  label(c,x,360,txt('Окончание изгнания ПЖ','End of RV ejection'),16,C.muted);
  line(c,x,380,x+w,380,C.line);
  label(c,x,414,txt('Фаза среза','Image phase'),16,C.muted);
  label(c,x,449,phase>=.19 && phase<=.565 ? txt('Систола','Systole') : txt('Диастола','Diastole'),23);
}
// The three cut-outs use a common hip pivot from the baseline source panel.
const hip = [318,273];
const trunk = [[74,151],[76,142],[85,132],[97,128],[108,127],[113,132],[122,138],[132,144],[140,146],[143,149],[141,153],[147,159],[150,165],[149,170],[142,177],[146,188],[150,194],[165,196],[179,199],[190,204],[201,212],[208,220],[220,229],[231,238],[242,241],[250,246],[268,249],[277,250],[294,252],[317,253],[339,254],[341,273],[333,290],[318,294],[309,294],[298,295],[282,295],[272,297],[254,296],[232,296],[211,295],[190,295],[184,292],[170,279],[156,273],[147,270],[140,259],[130,247],[122,231],[119,217],[118,205],[114,194],[102,184],[86,171],[78,163]];
const legs = [[299,252],[322,252],[341,254],[356,254],[371,253],[381,255],[395,260],[414,262],[436,264],[451,264],[466,262],[477,257],[488,250],[495,243],[499,239],[502,239],[503,242],[502,254],[496,264],[489,272],[484,284],[481,292],[465,293],[446,291],[421,293],[393,295],[369,295],[347,294],[330,295],[309,295],[294,290]];
function cutout(c,img,points,rotation) {
  c.save(); c.rotate(rotation); c.translate(-hip[0],-hip[1]);
  c.beginPath(); points.forEach(([x,y],i)=> i ? c.lineTo(x,y) : c.moveTo(x,y)); c.closePath(); c.clip();
  c.drawImage(img,0,0); c.restore();
}
export function vtiAt(second) {
  return 16 + 3 * smooth((second-8)/10) * (1-smooth((second-29)/9));
}
function legPosition(second) {
  return smooth((second-7)/4)*(1-smooth((second-29)/4));
}
export function drawBody(c,img,pos,breath=0) {
  c.save();c.rotate(-pos*.49);line(c,-224,-115,-20,24,C.line,8);c.restore();
  c.save();c.rotate(-pos*.70);line(c,-14,24,190,24,C.line,8);c.restore();
  if(img && img.complete && img.naturalWidth){
    cutout(c,img,legs,-pos*.70);cutout(c,img,trunk,-pos*.49+breath);
  }
}
function plrScene(c, t, u, lang, img) {
  const txt = (ru,en)=>tr(lang,ru,en);
  const sec = u*45, pos=legPosition(sec), value=vtiAt(sec);
  panel(c,16,16,488,466); panel(c,515,16,469,466);
  const name=sec<7?txt('Исходно','Baseline'):sec<29?txt('Ноги подняты','Legs raised'):txt('Возврат','Recovery');
  label(c,33,51,name,27);
  label(c,33,79,txt('Пассивное перемещение','Passive movement'),16,C.muted);
  c.save();c.translate(296,260);c.scale(.95,.95);drawBody(c,img,pos);c.restore();
  label(c,33,331,txt('Условное время','Simulated time'),16,C.muted);
  label(c,33,364,Math.round(sec)+' '+txt('с','s'),26,C.white);
  line(c,36,405,473,405,C.line,3);
  line(c,36,405,36+437*u,405,C.mint,3);
  dot(c,36+437*u,405,5,C.mint);
  label(c,33,444,'0',16,C.muted); label(c,443,444,'45 '+txt('с','s'),16,C.muted);
  label(c,533,51,txt('Допплер выносящего тракта ЛЖ','LV outflow Doppler'),22);
  label(c,533,79,txt('Скорость · см/с','Velocity · cm/s'),15,C.muted);
  const x=572, w=387, y0=106, scale=.97, hr=1.2, duration=.3;
  for (const vel of [0,50,100]) {
    label(c,532,y0+scale*vel+5,vel===0?'0':'−'+vel,14,C.muted);
    line(c,x,y0+scale*vel,x+w,y0+scale*vel,C.line);
  }
  // Integral of A*sin(pi*t/duration) over ejection is 2*A*duration/pi.
  // Keep the value of each beat constant while the envelope is drawn.
  const span=2.7;
  const spectral = f=>{
    const sample=t-(1-f)*span;
    const beat=((sample*hr)%1+1)%1 / hr;
    if(beat>=duration) return 0;
    const beatStart=sec-(1-f)*span-beat;
    return Math.sin(Math.PI*beat/duration)*vtiAt(beatStart)*Math.PI/(2*duration)*scale;
  };
  for(let i=0;i<=w;i+=2) {
    const depth=spectral(i/w);
    line(c,x+i,y0,x+i,y0+depth,'rgba(122,226,204,.18)',2);
  }
  strokeFn(c,x,y0,w,spectral,C.mint,2);
  const num=v=>v.toLocaleString(lang==='en'?'en-US':'ru-RU',{maximumFractionDigits:1});
  label(c,533,251,txt('Модельный VTI','Simulated VTI')+'  '+num(value)+' '+txt('см','cm'),29,C.white,650);
  label(c,533,281,txt('Изменение от исходного','Change from baseline')+'  +'+Math.round((value/16-1)*100)+'%',17,C.mint);
  line(c,533,305,964,305,C.line);
  label(c,533,339,txt('Ответ на пробу · VTI','Test response · VTI'),18);
  const gx=550, gy=416, gw=397;
  line(c,gx,gy,gx+gw,gy,C.line);
  strokeFn(c,gx,gy,gw,f=>-(vtiAt(f*45)-16)*15,C.muted,1.5);
  dot(c,gx+gw*u,gy-(value-16)*15,5,C.gold);
  label(c,gx,450,'16',15,C.muted);label(c,gx+gw*.48,450,'19',15,C.muted);label(c,gx+gw-12,450,'16 '+txt('см','cm'),15,C.muted);
}
export function drawEcho(ctx, {scene, t=0, u=0, lang='ru', img, w=1000, h=500}) {
  ctx.save(); ctx.scale(w/1000,h/500); ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  ctx.fillStyle=C.bg; ctx.fillRect(0,0,1000,500);
  if (+scene===5) rvScene(ctx,t,clamp(u),lang,img);
  else if (+scene===6) plrScene(ctx,t,clamp(u),lang,img);
  ctx.restore();
}
