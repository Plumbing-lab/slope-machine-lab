/**
 * Controller: DOM wiring only. Reads inputs, calls the engine, renders the result.
 * No math lives here. DOM IDs must stay in sync with index.html.
 */
import * as Engine from '../engine/engine.js';
import { decodeState, encodeState } from './urlConfig.js';

const $ = (id) => document.getElementById(id);
const SLIDERS = { length: 'lengthFt', slope: 'slope', belly: 'bellyIn' };

const state = decodeState(Engine.DEFAULTS, location.search);
/** Shared with the 3D view, which eases toward these values. */
const target = { state, result: null, water: true, closeup: false };

let urlTimer;
function update() {
  const result = target.result = Engine.solveAll(state);
  const { inches } = Engine;

  for (const [id, key] of Object.entries(SLIDERS)) {
    const el = $(id);
    el.value = state[key];
    el.style.setProperty('--p', `${(el.value - el.min) / (el.max - el.min) * 100}%`);
  }
  $('lengthOut').textContent = `${state.lengthFt} ft`;
  $('slopeOut').textContent = inches(state.slope);
  $('bellyOut').textContent = inches(state.bellyIn);
  $('length').setAttribute('aria-valuetext', `${state.lengthFt} feet`);
  $('slope').setAttribute('aria-valuetext', `${state.slope} inches per foot`);
  $('belly').setAttribute('aria-valuetext', `${state.bellyIn} inches`);
  for (const b of document.querySelectorAll('[data-size]')) b.setAttribute('aria-pressed', String(Number(b.dataset.size) === state.sizeIn));
  for (const b of document.querySelectorAll('[data-slope]')) b.setAttribute('aria-pressed', String(Number(b.dataset.slope) === state.slope));

  $('drop').textContent = inches(result.drop);
  $('dropWork').textContent = `${state.lengthFt} ft × ${state.slope} in per ft = ${Number(result.drop.toFixed(3))} in`;
  const { standing } = result;
  $('pool').textContent = standing.depth > 0 && standing.depth < 1 / 32 ? '< 1/16"' : inches(standing.depth);
  $('poolWork').textContent = standing.depth > 0
    ? `${standing.gallons < 0.05 ? 'Under 0.1' : standing.gallons.toFixed(1)} gal stays in ${standing.wetFt.toFixed(1)} ft of pipe`
    : state.slope === 0 && state.bellyIn === 0 ? 'Level pipe drains slowly' : 'Drains empty';
  $('speed').textContent = `${result.halfFullFps.toFixed(1)} ft/s`;

  $('messages').replaceChildren(...result.messages.map(({ level, message, citation }) => {
    const p = document.createElement('p');
    p.className = level;
    const cite = document.createElement('cite');
    cite.textContent = citation;
    p.append(`${message} `, cite);
    return p;
  }));

  // Browsers limit how often history can change, so wait for the slider to settle.
  clearTimeout(urlTimer);
  urlTimer = setTimeout(() => history.replaceState(null, '', encodeState(state) + location.hash), 200);
}

function initControls() {
  for (const [id, key] of Object.entries(SLIDERS)) {
    $(id).addEventListener('input', () => { state[key] = Number($(id).value); update(); });
  }
  for (const b of document.querySelectorAll('[data-size]')) {
    b.addEventListener('click', () => { state.sizeIn = Number(b.dataset.size); update(); });
  }
  for (const b of document.querySelectorAll('[data-slope]')) {
    b.addEventListener('click', () => { state.slope = Number(b.dataset.slope); update(); });
  }
  $('water').addEventListener('click', () => {
    target.water = !target.water;
    $('water').setAttribute('aria-pressed', String(target.water));
    $('water').textContent = target.water ? 'Water on' : 'Water off';
  });
  $('closeup').addEventListener('click', () => setCloseup(!target.closeup));
}

function setCloseup(on) {
  target.closeup = on;
  $('closeup').setAttribute('aria-pressed', String(on));
}

function initPractice() {
  let problem;
  const next = () => {
    problem = Engine.makeProblem();
    $('question').textContent = `You are hanging ${problem.lengthFt} ft of ${problem.sizeIn} in drain at ${Engine.inches(problem.slope)} per foot. How far does it drop?`;
    $('answer').value = '';
    $('feedback').textContent = '';
    $('feedback').className = '';
  };
  $('practice').addEventListener('submit', (e) => {
    e.preventDefault();
    const { correct, hint } = Engine.gradeAnswer(problem, $('answer').value);
    $('feedback').className = correct ? 'ok' : 'danger';
    $('feedback').textContent = correct
      ? `Correct. ${problem.lengthFt} × ${problem.slope} = ${Engine.inches(problem.answer)}`
      : `Not yet. ${hint}`;
  });
  $('next').addEventListener('click', next);
  next();
}

/** Phones can take the GPU away from a background tab, then give it back. */
function showContext(available) {
  $('view').hidden = !available;
  $('dims').style.display = available ? '' : 'none';
  $('fallback').hidden = available;
  if (!available) $('fallback').textContent = 'The 3D view stopped. If it does not come back, reload the page. The calculator still works.';
}

export async function initApp() {
  initControls();
  initPractice();
  update();
  window.SlopeEngine = Engine;   // for console experiments

  try {
    const { startScene } = await import('../scene/scene.js');
    const scene = startScene({ view: $('view'), svg: $('dims'), target, onContext: showContext });
    $('reset').addEventListener('click', () => { setCloseup(false); scene.resetView(); });
    $('fallback').hidden = true;
  } catch (err) {
    console.error(err);
    for (const id of ['water', 'closeup', 'reset']) $(id).disabled = true;
    $('fallback').textContent = 'The 3D view could not start. Check that WebGL is on, then reload. The calculator still works.';
  }
}
