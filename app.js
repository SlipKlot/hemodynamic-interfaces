import {atTime} from './model.js';
const el = id => document.getElementById(id);
const fields = [
  ['I · ЛЖ → артерии','vti','LVOT VTI, см','#f6aa8e'],
  ['II · Артериолы → капилляры','perfusion','Модель перфузии, усл. ед.','#9ed5c3'],
  ['III · Капилляры → венулы','rap','Давление в ПП, мм рт. ст.','#a2bdf0'],
  ['IV · ПЖ → лёгочная артерия','rvSize','Размер ПЖ, усл. ед.','#e8c886']
];
const cards=fields.map(([name,key,unit,color])=>{
  const card=document.createElement('section');card.className='card';
  card.innerHTML='<h3></h3><canvas width="300" height="130" aria-hidden="true"></canvas><div class="num"></div><small></small>';
  card.querySelector('h3').textContent=name; card.querySelector('small').textContent=unit;
  el('cards').append(card);
  return {key,color,value:card.querySelector('.num'),ctx:card.querySelector('canvas').getContext('2d')};
});
let t=0, playing=false, last=0, frame=0;
const format=(v,d)=>v.toLocaleString('ru',{minimumFractionDigits:d,maximumFractionDigits:d});
function anatomy(card,s){
  const c=card.ctx, beat=(1-Math.cos(t*2*Math.PI*1.2))/2;
  c.clearRect(0,0,300,130);c.strokeStyle=card.color;c.lineWidth=3;c.fillStyle=card.color;
  if(card.key==='vti'||card.key==='rvSize'){
    const size=card.key==='vti'?s.lvSize:s.rvSize;
    const radius=25+size*32-beat*4;
    c.beginPath();c.ellipse(146,61,radius,38+size*14-beat*3,-.25,0,2*Math.PI);
    c.globalAlpha=.22;c.fill();c.globalAlpha=1;c.stroke();
    c.beginPath();c.moveTo(179,41);c.quadraticCurveTo(209,23,238,25);c.stroke();
  }else{
    const venous=card.key==='rap';
    for(let i=0;i<5;i++){
      const y=23+i*19;
      const visible=venous?1:Math.min(1,Math.max(.1,s.perfusion*3-i*.35));
      c.globalAlpha=visible;c.lineWidth=venous?2+s.congestion*4:2.2;
      c.beginPath();c.moveTo(12,66);c.bezierCurveTo(75,66,63,y,132,y);c.bezierCurveTo(217,y,216,66,286,66);c.stroke();
      const u=(t*(.18+s.perfusion*.1)+i*.17)%1;
      c.beginPath();c.arc(15+268*u,66+(y-66)*Math.sin(Math.PI*u)**2,4,0,2*Math.PI);c.fill();
    }
    c.globalAlpha=1;
  }
}
function render(){
  const id=el('patient').value,s=atTime(id,t),base=atTime(id,0),peak=atTime(id,30);
  cards.forEach(card=>{card.value.textContent=format(s[card.key],['perfusion','rvSize'].includes(card.key)?2:1);anatomy(card,s)});
  el('time').value=t; el('clock').textContent=format(t,0)+' с';
  el('phase').textContent=t<10?'Исходное состояние':t<40?'Ноги подняты':'Возврат в исходное положение';
  el('play').textContent=playing?'Пауза':t>=60?'Повторить':t>0?'Продолжить':'Начать пробу';
  const answer={reserve:'Прямой выброс вырос. Такая реакция сама по себе ещё не определяет переносимость инфузии.',rv:'Давление в ПП выросло, а прямой выброс почти не изменился. Изменение VTI мало для уверенного вывода по реальному измерению.',stiff:'Прирост прямого выброса мал. Для оценки переносимости жидкости нужны отдельные признаки давления наполнения и застоя.'};
  const predicted=el('guess').value, match=predicted===(id==='reserve'?'up':'flat');
  el('result').textContent=t<23?'Запустите манёвр или передвиньте шкалу к пику ответа.':(predicted?(match?'Прогноз совпал. ':'Сопоставьте прогноз с величиной изменения. '):'')+'На плато LVOT VTI '+format(base.vti,1)+' → '+format(peak.vti,1)+' см, ударный объём '+format(base.sv,1)+' → '+format(peak.sv,1)+' мл. '+answer[id];
}
function stop(){playing=false;cancelAnimationFrame(frame)}
function tick(now){t=Math.min(60,t+(now-last)/1000);last=now;if(t>=60)stop();render();if(playing)frame=requestAnimationFrame(tick)}
el('play').onclick=()=>{if(playing)stop();else{if(t>=60)t=0;playing=true;last=performance.now();frame=requestAnimationFrame(tick)}render()};
function reset(){stop();t=0;el('guess').value='';render()}
el('reset').onclick=reset;el('patient').onchange=reset;el('guess').onchange=render;
el('time').oninput=e=>{stop();t=Number(e.target.value);render()};render();
