const FIXED_STEP = 0.25;          // игровых секунд
const MAX_STEPS_PER_FRAME = 16;   // защита от spiral of death

export function createScheduler(stepFn, options = {}) {
  const step = options.step ?? FIXED_STEP;
  const maxSteps = options.maxStepsPerFrame ?? MAX_STEPS_PER_FRAME;
  let accumulator = 0;
  let totalSteps = 0;

  // dt — игровые секунды. Возвращает количество обработанных шагов.
  // Детерминированность: при одинаковом суммарном dt мы обработаем одинаковое
  // число шагов (если не сработал cap). Распределение по кадрам не влияет.
  function frame(dt) {
    if (dt <= 0) return 0;
    accumulator += dt;
    let steps = 0;
    while (accumulator >= step && steps < maxSteps) {
      stepFn(step);
      accumulator -= step;
      steps++;
      totalSteps++;
    }
    // Если cap сработал, отбрасываем лишнее, чтобы избежать роста
    if (accumulator > step * maxSteps) accumulator = step * maxSteps;
    return steps;
  }

  function getAccumulator() { return accumulator; }
  function getTotalSteps() { return totalSteps; }
  function reset() { accumulator = 0; totalSteps = 0; }

  return { frame, getAccumulator, getTotalSteps, reset, step, maxSteps };
}
