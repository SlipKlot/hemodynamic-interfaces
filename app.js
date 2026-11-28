import './language.js';
import {atTime} from './model.js';
import {practiceLV} from './scenes-heart.js';
import {practiceVessels} from './scenes-micro.js';
import {practiceRV} from './scenes-echo.js';
const el = id => document.getElementById(id);
const english = () => document.documentElement.lang === 'en';
const phrases = {
  phase: [
    ['Исходное состояние', 'Ноги подняты', 'Возврат в исходное положение'],
    ['Baseline', 'Legs raised', 'Return to baseline position'],
  ],
  play: [
    ['Начать пробу', 'Пауза', 'Продолжить', 'Повторить'],
    ['Start the test', 'Pause', 'Resume', 'Replay'],
  ],
  answer: {
    reserve: ['Прямой выброс вырос. Такая реакция сама по себе ещё не определяет переносимость инфузии.', 'Forward stroke volume increased. Fluid tolerance requires a separate assessment.'],
    rv: ['Давление в ПП выросло, а прямой выброс почти не изменился. Изменение VTI мало для уверенного вывода по реальному измерению.', 'Right atrial pressure rose with little change in forward stroke volume. In clinical measurements, a VTI change this small is difficult to distinguish from measurement variability.'],
    stiff: ['Прирост прямого выброса мал. Для оценки переносимости жидкости нужны отдельные признаки давления наполнения и застоя.', 'Forward stroke volume increased only slightly. Assess filling pressures and congestion separately to evaluate fluid tolerance.'],
  }
};
const fields = [
  ['vti','#f6aa8e',['I · ЛЖ → артерии','I · LV → arteries'],['LVOT VTI, см','LVOT VTI, cm']],
  ['perfusion','#9ed5c3',['II · Артериолы → капилляры','II · Arterioles → capillaries'],['Модель перфузии, усл. ед.','Modelled perfusion, arbitrary units']],
  ['rap','#a2bdf0',['III · Капилляры → венулы','III · Capillaries → venules'],['Давление в ПП, мм рт. ст.','Right atrial pressure, mmHg']],
  ['rvSize','#e8c886',['IV · ПЖ → лёгочная артерия','IV · RV → pulmonary artery'],['Размер ПЖ, усл. ед.','RV size, arbitrary units']]
];
const cards=fields.map(([key,color,names,units],index)=>{
  const card=document.createElement('section');card.className='card';
  card.innerHTML='<h3></h3><canvas width="800" height="380" aria-hidden="true"></canvas><div class="num"></div><small></small>';
  const title=card.querySelector('h3'), unit=card.querySelector('small');
  el('cards').append(card);
  const img=new Image();img.onload=()=>render();img.src='assets/0'+(index+2)+'.webp';
  return {key,color,img,names,units,title,unit,value:card.querySelector('.num'),ctx:card.querySelector('canvas').getContext('2d')};
});
let t=0, playing=false, last=0, frame=0;
const format=(v,d)=>v.toLocaleString(document.documentElement.lang,{minimumFractionDigits:d,maximumFractionDigits:d});
function anatomy(card,s){
  const c=card.ctx, lang=document.documentElement.lang;
  c.setTransform(2,0,0,2,0,0);
  c.fillStyle='#08151f';c.fillRect(0,0,400,190);
  if(!card.img.complete||!card.img.naturalWidth)return;
  if(card.key==='vti')practiceLV(c,card.img,t,s,lang);
  else if(card.key==='rvSize')practiceRV(c,card.img,t,s,lang,el('patient').value);
  else practiceVessels(c,card.img,t,s,card.key==='rap');
}
function render(){
  const id=el('patient').value,s=atTime(id,t),base=atTime(id,0),peak=atTime(id,30);
  cards.forEach(card=>{card.value.textContent=format(s[card.key],['perfusion','rvSize'].includes(card.key)?2:1);anatomy(card,s)});
  const en=english(), language=Number(en);
  el('time').value=t;
  el('clock').textContent=format(t,0)+(en?' s':' с');
  el('phase').textContent=phrases.phase[language][t<10?0:t<40?1:2];
  el('play').textContent=phrases.play[language][playing?1:t>=60?3:t>0?2:0];
  const predicted=el('guess').value, match=predicted===(id==='reserve'?'up':'flat');
  let feedback=en?'Start the manoeuvre or move the time slider to the peak response.':'Запустите манёвр или передвиньте шкалу к пику ответа.';
  if(t>=23) {
    const prediction=en
      ? (match?'Your prediction matches. ':'Compare your prediction with the size of the change. ')
      : (match?'Прогноз совпал. ':'Сопоставьте прогноз с величиной изменения. ');
    const vti=format(base.vti,1)+' → '+format(peak.vti,1);
    const sv=format(base.sv,1)+' → '+format(peak.sv,1);
    const change=en
      ? 'At the plateau, LVOT VTI was '+vti+' cm and stroke volume was '+sv+' mL. '
      : 'На плато LVOT VTI '+vti+' см, ударный объём '+sv+' мл. ';
    feedback=(predicted?prediction:'')+change+phrases.answer[id][language];
  }
  if(el('result').textContent!==feedback) el('result').textContent=feedback;
}
function stop(){playing=false;cancelAnimationFrame(frame)}
function tick(now){t=Math.min(60,t+(now-last)/1000);last=now;if(t>=60)stop();render();if(playing)frame=requestAnimationFrame(tick)}
el('play').onclick=()=>{if(playing)stop();else{if(t>=60)t=0;playing=true;last=performance.now();frame=requestAnimationFrame(tick)}render()};
function reset(){stop();t=0;el('guess').value='';render()}
el('reset').onclick=reset;el('patient').onchange=reset;el('guess').onchange=render;
el('time').oninput=e=>{stop();t=Number(e.target.value);render()};
function translateCards() {
  const language=Number(english());
  for(const card of cards) {
    card.title.textContent=card.names[language];
    card.unit.textContent=card.units[language];
  }
  render();
}
document.addEventListener('kontur-language-change', translateCards);
translateCards();
