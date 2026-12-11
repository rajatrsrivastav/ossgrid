// Studio render for the homepage. The struck face, reeded core and backing
// start apart so the camera can see their edges, then seat into a single coin.
import { THREE, W, H, gradientSky, environment, radialTexture } from "./kit.js";

function engravedFace() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const pen = canvas.getContext("2d");
  pen.translate(size / 2, size / 2);
  pen.fillStyle = "#a67742";
  pen.fillRect(-512, -512, size, size);
  // Concentric lathe marks and a continuous engine-turned border.
  for (let r = 5; r < 512; r += 3) {
    pen.strokeStyle = r % 2 ? "#ac804d" : "#987044";
    pen.beginPath();
    pen.arc(0, 0, r, 0, Math.PI * 2);
    pen.stroke();
  }
  for (let band = 0; band < 12; band++) {
    pen.beginPath();
    for (let j = 0; j <= 2400; j++) {
      const angle = j * Math.PI / 1200;
      const radius = 408 + 19 * Math.cos(32 * angle + band * Math.PI / 6);
      const x = radius * Math.cos(angle), y = radius * Math.sin(angle);
      if (j === 0) pen.moveTo(x, y);
      else pen.lineTo(x, y);
    }
    pen.lineWidth = 1.35;
    pen.strokeStyle = "#67472b";
    pen.stroke();
  }
  for (let i = 0; i < 120; i++) {
    pen.save();
    pen.rotate(i * Math.PI / 60);
    pen.fillStyle = i % 5 ? "#87623a" : "#53371f";
    pen.fillRect(-1.4, 455, 2.8, i % 5 ? 9 : 16);
    pen.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function bitcoinRelief(material) {
  // Raised double-bar B with two open counters and a bevel that catches the key light.
  const shape = new THREE.Shape();
  shape.moveTo(-0.94, 1.27);
  shape.lineTo(0.07, 1.27);
  shape.bezierCurveTo(1.18, 1.27, 1.22, 0.37, 0.71, 0.12);
  shape.bezierCurveTo(1.48, -0.14, 1.31, -1.25, 0.2, -1.25);
  shape.lineTo(-0.94, -1.25);
  shape.lineTo(-0.88, -0.95);
  shape.lineTo(-0.64, -0.91);
  shape.lineTo(-0.64, 0.92);
  shape.lineTo(-0.94, 0.98);
  shape.closePath();
  for (const [top, bottom, bulge] of [[0.91, 0.23, 0.65], [-0.12, -0.9, 0.83]]) {
    const hole = new THREE.Path();
    hole.moveTo(-0.17, top);
    hole.lineTo(-0.17, bottom);
    hole.bezierCurveTo(bulge, bottom - 0.04, bulge, top + 0.04, -0.17, top);
    shape.holes.push(hole);
  }
  const group = new THREE.Group();
  const geometry = new THREE.ExtrudeGeometry(shape, {depth: 0.12, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 4, curveSegments: 36});
  group.add(new THREE.Mesh(geometry, material));
  for (const x of [-0.32, 0.02]) {
    for (const y of [-1.36, 1.38]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.12), material);
      bar.position.set(x, y, 0.055);
      group.add(bar);
    }
  }
  group.rotation.z = -0.19;
  return group;
}

export function bitcoinScene(renderer, scene, light) {
  scene.background = gradientSky(light
    ? [[0,"#f7f3eb"], [0.65,"#e6dfd3"], [1,"#f3efe7"]]
    : [[0,"#090c0e"], [0.65,"#1c1c1b"], [1,"#090a0b"]]);
  environment(renderer, scene, light ? 0.68 : 0.58);
  const brass = new THREE.MeshStandardMaterial({color: 0xd8a768, metalness: 0.92, roughness: 0.29});
  const coreMetal = new THREE.MeshStandardMaterial({color: 0x5a4737, metalness: 0.9, roughness: 0.36});
  const reliefMetal = new THREE.MeshPhysicalMaterial({color: 0xf1ce8d, metalness: 0.88, roughness: 0.23, clearcoat: 0.22});
  function disk(radius, depth, material) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 192), material);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  }
  function rim(radius, tube, material) {
    return new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 12, 192), material);
  }
  const coin = new THREE.Group();
  const front = new THREE.Group(), back = new THREE.Group();
  coin.add(front, back, disk(2.54, 0.31, coreMetal));
  scene.add(coin);
  const reeds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.034, 0.075, 0.29), brass, 176);
  const reed = new THREE.Object3D();
  for (let i = 0; i < reeds.count; i++) {
    const angle = i * Math.PI * 2 / reeds.count;
    reed.rotation.z = angle;
    reed.position.set(-2.54 * Math.sin(angle), 2.54 * Math.cos(angle), 0);
    reed.updateMatrix();
    reeds.setMatrixAt(i, reed.matrix);
  }
  coin.add(reeds);
  const texture = engravedFace();
  const face = new THREE.MeshStandardMaterial({map: texture, bumpMap: texture, bumpScale: 0.038, metalness: 0.8, roughness: 0.34});
  front.add(disk(2.59, 0.1, [brass, face, coreMetal]));
  back.add(disk(2.59, 0.11, brass));
  for (const radius of [1.91, 2.25, 2.5]) {
    const lip = rim(radius, radius > 2.4 ? 0.045 : 0.014, reliefMetal);
    lip.position.z = 0.059;
    front.add(lip);
  }
  const emblem = bitcoinRelief(reliefMetal);
  front.add(emblem);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), new THREE.MeshBasicMaterial({
    map: radialTexture("rgba(0,0,0,.65)", "rgba(0,0,0,.19)"), transparent: true, depthWrite: false
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -2.8;
  scene.add(shadow);
  scene.add(new THREE.HemisphereLight(0xffe6bd, 0x3b4653, 0.7));
  const key = new THREE.DirectionalLight(0xffe1ae, 2.4);
  const edge = new THREE.DirectionalLight(0xb8dcff, 2.1);
  edge.position.set(3, 5, -2);
  scene.add(key, edge);
  const camera = new THREE.PerspectiveCamera(29, W / H, 0.1, 100);
  function update(t) {
    const assembly = THREE.MathUtils.smoothstep(t, 0.17, 0.84);
    const gap = 1 - assembly;
    front.position.z = 0.21 + gap * 1.28;
    back.position.z = -0.21 - gap * 1.18;
    emblem.position.z = 0.083 + gap * 0.38;
    coin.rotation.set(0.15 - 0.23*t, -1.08 + 1.6*assembly, -0.13 + 0.15*t);
    key.position.set(-5 + 7*t, 4.5, 5.5);
    camera.position.set(0.5 - t, 1.05, 13.4 - 1.8*t);
    camera.lookAt(0, -0.12, 0);
    return {stage: ["applications", "challenge", "proposal", "selected"][Math.min(3, Math.floor(t * 4))]};
  }
  return {camera, update};
}
