/**
 * Slope Machine engine: pure, deterministic, DOM-free.
 *
 * Units: pipe length in feet, everything vertical in inches, slope in inches per foot.
 * The 3D view and the panel only display what solveAll() and profile() return.
 */

/** Schedule 40 PVC, inches. */
export const PIPES = Object.freeze({
  2: { label: '2 in', id: 2.067, od: 2.375 },
  3: { label: '3 in', id: 3.068, od: 3.5 },
  4: { label: '4 in', id: 4.026, od: 4.5 },
});

export const LIMITS = Object.freeze({
  lengthFt: [5, 40],
  slope: [0, 0.5],
  bellyIn: [0, 4],
});

export const DEFAULTS = Object.freeze({ sizeIn: 3, lengthFt: 30, slope: 0.25, bellyIn: 0 });

export const CITATION = '2025 CPC 708.1';

/** Flow used for the animation and the running-depth estimate. */
export const DEMO_GPM = 10;
const MANNING_N = 0.013;       // conservative textbook roughness for drain pipe
const GPM_PER_CFS = 448.831;
const CUBIC_INCHES_PER_GALLON = 231;
const EPS = 1e-9;

function requireRange(name, value, [min, max]) {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new RangeError(`${name} must be from ${min} to ${max} (got ${value}).`);
  }
}

function requirePipe(sizeIn) {
  const pipe = PIPES[sizeIn];
  if (!pipe) throw new RangeError(`Unknown pipe size: ${sizeIn}`);
  return pipe;
}

/** Fall in inches = length in feet x slope in inches per foot. */
export const totalDrop = (lengthFt, slope) => lengthFt * slope;

/** The sag spans 10 ft, or half of a run shorter than 20 ft, centered on the run. */
export const bellyWidth = (lengthFt) => Math.min(10, lengthFt / 2);

/** Smallest belly that turns part of the pipe uphill and starts holding water. */
export const bellyThreshold = (lengthFt, slope) => slope * bellyWidth(lengthFt) / Math.PI;

/** Cross-section area of water of a given depth in a round pipe, square inches. */
export function segmentArea(depth, diameter) {
  const r = diameter / 2;
  const d = Math.min(Math.max(depth, 0), diameter);
  return r * r * Math.acos((r - d) / r) - (r - d) * Math.sqrt(Math.max(0, d * (2 * r - d)));
}

/** Manning velocity (ft/s) and flow (gpm) at a uniform depth. */
export function manning(depthIn, idIn, slope) {
  const r = idIn / 2;
  const d = Math.min(Math.max(depthIn, 0), idIn);
  if (d < EPS || slope <= 0) return { fps: 0, gpm: 0 };
  const area = segmentArea(d, idIn) / 144;
  const wetted = 2 * r * Math.acos((r - d) / r) / 12;
  const fps = 1.486 / MANNING_N * (area / wetted) ** (2 / 3) * Math.sqrt(slope / 12);
  return { fps, gpm: fps * area * GPM_PER_CFS };
}

/** Depth at which a steady flow runs, by bisection. Capped at 90 % full. */
export function runningDepth(gpm, idIn, slope) {
  let lo = 0, hi = idIn * 0.9;
  if (slope <= 0 || manning(hi, idIn, slope).gpm <= gpm) return hi;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (manning(mid, idIn, slope).gpm < gpm) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * Pipe invert and water surface along the run, in inches relative to the inlet invert.
 * Water at any point must be high enough to clear every higher point downstream, so
 * the surface is the running maximum of the invert taken from the outlet back.
 */
export function profile({ lengthFt, slope, bellyIn }, filmIn = 0, count = 401) {
  const width = bellyWidth(lengthFt), start = (lengthFt - width) / 2;
  const x = new Float64Array(count), invert = new Float64Array(count), level = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    x[i] = lengthFt * i / (count - 1);
    const u = (x[i] - start) / width;
    const sag = u > 0 && u < 1 ? bellyIn * Math.sin(Math.PI * u) ** 2 : 0;
    invert[i] = -slope * x[i] - sag;
  }
  let highest = -Infinity;
  for (let i = count - 1; i >= 0; i--) {
    highest = Math.max(highest, invert[i] + filmIn);
    level[i] = highest;
  }
  return { x, invert, level };
}

/** Water left behind after the flow stops. */
export function standingWater(state) {
  const { id } = requirePipe(state.sizeIn);
  const { x, invert, level } = profile(state, 0, 2001);
  let depth = 0, atFt = null, volume = 0, wetFt = 0;
  const step = x[1] - x[0];
  for (let i = 0; i < x.length; i++) {
    const d = level[i] - invert[i];
    if (d <= 1e-6) continue;
    if (d > depth) { depth = d; atFt = x[i]; }
    wetFt += step;
    volume += segmentArea(d, id) * step * 12;
  }
  return { depth, atFt, wetFt, gallons: volume / CUBIC_INCHES_PER_GALLON, blocked: depth >= id };
}

/** 2025 CPC 708.1: 1/4 in per ft; 1/8 allowed on 4 in and larger building drain with approval. */
export function checkGrade({ sizeIn, slope }) {
  if (slope >= 0.25 - EPS) return { status: 'ok', citation: CITATION };
  if (sizeIn >= 4 && slope >= 0.125 - EPS) return { status: 'approval', citation: CITATION };
  return { status: 'fail', citation: CITATION };
}

export function solveAll(input = {}) {
  const state = { ...DEFAULTS, ...input };
  const pipe = requirePipe(state.sizeIn);
  for (const key of Object.keys(LIMITS)) requireRange(key, state[key], LIMITS[key]);

  const { sizeIn, lengthFt, slope, bellyIn } = state;
  const grade = checkGrade(state);
  const standing = standingWater(state);
  const messages = [];
  const add = (code, level, message, citation) => messages.push({ code, level, message, citation });

  if (grade.status === 'fail') {
    add('GRADE-LOW', 'danger', sizeIn >= 4
      ? 'Too flat. A 4 in building drain needs at least 1/8" per foot, and that only with approval. Use 1/4".'
      : `Too flat. ${pipe.label} pipe needs at least 1/4" per foot.`, CITATION);
  } else if (grade.status === 'approval') {
    add('GRADE-APPROVAL', 'warn',
      'Below 1/4" per foot. Allowed on a 4 in building drain only where 1/4" is impractical and the inspector approves it first.', CITATION);
  }

  if (standing.blocked) {
    add('BELLY-BLOCKED', 'danger', 'The belly fills the whole pipe. Water stands there and air cannot pass.', CITATION);
  } else if (standing.depth > 0) {
    add('BELLY-POOL', 'danger', 'The far side of the belly runs uphill, so water stands and solids settle.', CITATION);
  } else if (bellyIn > 0) {
    add('BELLY-UNEVEN', 'warn', slope > 0
      ? 'The belly still drains, but the slope is no longer uniform. Rehang the pipe.'
      : 'The slope is not uniform. Rehang the pipe.', CITATION);
  }
  if (!messages.length) add('GRADE-OK', 'ok', 'Good grade: even slope that drains completely.', CITATION);

  return {
    input: state,
    pipe,
    drop: totalDrop(lengthFt, slope),
    percent: slope / 12 * 100,
    grade,
    standing,
    threshold: bellyThreshold(lengthFt, slope),
    halfFullFps: manning(pipe.id / 2, pipe.id, slope).fps,
    messages,
  };
}

/* ---------- Practice ---------- */
const PRACTICE_SLOPES = [0.125, 0.25, 0.375, 0.5];

/** `random` is any function returning 0 to 1, so tests can make it predictable. */
export function makeProblem(random = Math.random) {
  const pick = (n) => Math.min(n - 1, Math.floor(random() * n));
  const lengthFt = 8 + 2 * pick(17);                 // 8 to 40 ft
  const slope = PRACTICE_SLOPES[pick(PRACTICE_SLOPES.length)];
  return { sizeIn: slope < 0.25 ? 4 : 3, lengthFt, slope, answer: totalDrop(lengthFt, slope) };
}

/** Accepts 7.5, 7 1/2, 7-1/2, 1/2 and an optional inch mark. Returns null if unreadable. */
export function parseInches(text) {
  const m = String(text).trim().replace(/\s*(?:"|”|in\.?|inches)$/i, '')
    .match(/^(?:(\d+(?:\.\d+)?|\.\d+)|(?:(\d+)[\s-]+)?(\d+)\s*\/\s*(\d+))$/);
  if (!m) return null;
  if (m[1] !== undefined) return Number(m[1]);
  const bottom = Number(m[4]);
  return bottom ? Number(m[2] ?? 0) + Number(m[3]) / bottom : null;
}

/** Correct within 1/16 in. Common slips get a specific hint. */
export function gradeAnswer(problem, text) {
  const value = parseInches(text);
  if (value === null) return { correct: false, value, hint: 'Enter inches, such as 7.5 or 7 1/2.' };
  const near = (target) => Math.abs(value - target) <= 1 / 16 + EPS;
  if (near(problem.answer)) return { correct: true, value, hint: '' };
  if (near(problem.answer / 12)) return { correct: false, value, hint: 'That is the drop in feet. Give it in inches.' };
  if (near(problem.lengthFt / problem.slope)) return { correct: false, value, hint: 'You divided. Multiply feet by inches per foot.' };
  return { correct: false, value, hint: 'Multiply the length in feet by the slope in inches per foot.' };
}

/** Rounds to the nearest 1/16 in and writes a tape-measure fraction. */
export function inches(value) {
  const n = Math.round(value * 16);
  const whole = Math.floor(n / 16);
  let top = n % 16, bottom = 16;
  while (top && top % 2 === 0) { top /= 2; bottom /= 2; }
  if (!top) return `${whole}"`;
  return `${whole ? `${whole} ` : ''}${top}/${bottom}"`;
}
