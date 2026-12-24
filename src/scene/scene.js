/**
 * 3D view: a drain cut in half lengthwise so the water inside is visible.
 * Vertical units are inches. Length is compressed so the slope can be seen.
 */
import * as THREE from 'three';
import { DEMO_GPM, PIPES, bellyWidth, inches, manning, profile, runningDepth } from '../engine/engine.js';

const FT = 1.5;            // scene units per foot of pipe, so length is drawn 8x shorter than height
const STATIONS = 241;
const SIDES = 28;          // around the half pipe
const HANGER_FT = 4;
const MAX_HANGERS = 11;
const BUBBLES = 70, SOLIDS = 9;
const RAD = Math.PI / 180;
const HOME = { yaw: 0.16, pitch: 0.2 };
const { clamp, lerp } = THREE.MathUtils;
const approach = (from, to, k, eps) => (Math.abs(to - from) < eps ? to : from + (to - from) * k);

/** A grid of `rows` x `cols` vertices whose positions are rewritten as the pipe moves. */
function gridGeometry(rows, cols) {
  const geometry = new THREE.BufferGeometry();
  for (const name of ['position', 'normal']) {
    geometry.setAttribute(name, new THREE.BufferAttribute(new Float32Array(rows * cols * 3), 3).setUsage(THREE.DynamicDrawUsage));
  }
  const index = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c, b = a + cols;
      index.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  geometry.setIndex(index);
  return geometry;
}

function studioEnvironment(renderer) {
  const studio = new THREE.Scene();
  const panel = (color, power, pos, w, h) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    mesh.position.set(...pos);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
  };
  panel(0xffffff, 5, [0, 9, 5], 26, 3);         // overhead softbox
  panel(0xffe9d8, 1.2, [0, 2.5, 11], 26, 2.2);  // front fill
  panel(0xff7a2a, 9, [0, 5, -10], 30, 3.2);     // copper rim, top edge
  panel(0x2a7dff, 8, [0, -7, -7], 30, 3.2);     // flame blue rim, bottom edge
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(studio, 0.02).texture;
  pmrem.dispose();
  studio.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return texture;
}

export function startScene({ view, svg, target, onContext }) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  view.appendChild(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', () => onContext(false));

  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer);
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    scene.environment = studioEnvironment(renderer);   // baked on the GPU, so it has to be redrawn
    onContext(true);
  });
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 2000);
  const addLight = (color, power, x, y, z) => {
    const light = new THREE.DirectionalLight(color, power);
    light.position.set(x, y, z);
    scene.add(light);
  };
  addLight(0xff8a3d, 3, -2, 6, -6);
  addLight(0x3d8bff, 3, 3, -6, -5);
  addLight(0xffffff, 1.4, 2, 8, 9);

  const addMesh = (geometry, material) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };

  /* Pipe: outer shell, inner shell and the two cut edges */
  const pvc = new THREE.MeshStandardMaterial({ color: 0xd8d4cf, roughness: 0.38, side: THREE.DoubleSide });
  const lining = new THREE.MeshStandardMaterial({ color: 0x8c8780, roughness: 0.55, side: THREE.DoubleSide });
  const cut = new THREE.MeshBasicMaterial({ color: 0xffa765, side: THREE.DoubleSide });
  const outer = addMesh(gridGeometry(STATIONS, SIDES + 1), pvc).geometry;
  const inner = addMesh(gridGeometry(STATIONS, SIDES + 1), lining).geometry;
  const topCut = addMesh(gridGeometry(STATIONS, 2), cut).geometry;
  const bottomCut = addMesh(gridGeometry(STATIONS, 2), cut).geometry;

  /* Water: top surface and the face exposed by the cut */
  const surface = addMesh(gridGeometry(STATIONS, 2), new THREE.MeshStandardMaterial({
    color: 0x4aa8ff, emissive: 0x0b4f9e, emissiveIntensity: 0.7, roughness: 0.12, side: THREE.DoubleSide,
  }));
  const face = addMesh(gridGeometry(STATIONS, 2), new THREE.MeshBasicMaterial({ color: 0x1c7fe0, side: THREE.DoubleSide }));

  /* Moving bubbles and test solids */
  const dummy = new THREE.Object3D();
  const instances = (count, radius, material) => {
    const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(radius, 10, 8), material, count);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  const bubbles = instances(BUBBLES, 0.09, new THREE.MeshBasicMaterial({ color: 0xd9efff }));
  const solids = instances(SOLIDS, 0.3, new THREE.MeshStandardMaterial({ color: 0xa5764a, roughness: 0.9 }));
  // `at` is feet from the inlet. Particles past the outlet wait there until water runs again.
  const bubbleState = Array.from({ length: BUBBLES }, (_, i) => ({ at: 40 * i / BUBBLES, lane: Math.random() }));
  const solidState = Array.from({ length: SOLIDS }, (_, i) => ({ at: 40 * i / SOLIDS, lane: (i * 0.37) % 1 }));

  /* Hangers: rods down from a level beam. The ones over a belly have let go. */
  const steel = new THREE.MeshStandardMaterial({ color: 0x9b9087, metalness: 1, roughness: 0.35 });
  const beam = addMesh(new THREE.BoxGeometry(1, 0.5, 1.2), new THREE.MeshStandardMaterial({ color: 0x4a3a2e, roughness: 0.85 }));
  const rodGeometry = new THREE.CylinderGeometry(0.07, 0.07, 1, 8);
  const strapGeometry = new THREE.TorusGeometry(1, 0.045, 8, 40, Math.PI);
  const hangers = Array.from({ length: MAX_HANGERS }, () => {
    const rod = addMesh(rodGeometry, steel), strap = addMesh(strapGeometry, steel);
    strap.rotation.y = Math.PI / 2;   // back half only, so the cutaway stays open
    return { rod, strap };
  });

  /* ---------- Shape ---------- */
  let current = null;   // latest profile, in feet and inches
  const put = (geometry, i, x, y, z, nx, ny, nz) => {
    geometry.attributes.position.setXYZ(i, x, y, z);
    geometry.attributes.normal.setXYZ(i, nx, ny, nz);
  };
  const sceneX = (ft) => (ft - current.lengthFt / 2) * FT;

  function shapePipe(shown) {
    const { id, od, lengthFt } = shown;
    const p = current = { ...profile(shown, shown.film, STATIONS), lengthFt, id };
    const R = od / 2, r = id / 2, wall = R - r;
    for (let s = 0; s < STATIONS; s++) {
      const x = sceneX(p.x[s]), bottom = p.invert[s], mid = bottom + r;
      for (let j = 0; j <= SIDES; j++) {
        const a = Math.PI / 2 + Math.PI * j / SIDES;   // top, around the back, to the bottom
        const y = Math.sin(a), z = Math.cos(a), i = s * (SIDES + 1) + j;
        put(outer, i, x, mid + R * y, R * z, 0, y, z);
        put(inner, i, x, mid + r * y, r * z, 0, -y, -z);
      }
      put(topCut, s * 2, x, bottom + id, 0, 0, 0, 1);
      put(topCut, s * 2 + 1, x, bottom + id + wall, 0, 0, 0, 1);
      put(bottomCut, s * 2, x, bottom - wall, 0, 0, 0, 1);
      put(bottomCut, s * 2 + 1, x, bottom, 0, 0, 0, 1);

      const depth = clamp(p.level[s] - bottom, 0, id), top = bottom + depth;
      const half = Math.sqrt(depth * (id - depth));
      put(surface.geometry, s * 2, x, top, 0, 0, 1, 0);
      put(surface.geometry, s * 2 + 1, x, top, -half, 0, 1, 0);
      put(face.geometry, s * 2, x, bottom, 0.01, 0, 0, 1);
      put(face.geometry, s * 2 + 1, x, top, 0.01, 0, 0, 1);
    }
    for (const g of [outer, inner, topCut, bottomCut, surface.geometry, face.geometry]) {
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    }

    const beamY = od + 5;
    beam.position.set(0, beamY, -R);
    beam.scale.x = lengthFt * FT + 1.5;
    const half = bellyWidth(lengthFt) / 2;
    hangers.forEach(({ rod, strap }, i) => {
      const ft = 1 + i * HANGER_FT;
      const visible = ft <= lengthFt - 0.5;
      rod.visible = strap.visible = visible;
      if (!visible) return;
      const mid = at(p.invert, ft) + r;
      const loose = shown.bellyIn > 0.05 && Math.abs(ft - lengthFt / 2) < half * 0.8;
      strap.visible = !loose;
      strap.position.set(sceneX(ft), mid, 0);
      strap.scale.setScalar(R + 0.05);
      const low = loose ? beamY - 2 : mid + R, length = beamY - low;
      rod.position.set(sceneX(ft), low + length / 2, loose ? -R : -0.12);
      rod.scale.y = length;
    });
  }

  /** Reads a profile array at any distance along the pipe. */
  function at(values, ft) {
    const f = clamp(ft / current.lengthFt, 0, 1) * (STATIONS - 1), i = Math.min(STATIONS - 2, Math.floor(f));
    return lerp(values[i], values[i + 1], f - i);
  }

  function moveParticles(shown, dt, running) {
    const { lengthFt, id } = current;
    const place = (mesh, i, ft, depthFraction, radius, lane) => {
      const bottom = at(current.invert, ft), depth = Math.min(id, at(current.level, ft) - bottom);
      const visible = ft >= 0 && ft < lengthFt && depth > 0.03;
      const y = Math.max(radius, depth * depthFraction);
      const half = Math.sqrt(Math.max(0, y * (id - y)));
      dummy.position.set(sceneX(ft), bottom + y, 0.05 - Math.max(0, half - radius) * lane);
      dummy.scale.setScalar(visible ? 1 : 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      return depth;
    };
    // Same flow through a deeper section moves slower.
    const speed = (depth) => (shown.film < 0.02 ? 0 : shown.fps * clamp(shown.film / Math.max(depth, 0.01), 0.04, 1) ** 1.5);

    bubbleState.forEach((b, i) => {
      if (b.at >= lengthFt && running) b.at %= lengthFt;
      const depth = place(bubbles, i, b.at, 0.98, 0.06, b.lane);
      b.at += speed(depth) * dt;
    });
    solidState.forEach((b, i) => {
      if (b.at >= lengthFt && running) b.at %= lengthFt;
      const depth = place(solids, i, b.at, 0, 0.3, b.lane * 0.6);
      // Solids drop out where standing water is deep enough to kill the flow.
      const stuck = depth > shown.film + 0.35;
      if (!stuck) b.at += speed(depth) * 0.85 * dt;
    });
    bubbles.instanceMatrix.needsUpdate = solids.instanceMatrix.needsUpdate = true;
  }

  /* ---------- Camera ---------- */
  const orbit = { ...HOME }, orbitTo = { ...HOME };
  let drag = null;
  view.addEventListener('pointerdown', (e) => {
    if (e.button || drag) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    view.setPointerCapture(e.pointerId);
    view.classList.add('dragging');
  });
  view.addEventListener('pointermove', (e) => {
    if (e.pointerId !== drag?.id) return;
    orbitTo.yaw = clamp(orbitTo.yaw - (e.clientX - drag.x) * 0.006, -0.9, 0.9);
    orbitTo.pitch = clamp(orbitTo.pitch + (e.clientY - drag.y) * 0.005, -0.15, 0.9);
    drag.x = e.clientX; drag.y = e.clientY;
  });
  const endDrag = (e) => {
    if (e.pointerId === drag?.id) { drag = null; view.classList.remove('dragging'); }
  };
  view.addEventListener('pointerup', endDrag);
  view.addEventListener('pointercancel', endDrag);

  let W = 1, H = 1;
  const resize = () => {
    W = Math.max(1, view.clientWidth); H = Math.max(1, view.clientHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(W, H);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  };
  new ResizeObserver(resize).observe(view);
  resize();

  const center = new THREE.Vector3(), dir = new THREE.Vector3(), v = new THREE.Vector3();
  const right = new THREE.Vector3(), up = new THREE.Vector3();
  function frameCamera({ left, rightEnd, bottom, top }) {
    const { yaw, pitch } = orbit;
    dir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    right.set(Math.cos(yaw), 0, -Math.sin(yaw));
    up.crossVectors(dir, right);
    center.set((left + rightEnd) / 2, (top + bottom) / 2, 0);
    const tanV = Math.tan(camera.fov * RAD / 2), tanH = tanV * camera.aspect;
    const roomX = tanH * (1 - 2 * Math.min(40, W * 0.05) / W);
    const roomY = tanV * Math.max(0.35, 1 - 2 * 72 / H);   // clear of the title and buttons
    let d = 1;
    for (const x of [left, rightEnd]) for (const y of [bottom, top]) {
      v.set(x, y, 0).sub(center);
      const depth = v.dot(dir);
      d = Math.max(d, depth + Math.abs(v.dot(right)) / roomX, depth + Math.abs(v.dot(up)) / roomY);
    }
    camera.position.copy(center).addScaledVector(dir, d);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    return 2 * d * tanV / H;   // scene units per pixel at the center
  }

  /* ---------- Dimensions ---------- */
  const project = (x, y) => {
    v.set(x, y, 0).project(camera);
    return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H];
  };
  const line = (points, cls = '') =>
    `<path class="${cls}" d="M${points.map((p) => project(...p).map((n) => n.toFixed(1)).join(' ')).join('L')}"/>`;
  const dimension = (x, y1, y2, cls = '') => {
    const ticks = [y1, y2].map((y) => {
      const [sx, sy] = project(x, y);
      return `M${(sx - 5).toFixed(1)} ${sy.toFixed(1)}h10`;
    }).join('');
    return line([[x, y1], [x, y2]], cls) + `<path class="${cls}" d="${ticks}"/>`;
  };
  const label = (x, y, text, anchor = 'middle', cls = '') => {
    const [sx, sy] = project(x, y);
    return `<text class="${cls}" x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" text-anchor="${anchor}">${text}</text>`;
  };
  let lastOverlay = '';
  function drawDimensions(shown, px) {
    const { lengthFt, od, id } = shown;
    const wall = (od - id) / 2, drop = shown.slope * lengthFt;
    const x0 = sceneX(0), x1 = sceneX(lengthFt);
    let out = '';
    if (shown.focus < 0.5) {
      const xd = x1 + 12 * px;
      out += line([[x0, 0], [xd, 0]], 'level');
      if (drop > 3 * px) out += dimension(xd, 0, -drop);
      out += label(xd + 4 * px, -drop - wall - 18 * px, `Drop ${inches(drop)}`, 'end');
      const xs = sceneX(lengthFt * 0.16);
      out += label(xs, at(current.invert, lengthFt * 0.16) - wall - 18 * px, `${inches(shown.slope)} per ft`);
    }
    // The label describes what stays after the water is shut off.
    const { standing } = target.result;
    if (standing.depth > 0 && shown.settled) {
      const xp = sceneX(standing.atFt), low = at(current.invert, standing.atFt);
      out += line([[xp, low], [xp, low + Math.min(standing.depth, id)]], 'pool');
      out += label(xp, low - wall - 18 * px, `${standing.depth < 1 / 32 ? 'Under 1/16"' : inches(standing.depth)} stands here`, 'middle', 'pool');
    }
    if (out !== lastOverlay) { svg.innerHTML = out; lastOverlay = out; }
  }

  /* ---------- Animation ---------- */
  const first = target.state, firstPipe = PIPES[first.sizeIn];
  const shown = {
    lengthFt: first.lengthFt, slope: reducedMotion.matches ? first.slope : 0, bellyIn: first.bellyIn,
    id: firstPipe.id, od: firstPipe.od, film: 0, fps: 0, focus: 0, settled: false,
  };
  let lastShape = '', flowKey = '', flow = { film: 0, fps: 0 };
  let previous = performance.now();
  renderer.setAnimationLoop((now) => {
    const dt = clamp((now - previous) / 1000, 0, 0.05);
    previous = now;
    const k = reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 7);
    const { state, water, closeup } = target, pipe = PIPES[state.sizeIn];

    const key = `${state.sizeIn},${state.slope}`;
    if (key !== flowKey) {
      flowKey = key;
      const grade = Math.max(state.slope, 1 / 32);   // level pipe still creeps toward the outlet
      const film = runningDepth(DEMO_GPM, pipe.id, grade);
      flow = { film, fps: manning(film, pipe.id, grade).fps };
    }
    for (const name of ['lengthFt', 'slope', 'bellyIn']) shown[name] = approach(shown[name], state[name], k, 0.0005);
    shown.id = approach(shown.id, pipe.id, k, 0.001);
    shown.od = approach(shown.od, pipe.od, k, 0.001);
    shown.film = approach(shown.film, water ? flow.film : 0, reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 1.6), 0.004);
    shown.fps = flow.fps;
    shown.focus = approach(shown.focus, closeup ? 1 : 0, k, 0.001);
    shown.settled = ['lengthFt', 'slope', 'bellyIn'].every((name) => shown[name] === state[name]);
    orbit.yaw = approach(orbit.yaw, orbitTo.yaw, k, 0.0003);
    orbit.pitch = approach(orbit.pitch, orbitTo.pitch, k, 0.0003);

    const shapeKey = [shown.lengthFt, shown.slope, shown.bellyIn, shown.id, shown.od, shown.film].join();
    if (shapeKey !== lastShape) { shapePipe(shown); lastShape = shapeKey; }
    surface.visible = face.visible = shown.film > 0.004 || target.result.standing.depth > 0;
    moveParticles(shown, reducedMotion.matches ? 0 : dt, water);

    // Blend between the whole run and the middle of the belly.
    const halfRun = shown.lengthFt * FT / 2, halfBelly = bellyWidth(shown.lengthFt) * FT / 2;
    const middle = -shown.slope * shown.lengthFt / 2;
    const f = shown.focus;
    const px = frameCamera({
      left: lerp(-halfRun, -halfBelly, f),
      rightEnd: lerp(halfRun + 1, halfBelly, f),
      bottom: lerp(Math.min(-shown.slope * shown.lengthFt, middle - shown.bellyIn) - 1, middle - shown.bellyIn - 1, f),
      top: lerp(shown.od + 5, middle + shown.od, f),
    });
    drawDimensions(shown, px);
    renderer.render(scene, camera);
  });

  return { resetView: () => Object.assign(orbitTo, HOME) };
}
