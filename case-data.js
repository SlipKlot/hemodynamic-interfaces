import { shockCases } from './case-shock.js';
import { obstructiveCases } from './case-obstructive.js';
import { sepsisCases } from './case-sepsis.js';

const vascularCases = [
  {
    id: 'pressure', title: ['Острое повышение постнагрузки ЛЖ','Acute increase in LV afterload'],
    stem: ['У пациента с гипертрофией ЛЖ внезапно возникла одышка. АД 210/115 мм рт. ст., на УЗИ лёгких появились двусторонние B-линии. Сравните прямой выброс и признаки застоя в двух кругах.','A patient with LV hypertrophy develops sudden dyspnoea. BP is 210/115 mmHg and lung ultrasound shows bilateral B-lines. Compare forward flow and evidence of congestion in the two circulations.'],
    findings: [
      ['Давление высокое, но прямой ударный объём снизился. ЧСС и диаметр выносящего тракта при сравнении одинаковы.','Pressure is high while forward stroke volume has fallen. Heart rate and outflow tract diameter are unchanged across recordings.'],
      ['В сравнении двух сокращений при одинаковом исходном наполнении конечный систолический объём вырос с 55 до 72 мл. При КДО 130 мл ударный объём снизился с 75 до 58 мл.','Comparing two beats at equal initial filling, end-systolic volume rises from 55 to 72 mL. With EDV of 130 mL, stroke volume falls from 75 to 58 mL.'],
      ['Кисти прохладные. Время капиллярного наполнения 3 с при одинаковой методике. По этому измерению распределение капиллярного потока неизвестно.','Hands are cool. Capillary refill is 3 s with a consistent technique. Its value does not give the distribution of capillary flow.'],
      ['Портальный спектр преимущественно непрерывный, при этом B-линии в лёгких сохраняются.','Portal flow is predominantly continuous while lung B-lines persist.'],
      ['Размер ПЖ близок к исходному. В конце систолы перегородка сохраняет кривизну.','RV size is close to baseline. Septal curvature is preserved at end systole.'],
      ['При выраженной одышке подъём ног не проводили. Доступно сравнение VTI при изменении постнагрузки, это другое наблюдение.','Leg raising was deferred during marked dyspnoea. Paired VTI recordings during a change in afterload are available instead.']
    ],
    question: ['Как объяснить сочетание высокого давления и меньшего ударного объёма?','What explains high arterial pressure alongside a lower stroke volume?'],
    options: [['Рост давления гарантирует рост потока.','Higher pressure guarantees higher flow.'],['При большей постнагрузке желудочек оставил больше крови к концу систолы.','At higher afterload the ventricle retained more blood at end systole.'],['Непрерывный портальный поток исключает лёгочный застой.','Continuous portal flow excludes pulmonary congestion.']],
    answer: 1, rationale: ['В этом сравнении УО = КДО − КСО. Разница в 17 мл объясняется ростом КСО. Портальный спектр помогает оценить системную венозную сторону, а лёгочные признаки рассматривают отдельно.','Here SV = EDV − ESV. The 17 mL difference follows from the higher ESV. The portal waveform informs systemic venous assessment; lung findings require separate interpretation.']
  },
  {
    id: 'venous',
    recordings: {
      duration: 45,
      vti: {baseline: 14, peak: 16.2, recovery: 14.1},
      portal: {max: 30, min: 12},
    },
    title: ['Системный венозный застой при правожелудочковой недостаточности','Systemic venous congestion with right ventricular failure'],
    stem: ['После операции у пациента растёт масса тела, диурез снизился. Среднее АД 75 мм рт. ст. Сопоставьте данные вен и прямого выброса.','After surgery a patient gains weight and urine output falls. MAP is 75 mmHg. Compare venous findings with forward flow.'],
    findings: [
      ['ЦВД выросло с 8 до 16 мм рт. ст. при сопоставимых условиях измерения. Среднее АД почти не изменилось.','CVP rose from 8 to 16 mmHg under comparable recording conditions. MAP changed little.'],
      ['ЛЖ небольшого размера. Стабильная площадь выносящего тракта позволяет сравнить VTI между пробами.','The LV cavity is small. A stable outflow tract area allows VTI comparison across the manoeuvre.'],
      ['Время капиллярного наполнения 2 с. Диурез при этом остаётся сниженным.','Capillary refill is 2 s while urine output remains low.'],
      ['Воротная вена: Vmax 30, Vmin 12 см/с. НПВ расширена, внутрипочечный венозный поток прерывист.','Portal Vmax is 30 and Vmin is 12 cm/s. The IVC is dilated and intrarenal venous flow is discontinuous.'],
      ['ПЖ расширен, его систолическая функция снижена. Интерпретируйте в контексте трикуспидальной регургитации и режима вентиляции.','The RV is enlarged with reduced systolic function. Consider tricuspid regurgitation and ventilation settings in interpretation.'],
      ['VTI на подъёме ног 14,0 → 16,2 → 14,1 см после возврата. Измерения воспроизводимы.','VTI with leg elevation is 14.0 → 16.2 → 14.1 cm after return. Recordings are reproducible.']
    ],
    question: ['Как совместить результат пробы с данными венозного допплера?','How do the leg-raise result and venous Doppler findings fit together?'],
    options: [['Прирост выброса сосуществует с признаками застоя. Переносимость дополнительного объёма требует отдельной оценки.','Increased output coexists with congestion. Tolerance of additional volume requires separate assessment.'],['Положительная проба исключает венозный застой.','A positive leg raise excludes venous congestion.'],['Пульсация одной вены доказывает причину олигурии.','Pulsatility in one vein proves the cause of oliguria.']],
    answer: 0, rationale: ['Прирост VTI около 16%, пульсация портального потока 60% по формуле (Vmax − Vmin)/Vmax. Эти величины отвечают на разные вопросы. В данном случае признаки нескольких вен и ПЖ согласуются с застоем. Причина олигурии требует более широкой оценки.','VTI rises by about 16%, and portal pulsatility is 60% using (Vmax − Vmin)/Vmax. These measurements answer different questions. Here several veins and the RV support congestion. The cause of oliguria needs a broader assessment.']
  }
];

export const cases = [...shockCases, ...vascularCases, ...obstructiveCases, ...sepsisCases];


export const pairedCases = [
  ['compensated-hemorrhage', 'decompensated-hemorrhage'],
  ['venous', 'sepsis-preload'],
  ['ards-peep', 'acute-pe'],
  ['pressure', 'mi-lv-shock'],
  ['sepsis-vasoplegia', 'sepsis-micro'],
];

export const peepFollowup = {
  question: ['ЦВД выросло, а VTI снизился после повышения PEEP. Какое следующее наблюдение поможет различить снижение возврата и перегрузку ПЖ давлением?', 'CVP rose and VTI fell after increasing PEEP. Which next observation would help distinguish reduced venous return from RV pressure loading?'],
  options: [
    ['Ещё одно измерение ЦВД при тех же условиях.', 'One more CVP reading at the same settings.'],
    ['Сопоставимые Эхо-петли до и после шага PEEP: размеры ПЖ, положение перегородки в конце систолы и прямой поток.', 'Matched echo loops before and after the PEEP step showing RV size, end-systolic septal shape and forward flow.'],
    ['Только пульсоксиметрия после шага PEEP.', 'Pulse oximetry alone after the PEEP step.'],
  ],
  answer: 1,
  rationale: ['Новое расширение ПЖ и систолическое уплощение перегородки поддерживают вклад нагрузки давлением. ЦВД также зависит от внутригрудного давления. Оба механизма могут сосуществовать.', 'New RV enlargement and end-systolic septal flattening support a contribution from pressure loading. Intrathoracic pressure also affects CVP. Both mechanisms can coexist.'],
};
