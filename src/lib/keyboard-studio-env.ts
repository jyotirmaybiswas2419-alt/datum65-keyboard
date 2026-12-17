import * as THREE from "three";

export interface StudioEnvHandle {
  pmremGenerator: THREE.PMREMGenerator;
  envRT: THREE.WebGLRenderTarget;
  dispose: () => void;
}

/**
 * Builds an offscreen architectural softbox dome with HDR emissive cards
 * and dark negative-fill panels, compiled into a PMREM cubemap for crisp
 * metallic aluminum reflections and deep crevice contrast without washout.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): StudioEnvHandle {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  const tempGeometries: THREE.BufferGeometry[] = [];
  const tempMaterials: THREE.Material[] = [];

  const addPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    lookAt: [number, number, number],
    rgb: [number, number, number]
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color().setRGB(rgb[0], rgb[1], rgb[2]);
    const mat = new THREE.MeshBasicMaterial({
      color: col,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
    tempGeometries.push(geo);
    tempMaterials.push(mat);
  };

  // Dark warm charcoal dome for rich negative fill (preserves deep metal saturation)
  const domeGeo = new THREE.SphereGeometry(12, 32, 20);
  const domeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color().setRGB(0.065, 0.06, 0.054),
    side: THREE.BackSide,
    toneMapped: false,
  });
  envScene.add(new THREE.Mesh(domeGeo, domeMat));
  tempGeometries.push(domeGeo);
  tempMaterials.push(domeMat);

  // Overhead broad warm architectural diffuser (soft keycap & top-deck highlights)
  addPanel(6.2, 3.8, [-0.8, 6.0, 1.4], [0, 0, 0], [3.6, 3.4, 3.05]);

  // Crisp cool rear rim strip (separates rear CNC bezel and rear USB-C wall)
  addPanel(9.5, 1.05, [0.2, 2.15, -5.6], [0, 0.1, 0], [5.4, 5.55, 5.9]);

  // Warm front-left key card (sculpts left aluminum chamfer and ESC cap edge)
  addPanel(3.6, 3.0, [-5.4, 2.35, 3.2], [0, 0, 0], [3.1, 2.75, 2.35]);

  // Right cool-neutral fill card (reveals dark modifier chamfers cleanly)
  addPanel(3.8, 2.6, [5.2, 2.7, 2.1], [0, 0, 0], [1.45, 1.43, 1.4]);

  // Dark negative-fill strip near lower-front so metal skirts stay crisp, not chalky
  addPanel(8.0, 2.2, [0, 0.65, 5.8], [0, 0, 0], [0.03, 0.028, 0.025]);

  // Warm stone ground bounce (illuminates 6.5° underside bevels and C360 brass bar)
  addPanel(10.0, 10.0, [0, -4.2, 0.6], [0, 0, 0], [0.95, 0.9, 0.82]);

  const envRT = pmremGenerator.fromScene(envScene, 0.03);

  for (const g of tempGeometries) g.dispose();
  for (const m of tempMaterials) m.dispose();

  return {
    pmremGenerator,
    envRT,
    dispose: () => {
      envRT.dispose();
      pmremGenerator.dispose();
    },
  };
}

export type MicroGrainKind = "bead-blast" | "brushed" | "pbt";

/**
 * Generates deterministic tileable micro-bump maps so anodized aluminum,
 * brushed brass, and double-shot PBT surfaces avoid flat CGI smoothness.
 */
export function createMicroGrainBumpMap(
  kind: MicroGrainKind,
  maxAnisotropy: number
): THREE.DataTexture {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  let seed = kind === "bead-blast" ? 1337 : kind === "brushed" ? 4242 : 7919;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  if (kind === "brushed") {
    // Horizontal brushed hairlines (smooth streak along U, sharp step across V)
    const rowBase = new Float32Array(size);
    for (let y = 0; y < size; y++) {
      rowBase[y] = (rand() - 0.5) * 44;
    }
    for (let y = 0; y < size; y++) {
      let streak = rowBase[y];
      for (let x = 0; x < size; x++) {
        streak = streak * 0.88 + (rand() - 0.5) * 30;
        const val = Math.max(0, Math.min(255, Math.round(128 + streak)));
        const idx = (y * size + x) * 4;
        data[idx] = val;
        data[idx + 1] = val;
        data[idx + 2] = val;
        data[idx + 3] = 255;
      }
    }
  } else {
    const spread = kind === "bead-blast" ? 38 : 28;
    for (let i = 0; i < size * size; i++) {
      const n = (rand() + rand() - 1) * spread;
      const val = Math.max(0, Math.min(255, Math.round(128 + n)));
      const idx = i * 4;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(
    kind === "brushed" ? 6 : kind === "pbt" ? 18 : 14,
    kind === "brushed" ? 14 : kind === "pbt" ? 18 : 14
  );
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Renders a soft multi-stage ambient contact shadow tailored to DATUM 65's
 * 326 x 117 mm rectangular billet footprint and four corner feet.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const drawRoundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fill();
    };

    // Outer ambient penumbra
    ctx.save();
    ctx.filter = "blur(26px)";
    ctx.fillStyle = "rgba(24, 19, 14, 0.24)";
    drawRoundRect(54, 44, 404, 168, 22);
    ctx.restore();

    // Tighter chassis body AO shadow
    ctx.save();
    ctx.filter = "blur(10px)";
    ctx.fillStyle = "rgba(20, 16, 12, 0.34)";
    drawRoundRect(74, 58, 364, 140, 14);
    ctx.restore();

    // Subtle dense rubber-pad corner anchor shadows
    ctx.save();
    ctx.filter = "blur(5px)";
    ctx.fillStyle = "rgba(18, 14, 10, 0.42)";
    for (const [fx, fy] of [
      [88, 66],
      [402, 66],
      [88, 178],
      [402, 178],
    ]) {
      drawRoundRect(fx, fy, 22, 12, 6);
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
