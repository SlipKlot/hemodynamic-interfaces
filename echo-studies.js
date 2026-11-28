import { cases } from './case-data.js';

// These sample labels describe acquisition of the LVOT trace. Only the PEEP
// case also documents a matched pair of short-axis observations.
const plrLabels = [
  ['До подъёма ног', 'Before leg raise'],
  ['При подъёме ног', 'During leg raise'],
  ['После опускания ног', 'After leg lowering'],
];
const archiveLabels = [
  ['Архив · до подъёма', 'Archived · baseline'],
  ['Архив · при подъёме', 'Archived · leg raise'],
  ['Архив · после возврата', 'Archived · recovery'],
];
const singleLabel = [['Запись при осмотре', 'At assessment']];
const peepLabels = [
  ['PEEP 8 см вод. ст.', 'PEEP 8 cmH₂O'],
  ['PEEP 14 см вод. ст.', 'PEEP 14 cmH₂O'],
];

// Structured transcription of the synthetic VTI values in the patient cases.
// Geometry levels only control the illustrative deformation, not a measured
// pulmonary pressure, volume, or estimate of RV–arterial coupling.
const measurements = {
  'compensated-hemorrhage': { values: [14,17,14] },
  'decompensated-hemorrhage': { values: [8,10,8], labels: archiveLabels },
  'nonhaemorrhagic-hypovolaemia': { values: [12,15,12] },
  'mi-lv-shock': { values: [10,10.3,10] },
  pressure: { values: [], quality: 'unavailable' },
  venous: { load: .25 },
  'acute-pe': { values: [13], load: .85 },
  tamponade: { values: [9] },
  'ards-peep': { values: [18,14], load: .1, afterLoad: .85, labels: peepLabels },
  'plr-af-quality': { values: [14,17], quality: 'unreliable' },
  'sepsis-preload': { values: [14,16.8,14.1] },
  'sepsis-vasoplegia': { values: [20,20.2,20] },
  'sepsis-micro': { values: [18,18.2] },
  'sepsis-mixed': { values: [12,12.2,12] },
};

export const studies = cases.map((patient,index) => {
  const {id,recordings,findings,stem} = patient;
  const study = measurements[id];
  const vti = recordings?.vti;
  const values = vti ? [vti.baseline,vti.peak,vti.recovery] : study.values;
  const paired = id === 'ards-peep';
  const quality = study.quality ?? 'good';
  const labels = study.labels ?? (values.length===1 ? singleLabel : plrLabels.slice(0,values.length));
  const beforeLoad = study.load ?? .08;
  const afterLoad = study.afterLoad ?? beforeLoad;
  const cineNote = paired
    ? ['Сопоставимые модельные PSAX-петли до и после повышения PEEP. Сравните перегородку в конце систолы.', 'Matched model PSAX loops before and after increasing PEEP. Compare septal shape at end systole.']
    : ['Учебная схема одного состояния. Парная запись PSAX для этого случая отсутствует.', 'Illustration of a single state. This case has no matched PSAX pair.'];
  const context = paired ? findings[0] : stem;
  const interpretation = quality==='unavailable'
    ? ['В истории приведены ударные объёмы 75 и 58 мл. Числовой VTI и измеренная площадь LVOT в записи отсутствуют.', 'Stroke volumes of 75 and 58 mL are reported. The study supplies neither numeric VTI nor a measured LVOT area.']
    : paired
      ? ['При повышении PEEP с 8 до 14 см вод. ст. модельный VTI снизился с 18 до 14 см (−22%). При неизменной площади ВТЛЖ это соответствует снижению прямого ударного объёма. Уплощение перегородки в систолу поддерживает вклад перегрузки ПЖ давлением. Снижение венозного возврата также могло повлиять на выброс.', 'When PEEP increased from 8 to 14 cmH₂O, model VTI fell from 18 to 14 cm (−22%). At a constant LVOT area this corresponds to lower forward stroke volume. Systolic septal flattening supports a contribution from RV pressure load. Reduced venous return may also have affected output.']
      : patient.rationale;
  return {id,index,values,labels,quality,beforeLoad,afterLoad,paired,context,interpretation,cineNote};
});
