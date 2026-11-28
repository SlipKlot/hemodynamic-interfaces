import {caseCirculation,practiceLV} from './scenes-heart.js';
import {caseMicro,practiceVessels} from './scenes-micro.js';
import {practiceRV,drawBody} from './scenes-echo.js';

// Chamber geometry is illustrative. VTI and refill times come from the written cases.
const profiles={
  'compensated-hemorrhage':{vti:14,lvSize:.28,rvSize:.30,refill:3.5,plr:[14,17,14],hr:110},
  'decompensated-hemorrhage':{vti:8,lvSize:.19,rvSize:.24,refill:6,plr:[8,10,8],archive:true,hr:136},
  'nonhaemorrhagic-hypovolaemia':{vti:12,lvSize:.30,refill:4,plr:[12,15,12]},
  'mi-lv-shock':{vti:10,lvSize:.79,refill:5,plr:[10,10.3,10]},
  pressure:{sv:58,vti:58/3,lvSize:.56,refill:3},
  venous:{vti:14,lvSize:.36,rvSize:.85,congestion:.85,refill:2,plr:[14,16.2,14.1]},
  'acute-pe':{vti:13,lvSize:.31,rvSize:.87,overload:true,congestion:.70,refill:2,hr:112},
  tamponade:{vti:9,lvSize:.24,rvSize:.31,congestion:.78,refill:5,hr:126},
  'ards-peep':{vti:14,lvSize:.41,rvSize:.83,overload:true,refill:4},
  'plr-af-quality':{vti:14,refill:3,plr:[14,17],quality:true},
  'sepsis-preload':{vti:14,lvSize:.35,refill:4,plr:[14,16.8,14.1],hr:110},
  'sepsis-vasoplegia':{vti:20,refill:2,plr:[20,20.2,20]},
  'sepsis-micro':{vti:18,heterogeneous:true,plr:[18,18.2]},
  'sepsis-mixed':{vti:12,lvSize:.70,rvSize:.85,refill:5,congestion:.88,plr:[12,12.2,12]},
};
const art=new Map();
const motion=matchMedia('(prefers-reduced-motion: reduce)');
export function caseIllustration(canvas,button,caption){
  const c=canvas.getContext('2d');
  let id,scene,lang,time=0,patientTime=0,last=null,frame=0,running=!motion.matches;
  function paint(){
    if(!id)return;
    const ru=lang==='ru', p=profiles[id], img=art.get(scene),tr=(a,b)=>ru?a:b;
    const state={lvSize:.5,rvSize:.46,congestion:.12,sv:p.vti*3,...p};
    c.setTransform(2,0,0,2,0,0);c.fillStyle='#08151f';c.fillRect(0,0,400,215);
    const beat=p.quality?time*1.45+.08*Math.sin(time*4.3):time*(p.hr||72)*.84/60;
    let note=tr('Учебная иллюстрация','Teaching illustration');
    if(img?.naturalWidth){
      if(scene===1)caseCirculation(c,img,beat,state,lang);
      if(scene===2){
        practiceLV(c,img,beat,state,lang);
        if(p.quality){
          c.fillStyle='#08151f';
          for(const x of [251,278,302,345,369])c.fillRect(x,68,6,79);
        }
      }
      if(scene===3)caseMicro(c,img,time,p.refill,p.heterogeneous);
      if(scene===4)practiceVessels(c,img,time,state,true);
      if(scene===5)practiceRV(c,img,beat,state,lang,p.overload?'rv':id);
      if(scene===6){
        const linked=id==='venous';
        const phase=linked?patientTime:time%12;
        const raised=p.plr?linked?Math.min(1,Math.max(0,(phase-7)/4),Math.max(0,(33-phase)/4)):Math.min(1,Math.max(0,(phase-2)/2),Math.max(0,(10-phase)/2)):0;
        c.save();c.translate(215,148);c.scale(.78,.78);
        drawBody(c,img,raised,Math.sin(time*1.5)*.014);c.restore();
        if(!p.plr)note=tr('Проба не проводилась','Manoeuvre not performed');
        else if(p.archive)note=tr('Архивная проба','Previous recording');
        else if(p.quality)note=tr('Несопоставимые измерения','Non-comparable measurements');
        else note=tr('Пассивный подъём ног','Passive leg raising');
      }
      if(scene===3&&p.refill)note=tr('Время возврата цвета','Capillary refill')+' · '+p.refill.toLocaleString(lang)+tr(' с',' s');
      if(scene===6&&p.plr)note+='   ·   '+p.plr.map(n=>n.toLocaleString(lang)).join(' → ')+tr(' см',' cm');
    }
    caption.textContent=note;
    button.textContent=running?tr('Ⅱ Пауза иллюстрации','Ⅱ Pause illustration'):tr('▶ Пуск иллюстрации','▶ Play illustration');
  }
  function tick(now){
    if(last!==null)time+=Math.min((now-last)/1000,.12);last=now;
    paint();frame=requestAnimationFrame(tick);
  }
  function schedule(){
    cancelAnimationFrame(frame);last=null;
    if(running&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  button.onclick=()=>{running=!running;paint();schedule()};
  motion.addEventListener('change',()=>{if(motion.matches){running=false;paint();schedule()}});
  document.addEventListener('visibilitychange',schedule);
  return (newId,num,newLang,pt)=>{
    if(id!==newId||scene!==num){time=0;last=null}
    id=newId;scene=num;lang=newLang;patientTime=pt;
    if(!art.has(scene)){const img=new Image();art.set(scene,img);img.onload=paint;img.src='assets/0'+scene+'.webp'}
    paint();if(!frame)schedule();
  };
}
