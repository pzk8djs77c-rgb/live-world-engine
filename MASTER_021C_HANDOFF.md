# MASTER-021C · Приёмка сборки

Рабочая ветка `master-021c-world-continuity`. Основная ветка не менялась. Состояние **HOLD для выпуска на iPhone** до повторного замера. Текущую версию можно открыть и проверить.

## Опубликованная версия

[Фиксированная сборка 38ec1ef8](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/world-021c) соответствует [fd1429e6](https://github.com/pzk8djs77c-rgb/live-world-engine/commit/fd1429e6489224fcfff6531e43a628765e3bec46). Тот же [аппаратный тест](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-home&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1&test021c=1&start=trade) можно повторить после обновлений ветки. Параметр test021c открывает панель. Отсчёт начинается при нажатии кнопки запуска.

## Доступ

- [Главное меню рабочей ветки](https://master-021c-world-continuity.live-world-engine.pages.dev/preview/master-002/world-021c)
- [Мир](https://master-021c-world-continuity.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-home&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1)
- [Исходный маршрут на 120 секунд](https://master-021c-world-continuity.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-home&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1&test021c=1&start=trade)
- [Галерея и сравнения](https://master-021c-world-continuity.live-world-engine.pages.dev/evidence/master-021c/)

Для продолжения игры пользуйтесь одним доменом. Safari разделяет локальные сохранения разных адресов Cloudflare. В мире откройте «Мир» и выберите «В главное меню». Отдельно сохраняются камера, состояние игры, сезон и выбранная скорость. Диагностический маршрут не перезаписывает путешествие.

## Прямой вход

[Ивовый Брод](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-home&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Северный лес](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=market&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Речная долина](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-river&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Каменный край](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-stone&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Ведьма](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=witch&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Замок](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=castle_highlands&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Двор](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=castle-yard&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Перевал](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=pass021&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Пещера](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=hoard&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Башня](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=mage_spire&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Поместье](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=vampire_manor&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Кладбище](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=old_graveyard&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Магический лес](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=magic_forest&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Озеро](https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-lake&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1)

## Реализовано

Один клиент Three.js объединяет 021A, 021B, 021C. Меню открывает ту же игру, включает 15 карточек мест и наблюдения, шесть вариантов сезона и времени, карту, настройки, тест и диагностику. Исправлена проверка календаря при восстановлении мира с другой датой. Общая детализация, население и координаты маршрутов сохранены.

У башни появились каменные ярусы и окна, у часовни — портал, ступени и витраж. Граница грунта на западной дороге сглажена с обеих сторон. Горная дорога теперь сворачивает к плитам и сужается. Отключение отдельных изменений через параметры `craft021c=0`, `seam021c=0`, `apron021c=0`. Использованы существующие локальные материалы и процедурная геометрия.

В режиме слежения камера двигалась медленнее дракона, и крыло заслоняло проход. Теперь камера проходит перед ним по оси тоннеля и плавно переходит к внешнему ракурсу. Отключение через `rail021c=0`. Ручная камера посетителя не изменена.

## Автоматические проверки

Отчёты находятся в [evidence/master-021c](evidence/master-021c). Первые 43 проверки приняты по предыдущей контрольной точке. Оставшиеся 25 пройдены в исходной нумерации, см. [журнал](evidence/master-021c/checks-44-on.txt). Добавленные позже тесты меняют номера при обходе по шаблону. Предыдущий прогон симуляции за 30 суток, 259200 состояний и 634 состояний встреч повторно не запускался.

- [Меню](evidence/master-021c/menu.txt) открывает 25 уникальных адресов с entry256.js. Проверены четыре телефонных размера и настольное окно.
- [Возврат](evidence/master-021c/journey.txt) проверен дважды в Chromium с управляемыми часами и отключённой отрисовкой. Возврат к хижине восстановил камеру, зиму и скорость ×2. Проверены повреждённые данные и обе стороны сдвига календаря.
- [Жесты](evidence/master-021c/gestures.txt), [интерфейс](evidence/master-021c/interface.txt) и [переходы](evidence/master-021c/mobile-travel.txt) проверены при 375×812, 390×844, 430×932 и 844×390. Ввод через CDP проверялся отдельно от отрисовки. Для четырёх размеров проверены слежение за магом, отмена, перелёт с карты, вход в пещеру и выход.
- В тесте сокровищ совпадают матрицы и цвета 4360 монет, пиксели материала. Сравнение флага vault для геометрии сокровищ даёт 11 и 3 вызова, 6189136 и 2219656 байт буферов. Это сравнение двух режимов уже существующей оптимизации.

Повторный [маршрут](evidence/master-021c/route/normal.json) подтвердил те же 11 временных отметок. В [журнале ресурсов](evidence/master-021c/route/assets.json) 236 уникальных путей, включая 193 JS, 37 GLB, три WebP, два CSS и HTML. На локальном запуске не зафиксировано ошибок HTTP, консоли и загрузки ресурсов. Звуки меню и пещеры генерируются Web Audio. Проверка громкости на этом iPhone остаётся открытой.

## Что видно на кадрах

[39 летних ракурсов](evidence/master-021c/audit), [13 погодных и сезонных кадров](evidence/master-021c/climate), [повторные виды](evidence/master-021c/polished) и [81 кадр четырёх дублей](evidence/master-021c/reels/frames.json). В 14 эпизодах показаны перемещения, карта, жители, повозка, рыцари, пробуждение, полёт, реакции и возвращение, ночь и зима. Время симуляции идёт с шагом 100 мс, WebGL получает выбранные кадры. Скорость воспроизведения условная. Основные дубли сняты на 8114163. Сравнения показывают более поздние исправления. Для P1 освещение может отличаться.

Дополнительный дубль содержит ещё девять кадров в эпизодах [15](https://38ec1ef8.live-world-engine.pages.dev/evidence/master-021c/?scene=15) и [16](https://38ec1ef8.live-world-engine.pages.dev/evidence/master-021c/?scene=16). При том же положении дракона и времени хорошо видно морду на выходе и спину на обратном пути. Итого 90 кадров, 16 эпизодов. [Проверены](evidence/master-021c/gallery.txt) декодирование и воспроизведение, проверена геометрия камеры для 16 положений.

На крупных планах читаются чешуя, складки крыла, монеты и драгоценные камни. На зимних снимках видны белые крыши, снег на ветвях, тёплые окна, праздничные огни, луна и звёзды. В одном ракурсе верх луны обрезан. Снимки не доказывают отсутствие краткого мерцания, пересечений лап и всех скачков LOD между кадрами. Свободный обзор на реальном телефоне остаётся частью приёмки.

## Как интерпретировать маршрут

Методика 021C-v2 учитывает первое подтверждение прибытия до конца окна включительно. Участок получает статус completed, late, incomplete, skipped либо interrupted. Доступны плановые границы, фактическое начало, первое подтверждение, длительность, кадры, причина и сравнение с прежним правилом. Кадр после дедлайна не доказывает момент прибытия внутри пропуска. Длина маршрута, точки и окна сохранены. Отдельный параметр `stress021c=untimed` служит для диагностики и исключён из аппаратного сравнения.

Прежний [SwiftShader](evidence/master-021c/rc-tour.json) дал 74 кадра за 124,895 с. Из шести прежних отметок четыре своевременны, две запоздали, ещё пять участков не завершены. Контролируемый прогон сценария normal независимо показал 11 из 11, в том числе перевал на 68,6 с, вход на 81,8 с и возвращение на 117,8 с. Это проверка логики переходов. Она не позволяет вычислить скорость на телефоне.

## Физический iPhone и точка продолжения

Единственный [аппаратный результат](evidence/master-021c/iphone-a06655de.json) относится к a06655de. За 120,01 с средняя частота 52,45 FPS, P50/P95/P99 равны 17/27/35 мс. Максимум 491 мс, свыше 50 мс было 22 кадра, у дракона 38,63 FPS. По старому правилу завершены 8 из 11. Исходных временных меток для пересчёта нет. Фаза отправки WebGL не позволяет разделить компиляцию, передачу ресурсов и ожидание GPU для трёх пиков.

Следующий шаг P9.4b — на том же iPhone в Safari открыть ссылку теста, выбрать «Основной маршрут», нажать «Запустить тест производительности» и после окончания сохранить JSON. Сравнить legacyCount и onTime, разбивку длинных кадров и участок «Дракон и золото». Цели 57–60 FPS в среднем, от 50 у дракона, P95 до 20 мс, P99 до 25 мс и желательно пик менее 100 мс пока не подтверждены. Проверить также звук после первого касания, смену ориентации и возврат из меню. Не переходить к MASTER-022.

## Откат

[Предыдущая опубликованная сборка](https://b20003ec.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-home&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) доступна сразу. Для возврата исходников на чистой рабочей копии выполнить команды ниже, проверив, что после приёмки не появились чужие изменения. Сначала создаётся страховочная ветка. Обратный коммит сохраняет историю, основной проект не переключается.

```sh
git switch master-021c-world-continuity
git pull --ff-only
git branch backup-021c-before-rollback
git restore --source=81141639a1b234a8ce54e60988c49c35a292ccd9 --staged --worktree -- .
git diff --cached --stat
git commit -m "Restore MASTER-021C checkpoint 8114163"
git push origin master-021c-world-continuity
```
