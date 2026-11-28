import './language.js';
import {studies} from './echo-studies.js';
import {drawCine} from './echo-cine.js';
import {mountTrace} from './echo-trace.js';

const el=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const requested=Number(query.get('c'));
let index=Number.isInteger(requested)&&requested>=1&&requested<=studies.length?requested-1:studies.findIndex(s=>s.id==='ards-peep');
let view=query.get('view')==='lvot'?'lvot':'psax';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let phase=0, running=!reduced.matches, frame=0, previous=null;
let finding=null;
const trace=mountTrace(el('trace'));
const en=()=>document.documentElement.lang==='en';
const tr=(ru,eng)=>en()?eng:ru;
const local=pair=>pair[Number(en())];

function cineFrame(){
  const s=studies[index];
  drawCine(el('cine'),{phase,beforeLoad:s.beforeLoad,afterLoad:s.afterLoad,lang:document.documentElement.lang,paired:s.paired,beforeLabel:s.paired?local(s.labels[0]):tr('Короткая ось','Short axis'),afterLabel:s.paired?local(s.labels[1]):''});
  el('phase').value=Math.min(99,Math.round(phase*100));
  const name=(phase<=.016||phase>=.985)?tr('Конец диастолы','End diastole'):Math.abs(phase-.4)<=.016?tr('Конец систолы','End systole'):phase<.4?tr('Систола','Systole'):tr('Диастола','Diastole');
  el('phase-readout').textContent=name+' · '+Math.round(phase*100)+'%';
  el('play').textContent=running?tr('Ⅱ Пауза','Ⅱ Pause'):tr('▶ Пуск','▶ Play');
}
function tick(now){
  if(previous!==null)phase=(phase+Math.min((now-previous)/1000,.12)/.84)%1;
  previous=now;cineFrame();frame=requestAnimationFrame(tick);
}
function schedule(){
  cancelAnimationFrame(frame);previous=null;
  if(view==='psax'&&running&&!document.hidden)frame=requestAnimationFrame(tick);
}
function feedback(){
  const msg=el('cine-feedback');
  if(!finding){msg.textContent='';return}
  const okPhase=Math.abs(finding.phase-.4)<=.06;
  const okShape=finding.shape==='flat';
  msg.textContent=(okPhase?tr('Выбран кадр вблизи конца систолы. ','Frame close to end systole. '):tr('Сравните кадры вблизи конца систолы. ','Compare frames close to end systole. '))+
     (okShape?tr('Во второй петле перегородка более плоская.','The septum is flatter in the second loop.'):tr('Проследите кривизну границы между ПЖ и ЛЖ во второй петле.','Follow the curvature between the RV and LV in the second loop.'));
}
function setPhase(value){phase=value;running=false;cineFrame();schedule()}
function render(){
  const s=studies[index],lang=document.documentElement.lang;
  el('study').replaceChildren(...studies.map((_,i)=>new Option(tr('Случай ','Case ')+(i+1),String(i))));el('study').value=String(index);
  el('context').textContent=local(s.context);el('cine-note').textContent=local(s.cineNote);
  el('interpretation').textContent=local(s.interpretation);
  const isCine=view==='psax';
  for(const mode of ['psax','lvot'])el(mode).setAttribute('aria-pressed',String(mode===view));
  el('cine-panel').hidden=!isCine;el('doppler-panel').hidden=isCine;
  el('window-name').textContent=isCine?tr('Парастернальная короткая ось ЛЖ','Parasternal short axis of the LV'):tr('Спектр выносящего тракта ЛЖ','LV outflow tract spectrum');
  el('cine').setAttribute('aria-label',el('window-name').textContent);
  const backScene=Number(query.get('from'));
  const link='cases.html?c='+(index+1)+'&scene='+([2,5,6].includes(backScene)?backScene:isCine?5:2);
  el('case-link').href=el('return').href=link;
  el('return').textContent=tr('← Наблюдения случая ','← Findings for case ')+(index+1);
  el('trace').hidden=!s.values.length;el('no-pw').hidden=!!s.values.length;
  el('no-pw').textContent=tr('Для этой записи численное значение VTI отсутствует.','A measured VTI is unavailable for this recording.');
  if(s.values.length&&!isCine)trace.update({key:s.id,lang,values:s.values,labels:s.labels.map(local),quality:s.quality});
  el('cine-question').hidden=!s.paired;el('judge').disabled=!el('shape').value;feedback();
  if(isCine)cineFrame();
  schedule();
}
function route(){
  const url=new URL(location.href);url.searchParams.set('c',index+1);url.searchParams.set('view',view);
  history.replaceState(null,'',url);render();
}
el('study').onchange=e=>{index=Number(e.target.value);phase=0;finding=null;el('shape').value='';el('debrief').open=false;route()};
for(const mode of ['psax','lvot'])el(mode).onclick=()=>{view=mode;route()};
el('shape').onchange=()=>{finding=null;feedback();el('judge').disabled=!el('shape').value};
el('judge').onclick=()=>{setPhase(phase);finding={phase,shape:el('shape').value};feedback()};
el('play').onclick=()=>{running=!running;cineFrame();schedule()};
el('step').onclick=()=>setPhase((Math.round(phase*100)+1)%100/100);
el('phase').oninput=e=>setPhase(Number(e.target.value)/100);
el('es').onclick=()=>setPhase(.4);el('ed').onclick=()=>setPhase(0);
document.addEventListener('kontur-language-change',render);
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',()=>{if(reduced.matches){running=false;render()}});
window.addEventListener('resize',()=>{if(view==='psax')cineFrame()});
render();
