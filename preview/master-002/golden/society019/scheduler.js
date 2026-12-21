const FIXED_STEP = 0.25;
const MAX_STEPS_PER_FRAME = 16;

export function createScheduler(stepFn, options = {}) {
  const step = options.step ?? FIXED_STEP;
  const maxSteps = options.maxStepsPerFrame ?? MAX_STEPS_PER_FRAME;
  let accumulator = 0;
  let totalSteps = 0;

  function frame(dt) {
    if (!Number.isFinite(dt) || dt < 0) return 0;
    accumulator += dt;
    let steps = 0;
    while (accumulator + 1e-10 >= step && steps < maxSteps) {
      stepFn(step);
      accumulator -= step; if (Math.abs(accumulator)<1e-10) accumulator=0;
      steps++;
      totalSteps++;
    }
    return steps;
  }

  const getAccumulator = () => accumulator;
  const getTotalSteps = () => totalSteps;
  const reset = () => { accumulator = 0; totalSteps = 0; };
  function serialize() { return { accumulator, totalSteps }; }
  function deserialize(d) {
    if (!d) return;
    accumulator = Number.isFinite(d.accumulator) ? d.accumulator : 0;
    totalSteps = Number.isFinite(d.totalSteps) ? d.totalSteps : 0;
  }

  return { frame, getAccumulator, getTotalSteps, reset, step, maxSteps, serialize, deserialize };
}
