const $ = id => document.getElementById(id);
const url = new URL(location.href);
const angleMode = url.searchParams.get('exercise') !== 'rv';
let stored;
try { stored = localStorage.getItem('kontur-language'); } catch {}
let lang = url.searchParams.get('lang') || stored || 'ru';
lang = lang === 'en' ? 'en' : 'ru';
const tr = (ru,en) => lang === 'en' ? en : ru;
const fmt = n => n.toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-US',{maximumFractionDigits:1});
const state = {probe:10, recorded:10, acquired:false, mark:230, reveal:false, attempt:0, choice:null, result:null};
const baseline = 35;
const vti = angle => 18 * Math.cos(angle * Math.PI / 180);
const end = () => state.attempt % 2 ? 480 : 450;
const C = {line:'#39545e', mint:'#84dfc8', gold:'#edc180', dim:'#a9bdc3', ink:'#e8efee'};

function reset() {
  Object.assign(state,{probe:10,recorded:10,acquired:false,mark:230,reveal:false,attempt:state.attempt+1,choice:null,result:null});
  render();
}
function setLanguage(next) {
  lang = next;
  try { localStorage.setItem('kontur-language',lang); } catch {}
  const u = new URL(location.href); u.searchParams.set('lang',lang); history.replaceState(null,'',u);
  render();
}
function wave(p,m,s) { return Math.exp(-.5*((p-m)/s)**2); }
function signal() {
  const canvas=$('signal'), rect=canvas.getBoundingClientRect();
  const w=Math.max(1,Math.round(rect.width)), h=Math.max(1,Math.round(rect.height));
  const dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
  const c=canvas.getContext('2d'); c.scale(dpr,dpr);
  const left=40, right=w-12, span=right-left;
  const text=(s,x,y,color=C.dim)=>{c.fillStyle=color;c.font='12px system-ui';c.fillText(s,x,y);};
  function line(x1,y1,x2,y2,color,width=1) {
    c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function curve(f,color,dx=0,length=span,width=2) {
    c.beginPath();
    for(let i=0;i<=Math.floor(length);i++) {
      const y=f(i/length);
      if(i===0)c.moveTo(left+dx,y);else c.lineTo(left+dx+i,y);
    }
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  if(angleMode) {
    const y0=h*.25, depth=h*.5, gap=14, half=(span-gap)/2;
    text(tr('До PLR','Before PLR'),left,22);
    text(tr('При PLR','During PLR'),left+half+gap,22);
    [0,50,100].forEach(n=>{
      const y=y0+depth*n/100; text(n?'−'+n:'0',1,y+4);
      line(left,y,right,y,C.line);
    });
    [baseline,state.recorded].forEach((a,j)=>{
      const dx=j*(half+gap);
      // Uncorrected PW Doppler: integral of this half-sine over 0.30 s equals the displayed VTI.
      const peak=vti(a)*Math.PI/(2*.3);
      curve(f=>{
        const beat=(f*2.3)%1, seconds=beat*.82;
        return y0+depth/100*(seconds<.3?peak*Math.sin(Math.PI*seconds/.3):0);
      },j?C.gold:C.mint,dx,half);
      text('VTI '+fmt(vti(a))+' '+tr('см','cm'),left+dx,h-15,j?C.gold:C.mint);
    });
  } else {
    const x = ms=>left+span*ms/800;
    const y1=h*.30, y2=h*.77;
    text(tr('ЭКГ','ECG'),1,19); line(left,y1,right,y1,C.line);
    curve(f=>{const m=f*800;return y1-h*.155*(.11*wave(m,71,13)-.18*wave(m,146,7)+wave(m,158,5)-.29*wave(m,171,6)+.24*wave(m,398,34));},C.mint);
    text(tr('Поток ПЖ','RV flow'),1,h*.57);
    line(left,y2,right,y2,C.line);
    if(state.reveal){
      curve(f=>{const m=f*800;return y2-(m>190&&m<end()?h*.16*Math.sin(Math.PI*(m-190)/(end()-190)):0);},C.mint);
    }else{text(tr('Скрыт','Hidden'),left,y2-8);}
    [0,200,400,600,800].forEach(ms=>{line(x(ms),h-29,x(ms),h-24,C.line);text(String(ms),Math.min(x(ms)-5,right-18),h-7);});
    line(x(state.mark),25,x(state.mark),h-28,C.gold,2);
    if(state.result==='good' || state.result==='bad') {
      c.save();c.setLineDash([3,4]);line(x(end()),22,x(end()),h-28,C.mint);c.restore();
    }
  }
}
function render(){
  const name = angleMode?tr('Датчик сместился','The probe shifted'):tr('Найдите конец изгнания ПЖ','Find the end of RV ejection');
  document.documentElement.lang=lang;document.title=tr('Контур','Kontur')+' · '+name;
  $('home').textContent=tr('← Контур','← Kontur');$('ru').setAttribute('aria-pressed',lang==='ru');$('en').setAttribute('aria-pressed',lang==='en');
  $('tabs').setAttribute('aria-label',tr('Упражнения','Exercises'));
  $('angleTab').textContent=tr('Угол допплера','Doppler angle');$('rvTab').textContent=tr('Фаза цикла','Cardiac timing');
  for(const [id,q,selected] of [['angleTab','angle',angleMode],['rvTab','rv',!angleMode]]) {
    $(id).href='exercises.html?exercise='+q+'&lang='+lang;
    if(selected)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
  }
  $('title').textContent=name;
  $('intro').textContent=angleMode?
    tr('До подъёма ног угол между лучом и потоком был 35°, во время пробы — 10°. Допплеровская угловая коррекция выключена. Выберите угол для повторного измерения, запишите его и оцените ответ.',
       'Before leg raising, the beam-to-flow angle was 35°. During the test it shifted to 10°. Doppler angle correction is off. Choose an angle for repeat acquisition, record it and interpret the response.'):
    tr('На ЭКГ показан один цикл длительностью 800 мс. Поставьте курсор в предполагаемый конец изгнания ПЖ. Затем откройте поток и при необходимости уточните положение курсора.',
       'The ECG shows one 800 ms beat. Place the cursor at the estimated end of RV ejection. Reveal outflow and adjust your marker if needed.');
  $('synthetic').textContent=tr('Модельные сигналы','Simulated signals');
  $('signalTitle').textContent=angleMode?tr('LVOT · спектр скорости, см/с','LVOT · velocity spectrum, cm/s'):tr('ЭКГ и поток в выносящем тракте ПЖ','ECG and RV outflow');
  const delta=(vti(state.recorded)/vti(baseline)-1)*100;
  $('summary').textContent=angleMode?
    tr('Угол записи до пробы / во время пробы','Recorded angle before / during the test')+'  '+baseline+'° / '+state.recorded+'°. '+tr('Разница VTI','VTI difference')+'  '+(delta>0?'+':'')+Math.round(delta)+'%.':
    (state.reveal?tr('Показан модельный поточный сигнал. Отметьте его возврат к базовой линии.','Simulated outflow is visible. Mark its return to the baseline.'):tr('Поток ПЖ скрыт. Зубец R отмечает деполяризацию желудочков.','RV outflow is hidden. The R wave marks ventricular depolarization.'));
  $('signal').setAttribute('aria-label',$('signalTitle').textContent+'. '+$('summary').textContent+(angleMode?'':state.reveal?' '+tr('Числовая запись потока (см/с)','Flow samples (cm/s)')+' · '+[400,430,450,470,480,500].map(m=>m+' '+tr('мс','ms')+' = '+Math.round(m<end()?70*Math.sin(Math.PI*(m-190)/(end()-190)):0)).join(', '):''));
  $('scaleLabel').textContent=angleMode?tr('Угол следующей записи','Next acquisition angle'):tr('Положение курсора','Cursor position');
  $('scale').max=angleMode?70:800;$('scale').step=angleMode?1:5;$('scale').value=angleMode?state.probe:state.mark;
  $('readout').textContent=angleMode?state.probe+'°':state.mark+' '+tr('мс','ms');
  $('action').textContent=angleMode?tr('Записать повторно','Repeat acquisition'):tr('Открыть поток ПЖ','Reveal RV outflow');
  $('action').disabled=!angleMode&&state.reveal;
  $('choices').hidden=!angleMode;
  if(angleMode){
    $('question').textContent=tr('Что показывает сравнение при одинаковом угле?','What does the matched-angle comparison show?');
    const answers=[tr('Прямой ударный объём вырос при PLR.','Forward stroke volume increased with PLR.'),tr('Смена угла объясняет исходный прирост VTI.','The angle shift explains the original VTI increase.'),tr('Кровоток в выходном тракте изменил направление.','Flow in the outflow tract reversed.')];
    if(!$('answers').childElementCount) {
      answers.forEach((_,j)=>{const l=document.createElement('label'),r=document.createElement('input'),s=document.createElement('span');r.type='radio';r.name='answer';r.value=j;l.append(r,s);$('answers').append(l);r.onchange=()=>{state.choice=j;state.result=null;render();};});
    }
    [...$('answers').children].forEach((l,i)=>{l.firstElementChild.checked=state.choice===i;l.lastElementChild.textContent=answers[i];});
  }
  $('check').textContent=angleMode?tr('Проверить ответ','Check answer'):tr('Проверить метку','Check marker');
  $('retry').textContent=tr('Начать заново','Try again');
  let feedback='';
  if(state.result==='match')feedback=tr('Сделайте повторную запись под тем же углом, что до PLR (35°), затем сравните спектры.','Repeat the acquisition at the baseline angle (35°), then compare the spectra.');
  if(state.result==='choose')feedback=tr('Выберите заключение по сопоставимым записям.','Choose an interpretation of the matched recordings.');
  if(state.result==='reveal')feedback=tr('Сначала откройте поток ПЖ для проверки механического события.','Reveal RV outflow first to check the mechanical event.');
  if(state.result==='good'||state.result==='bad'){
    if(angleMode)feedback=(state.result==='good'?tr('Верно. ','Correct. '):tr('Сравните значения после выравнивания угла. ','Compare the readings at matched angles. '))+tr('При 35° обе записи дают 14,7 см. Исходные приблизительно +20% возникли из-за изменения угла. В модели истинный VTI постоянен и равен 18 см.','At 35°, both readings are 14.7 cm. The original apparent rise of about 20% was due to the angle change. True VTI remains 18 cm in this model.');
    else feedback=(state.result==='good'?tr('Метка в пределах учебного допуска ±20 мс. ','Within the exercise tolerance of ±20 ms. '):tr('Метка вне учебного допуска ±20 мс. ','Outside the exercise tolerance of ±20 ms. '))+tr('Конец потока','Flow ends at')+' '+end()+' '+tr('мс','ms')+'. '+tr('Отклонение метки','Marker error')+' '+Math.abs(state.mark-end())+' '+tr('мс. Ориентир — окончание прямого потока через клапан лёгочной артерии.','ms. Use the end of forward flow through the pulmonary valve.');
  }
  $('feedback').textContent=feedback;$('scene').href='index.html?scene='+(angleMode?6:5);
  $('scene').textContent=angleMode?tr('К сцене пассивного подъёма ног →','Open the passive leg raising scene →'):tr('К сцене правого желудочка →','Open the right ventricle scene →');
  signal();
}
$('ru').onclick=()=>setLanguage('ru');$('en').onclick=()=>setLanguage('en');
$('scale').oninput=e=>{if(angleMode)state.probe=Number(e.target.value);else state.mark=Number(e.target.value);state.result=null;render();};
$('action').onclick=()=>{if(angleMode){state.recorded=state.probe;state.acquired=true;}else state.reveal=true;state.result=null;render();};
$('check').onclick=()=>{
  if(angleMode)state.result=!state.acquired||state.recorded!==baseline?'match':state.choice===null?'choose':state.choice===1?'good':'bad';
  else state.result=!state.reveal?'reveal':Math.abs(state.mark-end())<=20?'good':'bad';
  render();
};
$('retry').onclick=reset;
function pick(e){
  if(angleMode)return;
  const r=$('signal').getBoundingClientRect();
  state.mark=Math.max(0,Math.min(800,5*Math.round((e.clientX-r.left-40)/(r.width-52)*160)));
  state.result=null;render();
}
$('signal').onpointerdown=e=>{if(!angleMode){$('signal').setPointerCapture(e.pointerId);pick(e);}};
$('signal').onpointermove=e=>{if($('signal').hasPointerCapture(e.pointerId))pick(e);};
new ResizeObserver(signal).observe($('signal'));
setLanguage(lang);
