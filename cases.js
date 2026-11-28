import './language.js';
import {cases} from './case-data.js';

const get = id => document.getElementById(id);
const scenes = [
  ['Общий контур','Circulation'],
  ['ЛЖ и аорта','LV and aorta'],
  ['Микроциркуляция','Microcirculation'],
  ['Венозный отток','Venous outflow'],
  ['ПЖ и лёгочная артерия','RV and pulmonary artery'],
  ['Пассивный подъём ног','Passive leg raising'],
];
const states = cases.map(() => ({scene:0, choice:null, submitted:false}));
let current = 0;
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
  link.href = 'index.html?scene='+(index+1);
  link.textContent = translate(['Открыть независимую анимацию ↗','Open independent animation ↗']);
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
  showFinding();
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

get('case-picker').onchange=e=>{current=Number(e.target.value);render();};
get('prediction').onsubmit=e=>{
  e.preventDefault();
  if(states[current].choice===null || states[current].submitted) return;
  states[current].submitted=true;
  render();get('feedback').focus();
};
get('retry').onclick=()=>{
  Object.assign(states[current],{choice:null,submitted:false});
  render();get('options').querySelector('input').focus();
};
get('next').onclick=()=>{
  if(current+1>=cases.length) return;
  current++;render();get('case-picker').focus();window.scrollTo(0,0);
};
document.addEventListener('kontur-language-change',render);
render();
