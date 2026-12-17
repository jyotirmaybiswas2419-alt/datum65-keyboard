import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EXPLODED_LAYERS, FINISHES, type FinishSpec } from "./keyboard-data";
import {
  createContactShadowTexture,
  createMicroGrainBumpMap,
  createStudioEnvironment,
  type StudioEnvHandle,
} from "./keyboard-studio-env";

export type StudioCameraPreset = "hero" | "top" | "side" | "exploded" | "usbc" | "bottom";

export interface LayerAnchorPoint {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

interface ControllerOptions {
  container: HTMLElement;
  mode: "tour" | "studio";
  initialFinish?: FinishSpec;
  onLoaded?: () => void;
  onError?: (err: unknown) => void;
  onLayerAnchorsUpdate?: (anchors: LayerAnchorPoint[]) => void;
}

const CAMERA_PRESETS: Record<
  StudioCameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; fov: number }
> = {
  hero: { pos: [-0.30, 0.21, 0.40], target: [0, 0.015, 0], fov: 30 },
  top: { pos: [0, 0.54, 0.07], target: [0, 0.01, 0], fov: 30 },
  side: { pos: [-0.50, 0.052, 0.03], target: [0, 0.018, 0], fov: 26 },
  exploded: { pos: [-0.54, 0.37, 0.72], target: [0, 0.132, 0], fov: 33 },
  usbc: { pos: [-0.21, 0.068, -0.225], target: [-0.136, 0.018, -0.056], fov: 28 },
  bottom: { pos: [0.19, -0.36, 0.35], target: [0, 0.005, 0], fov: 30 },
};

interface FinishTransitionState {
  active: boolean;
  elapsed: number;
  duration: number;
  fromCaseColor: THREE.Color;
  toCaseColor: THREE.Color;
  fromBrassColor: THREE.Color;
  toBrassColor: THREE.Color;
  fromRoughness: number;
  toRoughness: number;
  fromMetalness: number;
  toMetalness: number;
  crossfadingAtlas: boolean;
  nextAtlas: THREE.Texture | null;
}

export class KeyboardStageController {
  private container: HTMLElement;
  private mode: "tour" | "studio";
  private initialFinish?: FinishSpec;
  private reducedMotion: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls | null = null;
  private studioEnv: StudioEnvHandle;

  private mixer: THREE.AnimationMixer | null = null;
  private action: THREE.AnimationAction | null = null;
  private clipDuration = 10.633333;

  private modelRoot: THREE.Object3D | null = null;
  private modelLoaded = false;
  private layerRoots = new Map<string, THREE.Object3D>();
  private layerRootNames = new Set(EXPLODED_LAYERS.map((l) => l.rootName));
  private caseMaterials: THREE.MeshStandardMaterial[] = [];
  private brassMaterials: THREE.MeshStandardMaterial[] = [];
  private keycapMaterials: THREE.MeshStandardMaterial[] = [];
  private occludedHeroRoots: THREE.Object3D[] = [];
  private lastMixedProgress = -1;
  private transmissiveMaterials: { mat: THREE.MeshPhysicalMaterial; baseTransmission: number }[] = [];
  private proceduralTextures: THREE.Texture[] = [];
  private keycapMeshes = new Map<
    string,
    { obj: THREE.Object3D; restY: number; offset: number; targetOffset: number }
  >();

  private keycapCrossfadeUniforms = {
    uPrevMap: { value: null as THREE.Texture | null },
    uFinishMix: { value: 1.0 },
  };

  private textureLoader = new THREE.TextureLoader();
  private atlasCache = new Map<string, THREE.Texture>();
  private finishSeq = 0;

  private currentCaseColor = new THREE.Color("#2f4a3d");
  private currentBrassColor = new THREE.Color("#d4af68");
  private currentCaseRoughness = 0.34;
  private currentCaseMetalness = 0.85;

  private finishTween: FinishTransitionState = {
    active: false,
    elapsed: 0,
    duration: 0.36,
    fromCaseColor: new THREE.Color("#2f4a3d"),
    toCaseColor: new THREE.Color("#2f4a3d"),
    fromBrassColor: new THREE.Color("#d4af68"),
    toBrassColor: new THREE.Color("#d4af68"),
    fromRoughness: 0.34,
    toRoughness: 0.34,
    fromMetalness: 0.85,
    toMetalness: 0.85,
    crossfadingAtlas: false,
    nextAtlas: null,
  };

  private shadowPlane: THREE.Mesh | null = null;
  private shadowMaterial: THREE.ShadowMaterial | null = null;
  private contactShadowPlane: THREE.Mesh | null = null;
  private contactShadowMaterial: THREE.MeshBasicMaterial | null = null;
  private restMinY = -0.008;

  private targetProgress = 0;
  private currentProgress = 0;
  private introProgress = 0;
  private pointerX = 0;
  private pointerY = 0;
  private smoothPtrX = 0;
  private smoothPtrY = 0;
  private viewW = 1;
  private viewH = 1;
  private paused = false;
  private disposed = false;
  private rafId: number | null = null;
  private lastFrameTs = 0;
  private currentPresetId: StudioCameraPreset = "hero";
  private resizeObserver: ResizeObserver;

  private projVec = new THREE.Vector3();
  private tmpColor = new THREE.Color();
  private anchorResults: LayerAnchorPoint[] = EXPLODED_LAYERS.map((l) => ({
    id: l.id,
    x: 0,
    y: 0,
    visible: false,
  }));

  private onLoaded?: () => void;
  private onError?: (err: unknown) => void;
  private onLayerAnchorsUpdate?: (anchors: LayerAnchorPoint[]) => void;

  private camTween = {
    active: false,
    goalPos: new THREE.Vector3(),
    goalTarget: new THREE.Vector3(),
    goalFov: 30,
  };

  constructor(opts: ControllerOptions) {
    this.container = opts.container;
    this.mode = opts.mode;
    this.initialFinish = opts.initialFinish;
    this.onLoaded = opts.onLoaded;
    this.onError = opts.onError;
    this.onLayerAnchorsUpdate = opts.onLayerAnchorsUpdate;
    this.reducedMotion =
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);

    if (this.initialFinish) {
      this.currentCaseColor.set(this.initialFinish.caseColorHex);
      this.currentBrassColor.set(this.initialFinish.brassColorHex);
      this.currentCaseRoughness = this.initialFinish.caseRoughness;
      this.currentCaseMetalness = this.initialFinish.caseMetalness;
    }

    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.viewW = width;
    this.viewH = height;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    const preset = CAMERA_PRESETS.hero;
    this.camera = new THREE.PerspectiveCamera(preset.fov, width / height, 0.01, 20);
    this.camera.position.set(...preset.pos);
    this.camera.lookAt(...preset.target);

    this.studioEnv = createStudioEnvironment(this.renderer);
    this.scene.environment = this.studioEnv.envRT.texture;
    this.scene.environmentIntensity = 0.88;

    this.setupLights(width);
    this.setupShadowFloor();

    if (this.mode === "studio") {
      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.enablePan = false;
      this.controls.enableZoom = false;
      this.controls.minDistance = 0.22;
      this.controls.maxDistance = 1.6;
      const framed = this.computeStudioPresetPose("hero");
      this.camera.position.copy(framed.pos);
      this.camera.fov = framed.fov;
      this.camera.updateProjectionMatrix();
      this.controls.target.copy(framed.target);
      this.controls.update();
      this.controls.addEventListener("start", () => {
        this.camTween.active = false;
      });
    }

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.loadModel();
    this.startLoop();
  }

  private setupLights(width: number) {
    // Soft multi-source architectural product studio rig
    const keyLight = new THREE.DirectionalLight(0xfff6ea, 2.15);
    keyLight.position.set(-0.56, 0.98, 0.52);
    keyLight.castShadow = true;
    const shadowRes = width < 900 ? 768 : 1024;
    keyLight.shadow.mapSize.set(shadowRes, shadowRes);
    keyLight.shadow.camera.near = 0.1;
    keyLight.shadow.camera.far = 2.6;
    const d = 0.28;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.00025;
    keyLight.shadow.normalBias = 0.006;
    keyLight.shadow.radius = 3.5;
    this.scene.add(keyLight);

    // Cool rear architectural chamfer rim light
    const rimLight = new THREE.DirectionalLight(0xe8f0ff, 1.55);
    rimLight.position.set(0.14, 0.36, -0.72);
    this.scene.add(rimLight);

    // Warm right fill preserving bezel readability without flattening shadow depth
    const fillLight = new THREE.DirectionalLight(0xf5ebe0, 0.68);
    fillLight.position.set(0.74, 0.42, 0.34);
    this.scene.add(fillLight);

    // Underside warm bounce for exploded layers & C360 brass weight
    const underLight = new THREE.DirectionalLight(0xfff1dc, 0.82);
    underLight.position.set(0.24, -0.66, 0.44);
    this.scene.add(underLight);

    // Subtle stone-ground bounce hemisphere for keycap skirt crevices
    const hemi = new THREE.HemisphereLight(0xf2ece2, 0x2a231c, 0.22);
    this.scene.add(hemi);
  }

  private setupShadowFloor() {
    const floorGeo = new THREE.PlaneGeometry(3.2, 3.2);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.22, transparent: true });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI * 0.5;
    floorMesh.position.y = this.restMinY;
    floorMesh.receiveShadow = true;
    this.scene.add(floorMesh);
    this.shadowPlane = floorMesh;
    this.shadowMaterial = floorMat;

    const contactTex = createContactShadowTexture();
    this.proceduralTextures.push(contactTex);
    const contactGeo = new THREE.PlaneGeometry(0.415, 0.168);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    const contactMesh = new THREE.Mesh(contactGeo, contactMat);
    contactMesh.rotation.x = -Math.PI * 0.5;
    contactMesh.position.y = this.restMinY + 0.0003;
    this.scene.add(contactMesh);
    this.contactShadowPlane = contactMesh;
    this.contactShadowMaterial = contactMat;
  }

  private patchKeycapCrossfadeShader(mat: THREE.MeshStandardMaterial) {
    mat.customProgramCacheKey = () => "datum-keycap-crossfade-v1";
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uPrevMap = this.keycapCrossfadeUniforms.uPrevMap;
      shader.uniforms.uFinishMix = this.keycapCrossfadeUniforms.uFinishMix;

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <map_pars_fragment>",
          `#include <map_pars_fragment>
           uniform sampler2D uPrevMap;
           uniform float uFinishMix;`
        )
        .replace(
          "#include <map_fragment>",
          `#ifdef USE_MAP
             vec4 prevTexel = texture2D( uPrevMap, vMapUv );
             vec4 nextTexel = texture2D( map, vMapUv );
             vec4 sampledDiffuseColor = mix( prevTexel, nextTexel, clamp( uFinishMix, 0.0, 1.0 ) );
             diffuseColor *= sampledDiffuseColor;
           #endif`
        );
    };
  }

  private enhanceModelMaterials(root: THREE.Object3D) {
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const beadBlastBump = createMicroGrainBumpMap("bead-blast", maxAniso);
    const brushedBump = createMicroGrainBumpMap("brushed", maxAniso);
    const pbtBump = createMicroGrainBumpMap("pbt", maxAniso);
    this.proceduralTextures.push(beadBlastBump, brushedBump, pbtBump);

    const upgradedMap = new Map<THREE.Material, THREE.Material>();
    const enclosedAtRest = new Set([
      "L04_SwitchPlate_Root",
      "L05_Dampening_Root",
      "L06_Stabilizers_Root",
      "L06_PCB_Root",
      "L07_CaseFoam_Root",
    ]);

    root.traverse((obj) => {
      if (this.layerRootNames.has(obj.name)) {
        this.layerRoots.set(obj.name, obj);
      }
      if (enclosedAtRest.has(obj.name)) {
        this.occludedHeroRoots.push(obj);
        if (this.mode === "tour") obj.visible = false;
      }

      if (obj.name.startsWith("Keycap_K_")) {
        this.keycapMeshes.set(obj.name, {
          obj,
          restY: obj.position.y,
          offset: 0,
          targetOffset: 0,
        });
      }

      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const isMicroInternal =
        mesh.name.includes("Spring") ||
        mesh.name.includes("Contact") ||
        mesh.name.includes("SMD") ||
        mesh.name.includes("IC_");
      mesh.castShadow = !isMicroInternal;
      mesh.receiveShadow = !isMicroInternal;

      const upgradeOne = (orig: THREE.Material): THREE.Material => {
        const cached = upgradedMap.get(orig);
        if (cached) return cached;

        const std = orig as THREE.MeshStandardMaterial;

        if (orig.name === "Mat_Case_Anodized_Graphite") {
          std.roughness = this.currentCaseRoughness;
          std.metalness = this.currentCaseMetalness;
          std.bumpMap = beadBlastBump;
          std.bumpScale = 0.00018;
          std.envMapIntensity = 1.48;
          std.needsUpdate = true;
          upgradedMap.set(orig, std);
          this.caseMaterials.push(std);
          return std;
        }

        if (orig.name === "Mat_Keycap_PBT") {
          if (std.map) {
            std.map.colorSpace = THREE.SRGBColorSpace;
            std.map.anisotropy = maxAniso;
            this.atlasCache.set("_glb_default", std.map);
            this.keycapCrossfadeUniforms.uPrevMap.value = std.map;
          }
          std.roughness = 0.58;
          std.metalness = 0.0;
          std.bumpMap = pbtBump;
          std.bumpScale = 0.00018;
          std.envMapIntensity = 0.85;
          this.patchKeycapCrossfadeShader(std);
          std.needsUpdate = true;
          upgradedMap.set(orig, std);
          this.keycapMaterials.push(std);
          return std;
        }

        if (orig.name === "Mat_Brass_Satin") {
          std.bumpMap = brushedBump;
          std.bumpScale = 0.00022;
          std.metalness = 0.96;
          std.roughness = 0.22;
          std.envMapIntensity = 1.65;
          if ("anisotropy" in std) {
            (std as THREE.MeshPhysicalMaterial).anisotropy = 0.72;
          }
          this.brassMaterials.push(std);
          upgradedMap.set(orig, std);
          return std;
        }

        if (orig.name === "Mat_PCB_FR4" && std.map) {
          std.map.anisotropy = maxAniso;
          std.envMapIntensity = 1.1;
        }

        const physCandidate = orig as THREE.MeshPhysicalMaterial;
        if (physCandidate.isMeshPhysicalMaterial && physCandidate.transmission > 0) {
          this.transmissiveMaterials.push({
            mat: physCandidate,
            baseTransmission: physCandidate.transmission,
          });
          if (this.mode === "tour") {
            physCandidate.transmission = 0;
          }
        }

        upgradedMap.set(orig, orig);
        return orig;
      };

      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map(upgradeOne);
      } else if (mesh.material) {
        mesh.material = upgradeOne(mesh.material);
      }
    });
  }

  private loadModel() {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/draco/");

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

        this.enhanceModelMaterials(root);
        this.scene.add(root);

        if (gltf.animations && gltf.animations.length > 0) {
          const clip =
            gltf.animations.find((a) => a.name === "Exploded_Assembly") ?? gltf.animations[0];
          this.clipDuration = clip.duration || 10.633333;
          this.mixer = new THREE.AnimationMixer(root);
          this.action = this.mixer.clipAction(clip);
          this.action.play();
          this.action.paused = true;
          this.action.time = 0;
          this.mixer.update(0);
        }

        root.updateMatrixWorld(true);
        const restBox = new THREE.Box3().setFromObject(root);
        this.restMinY = Number.isFinite(restBox.min.y) ? restBox.min.y : -0.008;
        if (this.shadowPlane) this.shadowPlane.position.y = this.restMinY;
        if (this.contactShadowPlane) {
          this.contactShadowPlane.position.set(
            (restBox.min.x + restBox.max.x) * 0.5,
            this.restMinY + 0.0003,
            (restBox.min.z + restBox.max.z) * 0.5
          );
        }

        if (this.reducedMotion) {
          this.introProgress = 1;
        }

        if (this.mode === "tour") {
          this.applyHeroEntranceAndParallax();
          this.updateTourCamera();
          this.emitLayerAnchors();
        }

        dracoLoader.dispose();

        const finalizeLoad = async () => {
          if (this.initialFinish && !this.disposed) {
            try {
              await this.applyFinish(this.initialFinish);
            } catch {
              // Keep embedded material fallback if atlas fetch fails
            }
          }
          if (this.disposed) return;
          this.modelLoaded = true;
          this.preloadOtherAtlases();
          requestAnimationFrame(() => {
            if (!this.disposed) this.onLoaded?.();
          });
        };
        void finalizeLoad();
      },
      undefined,
      (err) => {
        dracoLoader.dispose();
        this.onError?.(err);
      }
    );
  }

  private preloadOtherAtlases() {
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const loadNext = (idx: number) => {
      if (this.disposed || idx >= FINISHES.length) return;
      const spec = FINISHES[idx];
      if (this.atlasCache.has(spec.id)) {
        loadNext(idx + 1);
        return;
      }
      this.textureLoader.load(
        spec.atlasUrl,
        (tex) => {
          if (this.disposed) {
            tex.dispose();
            return;
          }
          tex.flipY = false;
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAniso;
          tex.needsUpdate = true;
          this.atlasCache.set(spec.id, tex);
          setTimeout(() => loadNext(idx + 1), 60);
        },
        undefined,
        () => setTimeout(() => loadNext(idx + 1), 60)
      );
    };
    setTimeout(() => loadNext(0), 500);
  }

  public setExplodeProgress(progress: number) {
    this.targetProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  public setPointer(normX: number, normY: number) {
    this.pointerX = THREE.MathUtils.clamp(normX, -1, 1);
    this.pointerY = THREE.MathUtils.clamp(normY, -1, 1);
  }

  public setPaused(paused: boolean) {
    if (this.paused === paused || this.disposed) return;
    this.paused = paused;
    if (paused) {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    } else {
      this.lastFrameTs = 0;
      this.startLoop();
    }
  }

  public setOrbitEnabled(enabled: boolean) {
    if (!this.controls) return;
    this.controls.enabled = enabled;
    this.renderer.domElement.style.touchAction = enabled ? "none" : "pan-y";
  }

  public pressKey(keyId: string, down: boolean) {
    const entry = this.keycapMeshes.get(`Keycap_${keyId}`);
    if (!entry) return;
    entry.targetOffset = down ? -0.0036 : 0;
  }

  private computeStudioPresetPose(presetId: StudioCameraPreset) {
    const p = CAMERA_PRESETS[presetId];
    const basePos = new THREE.Vector3(...p.pos);
    const target = new THREE.Vector3(...p.target);
    const aspect = this.camera.aspect || 1.5;

    if (aspect >= 1.1) {
      return { pos: basePos, target, fov: p.fov };
    }

    const rawPull = 1.44 / Math.max(0.45, aspect);
    const cap = presetId === "exploded" ? 1.48 : presetId === "usbc" ? 1.4 : 2.15;
    const pull = Math.max(1.0, Math.min(cap, rawPull));
    const offset = basePos.clone().sub(target).multiplyScalar(pull);
    return {
      pos: target.clone().add(offset),
      target,
      fov: p.fov,
    };
  }

  public setCameraPreset(presetId: StudioCameraPreset) {
    this.currentPresetId = presetId;
    const framed = this.computeStudioPresetPose(presetId);
    this.camTween.goalPos.copy(framed.pos);
    this.camTween.goalTarget.copy(framed.target);
    this.camTween.goalFov = framed.fov;
    this.camTween.active = true;

    const showShadow = presetId !== "bottom";
    if (this.shadowPlane) this.shadowPlane.visible = showShadow;
    if (this.contactShadowPlane) this.contactShadowPlane.visible = showShadow;
    this.setExplodeProgress(presetId === "exploded" ? 1 : 0);
  }

  public zoomStudio(scale: number) {
    if (!this.controls || this.mode !== "studio") return;
    const basePos = this.camTween.active ? this.camTween.goalPos : this.camera.position;
    const target = this.camTween.active ? this.camTween.goalTarget : this.controls.target;
    const offset = basePos.clone().sub(target);
    const nextDist = THREE.MathUtils.clamp(offset.length() * scale, 0.24, 1.45);
    offset.normalize().multiplyScalar(nextDist);
    this.camTween.goalPos.copy(target).add(offset);
    this.camTween.goalTarget.copy(target);
    this.camTween.goalFov = this.camera.fov;
    this.camTween.active = true;
  }

  private setMaterialsImmediate(finish: FinishSpec, tex: THREE.Texture) {
    this.currentCaseColor.set(finish.caseColorHex);
    this.currentBrassColor.set(finish.brassColorHex);
    this.currentCaseRoughness = finish.caseRoughness;
    this.currentCaseMetalness = finish.caseMetalness;

    for (const m of this.caseMaterials) {
      m.color.copy(this.currentCaseColor);
      m.roughness = this.currentCaseRoughness;
      m.metalness = this.currentCaseMetalness;
      m.needsUpdate = true;
    }
    for (const m of this.brassMaterials) {
      m.color.copy(this.currentBrassColor);
      m.needsUpdate = true;
    }
    this.keycapCrossfadeUniforms.uPrevMap.value = tex;
    this.keycapCrossfadeUniforms.uFinishMix.value = 1.0;
    for (const m of this.keycapMaterials) {
      m.map = tex;
      m.needsUpdate = true;
    }
    this.finishTween.active = false;
  }

  public async applyFinish(finish: FinishSpec) {
    const reqId = ++this.finishSeq;
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    let tex = this.atlasCache.get(finish.id);
    if (!tex) {
      tex = await new Promise<THREE.Texture>((resolve, reject) => {
        this.textureLoader.load(
          finish.atlasUrl,
          (loaded) => {
            loaded.flipY = false;
            loaded.colorSpace = THREE.SRGBColorSpace;
            loaded.anisotropy = maxAniso;
            loaded.needsUpdate = true;
            resolve(loaded);
          },
          undefined,
          reject
        );
      });
      if (this.disposed) {
        tex.dispose();
        return;
      }
      this.atlasCache.set(finish.id, tex);
    }

    if (this.disposed || reqId !== this.finishSeq) return;

    if (!this.modelLoaded || this.reducedMotion) {
      this.setMaterialsImmediate(finish, tex);
      return;
    }

    // Smooth interpolated transition for anodized aluminum, brass weight, and GPU keycap crossfade
    const ft = this.finishTween;
    ft.fromCaseColor.copy(this.currentCaseColor);
    ft.toCaseColor.set(finish.caseColorHex);
    ft.fromBrassColor.copy(this.currentBrassColor);
    ft.toBrassColor.set(finish.brassColorHex);
    ft.fromRoughness = this.currentCaseRoughness;
    ft.toRoughness = finish.caseRoughness;
    ft.fromMetalness = this.currentCaseMetalness;
    ft.toMetalness = finish.caseMetalness;

    const currentKeycapMap = this.keycapMaterials[0]?.map ?? tex;
    if (currentKeycapMap !== tex) {
      this.keycapCrossfadeUniforms.uPrevMap.value = currentKeycapMap;
      this.keycapCrossfadeUniforms.uFinishMix.value = 0.0;
      for (const m of this.keycapMaterials) {
        m.map = tex;
        m.needsUpdate = true;
      }
      ft.crossfadingAtlas = true;
      ft.nextAtlas = tex;
    } else {
      this.keycapCrossfadeUniforms.uFinishMix.value = 1.0;
      ft.crossfadingAtlas = false;
      ft.nextAtlas = null;
    }

    ft.elapsed = 0;
    ft.active = true;
  }

  private updateFinishTransition(dtSec: number) {
    const ft = this.finishTween;
    if (!ft.active) return;

    ft.elapsed += dtSec;
    const rawT = THREE.MathUtils.clamp(ft.elapsed / ft.duration, 0, 1);
    const ease = 1 - Math.pow(1 - rawT, 3);

    this.currentCaseColor.copy(ft.fromCaseColor).lerp(ft.toCaseColor, ease);
    this.currentBrassColor.copy(ft.fromBrassColor).lerp(ft.toBrassColor, ease);
    this.currentCaseRoughness = THREE.MathUtils.lerp(ft.fromRoughness, ft.toRoughness, ease);
    this.currentCaseMetalness = THREE.MathUtils.lerp(ft.fromMetalness, ft.toMetalness, ease);

    for (const m of this.caseMaterials) {
      m.color.copy(this.currentCaseColor);
      m.roughness = this.currentCaseRoughness;
      m.metalness = this.currentCaseMetalness;
    }
    for (const m of this.brassMaterials) {
      m.color.copy(this.currentBrassColor);
    }

    if (ft.crossfadingAtlas) {
      this.keycapCrossfadeUniforms.uFinishMix.value = ease;
    }

    if (rawT >= 1) {
      ft.active = false;
      if (ft.nextAtlas) {
        this.keycapCrossfadeUniforms.uPrevMap.value = ft.nextAtlas;
      }
      this.keycapCrossfadeUniforms.uFinishMix.value = 1.0;
      ft.crossfadingAtlas = false;
      ft.nextAtlas = null;
    }
  }

  private applyHeroEntranceAndParallax() {
    if (!this.modelRoot) return;
    const heroWeight = 1 - THREE.MathUtils.smoothstep(this.currentProgress, 0, 0.12);
    const introEase = 1 - Math.pow(1 - this.introProgress, 3);
    const introRem = 1 - introEase;

    const parallaxX = this.reducedMotion ? 0 : this.smoothPtrX * 0.024 * heroWeight;
    const parallaxY = this.reducedMotion ? 0 : this.smoothPtrY * 0.014 * heroWeight;

    // Cinematic settle from gentle lift + angle down onto resting surface
    this.modelRoot.position.y = introRem * 0.014;
    this.modelRoot.rotation.set(
      parallaxY + introRem * 0.028,
      parallaxX - introRem * 0.045,
      0
    );

    // Sync contact AO & cast shadow opacity cleanly with landing & explosion lift
    const explodeFade = 1 - THREE.MathUtils.smoothstep(this.currentProgress, 0, 0.08);
    if (this.contactShadowMaterial) {
      this.contactShadowMaterial.opacity = 0.88 * introEase * explodeFade;
    }
    if (this.shadowMaterial) {
      this.shadowMaterial.opacity = 0.22 * (0.25 + 0.75 * introEase) * explodeFade;
    }
  }

  private updateTourCamera() {
    const p = this.currentProgress;
    const aspect = this.camera.aspect || 1.6;
    const isPortrait = aspect < 1.05;
    const useSideLayout = this.viewW >= 1024 && !isPortrait;
    const pull = isPortrait ? Math.min(2.48, 1.12 / Math.max(0.38, aspect)) : 1.0;

    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    let fov = isPortrait ? 33 : 30;

    if (useSideLayout) {
      const heroPull = aspect < 1.58 ? Math.min(1.28, 1.58 / aspect) : 1.0;
      const desktopPull = aspect < 1.5 ? Math.min(1.26, 1.5 / aspect) : 1.0;
      const shift = THREE.MathUtils.clamp((aspect - 0.95) / 0.65, 0.76, 1.0);
      const heroY =
        aspect < 1.52
          ? THREE.MathUtils.lerp(0.054, 0.028, THREE.MathUtils.clamp((aspect - 1.3) / 0.22, 0, 1))
          : 0.028;

      // Center-right prominent hero pose (+25% perceived scale) balanced against upper-left headline
      const pos0 = new THREE.Vector3(
        -0.285 * heroPull,
        0.222 * heroPull,
        0.398 * heroPull
      );
      const tgt0 = new THREE.Vector3(-0.062 * shift, heroY, -0.022 * shift);

      const posEarly = new THREE.Vector3(
        -0.43 * desktopPull,
        0.31 * desktopPull,
        0.58 * desktopPull
      );
      const tgtEarly = new THREE.Vector3(0.105 * shift, 0.072, 0.06 * shift);

      const posMid = new THREE.Vector3(
        -0.51 * desktopPull,
        0.36 * desktopPull,
        0.68 * desktopPull
      );
      const tgtMid = new THREE.Vector3(0.112 * shift, 0.098, 0.064 * shift);

      const posEnd = new THREE.Vector3(
        -0.61 * desktopPull,
        0.45 * desktopPull,
        0.85 * desktopPull
      );
      const tgtEnd = new THREE.Vector3(0.122 * shift, 0.145, 0.07 * shift);

      if (p < 0.14) {
        const k = THREE.MathUtils.smoothstep(p, 0, 0.14);
        pos.lerpVectors(pos0, posEarly, k);
        tgt.lerpVectors(tgt0, tgtEarly, k);
        fov = THREE.MathUtils.lerp(30, 31.5, k);
      } else if (p < 0.52) {
        const k = THREE.MathUtils.smoothstep(p, 0.14, 0.52);
        pos.lerpVectors(posEarly, posMid, k);
        tgt.lerpVectors(tgtEarly, tgtMid, k);
        fov = THREE.MathUtils.lerp(31.5, 32.5, k);
      } else {
        const k = THREE.MathUtils.smoothstep(p, 0.52, 1.0);
        pos.lerpVectors(posMid, posEnd, k);
        tgt.lerpVectors(tgtMid, tgtEnd, k);
        fov = THREE.MathUtils.lerp(32.5, 33.5, k);
      }
    } else {
      const compactPull = isPortrait ? pull : 1.08;
      const pos0 = new THREE.Vector3(-0.31 * compactPull, 0.24 * compactPull, 0.43 * compactPull);
      const tgt0 = new THREE.Vector3(isPortrait ? 0 : -0.045, isPortrait ? 0.11 : 0.048, 0.01);

      const midPull = isPortrait ? Math.max(compactPull * 0.84, 1.32) : compactPull * 1.12;
      const posMid = new THREE.Vector3(-0.47 * midPull, 0.34 * midPull, 0.62 * midPull);
      const tgtMid = new THREE.Vector3(0, isPortrait ? -0.02 : 0.052, 0);

      const endPull = isPortrait ? Math.max(compactPull * 0.88, 1.38) : compactPull * 1.18;
      const posEnd = new THREE.Vector3(-0.56 * endPull, 0.42 * endPull, 0.78 * endPull);
      const tgtEnd = new THREE.Vector3(0, isPortrait ? -0.025 : 0.048, 0);

      if (p < 0.5) {
        const k = THREE.MathUtils.smoothstep(p, 0, 0.5);
        pos.lerpVectors(pos0, posMid, k);
        tgt.lerpVectors(tgt0, tgtMid, k);
        fov = THREE.MathUtils.lerp(isPortrait ? 33 : 30.5, isPortrait ? 35 : 32, k);
      } else {
        const k = THREE.MathUtils.smoothstep(p, 0.5, 1.0);
        pos.lerpVectors(posMid, posEnd, k);
        tgt.lerpVectors(tgtMid, tgtEnd, k);
        fov = THREE.MathUtils.lerp(isPortrait ? 35 : 32, isPortrait ? 36 : 33.5, k);
      }
    }

    const introEase = 1 - Math.pow(1 - this.introProgress, 3);
    const introRemaining = 1 - introEase;
    if (introRemaining > 0.001) {
      pos.x -= introRemaining * 0.04;
      pos.y += introRemaining * 0.055;
      pos.z += introRemaining * 0.095;
    }

    if (!this.reducedMotion) {
      const heroWeight = 1 - THREE.MathUtils.smoothstep(p, 0, 0.12);
      pos.x += this.smoothPtrX * 0.018 * heroWeight;
      pos.y += this.smoothPtrY * 0.011 * heroWeight;
    }

    this.camera.position.copy(pos);
    this.camera.lookAt(tgt);
    if (Math.abs(this.camera.fov - fov) > 0.02) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
  }

  private emitLayerAnchors() {
    if (!this.onLayerAnchorsUpdate || !this.modelRoot || this.layerRoots.size === 0) return;
    this.modelRoot.updateMatrixWorld(true);
    this.camera.updateMatrixWorld();

    const w = this.viewW;
    const h = this.viewH;
    for (let i = 0; i < EXPLODED_LAYERS.length; i++) {
      const layer = EXPLODED_LAYERS[i];
      const obj = this.layerRoots.get(layer.rootName);
      const out = this.anchorResults[i];
      if (!obj) {
        out.visible = false;
        continue;
      }
      this.projVec.set(layer.anchorLocal[0], layer.anchorLocal[1], layer.anchorLocal[2]);
      obj.localToWorld(this.projVec);
      this.projVec.project(this.camera);

      out.x = (this.projVec.x * 0.5 + 0.5) * w;
      out.y = (-this.projVec.y * 0.5 + 0.5) * h;
      out.visible = this.projVec.z >= -1 && this.projVec.z <= 1;
    }

    this.onLayerAnchorsUpdate(this.anchorResults);
  }

  private startLoop() {
    if (this.rafId !== null || this.paused || this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);
  }

  private animate = (ts: number) => {
    this.rafId = null;
    if (this.disposed || this.paused) return;
    this.rafId = requestAnimationFrame(this.animate);

    const rawDtMs = this.lastFrameTs ? Math.max(1, ts - this.lastFrameTs) : 16.6667;
    const dtMs = Math.min(48, rawDtMs);
    this.lastFrameTs = ts;
    const realDtSec = Math.min(0.25, rawDtMs / 1000);
    const step = (baseAlpha: number) => 1 - Math.pow(1 - baseAlpha, dtMs / 16.6667);

    this.currentProgress += (this.targetProgress - this.currentProgress) * step(0.095);
    if (this.modelLoaded && this.introProgress < 1) {
      this.introProgress = Math.min(1, this.introProgress + realDtSec / 1.15);
    }

    this.smoothPtrX += (this.pointerX - this.smoothPtrX) * step(0.075);
    this.smoothPtrY += (this.pointerY - this.smoothPtrY) * step(0.075);

    this.updateFinishTransition(realDtSec);

    if (this.mode === "tour") {
      const showInnerLayers = this.currentProgress > 0.006;
      for (const obj of this.occludedHeroRoots) {
        if (obj.visible !== showInnerLayers) {
          obj.visible = showInnerLayers;
        }
      }
      if (this.transmissiveMaterials.length > 0) {
        const needTransmission = this.currentProgress > 0.015;
        for (const entry of this.transmissiveMaterials) {
          const targetTrans = needTransmission ? entry.baseTransmission : 0;
          if (entry.mat.transmission !== targetTrans) {
            entry.mat.transmission = targetTrans;
          }
        }
      }
    }

    if (this.mixer && this.action && Math.abs(this.currentProgress - this.lastMixedProgress) > 0.0001) {
      this.lastMixedProgress = this.currentProgress;
      const t = THREE.MathUtils.clamp(this.currentProgress, 0, 0.9994) * this.clipDuration;
      this.action.time = t;
      this.mixer.update(0);
    }

    const keyAlpha = step(0.42);
    for (const k of this.keycapMeshes.values()) {
      if (Math.abs(k.offset - k.targetOffset) > 0.00005) {
        k.offset += (k.targetOffset - k.offset) * keyAlpha;
        k.obj.position.y = k.restY + k.offset;
      }
    }

    if (this.mode === "tour") {
      this.applyHeroEntranceAndParallax();
      this.updateTourCamera();
      if (this.currentProgress >= 0.06) {
        this.emitLayerAnchors();
      }
    } else if (this.controls) {
      const explodeFade =
        1 - THREE.MathUtils.smoothstep(this.currentProgress, 0, 0.08);
      const showShadow = this.currentPresetId !== "bottom";
      if (this.contactShadowMaterial) {
        this.contactShadowMaterial.opacity = showShadow ? 0.88 * explodeFade : 0;
      }
      if (this.shadowMaterial) {
        this.shadowMaterial.opacity = showShadow ? 0.22 * explodeFade : 0;
      }
      if (this.camTween.active) {
        const camAlpha = step(0.09);
        this.camera.position.lerp(this.camTween.goalPos, camAlpha);
        this.controls.target.lerp(this.camTween.goalTarget, camAlpha);
        if (Math.abs(this.camera.fov - this.camTween.goalFov) > 0.05) {
          this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, this.camTween.goalFov, camAlpha);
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
    this.viewW = width;
    this.viewH = height;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    if (this.mode === "tour") {
      this.updateTourCamera();
      this.emitLayerAnchors();
    } else if (this.mode === "studio") {
      const framed = this.computeStudioPresetPose(this.currentPresetId);
      this.camTween.goalPos.copy(framed.pos);
      this.camTween.goalTarget.copy(framed.target);
      this.camTween.goalFov = framed.fov;
      this.camTween.active = true;
    }
  }

  public dispose() {
    this.disposed = true;
    this.finishSeq += 1;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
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
    for (const tex of this.proceduralTextures) {
      tex.dispose();
    }
    this.studioEnv.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
