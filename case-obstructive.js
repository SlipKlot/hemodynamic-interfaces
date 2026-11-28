export const obstructiveCases = [
  {
    id: 'acute-pe',
    title: ['Внезапная одышка после операции', 'Sudden dyspnea after surgery'],
    stem: [
      'На шестой день после операции на колене у пациента внезапно появились одышка и боль в груди при вдохе. Пациент в сознании, давление устойчивое, причин для отсрочки контрастной КТ нет.',
      'Six days after knee surgery, a patient develops sudden dyspnea and pleuritic chest pain. The patient is alert and hemodynamically stable. Contrast CT can be performed promptly.'
    ],
    findings: [
      ['ЧСС 112/мин, АД 108/72 мм рт. ст., SpO₂ 91% при дыхании воздухом.', 'HR 112/min, BP 108/72 mmHg, SpO₂ 91% on room air.'],
      ['ЛЖ небольшого размера, глобальная систолическая функция сохранена. VTI в выносящем тракте ЛЖ 13 см.', 'The LV is small with preserved global systolic function. LV outflow tract VTI is 13 cm.'],
      ['Пациент отвечает на вопросы, время капиллярного наполнения около 2 с.', 'The patient answers questions. Capillary refill time is approximately 2 s.'],
      ['Нижняя полая вена расширена и слабо спадается на вдохе при самостоятельном дыхании.', 'The inferior vena cava is dilated with little inspiratory collapse during spontaneous breathing.'],
      ['В четырёхкамерной позиции ПЖ шире ЛЖ. На короткой оси перегородка уплощена преимущественно в конце систолы. При исследовании месяц назад ПЖ был обычного размера.', 'The RV is wider than the LV in the four-chamber view. Septal flattening on short axis is most evident at end systole. RV size was normal one month earlier.'],
      ['Пробу с подъёмом ног не проводили. Сейчас требуется установить причину острой перегрузки ПЖ.', 'Passive leg raising was not performed. The immediate diagnostic question is the cause of acute RV pressure overload.']
    ],
    question: ['Какая интерпретация и следующий диагностический шаг наиболее обоснованы?', 'Which interpretation and next diagnostic step are best supported?'],
    options: [
      ['У пациента высокая вероятность ТЭЛА с перегрузкой ПЖ. Выполнить КТ-ангиографию лёгочных артерий.', 'PE with RV pressure overload is highly likely. Obtain CT pulmonary angiography.'],
      ['Систолическое уплощение перегородки подтверждает ТЭЛА. Дополнительная визуализация не требуется.', 'Systolic septal flattening confirms PE. Further imaging is unnecessary.'],
      ['Малый ЛЖ и низкий VTI подтверждают гиповолемию. Оценивать лёгочные артерии пока рано.', 'The small LV and low VTI establish hypovolemia. Pulmonary artery imaging can wait.']
    ],
    answer: 0,
    rationale: [
      'Внезапное начало, недавняя операция и новое расширение ПЖ повышают вероятность ТЭЛА. ЭхоКГ показывает перегрузку ПЖ давлением и помогает оценить её тяжесть. У этого стабильного пациента КТ-ангиография позволяет проверить наличие тромба.',
      'The abrupt onset, recent surgery and new RV dilation raise the probability of PE. Echocardiography identifies RV pressure overload and helps assess its severity. In this stable patient, CT pulmonary angiography can establish whether an embolus is present.'
    ]
  },
  {
    id: 'tamponade',
    title: ['Гипотензия после внутрисердечного вмешательства', 'Hypotension after a cardiac procedure'],
    stem: [
      'Через 20 минут после катетерного вмешательства у пациента появились слабость и гипотензия. Перед процедурой жидкости в перикарде не было. Пациент дышит самостоятельно.',
      'Twenty minutes after a catheter-based cardiac procedure, the patient becomes weak and hypotensive. There was no pericardial fluid before the procedure. The patient is breathing spontaneously.'
    ],
    findings: [
      ['ЧСС 126/мин, АД 74/48 мм рт. ст., состояние быстро ухудшается.', 'HR 126/min, BP 74/48 mmHg, with rapid clinical deterioration.'],
      ['Появился циркулярный выпот в перикарде. ЛЖ мал, сокращается энергично, VTI в выходном тракте 9 см.', 'A new circumferential pericardial effusion is present. The LV is small and contracts vigorously; LV outflow tract VTI is 9 cm.'],
      ['Кисти холодные, время капиллярного наполнения 5 с, пациент заторможен.', 'The hands are cold, capillary refill time is 5 s, and the patient is drowsy.'],
      ['Яремные вены набухшие. Нижняя полая вена расширена, её диаметр мало меняется на вдохе.', 'The jugular veins are distended. The inferior vena cava is dilated with little inspiratory change.'],
      ['Свободная стенка правого предсердия западает в систолу желудочков. Стенка ПЖ западает в раннюю диастолу.', 'The right atrial free wall collapses during ventricular systole. The RV free wall collapses in early diastole.'],
      ['Из-за гемодинамической нестабильности пробу с подъёмом ног не проводили.', 'Passive leg raising was not performed because of hemodynamic instability.']
    ],
    question: ['Какой механизм требует немедленной реакции команды?', 'Which mechanism requires an immediate team response?'],
    options: [
      ['Уменьшение объёма циркулирующей крови. Требуется сначала документировать ответ на PLR.', 'Loss of circulating volume. First document the response to passive leg raising.'],
      ['Сдавление сердца быстро накапливающимся выпотом. Немедленно привлечь команду для дренирования перикарда.', 'Cardiac compression by rapidly accumulating pericardial fluid. Mobilize the team for emergency pericardial drainage.'],
      ['Первичная систолическая недостаточность ЛЖ. Достаточно запланировать повторную ЭхоКГ.', 'Primary LV systolic failure. A scheduled repeat echocardiogram is sufficient.']
    ],
    answer: 1,
    rationale: [
      'Новый выпот, падение прямого потока, шок и фазовый коллапс правых камер указывают на тампонаду. При быстром накоплении даже сравнительно небольшой объём может критически ограничить наполнение. Команде нужно срочно устранить сдавление.',
      'The new effusion, falling forward flow, shock and timed right-sided chamber collapse indicate tamponade. With rapid accumulation, even a relatively small volume can critically restrict filling. Urgent relief of compression is required.'
    ]
  },
  {
    id: 'ards-peep',
    title: ['Падение выброса при изменении PEEP', 'Falling output after a PEEP change'],
    stem: [
      'Пациент с ОРДС на контролируемой ИВЛ без самостоятельных вдохов. При повышении PEEP дыхательный объём, положение пациента и доза вазопрессора сохранялись. Результаты приведены до изменения и через несколько минут после него.',
      'A patient with ARDS is on controlled ventilation without spontaneous breaths. Tidal volume, patient position and vasopressor dose were held constant as PEEP was increased. Findings are reported before the change and several minutes afterward.'
    ],
    findings: [
      ['PEEP 8 → 14 см вод. ст., движущее давление 13 → 17 см вод. ст. SpO₂ 91 → 93%, среднее АД 75 → 63 мм рт. ст.', 'PEEP rises from 8 to 14 cmH₂O and driving pressure from 13 to 17 cmH₂O. SpO₂ rises from 91% to 93%, while MAP falls from 75 to 63 mmHg.'],
      ['VTI в выходном тракте ЛЖ 18 → 14 см при сохранённой сократимости и неизменном положении допплеровского объёма.', 'LV outflow tract VTI falls from 18 to 14 cm with preserved contraction and unchanged Doppler sample position.'],
      ['Время капиллярного наполнения увеличилось с 2 до 4 с.', 'Capillary refill time increases from 2 to 4 s.'],
      ['Измеренное ЦВД 9 → 13 мм рт. ст. При оценке учитывайте передачу повышенного внутригрудного давления.', 'Measured CVP rises from 9 to 13 mmHg. Account for transmission of the higher intrathoracic pressure.'],
      ['На короткой оси появилось систолическое уплощение перегородки, в четырёхкамерной позиции ПЖ расширился.', 'New systolic septal flattening appears on short axis, and the RV enlarges in the four-chamber view.'],
      ['PLR в этой серии не проводили. Изменение PEEP было единственным вмешательством.', 'No passive leg raise was performed in this series. PEEP was the only intervention.']
    ],
    question: ['Как объяснить небольшое улучшение оксигенации на фоне снижения прямого потока?', 'How do you explain slightly improved oxygenation despite reduced forward flow?'],
    options: [
      ['Улучшение SpO₂ подтверждает положительный гемодинамический эффект шага PEEP.', 'The rise in SpO₂ confirms a favorable hemodynamic response to the PEEP change.'],
      ['Повышение ЦВД доказывает прирост объёма крови и изолированную перегрузку жидкостью.', 'The rise in CVP proves an increase in blood volume and isolated fluid overload.'],
      ['Возможны перерастяжение, рост нагрузки на ПЖ и уменьшение венозного возврата. Сопоставить механику, геометрию ПЖ и поток при переоценке PEEP.', 'Overdistension, increased RV afterload and reduced venous return are plausible. Reassess PEEP using respiratory mechanics, RV geometry and forward flow together.']
    ],
    answer: 2,
    rationale: [
      'При том же дыхательном объёме рост движущего давления свидетельствует о снижении податливости дыхательной системы. Новые изменения ПЖ и падение VTI согласуются с неблагоприятной гемодинамической реакцией. У пациента с большей рекрутабельностью ответ на тот же шаг PEEP может отличаться.',
      'At the same tidal volume, higher driving pressure indicates lower respiratory system compliance. The new RV findings and fall in VTI are consistent with an adverse hemodynamic response. A patient with greater lung recruitability can respond differently to the same PEEP change.'
    ]
  },
  {
    id: 'plr-af-quality',
    title: ['PLR при фибрилляции предсердий', 'Passive leg raising in atrial fibrillation'],
    stem: [
      'У пациента с фибрилляцией предсердий проверяют ответ на преднагрузку. Оператор сравнил по одному сокращению до и во время подъёма ног.',
      'A patient with atrial fibrillation undergoes a preload responsiveness assessment. The operator compares one beat at baseline with one during passive leg raising.'
    ],
    findings: [
      ['Фибрилляция предсердий с ЧСС 85–135/мин. Среднее АД во время пробы мало изменилось.', 'Atrial fibrillation with a ventricular rate of 85–135/min. MAP changes little during the test.'],
      ['После перемещения кровати датчик сместился. Контрольный объём стоит ближе к аортальному клапану, угол луча изменился, огибающая местами прерывается.', 'The probe shifts as the bed is moved. The sample volume is closer to the aortic valve, the beam angle changes and parts of the spectral envelope drop out.'],
      ['Время капиллярного наполнения 3 с. Этот показатель сам по себе не определяет ответ ударного объёма на пробу.', 'Capillary refill time is 3 s. This measurement alone cannot determine the stroke volume response to the maneuver.'],
      ['Нижняя полая вена среднего диаметра. Органный венозный допплер не записан.', 'The inferior vena cava is intermediate in caliber. Organ venous Doppler was not recorded.'],
      ['На доступных срезах выраженной дилатации ПЖ нет.', 'There is no marked RV dilation in the available views.'],
      ['VTI 14 → 17 см. Исходный цикл взят после короткого интервала RR, цикл при подъёме — после длинного. Возврат к исходному положению не записан.', 'VTI rises from 14 to 17 cm. The baseline beat follows a short RR interval, while the leg-raise beat follows a long one. Recovery was not recorded.']
    ],
    question: ['Как оценить этот результат?', 'How should this result be interpreted?'],
    options: [
      ['Ответ неопределён. Повторить пробу с устойчивым окном и той же позицией PW, сравнить несколько сопоставимых циклов и записать возврат.', 'The response is indeterminate. Repeat with a stable window and the same PW sample position, compare multiple matched beats and record recovery.'],
      ['Прирост VTI более 20% доказывает ответ на преднагрузку даже при смене допплеровского окна.', 'A VTI increase above 20% proves preload responsiveness even though the Doppler window changed.'],
      ['Почти неизменное среднее АД исключает прирост ударного объёма.', 'Nearly unchanged MAP excludes an increase in stroke volume.']
    ],
    answer: 0,
    rationale: [
      'Неровный ритм меняет наполнение от удара к удару. Несопоставимые RR, смена угла и неполная огибающая делают разницу двух одиночных VTI ненадёжной. Сохраните угол и положение контрольного объёма, усредните циклы с сопоставимыми предшествующими RR и дыхательной фазой.',
      'An irregular rhythm changes filling from beat to beat. Mismatched RR intervals, a different Doppler angle and incomplete envelopes make the difference between two single-beat VTIs unreliable. Keep the beam and sample position stable and average beats with comparable preceding RR intervals and respiratory timing.'
    ]
  }
];
