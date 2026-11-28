import {drawPatientWave, isPatientScene, patientDuration, samplePatient} from './patient-scene.js';

export function mountPatientPanel(container, initial = {}) {
  const config = {caseId:'venous', scene:6, lang:'ru', time:0, ...initial};
  const make = (tag,parent) => parent.appendChild(document.createElement(tag));
  const section = make('section',container);
  section.className = 'patient-study';
  section.style.cssText='padding:clamp(12px,2vw,24px);border:1px solid #40535e;border-radius:8px;background:#10212b;display:grid;gap:.55rem;min-width:0';
  const title = make('h3',section), caption=make('p',section), canvas=make('canvas',section);
  canvas.style.cssText='width:100%;height:124px;display:block';canvas.setAttribute('aria-hidden','true');
  const value=make('strong',section), details=make('p',section), clockLabel=make('label',section);
  const clock=make('span',clockLabel), slider=make('input',clockLabel);
  slider.type='range';slider.min='0';slider.max=String(patientDuration);slider.step='0.1';
  slider.style.cssText='width:100%;display:block;accent-color:#9ad7c7';
  const buttons=make('div',section);
  buttons.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
  const play=make('button',buttons), reset=make('button',buttons);
  play.type=reset.type='button';
  for(const button of [play,reset])button.style.cssText='color:inherit;border:1px solid #586d78;background:#17303b;padding:.45rem .85rem;border-radius:6px';
  let frame=0,playing=false,previous=null;
  const tr=(ru,en)=>config.lang==='en'?en:ru;
  const n=(value,digits)=>value.toFixed(digits).replace('.',tr(',','.'));
  function render(){
    const enabled=isPatientScene(config.caseId,config.scene);
    section.hidden=!enabled;section.style.display=enabled?'grid':'none';
    if(!enabled)return;
    const s=samplePatient(config.time),portal=Number(config.scene)===4;
    title.textContent=tr('Случай 6 · ','Case 6 · ')+(portal?tr('Портальный кровоток','Portal flow'):tr('Пассивный подъём ног','Passive leg raising'));
    caption.textContent=portal?tr('Синтетический допплер · исходная запись того же пациента','Simulated Doppler · baseline recording from the same patient'):tr('Синтетический допплер · огибающая скорости в выносящем тракте ЛЖ','Simulated Doppler · LV outflow velocity envelope');
    value.textContent=portal
      ? 'Vmax '+s.portal.max+' · Vmin '+s.portal.min+' '+tr('см/с · пульсация ','cm/s · pulsatility ')+s.pulsatility+'%'
      : 'LVOT VTI '+n(s.vti,1)+' '+tr('см','cm')+' · Δ '+(s.delta>=0?'+':'')+n(s.delta,0)+'%';
    details.textContent=portal ? tr('Показан единственный исходный портальный спектр. Повторная венозная запись во время подъёма ног в этом случае отсутствует.','The baseline portal tracing is the only venous recording. No repeat venous measurement was made during leg raising.')
      : tr('Исходно 14,0 см · на подъёме 16,2 см · после возврата 14,1 см.','Baseline 14.0 cm · elevation 16.2 cm · recovery 14.1 cm.');
    clock.textContent=tr('Условное время пробы','Illustrative maneuver time')+' · '+Math.floor(s.time)+' '+tr('с','s')+' · '+s.phase[config.lang==='en'?1:0];
    slider.value=String(s.time);slider.setAttribute('aria-label',tr('Время пробы пациента','Patient maneuver time'));
    play.textContent=playing?tr('Пауза','Pause'):tr('Пуск','Play');
    reset.textContent=tr('К началу','Reset');
    drawPatientWave(canvas,config.scene,s,config.lang);
  }
  function pause(){
    playing=false;previous=null;cancelAnimationFrame(frame);frame=0;render();
  }
  function setTime(v, notify){
    config.time=samplePatient(v).time;
    if(notify)config.onTimeChange?.(config.time);
  }
  function tick(stamp){
    if(!playing)return;
    if(previous!==null)setTime(config.time+(stamp-previous)/1000,true);
    previous=stamp;
    if(config.time>=patientDuration){pause();return}
    render();frame=requestAnimationFrame(tick);
  }
  play.onclick=()=>{
    if(playing){pause();return}
    if(config.time>=patientDuration)setTime(0,true);
    playing=true;previous=null;render();frame=requestAnimationFrame(tick);
  };
  reset.onclick=()=>{setTime(0,true);pause()};
  slider.oninput=()=>{setTime(slider.value,true);pause()};
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(render):null;
  observer?.observe(container);
  const onVisibility=()=>{if(document.hidden)pause()};
  document.addEventListener('visibilitychange',onVisibility);
  render();
  return {
    getTime:()=>config.time, pause,
    update(next={}){
      const {time,...options}=next;
      Object.assign(config,options);
      if(time!==undefined)setTime(time,false);
      if(!isPatientScene(config.caseId,config.scene))pause();else render();
    },
    destroy(){cancelAnimationFrame(frame);observer?.disconnect();document.removeEventListener('visibilitychange',onVisibility);section.remove()},
  };
}
