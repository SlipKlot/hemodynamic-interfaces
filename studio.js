import { drawHeart, cycle, breathing } from './scenes-heart.js';
import { drawMicro } from './scenes-micro.js';
import { drawEcho, vtiAt } from './scenes-echo.js';

const labels = {
  ru: {
    brand: 'Контур', atlas: 'Атлас', practice: 'Практикум', kicker: 'ИНТЕРАКТИВНЫЙ АТЛАС',
    title: 'Гемодинамические интерфейсы', nav: 'Выбрать иллюстрацию', plate: 'ИЛЛЮСТРАЦИЯ',
    original: 'Оригинал · EN', live: 'Вернуться к анимации', play: '▶ Пуск', pause: 'Ⅱ Пауза',
    reset: 'Сначала', observe: 'Что наблюдать', experiment: 'Попробуйте',
    model: 'Учебная модель · УЗ-изображения и сигналы синтетические.', sources: 'Атлас и источники',
    seconds: 'с', error: 'Иллюстрация не загрузилась. Обновите страницу.', loading: 'Загрузка иллюстрации…',
    zoom: 'Увеличить', fit: 'Целиком',
    scenes: [
      ['Общий контур','Два круга кровообращения','Преднагрузка','Проследите путь крови между тканями, правым сердцем, лёгкими и левым сердцем.','Увеличьте преднагрузку и сравните наполнение и прямой выброс в этом сценарии.'],
      ['ЛЖ и аорта','Левый желудочек и артериальная нагрузка','Постнагрузка ЛЖ','При том же исходном наполнении и сократимости рост постнагрузки оставляет больше крови в ЛЖ к концу систолы.','Сравните ширину исходной петли и текущей петли «давление–объём». Как меняется прямой выброс?'],
      ['Микроциркуляция','Артериола и капиллярная сеть','Неоднородность перфузии','Одинаковое среднее АД совместимо с разным распределением потока по капиллярам.','Увеличьте неоднородность. Найдите ветвь, в которой движение клеток замедлилось.'],
      ['Венозный отток','Капилляры и венозный отток','Венозный застой','При венозном застое портальный поток может стать пульсирующим. Накопление жидкости в ткани происходит на более длительной шкале.','Сравните минимумы модельного портального спектра при разной выраженности застоя.'],
      ['ПЖ и ЛА','Правый желудочек и лёгочная артерия','Нагрузка давлением на ПЖ','В короткой оси при систолическом уплощении перегородки полость ЛЖ приобретает D-образную форму.','Измените нагрузку и сравните перегородку в одной фазе сердечного цикла.'],
      ['Подъём ног','Пассивный подъём ног','Время манёвра','У пациента с ответом на преднагрузку LVOT VTI возрастает с 16 до 19 см и возвращается к 16 см.','Передвиньте шкалу от исходного положения к подъёму ног. Сопоставьте позу пациента и площадь спектра.']
    ]
  },
  en: {
    brand: 'Kontur', atlas: 'Atlas', practice: 'Practice', kicker: 'INTERACTIVE ATLAS',
    title: 'Hemodynamic interfaces', nav: 'Select an illustration', plate: 'ILLUSTRATION',
    original: 'Original · EN', live: 'Back to animation', play: '▶ Play', pause: 'Ⅱ Pause',
    reset: 'Reset', observe: 'What to observe', experiment: 'Try it',
    model: 'Teaching model · Ultrasound illustrations and signals are simulated.', sources: 'Atlas and sources',
    seconds: 's', error: 'The illustration could not load. Reload the page.', loading: 'Loading illustration…',
    zoom: 'Zoom in', fit: 'Fit to screen',
    scenes: [
      ['Circulation','The two circulatory loops','Preload','Follow blood from tissue through the right heart and lungs to the left heart.','Increase preload and compare filling and forward output in this scenario.'],
      ['LV and aorta','Left ventricle and arterial load','LV afterload','With initial filling and contractility held constant, increasing afterload leaves more blood in the LV at end systole.','Compare the widths of the baseline and current pressure–volume loops. What happens to forward stroke volume?'],
      ['Microcirculation','Arteriole and capillary bed','Perfusion heterogeneity','The same mean arterial pressure can coexist with different flow patterns across the capillary bed.','Increase heterogeneity. Find a branch where red cell transit slows.'],
      ['Venous outflow','Capillaries and venous drainage','Venous congestion','Portal flow may become more pulsatile during venous congestion. Interstitial fluid accumulates over a longer timescale.','Compare the troughs of the simulated portal spectrum at different congestion settings.'],
      ['RV and PA','Right ventricle and pulmonary artery','RV pressure load','On a short-axis view, systolic septal flattening gives the LV cavity a D shape.','Change the load and compare the septum at the same point in the cardiac cycle.'],
      ['Leg raise','Passive leg raise','Maneuver time','In this preload-responsive patient, LVOT VTI rises from 16 to 19 cm and returns to 16 cm.','Scrub from baseline to leg elevation. Compare the patient’s position with the Doppler envelope area.']
    ]
  }
};
import {drawLVContours} from './contour.js';
import {showShare} from './share.js';
import {mountPatientPanel} from './patient-panel.js';

const byId = id => document.getElementById(id);
const canvas = byId('art');
const ctx = canvas.getContext('2d');
const viewport = byId('viewport');
const zoom = document.createElement('button');
zoom.className = 'zoom';
byId('original').before(zoom);
const images = new Map();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let lang = 'ru';
try { lang = localStorage.getItem('kontur-language') === 'en' ? 'en' : 'ru'; } catch {}
const params=new URL(location.href).searchParams;
function numeric(key, fallback, min, max){
  if(!params.has(key))return fallback;
  const value=Number(params.get(key));
  return Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
}
const initial=Number(params.get('scene'));
let scene=Number.isInteger(initial)&&initial>=1&&initial<=6?initial:1;
let t=numeric('t',0,0,scene===6?45:1e9);
let u=scene===6?t/45:numeric('u',.5,0,1);
let playing=!params.has('t')&&!reduced.matches, original=false, enlarged=false;
let compare=params.get('compare')==='1',referenceU=numeric('base',0,0,1);
let linked=params.get('case')==='venous'&&[4,6].includes(scene), patientPanel=null;
const momentLang=params.get('lang');
if(momentLang==='ru'||momentLang==='en'){lang=momentLang;try{localStorage.setItem('kontur-language',lang)}catch{}}
let frame = 0, previous = null;
const paintScene = [null, drawHeart, drawHeart, drawMicro, drawMicro, drawEcho, drawEcho];
const buttons = Array.from({length:6}, (_,i)=>{
  const button = document.createElement('button');
  button.innerHTML = '<span></span><span></span>';
  button.firstChild.textContent = String(i+1).padStart(2,'0');
  button.onclick = () => select(i+1);
  byId('sceneNav').append(button);
  return button;
});
function loadImage(){
  if (!images.has(scene)){
    const image = new Image();
    image.onload = image.onerror = () => draw();
    images.set(scene,image);
    image.src = 'assets/'+String(scene).padStart(2,'0')+'.webp';
  }
  return images.get(scene);
}
function draw(){
  if(linked)return;
  updateReadout();
  const img = loadImage(), ready = img.complete && img.naturalWidth > 0;
  byId('notice').hidden=ready;
  byId('notice').textContent=labels[lang][img.complete?'error':'loading'];
  if(original || !ready) return;
  const scale = Math.min(2,Math.max(1,canvas.clientWidth/1000*(window.devicePixelRatio||1)));
  const width=Math.round(1000*scale),height=Math.round(500*scale);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  ctx.save();ctx.setTransform(width/1000,0,0,height/500,0,0);
  try { ctx.clearRect(0,0,1000,500);paintScene[scene](ctx,{scene,t,u,referenceU:compare?referenceU:0,lang,img,w:1000,h:500});
    if(scene===2&&compare)drawLVContours(ctx,{t,u,referenceU,w:1000,h:500,lang}); }
  finally { ctx.restore(); }
}
function updateReadout(){
  const ru=lang==='ru', tr=(a,b)=>ru?a:b;
  const num=value=>value.toLocaleString(ru?'ru':'en',{maximumFractionDigits:1});
  let reading;
  if(scene<=2){
    const phase=(t/.84)%1, {ed,es}=cycle(scene,u,phase);
    const stages=ru?['Наполнение','Изоволюмическое сокращение','Изгнание','Изоволюмическое расслабление']:['Filling','Isovolumic contraction','Ejection','Isovolumic relaxation'];
    reading=stages[phase<.46?0:phase<.53?1:phase<.84?2:3]+' · '+tr('Ударный объём ','Stroke volume ')+num(ed-es)+tr(' мл',' mL');
  }else if(scene===3){
    reading=tr('Среднее АД 70 мм рт. ст. · Восстановление цвета ','MAP 70 mmHg · Colour recovery ')+num(2+3*u)+tr(' с',' s');
  }else if(scene===4){
    reading=tr('Портальный кровоток к печени · Пульсация ','Forward portal flow · Pulsatility ')+Math.round(100*(2+20*u)/(20+8*u))+'%';
  }else if(scene===5){
    const phase=(t*1.2)%1;
    reading=(phase>=.19&&phase<=.565?tr('Систола','Systole'):tr('Диастола','Diastole'))+' · '+tr('Нагрузка давлением на ПЖ ','RV pressure load ')+Math.round(u*100)+'%';
  }else{
    const sec=u*45, value=vtiAt(sec);
    reading=(sec<7?tr('Исходно','Baseline'):sec<29?tr('Подъём ног','Leg elevation'):tr('Возврат','Recovery'))+' · VTI '+num(value)+tr(' см',' cm')+' (+'+Math.round((value/16-1)*100)+'%) · '+tr('Условное время','Illustrative time');
  }
  if(scene===2&&compare)reading+=tr(' · Пунктир — исходный контур, сплошная линия — текущий',' · Dashed: reference contour, solid: current');
  if(scene===1)reading+=' · '+(breathing(t).inspiration?tr('Вдох','Inspiration'):tr('Выдох','Expiration'));
  const node=byId('readout'), line=tr('Учебная модель','Teaching model')+' · '+reading;
  node.hidden=original;
  if(node.textContent!==line)node.textContent=line;
}
function updateControl(){
  const l=labels[lang], value=scene===6?u*45:u*100;
  byId('intervention').max=scene===6?'45':'100';
  byId('intervention').step=scene===6?'0.1':'1';
  byId('intervention').value=String(value);
  byId('amount').textContent=scene===6?Math.round(value)+' '+l.seconds:Math.round(value)+' %';
  byId('motion').textContent=playing?l.pause:l.play;
  byId('step').textContent=lang==='ru'?'Шаг →':'Step →';
}
function render(){
  const l=labels[lang], s=l.scenes[scene-1];
  document.documentElement.lang=lang;document.title=l.brand+' · '+s[1];
  Object.entries({brand:l.brand,casesLink:lang==='en'?'Explore a patient':'Разобрать пациента',mechanismLink:lang==='en'?'Explore a mechanism':'Понять механизм',echoLink:lang==='en'?'Echo lab':'ЭхоКГ',atlasLink:l.atlas,practiceLink:lang==='en'?'Run a test':'Провести пробу',kicker:lang==='en'?'INTERACTIVE ATLAS':'ИНТЕРАКТИВНЫЙ АТЛАС',title:l.title,
    chapter:l.plate+' '+String(scene).padStart(2,'0')+' / 06',sceneTitle:s[1],original:original?l.live:l.original,
    controlLabel:s[2],restore:l.reset,observe:l.observe,experiment:l.experiment,insight:s[3],task:s[4],simulation:l.model,sources:l.sources
  }).forEach(([id,value])=>byId(id).textContent=value);
  for(const id of ['ru','en'])byId(id).setAttribute('aria-pressed',String(id===lang));
  byId('sceneNav').setAttribute('aria-label',l.nav);
  buttons.forEach((button,i)=>{button.lastChild.textContent=l.scenes[i][0]+(linked&&![3,5].includes(i)?(lang==='ru'?' · атлас':' · atlas'):'');button.setAttribute('aria-current',String(i+1===scene))});
  canvas.setAttribute('aria-label',s[1]+'. '+s[3]);canvas.hidden=original;
  const ref=byId('reference');ref.hidden=!original;ref.alt=l.original+' · '+s[1];
  if(original)ref.src=loadImage().src;
  byId('original').setAttribute('aria-pressed',String(original));
  document.querySelector('.transport').hidden=original;
  zoom.textContent=enlarged?l.fit:l.zoom;zoom.setAttribute('aria-pressed',String(enlarged));viewport.classList.toggle('expanded',enlarged);
  const tr=(ru,en)=>lang==='en'?en:ru;
  const comparison=scene===2&&!original&&!linked;
  byId('compare').hidden=!comparison;
  byId('compare').textContent=tr('Наложить контуры','Overlay contours');
  byId('compare').setAttribute('aria-pressed',String(compare));
  byId('capture').hidden=!(comparison&&compare);
  byId('capture').textContent=tr('Запомнить исходную нагрузку','Capture reference load')+' · '+Math.round(referenceU*100)+'%';
  byId('endSystole').hidden=!comparison;
  byId('endSystole').textContent=tr('К концу систолы','Go to end systole');
  byId('share').hidden=original;
  byId('share').textContent=tr('Поделиться кадром','Share this frame');
  const exercise=byId('exercise');exercise.hidden=original||linked||![5,6].includes(scene);
  exercise.href='exercises.html?exercise='+(scene===5?'rv':'angle');
  exercise.textContent=scene===5?tr('Найти конец изгнания →','Find end of ejection →'):tr('Проверить положение датчика →','Check probe position →');
  byId('patientPanel').hidden=!linked;viewport.hidden=linked;zoom.hidden=linked;
  byId('original').hidden=linked;byId('readout').hidden=linked||original;
  document.querySelector('.transport').hidden=linked||original;
  byId('backCase').hidden=!linked;byId('backCase').href='cases.html?case=venous';
  byId('backCase').onclick=()=>{if(linked)byId('backCase').href='cases.html?case=venous&scene='+scene+'&t='+patientPanel.getTime()};
  byId('backCase').textContent=tr('К случаю № 6','Back to case 6');
  if(linked){
    byId('chapter').textContent=tr('ПАЦИЕНТ 06','PATIENT 06');
    byId('insight').textContent=tr('При подъёме ног VTI возрастает. На венозной записи того же пациента сохраняются признаки застоя.','VTI increases during leg raising. The venous recording from the same patient shows congestion.');
    byId('task').textContent=tr('Переключитесь между венозным оттоком и подъёмом ног. Сопоставьте результаты двух исследований.','Switch between venous outflow and leg raising. Compare the two findings.');
    if(!patientPanel)patientPanel=mountPatientPanel(byId('patientPanel'),{caseId:'venous',scene,lang,time:t,onTimeChange:value=>{t=value}});
    else patientPanel.update({scene,lang});
  }
  updateControl();draw();
}
function animate(now){
  frame=0;
  if(!playing||original||document.hidden)return;
  if(previous!==null)t+=Math.min((now-previous)/1000,.1);
  previous=now;
  if(scene===6){t=Math.min(t,45);u=t/45;if(t>=45)playing=false;updateControl()}
  draw();if(playing)frame=requestAnimationFrame(animate);
}
function schedule(){
  cancelAnimationFrame(frame);previous=null;
  if(playing&&!linked&&!original&&!document.hidden)frame=requestAnimationFrame(animate);
}
function select(next){
  const keepPatient=linked&&[4,6].includes(next);
  if(linked)t=patientPanel.getTime();
  if(!keepPatient&&patientPanel){patientPanel.destroy();patientPanel=null;byId('patientPanel').replaceChildren()}
  linked=keepPatient;scene=next;if(!linked)t=0;u=scene===6?0:.5;original=false;viewport.scrollLeft=0;
  const url=new URL(location.href);url.search='';url.searchParams.set('scene',String(scene));if(linked){url.searchParams.set('case','venous');url.searchParams.set('t',t)}history.replaceState(null,'',url);
  render();schedule();
}
function language(next){lang=next;try{localStorage.setItem('kontur-language',lang)}catch{}render()}
byId('ru').onclick=()=>language('ru');byId('en').onclick=()=>language('en');
byId('original').onclick=()=>{original=!original;render();schedule()};
zoom.onclick=()=>{enlarged=!enlarged;render()};
byId('motion').onclick=()=>{if(scene===6&&t>=45){t=0;u=0}playing=!playing;updateControl();schedule()};
byId('intervention').oninput=e=>{u=Number(e.target.value)/(scene===6?45:100);if(scene===6)t=u*45;updateControl();draw()};
byId('step').onclick=()=>{
  playing=false;
  t+=scene===6?1:scene===3||scene===4?.25:.05;
  if(scene===6){t=Math.min(45,t);u=t/45}
  render();schedule();
};
byId('compare').onclick=()=>{compare=!compare;render()};
byId('capture').onclick=()=>{referenceU=u;render()};
byId('endSystole').onclick=()=>{playing=false;t=.84*.84;render();schedule()};
byId('share').onclick=()=>{
  if(linked){patientPanel.pause();t=patientPanel.getTime()}
  playing=false;updateControl();schedule();
  const url=new URL(location.href);url.search='';url.hash='';
  url.searchParams.set('scene',scene);url.searchParams.set('t',String(t));url.searchParams.set('lang',lang);
  if(linked)url.searchParams.set('case','venous');
  else if(scene!==6)url.searchParams.set('u',String(u));
  if(scene===2&&compare){url.searchParams.set('compare','1');url.searchParams.set('base',String(referenceU))}
  showShare(url.href,lang);
};
byId('restore').onclick=()=>{t=0;u=0;playing=false;render();schedule()};
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;render();schedule()}});
function syncLanguage(){
  try {
    const choice=localStorage.getItem('kontur-language')==='en'?'en':'ru';
    if(choice!==lang){lang=choice;render()}
  } catch {}
}
window.addEventListener('storage',syncLanguage);
window.addEventListener('pageshow',syncLanguage);
window.addEventListener('resize',draw);
render();schedule();
