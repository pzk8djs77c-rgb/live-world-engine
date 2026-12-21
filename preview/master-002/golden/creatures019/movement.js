import { clamp, LIMITS } from './core.js';

// Реальное перемещение существа к цели. Возвращает true при достижении.
export function moveToward(c, target, dt, surfaceFn, yOffset = 0) {
  if (!target) return false;
  // A reserved corridor is a straight, obstacle-tested part of the authored path.
  if (c.corridor) {
    const [a,b]=c.corridor, x=b.x-a.x,z=b.z-a.z;
    const t=clamp(((target.x-a.x)*x+(target.z-a.z)*z)/(x*x+z*z),0,1);
    target={x:a.x+x*t,z:a.z+z*t};
  }
  const dx = target.x - c.position.x;
  const dz = target.z - c.position.z;
  const dist = Math.hypot(dx, dz);
  const speed = Math.max(0.01, c.speed ?? 1);

  if (dist <= speed * dt) {
    c.position.x=target.x; c.position.z=target.z;
    c.velocity = { x: 0, z: 0 };
    if (surfaceFn) c.position.y = surfaceFn(c.position.x, c.position.z) + yOffset;
    return true;
  }
  const step = Math.min(speed * dt, dist);
  const nx = c.position.x + (dx / dist) * step;
  const nz = c.position.z + (dz / dist) * step;
  c.position.x = clamp(nx, -LIMITS.maxDistance, LIMITS.maxDistance);
  c.position.z = clamp(nz, -LIMITS.maxDistance, LIMITS.maxDistance);
  c.velocity = { x: (dx / dist) * speed, z: (dz / dist) * speed };
  c.direction = Math.atan2(dz, dx);
  if (surfaceFn) c.position.y = surfaceFn(c.position.x, c.position.z) + yOffset;
  return false;
}

// Круговой полёт (для дракона). Возвращает точку на окружности.
export function circularTarget(center, radius, angle) {
  return {
    x: center.x + Math.cos(angle) * radius,
    z: center.z + Math.sin(angle) * radius,
  };
}

export function distance2D(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

export function distance3D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

// Хелпер перехода: не сбрасывает stateSince, если состояние не изменилось
export function transition(c, newState, now) {
  if (c.state !== newState) {
    c.state = newState;
    c.stateSince = now;
    return true;
  }
  return false;
}
