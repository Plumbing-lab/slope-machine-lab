/**
 * URL query-string codec, so any setup can be shared as a link.
 * Invalid or out-of-range values fall back to the defaults.
 */
import { LIMITS, PIPES } from '../engine/engine.js';

const PARAM_MAP = [
  { param: 'd', key: 'sizeIn' },
  { param: 'l', key: 'lengthFt' },
  { param: 's', key: 'slope' },
  { param: 'b', key: 'bellyIn' },
];

function parse(key, raw) {
  if (raw === null || raw.trim() === '') return undefined;
  const num = Number(raw);
  if (!Number.isFinite(num)) return undefined;
  if (key === 'sizeIn') return Object.hasOwn(PIPES, String(num)) ? num : undefined;
  const [min, max] = LIMITS[key];
  return num >= min && num <= max ? num : undefined;
}

export function encodeState(state) {
  const params = new URLSearchParams();
  for (const { param, key } of PARAM_MAP) params.set(param, String(state[key]));
  return `?${params}`;
}

export function decodeState(defaults, search) {
  const params = new URLSearchParams(search);
  const state = { ...defaults };
  for (const { param, key } of PARAM_MAP) {
    const value = parse(key, params.get(param));
    if (value !== undefined) state[key] = value;
  }
  return state;
}
