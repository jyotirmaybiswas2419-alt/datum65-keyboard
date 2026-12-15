import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { FinishSpec } from "./keyboard-data";

export type StudioCameraPreset = "hero" | "top" | "side" | "exploded" | "usbc" | "bottom";

interface ControllerOptions {
  container: HTMLElement;
  mode: "tour" | "studio";
  onLoaded?: () => void;
  onError?: (err: unknown) => void;
}

const CAMERA_PRESETS: Record<
  StudioCameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; fov: number }
> = {
  hero: { pos: [-0.32, 0.22, 0.42], target: [0, 0.015, 0], fov: 31 },
  top: { pos: [0, 0.56, 0.075], target: [0, 0.01, 0], fov: 30 },
  side: { pos: [-0.52, 0.052, 0.03], target: [0, 0.018, 0], fov: 26 },
  exploded: { pos: [-0.54, 0.37, 0.72], target: [0, 0.132, 0], fov: 33 },
  usbc: { pos: [-0.21, 0.068, -0.225], target: [-0.136, 0.018, -0.056], fov: 28 },
  bottom: { pos: [0.19, -0.36, 0.35], target: [0, 0.005, 0], fov: 30 },
};

export class KeyboardStageController {
  private container: HTMLElement;
  private mode: "tour" | "studio";
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls | null = null;
  private pmremGenerator: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;

  private mixer: THREE.AnimationMixer | null = null;
  private action: THREE.AnimationAction | null = null;
  private clipDuration = 10.633333;

  private modelRoot: THREE.Object3D | null = null;
  private caseMaterials: THREE.MeshStandardMaterial[] = [];
  private brassMaterials: THREE.MeshStandardMaterial[] = [];
  private keycapMaterials: THREE.MeshStandardMaterial[] = [];
  private keycapMeshes = new Map<string, { obj: THREE.Object3D; restY: number; offset: number; targetOffset: number }>();
  private textureLoader = new THREE.TextureLoader();
  private atlasCache = new Map<string, THREE.Texture>();

  private shadowPlane: THREE.Mesh | null = null;
  private targetProgress = 0;
  private currentProgress = 0;
  private pointerX = 0;
  private pointerY = 0;
  private smoothPtrX = 0;
  private smoothPtrY = 0;
  private paused = false;
  private disposed = false;
  private rafId: number | null = null;
  private resizeObserver: ResizeObserver;

  private onLoaded?: () => void;
  private onError?: (err: unknown) => void;

  // Smooth camera transition target for Studio preset switching
  private camTween: {
    active: boolean;
    goalPos: THREE.Vector3;
    goalTarget: THREE.Vector3;
    goalFov: number;
  } = {
    active: false,
    goalPos: new THREE.Vector3(),
    goalTarget: new THREE.Vector3(),
    goalFov: 31,
  };

  constructor(opts: ControllerOptions) {
    this.container = opts.container;
    this.mode = opts.mode;
    this.onLoaded = opts.onLoaded;
    this.onError = opts.onError;

    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    const preset = CAMERA_PRESETS.hero;
    this.camera = new THREE.PerspectiveCamera(preset.fov, width / height, 0.01, 20);
    this.camera.position.set(...preset.pos);
    this.camera.lookAt(...preset.target);

    // Studio IBL environment matching neutral architectural photography lighting
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    this.envRT = this.pmremGenerator.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.72;

    this.setupLights();
    this.setupShadowFloor();

    if (this.mode === "studio") {
      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.enablePan = false;
      this.controls.enableZoom = true;
      this.controls.minDistance = 0.18;
      this.controls.maxDistance = 1.25;
      this.controls.target.set(...preset.target);
      this.controls.addEventListener("start", () => {
        this.camTween.active = false;
      });
    }

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.loadModel();
    this.animate();
  }

  private setupLights() {
    // Primary warm front-left overhead softbox
    const keyLight = new THREE.DirectionalLight(0xfff8ee, 2.25);
    keyLight.position.set(-0.62, 1.05, 0.56);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.1;
    keyLight.shadow.camera.far = 3.0;
    const d = 0.36;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.008;
    keyLight.shadow.radius = 4;
    this.scene.add(keyLight);

    // Cool rear chamfer rim light
    const rimLight = new THREE.DirectionalLight(0xeaf2ff, 1.45);
    rimLight.position.set(0.18, 0.42, -0.74);
    this.scene.add(rimLight);

    // Subtle warm side fill
    const fillLight = new THREE.DirectionalLight(0xf6eadc, 0.75);
    fillLight.position.set(0.75, 0.44, 0.36);
    this.scene.add(fillLight);

    // Gentle upward bounce for underside brass inspection
    const underLight = new THREE.DirectionalLight(0xfff3e2, 0.85);
    underLight.position.set(0.24, -0.68, 0.42);
    this.scene.add(underLight);
  }

  private setupShadowFloor() {
    const geo = new THREE.PlaneGeometry(3.2, 3.2);
    const mat = new THREE.ShadowMaterial({ opacity: 0.19 });
    const plane = new THREE.Mesh(geo, mat);
    plane.rotation.x = -Math.PI * 0.5;
    plane.position.y = 0.0002;
    plane.receiveShadow = true;
    this.scene.add(plane);
    this.shadowPlane = plane;
  }

  private loadModel() {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/draco/");
    dracoLoader.setDecoderConfig({ type: "wasm" });

    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      "/models/keyboard.glb",
      (gltf) => {
        if (this.disposed) {
          dracoLoader.dispose();
          return;
        }
        const root = gltf.scene;
        this.modelRoot = root;

        root.traverse((obj) => {
          if (obj.name.startsWith("Keycap_K_")) {
            this.keycapMeshes.set(obj.name, {
              obj,
              restY: obj.position.y,
              offset: 0,
              targetOffset: 0,
            });
          }

          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;

            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const m of mats) {
              if (!m) continue;
              const std = m as THREE.MeshStandardMaterial;
              if (m.name === "Mat_Case_Anodized_Graphite" && !this.caseMaterials.includes(std)) {
                std.envMapIntensity = 1.15;
                this.caseMaterials.push(std);
              } else if (m.name === "Mat_Brass_Satin" && !this.brassMaterials.includes(std)) {
                std.envMapIntensity = 1.35;
                this.brassMaterials.push(std);
              } else if (m.name === "Mat_Keycap_PBT" && !this.keycapMaterials.includes(std)) {
                if (std.map) {
                  std.map.colorSpace = THREE.SRGBColorSpace;
                  std.map.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
                  this.atlasCache.set("graphite", std.map);
                }
                this.keycapMaterials.push(std);
              } else if (m.name === "Mat_PCB_FR4" && std.map) {
                std.map.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
              }
            }
          }
        });

        this.scene.add(root);

        if (gltf.animations && gltf.animations.length > 0) {
          const clip = gltf.animations.find((a) => a.name === "Exploded_Assembly") ?? gltf.animations[0];
          this.clipDuration = clip.duration || 10.633333;
          this.mixer = new THREE.AnimationMixer(root);
          this.action = this.mixer.clipAction(clip);
          this.action.play();
          this.action.paused = true;
          this.action.time = 0;
          this.mixer.update(0);
        }

        dracoLoader.dispose();
        requestAnimationFrame(() => {
          if (!this.disposed) this.onLoaded?.();
        });
      },
      undefined,
      (err) => {
        dracoLoader.dispose();
        this.onError?.(err);
      }
    );
  }

  public setExplodeProgress(progress: number) {
    this.targetProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  public setPointer(normX: number, normY: number) {
    this.pointerX = THREE.MathUtils.clamp(normX, -1, 1);
    this.pointerY = THREE.MathUtils.clamp(normY, -1, 1);
  }

  public setPaused(paused: boolean) {
    this.paused = paused;
  }

  public pressKey(keyId: string, down: boolean) {
    const entry = this.keycapMeshes.get(`Keycap_${keyId}`);
    if (!entry) return;
    entry.targetOffset = down ? -0.0036 : 0;
  }

  public setCameraPreset(presetId: StudioCameraPreset) {
    const p = CAMERA_PRESETS[presetId];
    this.camTween.goalPos.set(...p.pos);
    this.camTween.goalTarget.set(...p.target);
    this.camTween.goalFov = p.fov;
    this.camTween.active = true;

    if (this.shadowPlane) {
      this.shadowPlane.visible = presetId !== "bottom";
    }
    this.setExplodeProgress(presetId === "exploded" ? 1 : 0);
  }

  public async applyFinish(finish: FinishSpec) {
    for (const m of this.caseMaterials) {
      m.color.set(finish.caseColorHex);
      m.roughness = finish.caseRoughness;
      m.metalness = finish.caseMetalness;
      m.needsUpdate = true;
    }
    for (const m of this.brassMaterials) {
      m.color.set(finish.brassColorHex);
      m.needsUpdate = true;
    }

    let tex = this.atlasCache.get(finish.id);
    if (!tex) {
      tex = await new Promise<THREE.Texture>((resolve, reject) => {
        this.textureLoader.load(
          finish.atlasUrl,
          (loaded) => {
            loaded.flipY = false;
            loaded.colorSpace = THREE.SRGBColorSpace;
            loaded.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
            loaded.needsUpdate = true;
            resolve(loaded);
          },
          undefined,
          reject
        );
      });
      this.atlasCache.set(finish.id, tex);
    }

    for (const m of this.keycapMaterials) {
      m.map = tex;
      m.needsUpdate = true;
    }
  }

  private updateTourCamera() {
    const p = this.currentProgress;
    const aspect = this.camera.aspect || 1.6;
    const isPortrait = aspect < 1.05;
    const pull = isPortrait ? Math.min(2.05, 1.15 / Math.max(0.45, aspect)) : 1.0;

    // Frame hero slightly low & right on desktop so left editorial copy never overlaps keys;
    // then glide cleanly to balanced centered overview as layers explode.
    const pos0 = new THREE.Vector3(-0.34 * pull, 0.27 * pull, 0.49 * pull);
    const tgt0 = new THREE.Vector3(isPortrait ? 0 : -0.055, isPortrait ? 0.095 : 0.084, 0.01);

    const posMid = new THREE.Vector3(-0.47 * pull, 0.34 * pull, 0.62 * pull);
    const tgtMid = new THREE.Vector3(isPortrait ? 0 : -0.02, 0.088, 0);

    const posEnd = new THREE.Vector3(-0.56 * pull, 0.41 * pull, 0.78 * pull);
    const tgtEnd = new THREE.Vector3(0, 0.142, 0);

    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    let fov = isPortrait ? 34 : 31;

    if (p < 0.5) {
      const k = THREE.MathUtils.smoothstep(p, 0, 0.5);
      pos.lerpVectors(pos0, posMid, k);
      tgt.lerpVectors(tgt0, tgtMid, k);
      fov = THREE.MathUtils.lerp(isPortrait ? 34 : 31, isPortrait ? 35 : 32, k);
    } else {
      const k = THREE.MathUtils.smoothstep(p, 0.5, 1.0);
      pos.lerpVectors(posMid, posEnd, k);
      tgt.lerpVectors(tgtMid, tgtEnd, k);
      fov = THREE.MathUtils.lerp(isPortrait ? 35 : 32, isPortrait ? 36 : 33.5, k);
    }

    pos.x += this.smoothPtrX * 0.032;
    pos.y += this.smoothPtrY * 0.018;

    this.camera.position.copy(pos);
    this.camera.lookAt(tgt);
    if (Math.abs(this.camera.fov - fov) > 0.02) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
  }

  private animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);
    if (this.paused) return;

    this.currentProgress += (this.targetProgress - this.currentProgress) * 0.14;
    this.smoothPtrX += (this.pointerX - this.smoothPtrX) * 0.08;
    this.smoothPtrY += (this.pointerY - this.smoothPtrY) * 0.08;

    if (this.mixer && this.action) {
      // Three.js requires setting action.time + mixer.update(0) when action.paused is true
      const t = THREE.MathUtils.clamp(this.currentProgress, 0, 0.9994) * this.clipDuration;
      this.action.time = t;
      this.mixer.update(0);
    }

    // Smooth keycap press kinematics
    for (const k of this.keycapMeshes.values()) {
      if (Math.abs(k.offset - k.targetOffset) > 0.00005) {
        k.offset += (k.targetOffset - k.offset) * 0.42;
        k.obj.position.y = k.restY + k.offset;
      }
    }

    if (this.mode === "tour") {
      this.updateTourCamera();
    } else if (this.controls) {
      if (this.camTween.active) {
        this.camera.position.lerp(this.camTween.goalPos, 0.09);
        this.controls.target.lerp(this.camTween.goalTarget, 0.09);
        if (Math.abs(this.camera.fov - this.camTween.goalFov) > 0.05) {
          this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, this.camTween.goalFov, 0.09);
          this.camera.updateProjectionMatrix();
        }
        if (
          this.camera.position.distanceTo(this.camTween.goalPos) < 0.002 &&
          this.controls.target.distanceTo(this.camTween.goalTarget) < 0.002
        ) {
          this.camTween.active = false;
        }
      }
      this.controls.update();
    }

    this.renderer.render(this.scene, this.camera);
  };

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public dispose() {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    this.controls?.dispose();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) m?.dispose();
      }
    });

    for (const tex of this.atlasCache.values()) {
      tex.dispose();
    }
    this.envRT.dispose();
    this.pmremGenerator.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
