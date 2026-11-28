# Контур / Kontur

[Живой атлас гемодинамики / Interactive hemodynamic atlas](https://slipklot.github.io/hemodynamic-interfaces/)

Шесть анимированных учебных иллюстраций используют анатомические фрагменты исходных работ. Выберите сцену, остановите движение и измените параметр для сравнения в одной фазе. Переключатель RU/EN сохраняет язык между страницами. Кнопка «Оригинал · EN» открывает исходную иллюстрацию с авторскими подписями.

The six scenes cover the circulation, LV afterload, heterogeneous microvascular perfusion, venous congestion, RV pressure overload and passive leg raise. Each scene supports playback, stepping, parameter adjustment and comparison with its source artwork. Direct links use `?scene=1` through `?scene=6`. The [practice module](https://slipklot.github.io/hemodynamic-interfaces/practice.html) includes three patient profiles, and the [atlas](https://slipklot.github.io/hemodynamic-interfaces/atlas.html) includes the original plates and reading material.

## Запуск / Local use

Run `python3 -m http.server 3000` from the repository root and open http://localhost:3000. Run `npm test` for the practice model checks. GitHub Pages serves the root of the main branch.

## Модель

Сцены показывают отдельные управляемые эксперименты. Анатомия, акустические срезы и сигналы синтетические. В пределах сцены движение, графики и показатели используют общие переменные. Пассивный подъём ног показан в условном масштабе времени. Практикум интерполирует заданные ответы трёх модельных пациентов. Клиническая проверка с парными записями предстоит.

## Клинические сценарии / Clinical casebook

[14 учебных случаев и 84 наблюдения / 14 cases and 84 observations](https://slipklot.github.io/hemodynamic-interfaces/cases.html) · [Проведение занятия, оценка и источники / Faculty guide and evidence](FACULTY.md)
