import { cases } from './case-data.js';

const recordings = cases.find(item => item.id === 'venous').recordings;
export const patientDuration = recordings.duration;
export const isPatientScene = (caseId, scene) => caseId === 'venous' && [4,6].includes(Number(scene));
const boundTime = value => Math.max(0, Math.min(patientDuration, Number(value) || 0));
const blend = (start,end,elapsed) => {
  const u = Math.max(0,Math.min(1,elapsed));
  return start + (end-start) * u*u*(3-2*u);
};

export function samplePatient(time) {
  const t = boundTime(time), {vti,portal} = recordings;
  const value = t < 29 ? blend(vti.baseline,vti.peak,(t-7)/11)
    : blend(vti.peak,vti.recovery,(t-29)/9);
  return {
    time:t, vti:value, delta:(value/vti.baseline-1)*100,
    portal, pulsatility:Math.round(100*(portal.max-portal.min)/portal.max),
    phase:t<7 ? ['Исходно','Baseline'] : t<29 ? ['Ноги подняты','Legs elevated'] : ['После возврата','Recovery'],
  };
}

// Each synthetic LVOT beat integrates to its model VTI. Portal flow is one
// documented reference tracing, without assigning invented responses to PLR.
export function drawPatientWave(canvas,scene,state,lang) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const width = Math.max(180,Math.round(canvas.getBoundingClientRect().width || 400));
  const height = 124, scale = Math.min(2,window.devicePixelRatio || 1);
  canvas.width = Math.round(width*scale);
  canvas.height = Math.round(height*scale);
  c.scale(scale,scale);
  c.fillStyle='#0a1820';c.fillRect(0,0,width,height);
  const portal = Number(scene) === 4, base=103, start=40, span=width-start-8;
  const max = portal ? 36 : 95;
  c.fillStyle='#c0d4db';c.font='12px system-ui';c.fillText(lang==='en'?'cm/s':'см/с',3,14);
  for (const velocity of (portal ? [0,12,30] : [0,40,80])) {
    const y=base-velocity/max*82;
    c.fillText(String(velocity),5,y+3);c.strokeStyle='#344855';
    c.beginPath();c.moveTo(start,y);c.lineTo(width-6,y);c.stroke();
  }
  c.beginPath();c.strokeStyle=portal?'#a4dfd3':'#ffd58e';c.lineWidth=2;
  for(let x=0;x<=span;x++){
    const elapsed=(portal ? 0 : state.time)-(1-x/span)*3, period=.8;
    const beat=((elapsed%period)+period)%period;
    const {min,max:peak}=state.portal;
    const velocity=portal ? min+(peak-min)*(.5+.5*Math.cos(2*Math.PI*beat/period))
      : beat<.32 ? samplePatient(elapsed-beat).vti*Math.PI/.64*Math.sin(Math.PI*beat/.32) : 0;
    const y=base-velocity/max*82;
    if(x===0)c.moveTo(start+x,y);else c.lineTo(start+x,y);
  }
  c.stroke();
}
