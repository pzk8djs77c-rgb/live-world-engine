# Лунное озеро · 265

[Рыбалка](https://master-017-dracula.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-lake&start=trade&season=summer&lake264=1&env259=1&env259_pines=0&npc259=1&v=265) · [Ночная пауза перед атакой](https://master-017-dracula.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-lake&start=night&season=summer&lake264=1&env259=1&env259_pines=0&npc259=1&v=265)

Код bd880c0ebaa073b103ebd1ba5010e515c4d62168. Нажатие по колоколу проверяется до осмотра воды, радиус от 28 пикселей CSS. Звон подчиняется выключателю звука. Спасение доступно до захвата на девятой секунде. Нажатие на паузе запускает ход времени.

Змей движется вдоль меняющейся кривой. Голова, челюсть, хвост и конечности рыбака анимированы процедурно. Последовательность событий пока сценарная. Сохранения и экономика не меняются.

Chrome, SwiftShader, экран 390 × 844. [Тесты с управляемым временем сцены](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50603316501). Физический iPhone и слышимость звука не проверялись.

![Змей](trade-warning.png) ![Захват](trade-taken.png) ![Возвращение](trade-swimming.png)
