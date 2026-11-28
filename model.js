// Scripted educational profiles. Values are illustrative and apply only to these cases.
// VTI in cm, RAP and MAP in mmHg. Sizes, congestion and perfusion are normalized
// display indices. A fixed illustrative LVOT area of 3 cm² gives SV in mL.
const profiles = {
  reserve: {
    vti: [14, 17], rap: [3, 5], map: [64, 71], rvSize: [.42, .50],
    lvSize: [.42, .53], congestion: [.12, .14], perfusion: [.52, .66],
  },
  rv: {
    vti: [12, 11.6], rap: [15, 18], map: [66, 64], rvSize: [.78, .90],
    lvSize: [.46, .42], congestion: [.75, .84], perfusion: [.48, .46],
  },
  stiff: {
    vti: [16, 16.5], rap: [8, 9], map: [73, 74], rvSize: [.54, .59],
    lvSize: [.53, .55], congestion: [.60, .70], perfusion: [.62, .63],
  },
};

function clamp(value, max) {
  if (!Number.isFinite(value)) throw new TypeError('Expected a finite number');
  return Math.max(0, Math.min(max, value));
}

function interpolate([start, end], fraction) {
  return start + (end - start) * fraction;
}

function observe(caseId, right, left) {
  if (!Object.hasOwn(profiles, caseId)) throw new RangeError('Unknown case: ' + caseId);
  const p = profiles[caseId];
  const vti = interpolate(p.vti, left);
  return {
    vti,
    rap: interpolate(p.rap, right),
    map: interpolate(p.map, left),
    sv: vti * 3,
    rvSize: interpolate(p.rvSize, right),
    lvSize: interpolate(p.lvSize, left),
    congestion: interpolate(p.congestion, caseId === 'stiff' ? left : right),
    perfusion: interpolate(p.perfusion, left),
  };
}

export function sample(caseId, phase) {
  const fraction = clamp(phase, 1);
  return observe(caseId, fraction, fraction);
}

function ramp(elapsed, duration) {
  const u = clamp(elapsed / duration, 1);
  return u * u * (3 - 2 * u);
}

function response(time, delay, duration) {
  return ramp(time - 10 - delay, duration) - ramp(time - 40 - delay, duration);
}

export function atTime(caseId, t) {
  const time = clamp(t, 60);
  return observe(caseId, response(time, 0, 7), response(time, 3, 10));
}
