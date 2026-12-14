import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { createShapes } from './shapes';
import { vertexShader, fragmentShader } from './shaders';

// Builds the scene inside `container` and returns a cleanup function.
export function createScene(container) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: false }); }
  catch { return () => {}; }

  const small = innerWidth < 700;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0x07061a);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(55, 1, .1, 100);
  cam.position.z = 9;

  const { shapes, seed } = createShapes(small ? 12000 : 30000);
  const geo = new THREE.BufferGeometry();
  ['position', 'b', 'c', 'd'].forEach((name, i) =>
    geo.setAttribute(name, new THREE.BufferAttribute(shapes[i], 3)));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));

  const u = {
    time: { value: 0 }, shape: { value: 0 }, burst: { value: 0 }, px: { value: 1 },
    mouse: { value: new THREE.Vector2(99, 99) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, vertexShader, fragmentShader,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const cloud = new THREE.Points(geo, mat);
  cloud.frustumCulled = false;
  scene.add(cloud);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), small ? .8 : 1.05, .6, .12);
  composer.addPass(bloom);

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(innerWidth, innerHeight);
    cam.aspect = innerWidth / innerHeight;
    cam.position.z = cam.aspect < 1 ? Math.min(9 / cam.aspect * .8, 16) : 9;
    cam.updateProjectionMatrix();
    u.px.value = renderer.getPixelRatio() * innerHeight / 800;
  };
  resize();

  const ptr = new THREE.Vector2(), aim = new THREE.Vector2(99, 99);
  const point = (e) => {
    ptr.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    const h = Math.tan(cam.fov * Math.PI / 360) * cam.position.z;
    aim.set(ptr.x * h * cam.aspect, ptr.y * h);
  };
  const down = (e) => { point(e); if (!e.target.closest('button') && !calm) u.burst.value = 1; };
  const up = (e) => { if (e.pointerType === 'touch') aim.set(99, 99); };
  const events = [['resize', resize], ['pointermove', point], ['pointerdown', down], ['pointerup', up]];
  events.forEach(([type, fn]) => addEventListener(type, fn));

  const clock = new THREE.Clock();
  let spin = 0, frame;
  const loop = () => {
    frame = requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05), speed = calm ? .15 : 1;
    u.time.value += dt * speed;
    spin += dt * .15 * speed;
    const target = Math.max(0, Math.min(3, scrollY / innerHeight));
    u.shape.value += (target - u.shape.value) * .07;
    u.burst.value *= .94;
    u.mouse.value.lerp(aim, .15);
    const wave = Math.max(0, u.shape.value - 2);
    cloud.rotation.set(wave * .15, Math.sin(spin) * .6 * (1 - wave), 0);
    cloud.position.x = cam.aspect > 1 ? 2.3 * (1 - wave) : 0;
    cloud.position.y = cam.aspect < 1 ? 1.3 * (1 - wave) : 0;
    cam.position.x += (ptr.x * .6 - cam.position.x) * .04;
    cam.position.y += (ptr.y * .4 - cam.position.y) * .04;
    cam.lookAt(0, 0, 0);
    composer.render();
  };
  loop();

  return () => {
    cancelAnimationFrame(frame);
    events.forEach(([type, fn]) => removeEventListener(type, fn));
    geo.dispose(); mat.dispose(); bloom.dispose();
    composer.renderTarget1.dispose(); composer.renderTarget2.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
