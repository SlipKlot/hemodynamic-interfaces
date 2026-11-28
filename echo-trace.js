// Velocity is in cm/s and time in seconds. Endpoints are fixed at zero.
// Both the simulated envelope and the learner trace use linear interpolation.
const duration = 0.32;
const intervals = 8;
const dt = duration / intervals;
const shape = [0,.52,.89,1,.94,.76,.51,.26,0];
const area = curve => dt * curve.slice(1).reduce((sum,v,i)=>sum+(v+curve[i])/2,0);
const templateArea = area(shape);
const blank = () => Array(intervals+1).fill(0);
const limit = (v,min,max) => Math.max(min,Math.min(v,max));
const makeTrack = () => ({curve:blank(),touched:new Set(),checked:false,rejected:false,reason:''});

export function mountTrace(container) {
  const root=document.createElement('section');
  root.className='echo-trace';
  root.style.cssText='display:grid;gap:.7rem;min-width:0;padding:clamp(.65rem,2vw,1.2rem);border:1px solid #455560;border-radius:8px;background:#0d1d28;color:#e8efec';
  container.append(root);
  const create=(tag,parent=root)=>{
    const el=document.createElement(tag);parent.append(el);return el;
  };
  const head=create('h3'),switcher=create('div'),guide=create('p'),plot=create('div');
  switcher.style.cssText='display:flex;gap:.5rem;flex-wrap:wrap';
  plot.style.cssText='position:relative;height:205px;min-width:0;background:#09151d;border-radius:5px';
  const graph=create('canvas',plot);
  graph.style.cssText='width:100%;height:100%;display:block';
  graph.setAttribute('aria-hidden','true');
  const actions=create('div');actions.style.cssText='display:flex;gap:.5rem;flex-wrap:wrap';
  const button=(parent,handler)=>{
    const b=create('button',parent);b.type='button';b.style.cssText='padding:.45rem .75rem;background:#18303d;color:inherit;border:1px solid #506873;border-radius:5px';
    b.onclick=handler;return b;
  };
  let config={key:'',lang:'ru',values:[],labels:[],quality:'good'}, state=null, drag=null;
  const memory=new Map(), dots=[];
  const tr=(ru,en)=>config.lang==='en'?en:ru;
  const format=(n,d=1)=>n.toLocaleString(config.lang==='en'?'en-US':'ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d});
  const current=()=>state.tracks[state.active];
  const vmax=()=>Math.max(40,Math.ceil(Math.max(...config.values)/templateArea/20)*20+20);
  const coords=()=>{
    const w=Math.max(180,plot.clientWidth || 460),h=205;
    return {w,h,left:38,right:w-14,top:22,base:h-33};
  };
  function waveform(c,curve,g,color,dash=[]){
    c.beginPath();c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=2;
    curve.forEach((v,i)=>{
      const x=g.left+(g.right-g.left)*i/intervals,y=g.base-(g.base-g.top)*v/vmax();
      if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
    });
    c.stroke();c.setLineDash([]);
  }
  function draw(){
    if(!state || !root.isConnected)return;
    const g=coords(), c=graph.getContext('2d');
    if(!c)return;
    const dpr=Math.min(window.devicePixelRatio || 1,2);
    graph.width=Math.round(g.w*dpr);graph.height=Math.round(g.h*dpr);
    c.scale(dpr,dpr);
    c.fillStyle='#09151d';c.fillRect(0,0,g.w,g.h);c.font='12px system-ui';
    c.fillStyle='#c4d5d9';c.fillText(tr('см/с','cm/s'),3,13);
    for(let j=0;j<=4;j++){
      const y=g.base-(g.base-g.top)*j/4;
      c.fillStyle='#c4d5d9';c.fillText(String(vmax()*j/4),3,y+4);
      c.strokeStyle='#263e49';c.beginPath();c.moveTo(g.left,y);c.lineTo(g.right,y);c.stroke();
    }
    for(let i=0;i<3;i++){
      const x=g.left+(g.right-g.left)*i/2;
      c.fillStyle='#c4d5d9';c.textAlign=i===0?'left':i===1?'center':'right';
      c.fillText(format(i*duration/2,2)+' '+tr('с','s'),x,g.h-7);
    }
    c.textAlign='left';
    const expected=shape.map(x=>x*config.values[state.active]/templateArea);
    // Deterministic spectral density. The unreliable recording contains a real
    // gap in the visible envelope; its hidden area cannot be measured.
    const columns=Math.round(g.right-g.left);
    for(let j=0;j<columns;j++){
      const fraction=j/columns;
      if(config.quality==='unreliable' && fraction>.32 && fraction<.57)continue;
      const t=fraction*intervals,i=Math.floor(t),local=t-i;
      const speed=expected[i]*(1-local)+expected[i+1]*local;
      const pix=speed/vmax()*(g.base-g.top);
      for(let k=0;k<pix;k+=2){
        const noise=(j*31+k*47+(j*k)%53)%100;
        c.fillStyle='rgba(210,230,222,'+(.14+noise*.005+(k/pix)*.18)+')';
        c.fillRect(g.left+j,g.base-k,1.5,2);
      }
    }
    const track=current();
    if(track.touched.size)waveform(c,track.curve,g,'#ffc870');
    if(track.checked&&!track.rejected&&config.quality==='good')waveform(c,expected,g,'#90e5d3',[5,4]);
    dots.forEach((dot,i)=>{
      const index=i+1,v=track.curve[index];
      dot.style.left=(g.left+(g.right-g.left)*index/intervals)+'px';
      dot.style.top=(g.base-(g.base-g.top)*v/vmax())+'px';
      dot.style.background=track.touched.has(index)?'#ffc870':'#263e49';
      dot.setAttribute('aria-label',tr('Точка ','Point ')+index+' · '+format(index*dt,2)+' '+tr('с','s'));
      dot.setAttribute('aria-valuemax',String(vmax()));dot.setAttribute('aria-valuenow',String(v));
      dot.setAttribute('aria-valuetext',format(v,0)+' '+tr('см/с','cm/s'));
    });
  }
  for(let i=1;i<intervals;i++){
    const dot=create('button',plot);dot.type='button';dot.setAttribute('role','slider');
    dot.setAttribute('aria-orientation','vertical');dot.setAttribute('aria-valuemin','0');
    dot.style.cssText='position:absolute;transform:translate(-50%,-50%);border:2px solid #ffc870;border-radius:50%;width:18px;height:18px;padding:0;touch-action:none;cursor:ns-resize';
    dot.onkeydown=e=>{
      const track=current(),v=track.curve[i],step=e.shiftKey?5:1;
      const next={ArrowUp:v+step,ArrowDown:v-step,Home:0,End:vmax()};
      if(!Object.hasOwn(next,e.key))return;
      e.preventDefault();modify(i,next[e.key]);
    };
    dots.push(dot);
  }
  plot.style.touchAction='none';
  function modify(index,v){
    const track=current();track.curve[index]=limit(Math.round(v),0,vmax());
    track.touched.add(index);track.checked=false;track.rejected=false;track.reason='';
    draw();status();
  }
  function move(e){
    const g=coords(),y=e.clientY-plot.getBoundingClientRect().top;
    modify(drag.index,(g.base-y)/(g.base-g.top)*vmax());
  }
  plot.onpointerdown=e=>{
    if(!state || e.button!==0 || drag)return;
    const g=coords(),x=e.clientX-plot.getBoundingClientRect().left;
    const index=limit(Math.round((x-g.left)/(g.right-g.left)*intervals),1,intervals-1);
    drag={id:e.pointerId,index};dots[index-1].focus({preventScroll:true});plot.setPointerCapture(e.pointerId);move(e);
  };
  plot.onpointermove=e=>{if(drag?.id===e.pointerId)move(e)};
  plot.onpointerup=plot.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};
  const check=button(actions,()=>{current().checked=true;current().rejected=false;draw();status()});
  const reset=button(actions,()=>{state.tracks[state.active]=makeTrack();render()});
  const reason=create('select',actions);
  reason.style.cssText='max-width:100%;padding:.4rem;background:#17303d;color:inherit;border:1px solid #506873;border-radius:5px';
  reason.onchange=()=>{current().reason=reason.value;current().checked=false;current().rejected=false;draw();status()};
  const reject=button(actions,()=>{current().checked=true;current().rejected=true;draw();status()});
  const result=create('p'),feedback=create('p'),delta=create('p');
  feedback.setAttribute('role','status');
  function status(){
    const track=current(),complete=track.touched.size===intervals-1;
    check.disabled=!complete;reject.disabled=!track.reason;
    result.textContent=tr('Отмечено точек ','Points placed ')+track.touched.size+'/'+(intervals-1);
    if(track.checked&&!track.rejected&&config.quality==='good'){
      result.textContent=tr('Ваш VTI ','Your VTI ')+format(area(track.curve))+' '+tr('см','cm')+
        tr(' · модельный ',' · model ')+format(config.values[state.active])+' '+tr('см','cm');
    }
    delta.textContent='';
    if(config.quality==='good' && state.tracks.length>=2 && state.tracks.slice(0,2).every(t=>t.checked&&!t.rejected)){
      const [a,b]=state.tracks.slice(0,2).map(t=>area(t.curve));
      if(a>0)delta.textContent=tr('Изменение от первой ко второй записи: ','Change from the first to the second recording: ')+format((b/a-1)*100,0)+'%.';
      else delta.textContent=tr('При нулевой исходной площади процентное изменение не определено.','Percent change is undefined for zero baseline area.');
    }
    if(!track.checked){feedback.textContent='';return}
    if(config.quality==='unreliable'){
      feedback.textContent=track.rejected&&track.reason==='missing'
        ?tr('Верно. Часть огибающей утрачена. Запросите повторную запись.','Correct. Part of the envelope is missing. Request a repeat recording.')
        :tr('Разрыв спектра захватывает часть систолы. Воспроизвести площадь огибающей по этой записи нельзя.','Signal dropout obscures part of systole. The envelope area cannot be reliably recovered from this recording.');
      return;
    }
    if(track.rejected){
      feedback.textContent=tr('В этой модельной записи наружный край непрерывен, ось скорости откалибрована. Повторно оцените основание для отбраковки.','The outer edge is continuous and the velocity scale is calibrated in this simulated recording. Reassess the reason for rejection.');return;
    }
    const error=area(track.curve)-config.values[state.active];
    feedback.textContent=tr('Отклонение от модельной площади ','Difference from model area ')+(error>0?'+':'')+format(error)+' '+tr('см. Пунктир показывает модельную огибающую.','cm. The dashed line shows the model envelope.');

  }
  function render(){
    if(!state)return;
    head.textContent=tr('Ручная обводка PW-допплера','Trace the pulsed-wave Doppler envelope');
    guide.textContent=tr('Поставьте семь точек на наружном крае спектра одного сокращения. Касайтесь графика или двигайте метки. С клавиатуры: Tab выбирает точку, ↑/↓ меняют скорость, Shift увеличивает шаг. Начало и конец заданы.','Place seven points along the outer envelope of one beat. Tap the graph or drag each marker. Keyboard: Tab selects a point, ↑/↓ adjust velocity, Shift increases the step. The endpoints are fixed.');
    switcher.replaceChildren();
    config.values.forEach((v,i)=>{
      const b=button(switcher,()=>{state.active=i;render()});
      b.textContent=config.labels[i]||tr('Запись ','Recording ')+(i+1);
      b.setAttribute('aria-pressed',String(state.active===i));
      if(state.active===i)b.style.borderColor='#ffc870';
    });
    reason.setAttribute('aria-label',tr('Причина отбраковки','Reason for rejection'));
    reason.replaceChildren(new Option(tr('Причина отбраковки…','Reason for rejection…'),''),new Option(tr('Выпал участок огибающей','Part of the envelope is missing'),'missing'),new Option(tr('Нет шкалы скорости','Velocity scale is missing'),'scale'));
    reason.value=current().reason;
    check.textContent=tr('Проверить обводку','Check trace');reset.textContent=tr('Очистить обводку','Clear trace');
    reject.textContent=tr('Отбраковать запись','Reject recording');
    draw();status();
  }
  const observer=new ResizeObserver(()=>draw());observer.observe(plot);
  return {
    update(next){
      config={...config,...next};
      if(!Array.isArray(config.values)||config.values.length<1||config.values.length>3||!config.values.every(v=>Number.isFinite(v)&&v>0)){
        root.hidden=true;root.style.display='none';state=null;return;
      }
      root.hidden=false;root.style.display='grid';
      const signature=JSON.stringify([config.key,config.values,config.quality]);
      if(!memory.has(signature))memory.set(signature,{active:0,tracks:config.values.map(makeTrack)});
      state=memory.get(signature);render();
    },
    destroy(){observer.disconnect();root.remove();memory.clear()},
  };
}
