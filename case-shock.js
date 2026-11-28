// Paired LVOT VTI measurements are synthetic and refer to the same acoustic window.
export const shockCases = [
  {
    id: 'compensated-hemorrhage',
    title: ['Компенсированная кровопотеря', 'Compensated haemorrhage'],
    stem: ['После тупой травмы живота пациент 32 лет в сознании. ЧСС 110/мин, АД 108/74 мм рт. ст. При FAST видна свободная жидкость. Во время подготовки к контролю кровотечения команда оценивает гемодинамику.', 'A 32-year-old is alert after blunt abdominal trauma. Heart rate is 110/min and blood pressure is 108/74 mmHg. FAST shows free fluid. The team assesses haemodynamics while preparing for haemorrhage control.'],
    findings: [
      ['Среднее АД около 85 мм рт. ст. при тахикардии и холодных кистях. Компенсация поддерживает давление.', 'MAP is about 85 mmHg despite tachycardia and cold hands. Compensation sustains arterial pressure.'],
      ['Полость ЛЖ мала в конце диастолы, стенки сокращаются энергично. Исходный VTI в выходном тракте ЛЖ (LVOT) 14 см.', 'The LV cavity is small at end diastole with vigorous wall motion. Baseline LV outflow tract (LVOT) VTI is 14 cm.'],
      ['Капиллярное наполнение на пальце 3,5 с. Кисть прохладная, центральная температура нормальная.', 'Fingertip capillary refill time is 3.5 s. The hand is cool and core temperature is normal.'],
      ['Портальный поток направлен к печени, пульсация мала. Признаков системного венозного застоя в этом случае нет.', 'Portal flow is hepatopetal with low pulsatility. There is no evidence of systemic venous congestion in this case.'],
      ['ПЖ мал, свободная стенка сокращается. В короткой оси перегородка сохраняет обычную кривизну.', 'The RV is small with preserved free-wall motion. Septal curvature is maintained in short axis.'],
      ['Пассивный подъём ног (PLR), пик на 45-й секунде: VTI 14 → 17 см (+21%). После возврата в исходное положение — 14 см.', 'Passive leg raising (PLR) produces a peak at 45 s: VTI rises from 14 to 17 cm (+21%) and returns to 14 cm after repositioning.']
    ],
    question: ['Как объяснить сохранённое АД при низком исходном VTI?', 'What explains the maintained blood pressure despite low baseline VTI?'],
    options: [
      ['Тахикардия и вазоконстрикция временно поддерживают АД при снижении наполнения.', 'Tachycardia and vasoconstriction temporarily maintain pressure as filling falls.'],
      ['Нормальное АД означает, что кровопотеря ещё не влияет на выброс.', 'A normal pressure means blood loss has not yet affected output.'],
      ['Ведущий механизм — острая перегрузка ПЖ давлением.', 'Acute RV pressure overload is the dominant mechanism.']
    ],
    answer: 0,
    rationale: ['Малый ЛЖ и обратимый прирост VTI указывают на резерв преднагрузки. Сохранённое АД совместимо с клинически значимой кровопотерей. Срочность контроля кровотечения определяют травма и клиническая картина.', 'A small LV and a reversible rise in VTI indicate preload reserve. Significant haemorrhage can coexist with maintained pressure. The injury and clinical findings determine the urgency of bleeding control.']
  },
  {
    id: 'decompensated-hemorrhage',
    title: ['Декомпенсированная кровопотеря', 'Decompensated haemorrhage'],
    stem: ['В приёмном отделении у пациента 61 года вновь возникла обильная рвота кровью. Он спутан, ЧСС 136/мин, АД 72/42 мм рт. ст. Команда уже активировала протокол массивного кровотечения.', 'A 61-year-old in the emergency department develops recurrent large-volume haematemesis. The patient is confused, heart rate is 136/min and blood pressure is 72/42 mmHg. The team has activated the major haemorrhage protocol.'],
    findings: [
      ['Среднее АД около 52 мм рт. ст. Нарушение сознания и слабый периферический пульс сопровождают падение давления.', 'MAP is about 52 mmHg. Altered mentation and a weak peripheral pulse accompany the hypotension.'],
      ['Оба размера ЛЖ в короткой оси малы, особенно в систолу. Исходный LVOT VTI 8 см.', 'The LV cavity is small in short axis, particularly in systole. Baseline LVOT VTI is 8 cm.'],
      ['Колени мраморные, капиллярное наполнение на пальце 6 с.', 'The knees are mottled and fingertip capillary refill time is 6 s.'],
      ['Шейные вены не набухшие. Портальный поток прямой, выраженной пульсации нет.', 'Neck veins are flat. Portal flow is forward without marked pulsatility.'],
      ['Конечный диастолический размер ПЖ мал. Систолического уплощения перегородки нет.', 'The RV end-diastolic dimension is small. There is no systolic septal flattening.'],
      ['До рецидива кровотечения на архивной записи PLR: VTI 8 → 10 → 8 см (+25%). При текущей нестабильности и рвоте кровью пробу не повторяли.', 'Before rebleeding, an archived PLR recording showed VTI of 8 → 10 → 8 cm (+25%). The manoeuvre was not repeated during the current instability and haematemesis.']
    ],
    question: ['Что означает выраженный относительный прирост VTI в этой ситуации?', 'What does the large relative increase in VTI mean here?'],
    options: [
      ['Пробу следует повторять до нормализации АД, прежде чем контролировать кровотечение.', 'Repeat the test until pressure normalises before controlling the bleeding.'],
      ['На момент прошлой пробы был резерв преднагрузки. Сейчас приоритет определяется активным кровотечением и нестабильностью.', 'Preload reserve was present at the time of the earlier test. Current priorities are set by active bleeding and instability.'],
      ['При подъёме VTI на 25% тканевая перфузия полностью восстановилась.', 'A 25% VTI increase indicates complete restoration of tissue perfusion.']
    ],
    answer: 1,
    rationale: ['Прирост 2 см составляет 25% от очень малого исходного VTI. При неизменной площади LVOT это обратимое увеличение прямого ударного объёма. Сохраняются признаки тяжёлой гипоперфузии, и контроль источника продолжается без задержки.', 'A 2 cm increase is 25% of a very low baseline VTI. With stable LVOT area, this reflects a reversible increase in forward stroke volume. Severe hypoperfusion persists and source control proceeds without delay.']
  },
  {
    id: 'nonhaemorrhagic-hypovolaemia',
    title: ['Негеморрагическая гиповолемия', 'Non-haemorrhagic hypovolaemia'],
    stem: ['У пациентки 46 лет третий день обильные потери по илеостоме, за последние сутки около 2,5 л. Крови в отделяемом нет. ЧСС 112/мин, АД 89/56 мм рт. ст., диурез снизился.', 'A 46-year-old has had high ileostomy output for three days, about 2.5 L over the last 24 hours. No blood is visible in the effluent. Heart rate is 112/min, blood pressure is 89/56 mmHg and urine output has declined.'],
    findings: [
      ['Среднее АД около 67 мм рт. ст. История потерь жидкости и натрия объясняет снижение эффективного циркулирующего объёма.', 'MAP is about 67 mmHg. Fluid and sodium losses explain the reduced effective circulating volume.'],
      ['ЛЖ мал в диастолу, глобальное сокращение сохранено. Исходный LVOT VTI 12 см.', 'The LV is small in diastole with preserved global contraction. Baseline LVOT VTI is 12 cm.'],
      ['Капиллярное наполнение 4 с, пальцы прохладные.', 'Capillary refill time is 4 s and the fingers are cool.'],
      ['Портальный поток почти непрерывный и направлен к печени. Признаков системного венозного застоя нет.', 'Portal flow is nearly continuous and hepatopetal. There are no signs of systemic venous congestion.'],
      ['ПЖ обычной формы, дилатации и парадоксального движения перегородки нет.', 'The RV retains its usual shape, without dilatation or paradoxical septal motion.'],
      ['Во время PLR LVOT VTI 12 → 15 см (+25%) через 50 с, затем 12 см после возврата. Амплитуды усреднены по трём сопоставимым циклам.', 'During PLR, LVOT VTI rises from 12 to 15 cm (+25%) at 50 s and returns to 12 cm after repositioning. Measurements are averaged over three comparable beats.']
    ],
    question: ['Какой признак лучше всего помогает установить причину низкой преднагрузки?', 'Which finding best identifies the cause of low preload?'],
    options: [
      ['Прирост VTI на 25% специфичен для потери крови.', 'A 25% VTI increase is specific for blood loss.'],
      ['Почти непрерывный портальный поток специфичен для кишечных потерь.', 'Nearly continuous portal flow is specific for gastrointestinal losses.'],
      ['Измеренные потери по стоме и их длительность согласуются с картиной гиповолемии.', 'The measured stomal losses and their duration fit the hypovolaemic presentation.']
    ],
    answer: 2,
    rationale: ['Гемодинамический ответ на PLR сходен при потере крови и при потере другой жидкости. Сведения об источнике и динамике потерь помогают выбрать восполнение жидкости и электролитов и оценить его эффект.', 'Blood loss and other fluid losses can yield similar PLR responses. The source and time course of losses guide fluid and electrolyte replacement and reassessment.']
  },
  {
    id: 'mi-lv-shock',
    title: ['Передний инфаркт и левожелудочковый шок', 'Anterior infarction with LV-predominant shock'],
    stem: ['Через два часа после начала загрудинной боли у пациента 67 лет подъём ST в V2–V5, одышка и холодная кожа. АД 81/54 мм рт. ст., в лёгких двусторонние B-линии. Команда организует экстренную реперфузию.', 'Two hours after chest pain onset, a 67-year-old has ST elevation in V2–V5, dyspnoea and cold skin. Blood pressure is 81/54 mmHg and bilateral lung B-lines are present. The team is arranging emergency reperfusion.'],
    findings: [
      ['Среднее АД около 63 мм рт. ст. Сниженный прямой выброс сочетается с признаками лёгочного застоя.', 'MAP is about 63 mmHg. Low forward output coexists with evidence of pulmonary congestion.'],
      ['Передняя стенка и верхушка ЛЖ акинетичны. Конечный систолический объём увеличен, исходный LVOT VTI 10 см.', 'The anterior LV wall and apex are akinetic. End-systolic volume is elevated and baseline LVOT VTI is 10 cm.'],
      ['Капиллярное наполнение 5 с. Кожа холодная и влажная.', 'Capillary refill time is 5 s. The skin is cold and clammy.'],
      ['Портальный спектр сохраняет малую пульсацию при выраженных B-линиях в лёгких.', 'Portal flow retains low pulsatility despite extensive lung B-lines.'],
      ['Размер и сокращение ПЖ сохранены. Систолической D-деформации ЛЖ нет.', 'RV size and contraction are preserved. There is no systolic D-shaped LV.'],
      ['Во время PLR VTI 10,0 → 10,3 см (+3%) через 40 с и 10,0 см после возврата. В этом исследовании изменение укладывается в вариабельность повторных измерений.', 'During PLR, VTI changes from 10.0 to 10.3 cm (+3%) at 40 s and returns to 10.0 cm after repositioning. This falls within repeat measurement variability in this study.']
    ],
    question: ['Почему портальный спектр может сохранять малую пульсацию при лёгочном застое?', 'Why can portal pulsatility remain low despite pulmonary congestion?'],
    options: [
      ['Низкая портальная пульсация исключает высокое давление наполнения ЛЖ.', 'Low portal pulsatility excludes elevated LV filling pressure.'],
      ['При преимущественном поражении ЛЖ давление может расти в левом предсердии и лёгочных венах при сохранённом давлении справа.', 'Predominant LV failure can raise left atrial and pulmonary venous pressures while right-sided pressure remains preserved.'],
      ['Прирост VTI на 3% указывает на выраженный дефицит преднагрузки.', 'A 3% VTI increase indicates a marked preload deficit.']
    ],
    answer: 1,
    rationale: ['Портальная пульсация связана с передачей давления из системного венозного русла. В этом случае локальное нарушение сократимости, низкий прямой VTI и лёгочный застой согласуются с левожелудочковой причиной шока. Значимого ответа на PLR не зарегистрировано.', 'Portal pulsatility reflects pressure transmission from the systemic venous circulation. Here, regional LV dysfunction, low forward VTI and pulmonary congestion support an LV cause of shock. PLR produces no measurable response.']
  }
];
