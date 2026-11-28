import './language.js';
import {caseIllustration} from './case-art.js';
import {cases, pairedCases, peepFollowup} from './case-data.js';
import {mountPatientPanel} from './patient-panel.js';
import {isPatientScene, samplePatient} from './patient-scene.js';

const get = id => document.getElementById(id);
const illustrate=caseIllustration(get('case-art'),get('art-motion'),get('art-note'));
const scenes = [
  ['Общий контур','Circulation'],
  ['ЛЖ и аорта','LV and aorta'],
  ['Микроциркуляция','Microcirculation'],
  ['Венозный отток','Venous outflow'],
  ['ПЖ и лёгочная артерия','RV and pulmonary artery'],
  ['Пассивный подъём ног','Passive leg raising'],
];
const states = cases.map(() => ({scene:0, choice:null, submitted:false, time:0, followup:null}));
const params = new URL(location.href).searchParams;
let current = Math.max(0,cases.findIndex(item=>item.id===params.get('case')));
const requestedScene=Number(params.get('scene'));
if(Number.isInteger(requestedScene) && requestedScene>=1 && requestedScene<=6)states[current].scene=requestedScene-1;
states[current].time=samplePatient(params.get('t')).time;
let panel=null;

const languageIndex = () => document.documentElement.lang === 'en' ? 1 : 0;
const translate = pair => pair[languageIndex()];

function showFinding() {
  const state = states[current], index = state.scene;
  [...get('finding-nav').children].forEach((button,i) => {
    button.setAttribute('aria-current', String(i===index));
  });
  get('finding-title').textContent = translate(scenes[index]);
  get('finding-text').textContent = translate(cases[current].findings[index]);
  const link = get('animation-link');
  const caseId=cases[current].id, scene=index+1;
  illustrate(caseId,scene,document.documentElement.lang,state.time);
  const linked=isPatientScene(caseId,scene);
  const href=()=>{
    const destination=new URL('index.html',location.href);
    destination.searchParams.set('scene',scene);
    if(linked){
      destination.searchParams.set('case',caseId);
      destination.searchParams.set('t',state.time.toFixed(1));
    }
    return destination.href;
  };
  link.href=href();
  link.onclick=()=>{link.href=href()};
  get('link-note').hidden=linked;
  if(linked){
    const opts={caseId,scene,lang:document.documentElement.lang,time:state.time,onTimeChange:t=>{state.time=t;illustrate(caseId,scene,document.documentElement.lang,t)}};
    if(panel)panel.update(opts);else panel=mountPatientPanel(get('patient-panel'),opts);
    link.textContent=translate(['Открыть сцену этого пациента ↗','Open this patient’s scene ↗']);
    return;
  }
  panel?.destroy();panel=null;
  link.textContent = translate(['Открыть независимую анимацию ↗','Open independent animation ↗']);
}

function showFollowup(){
  const box=get('followup'),state=states[current];
  box.replaceChildren();
  if(cases[current].id!=='ards-peep'||!state.submitted)return;
  const heading=document.createElement('h4');
  heading.textContent=translate(peepFollowup.question);box.append(heading);
  peepFollowup.options.forEach((pair,i)=>{
    const label=document.createElement('label'),input=document.createElement('input');
    label.className='option';input.type='radio';input.name='peep-followup';
    input.checked=state.followup===i;
    input.onchange=()=>{state.followup=i;explain()};
    label.append(input,document.createTextNode(translate(pair)));box.append(label);
  });
  const message=document.createElement('p');message.setAttribute('role','status');box.append(message);
  function explain(){
    if(state.followup===null){message.textContent='';return}
    message.textContent=(state.followup===peepFollowup.answer?translate(['Верно. ','Correct. ']):translate(['Проверьте, какие данные различают механизмы. ','Consider which measurements distinguish the mechanisms. ']))+translate(peepFollowup.rationale);
  }
  explain();
}

function showPair(){
  const id=cases[current].id,pair=pairedCases.find(items=>items.includes(id));
  get('paired-navigation').hidden=!pair;
  if(!pair)return;
  const otherId=pair.find(other=>other!==id),index=cases.findIndex(item=>item.id===otherId);
  const link=get('paired-case');
  link.textContent=translate(['Сравнить с парным случаем ','Compare with paired case '])+(index+1)+' →';
  link.href='cases.html?case='+encodeURIComponent(otherId);
  link.onclick=e=>{
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();navigate(index);get('case-picker').focus();window.scrollTo(0,0);
  };
}

function presentFeedback() {
  const state = states[current], item = cases[current];
  get('submit-prediction').disabled = state.choice === null || state.submitted;
  get('submit-prediction').hidden = state.submitted;
  get('feedback').hidden = !state.submitted;
  get('diagnosis').textContent = state.submitted ? translate(item.title) : '';
  get('rationale').textContent = state.submitted ? translate(item.rationale) : '';
  const correct = state.choice === item.answer;
  get('verdict').textContent = !state.submitted ? '' : correct
    ? translate(['Верно','Correct'])
    : translate(['Верный ответ — ','Correct answer: ']) + translate(item.options[item.answer]);
  get('next').hidden = current === cases.length - 1;
  showFollowup();
}

function render() {
  const item = cases[current], state = states[current];
  const caseWord = translate(['Случай','Case']);
  get('case-picker').replaceChildren(...cases.map((_,i) => new Option(caseWord+' '+(i+1),i)));
  get('case-picker').value = String(current);
  get('case-counter').textContent = caseWord+' '+(current+1)+translate([' из ',' of '])+cases.length;
  get('case-stem').textContent = translate(item.stem);
  get('finding-nav').replaceChildren(...scenes.map((names,i) => {
    const button=document.createElement('button');
    button.type='button'; button.textContent=translate(names);
    button.onclick=()=>{state.scene=i;showFinding();};
    return button;
  }));
  showFinding();showPair();
  get('question').textContent = translate(item.question);
  get('options').replaceChildren(...item.options.map((option,i) => {
    const label=document.createElement('label'), input=document.createElement('input');
    label.className='option';
    input.type='radio';input.name='prediction';input.value=String(i);
    input.checked=state.choice===i;input.disabled=state.submitted;
    input.onchange=()=>{state.choice=i;presentFeedback();};
    label.append(input,document.createTextNode(translate(option)));
    return label;
  }));
  presentFeedback();
}

function navigate(index){
  current=index;
  const url=new URL(location.href);
  url.searchParams.set('case',cases[current].id);url.searchParams.delete('scene');url.searchParams.delete('t');
  history.replaceState(null,'',url);render();
}
get('case-picker').onchange=e=>navigate(Number(e.target.value));
get('prediction').onsubmit=e=>{
  e.preventDefault();
  if(states[current].choice===null || states[current].submitted) return;
  states[current].submitted=true;
  render();get('feedback').focus();
};
get('retry').onclick=()=>{
  Object.assign(states[current],{choice:null,submitted:false,followup:null});
  render();get('options').querySelector('input').focus();
};
get('next').onclick=()=>{
  if(current+1>=cases.length) return;
  navigate(current+1);get('case-picker').focus();window.scrollTo(0,0);
};
document.addEventListener('kontur-language-change',render);
render();
