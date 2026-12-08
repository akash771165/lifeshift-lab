import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw, Box } from 'lucide-react';
import { AgeMode, AGE_PROFILES } from '../data/lifeshiftData';

export type VisualizerMode = 'compounding' | 'focus' | 'leverage';
type CameraPreset = 'iso' | 'front' | 'top';

export interface VisualizerParams {
  monthlySave: number;
  dailyLeak: number;
  years: number;
  deepFocusMins: number;
  scrollHours: number;
  weeklySkillHours: number;
  projectsShipped: number;
  aiLeverage: number;
}

interface SpatialVisualizer3DProps {
  ageMode: AgeMode;
}

const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _lookAtPos = new THREE.Vector3(0, 1.3, 0);
const _dummy = new THREE.Object3D();

function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

function calcCompoundedCorpus(monthly: number, annualRate: number, years: number): number {
  const r = annualRate / 12;
  const n = years * 12;
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

function createProceduralGridTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0d1424';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    const step = 32;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(16, 185, 129, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(256, 0);
    ctx.lineTo(256, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 256);
    ctx.lineTo(512, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.65)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.25)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const SpatialVisualizer3D: React.FC<SpatialVisualizer3DProps> = ({ ageMode }) => {
  const [mode, setMode] = useState<VisualizerMode>('compounding');
  const [params, setParams] = useState<VisualizerParams>(
    () => AGE_PROFILES[ageMode].visualizerDefaults
  );
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<VisualizerMode>(mode);
  const paramsRef = useRef<VisualizerParams>(params);
  const cameraPresetRef = useRef<{ preset: CameraPreset | null; active: boolean }>({
    preset: null,
    active: false,
  });

  // Sync ageMode defaults cleanly when user switches Age Mode
  useEffect(() => {
    setParams(AGE_PROFILES[ageMode].visualizerDefaults);
  }, [ageMode]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  const metrics = useMemo(() => {
    // 1. Compounding vs Impulse
    const compoundedTotal = calcCompoundedCorpus(params.monthlySave, 0.12, params.years);
    const principalTotal = params.monthlySave * 12 * params.years;
    const growthGain = Math.max(0, compoundedTotal - principalTotal);
    const impulseTotal = params.dailyLeak * 365 * params.years;
    const impulseOpportunity = calcCompoundedCorpus(params.dailyLeak * 30, 0.12, params.years);

    // 2. Focus vs Distraction
    const yearlyDeepHours = Math.round((params.deepFocusMins / 60) * 365);
    const yearlyScrollHours = Math.round(params.scrollHours * 365);
    const focusRatio = Math.round(
      (params.deepFocusMins / Math.max(15, params.deepFocusMins + params.scrollHours * 60)) * 100
    );

    // 3. Career & Skill Leverage
    const yearlySkillHours = params.weeklySkillHours * 52;
    const leverageScore = Number(
      (
        (params.weeklySkillHours / 10) *
        (1 + params.projectsShipped * 0.35) *
        (0.75 + params.aiLeverage * 0.35)
      ).toFixed(1)
    );

    return {
      compoundedTotal,
      growthGain,
      impulseTotal,
      impulseOpportunity,
      yearlyDeepHours,
      yearlyScrollHours,
      focusRatio,
      yearlySkillHours,
      leverageScore,
    };
  }, [params]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 480;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);
    scene.fog = new THREE.FogExp2(0x0b1120, 0.028);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(7.8, 5.4, 8.6);

    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(_lookAtPos);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.5;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minPolarAngle = 0.2;
    controls.enablePan = false;
    controls.addEventListener('start', () => {
      cameraPresetRef.current.active = false;
    });
    controls.update();

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(6, 11, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    // Architectural Stage Base + Procedural Grid + Contact Shadow
    const gridTex = createProceduralGridTexture();
    gridTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const shadowTex = createContactShadowTexture();

    const stageGroup = new THREE.Group();
    const floorGeo = new THREE.CylinderGeometry(8.5, 8.7, 0.24, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      map: gridTex,
      roughness: 0.78,
      metalness: 0.22,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.12;
    floorMesh.receiveShadow = true;
    stageGroup.add(floorMesh);

    const rimRingGeo = new THREE.TorusGeometry(8.52, 0.05, 12, 72);
    const rimRingMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.85,
    });
    const rimRingMesh = new THREE.Mesh(rimRingGeo, rimRingMat);
    rimRingMesh.rotation.x = Math.PI / 2;
    rimRingMesh.position.y = 0.01;
    stageGroup.add(rimRingMesh);

    const contactGeo = new THREE.PlaneGeometry(11, 11);
    const contactMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const contactMesh = new THREE.Mesh(contactGeo, contactMat);
    contactMesh.rotation.x = -Math.PI / 2;
    contactMesh.position.y = 0.02;
    stageGroup.add(contactMesh);

    scene.add(stageGroup);

    // Disposable resource registry
    const disposables: Array<{ dispose: () => void }> = [
      gridTex,
      shadowTex,
      floorGeo,
      floorMat,
      rimRingGeo,
      rimRingMat,
      contactGeo,
      contactMat,
    ];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Shared PBR Materials
    const plinthMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.72,
        metalness: 0.35,
      })
    );
    const goldMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.22,
        metalness: 0.88,
      })
    );
    const emeraldMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        roughness: 0.25,
        metalness: 0.15,
        clearcoat: 0.7,
        clearcoatRoughness: 0.15,
      })
    );
    const emeraldCapMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x059669,
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.5,
      })
    );
    const coralMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xf43f5e,
        roughness: 0.32,
        metalness: 0.18,
        clearcoat: 0.5,
      })
    );
    const coralCapMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfb7185,
        emissive: 0xbe123c,
        emissiveIntensity: 0.35,
        roughness: 0.35,
        metalness: 0.4,
      })
    );
    const cobaltMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x3b82f6,
        roughness: 0.22,
        metalness: 0.25,
        clearcoat: 0.8,
      })
    );
    const steelMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.28,
        metalness: 0.85,
      })
    );

    // =========================================================================
    // SCENE 1: Compounding vs Impulse Spend 3D Towers
    // =========================================================================
    const compoundingGroup = new THREE.Group();
    scene.add(compoundingGroup);

    const growthTowers: {
      group: THREE.Group;
      shaft: THREE.Mesh;
      collar: THREE.Mesh;
      cap: THREE.Mesh;
      currentH: number;
    }[] = [];
    const leakTowers: {
      group: THREE.Group;
      shaft: THREE.Mesh;
      collar: THREE.Mesh;
      cap: THREE.Mesh;
      currentH: number;
    }[] = [];

    const plinthGeo = track(new THREE.BoxGeometry(1.15, 0.22, 1.15));
    const shaftGeo = track(new THREE.BoxGeometry(0.76, 1, 0.76));
    const collarGeo = track(new THREE.BoxGeometry(0.88, 0.1, 0.88));
    const capGeo = track(new THREE.CylinderGeometry(0.32, 0.44, 0.18, 4));

    const cylPlinthGeo = track(new THREE.CylinderGeometry(0.58, 0.64, 0.22, 24));
    const cylShaftGeo = track(new THREE.CylinderGeometry(0.38, 0.38, 1, 24));
    const cylCollarGeo = track(new THREE.TorusGeometry(0.41, 0.045, 10, 24));
    const cylCapGeo = track(new THREE.CylinderGeometry(0.28, 0.38, 0.16, 24));

    const xOffsets = [-3.3, -2.0, -0.7, 0.6];
    for (let i = 0; i < 4; i++) {
      // Growth Tower (4-part composite)
      const gTower = new THREE.Group();
      gTower.position.set(xOffsets[i], 0.02, -0.8);
      const base = new THREE.Mesh(plinthGeo, plinthMat);
      base.position.y = 0.11;
      base.castShadow = true;
      base.receiveShadow = true;
      const shaft = new THREE.Mesh(shaftGeo, emeraldMat);
      shaft.position.y = 0.72;
      shaft.castShadow = true;
      const collar = new THREE.Mesh(collarGeo, goldMat);
      collar.position.y = 1.25;
      const cap = new THREE.Mesh(capGeo, emeraldCapMat);
      cap.rotation.y = Math.PI / 4;
      cap.position.y = 1.38;
      gTower.add(base, shaft, collar, cap);
      compoundingGroup.add(gTower);
      growthTowers.push({ group: gTower, shaft, collar, cap, currentH: 1 });

      // Impulse Leak Tower (4-part composite)
      const lTower = new THREE.Group();
      lTower.position.set(xOffsets[i], 0.02, 1.45);
      const lBase = new THREE.Mesh(cylPlinthGeo, plinthMat);
      lBase.position.y = 0.11;
      lBase.castShadow = true;
      lBase.receiveShadow = true;
      const lShaft = new THREE.Mesh(cylShaftGeo, coralMat);
      lShaft.position.y = 0.72;
      lShaft.castShadow = true;
      const lCollar = new THREE.Mesh(cylCollarGeo, steelMat);
      lCollar.rotation.x = Math.PI / 2;
      lCollar.position.y = 1.25;
      const lCap = new THREE.Mesh(cylCapGeo, coralCapMat);
      lCap.position.y = 1.35;
      lTower.add(lBase, lShaft, lCollar, lCap);
      compoundingGroup.add(lTower);
      leakTowers.push({ group: lTower, shaft: lShaft, collar: lCollar, cap: lCap, currentH: 0.7 });
    }

    // Center divider bridge bar on compounding stage
    const dividerGeo = track(new THREE.BoxGeometry(5.6, 0.06, 0.18));
    const dividerMesh = new THREE.Mesh(dividerGeo, goldMat);
    dividerMesh.position.set(-1.35, 0.05, 0.32);
    compoundingGroup.add(dividerMesh);

    // Future Gap Beacon Tower on right
    const deltaGroup = new THREE.Group();
    deltaGroup.position.set(2.85, 0.02, 0.32);
    const deltaBaseGeo = track(new THREE.CylinderGeometry(1.1, 1.2, 0.24, 6));
    const deltaBase = new THREE.Mesh(deltaBaseGeo, plinthMat);
    deltaBase.position.y = 0.12;
    deltaBase.castShadow = true;
    const deltaCoreGeo = track(new THREE.CylinderGeometry(0.52, 0.52, 1, 6));
    const deltaCore = new THREE.Mesh(deltaCoreGeo, cobaltMat);
    deltaCore.position.y = 0.74;
    deltaCore.castShadow = true;
    const deltaCrownGeo = track(new THREE.OctahedronGeometry(0.45, 0));
    const deltaCrown = new THREE.Mesh(deltaCrownGeo, goldMat);
    deltaCrown.position.y = 1.6;
    deltaGroup.add(deltaBase, deltaCore, deltaCrown);
    compoundingGroup.add(deltaGroup);

    // =========================================================================
    // SCENE 2: Focus vs Distraction Orbit
    // =========================================================================
    const focusGroup = new THREE.Group();
    focusGroup.visible = false;
    scene.add(focusGroup);

    // Pedestal beneath gyroscope
    const gyroPedestal = new THREE.Group();
    const pedBaseGeo = track(new THREE.CylinderGeometry(1.6, 1.9, 0.24, 32));
    const pedBase = new THREE.Mesh(pedBaseGeo, plinthMat);
    pedBase.position.y = 0.12;
    pedBase.receiveShadow = true;
    const pedRingGeo = track(new THREE.TorusGeometry(1.65, 0.05, 10, 48));
    const pedRing = new THREE.Mesh(pedRingGeo, cobaltMat);
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.y = 0.25;
    gyroPedestal.add(pedBase, pedRing);
    focusGroup.add(gyroPedestal);

    // Core Gyroscope Assembly (5-part composite)
    const gyroCoreGroup = new THREE.Group();
    gyroCoreGroup.position.set(0, 2.35, 0);
    const coreSphereGeo = track(new THREE.SphereGeometry(0.68, 32, 32));
    const coreSphere = new THREE.Mesh(coreSphereGeo, goldMat);
    coreSphere.castShadow = true;

    const innerRingGeo = track(new THREE.TorusGeometry(1.05, 0.065, 16, 48));
    const innerRing = new THREE.Mesh(innerRingGeo, emeraldCapMat);
    innerRing.castShadow = true;

    const outerRingGeo = track(new THREE.TorusGeometry(1.42, 0.055, 16, 56));
    const outerRing = new THREE.Mesh(outerRingGeo, steelMat);
    outerRing.rotation.x = Math.PI / 3;

    const axisPinGeo = track(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 12));
    const axisPin = new THREE.Mesh(axisPinGeo, plinthMat);

    gyroCoreGroup.add(coreSphere, innerRing, outerRing, axisPin);
    focusGroup.add(gyroCoreGroup);

    // Deep Focus Satellites (6 satellites)
    const focusSatellites: THREE.Group[] = [];
    const satBodyGeo = track(new THREE.OctahedronGeometry(0.22, 0));
    const satRingGeo = track(new THREE.TorusGeometry(0.32, 0.025, 8, 24));
    for (let i = 0; i < 6; i++) {
      const sat = new THREE.Group();
      const body = new THREE.Mesh(satBodyGeo, emeraldMat);
      body.castShadow = true;
      const halo = new THREE.Mesh(satRingGeo, goldMat);
      halo.rotation.x = Math.PI / 2;
      sat.add(body, halo);
      focusGroup.add(sat);
      focusSatellites.push(sat);
    }

    // Distraction Debris InstancedMesh (36 shards)
    const DEBRIS_COUNT = 36;
    const debrisGeo = track(new THREE.TetrahedronGeometry(0.18, 0));
    const debrisInstanced = new THREE.InstancedMesh(debrisGeo, coralMat, DEBRIS_COUNT);
    debrisInstanced.frustumCulled = false;
    focusGroup.add(debrisInstanced);

    // =========================================================================
    // SCENE 3: Career & Skill Leverage Map
    // =========================================================================
    const leverageGroup = new THREE.Group();
    leverageGroup.visible = false;
    scene.add(leverageGroup);

    // Center Skill Core (3-part composite)
    const centerPillar = new THREE.Group();
    centerPillar.position.set(0, 0.02, 0);
    const cpBaseGeo = track(new THREE.CylinderGeometry(1.15, 1.3, 0.25, 8));
    const cpBase = new THREE.Mesh(cpBaseGeo, plinthMat);
    cpBase.position.y = 0.125;
    cpBase.castShadow = true;
    const cpShaftGeo = track(new THREE.CylinderGeometry(0.55, 0.65, 1, 8));
    const cpShaft = new THREE.Mesh(cpShaftGeo, cobaltMat);
    cpShaft.position.y = 0.75;
    cpShaft.castShadow = true;
    const cpCrownGeo = track(new THREE.CylinderGeometry(0.45, 0.55, 0.22, 8));
    const cpCrown = new THREE.Mesh(cpCrownGeo, goldMat);
    cpCrown.position.y = 1.4;
    centerPillar.add(cpBase, cpShaft, cpCrown);
    leverageGroup.add(centerPillar);

    // 4 Multiplier Pillars + Curved Tube Bridges
    const nodePositions: [number, number][] = [
      [-3.1, -2.1],
      [3.1, -2.1],
      [3.1, 2.1],
      [-3.1, 2.1],
    ];
    const nodePillars: {
      shaft: THREE.Mesh;
      crown: THREE.Mesh;
      currentH: number;
    }[] = [];

    const nBaseGeo = track(new THREE.CylinderGeometry(0.75, 0.85, 0.2, 6));
    const nShaftGeo = track(new THREE.CylinderGeometry(0.36, 0.42, 1, 6));
    const nCrownGeo = track(new THREE.OctahedronGeometry(0.28, 0));

    nodePositions.forEach(([nx, nz], idx) => {
      const nodeG = new THREE.Group();
      nodeG.position.set(nx, 0.02, nz);
      const b = new THREE.Mesh(nBaseGeo, plinthMat);
      b.position.y = 0.1;
      b.castShadow = true;
      const s = new THREE.Mesh(nShaftGeo, idx % 2 === 0 ? emeraldMat : cobaltMat);
      s.position.y = 0.65;
      s.castShadow = true;
      const c = new THREE.Mesh(nCrownGeo, idx === 0 ? goldMat : emeraldCapMat);
      c.position.y = 1.3;
      nodeG.add(b, s, c);
      leverageGroup.add(nodeG);
      nodePillars.push({ shaft: s, crown: c, currentH: 1 });

      // Curved energy bridge tube
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.35, 0),
        new THREE.Vector3(nx * 0.5, 0.95, nz * 0.5),
        new THREE.Vector3(nx, 0.35, nz),
      ]);
      const tubeGeo = track(new THREE.TubeGeometry(curve, 24, 0.055, 8, false));
      const tubeMesh = new THREE.Mesh(tubeGeo, steelMat);
      leverageGroup.add(tubeMesh);
    });

    // Pre-warm shaders when GPU is present
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation loop with Software WebGL pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let deltaTargetH = 1.2;
    let centerSkillH = 1.5;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const activeMode = modeRef.current;
      const p = paramsRef.current;

      // Toggle group visibility without rebuilding scene
      compoundingGroup.visible = activeMode === 'compounding';
      focusGroup.visible = activeMode === 'focus';
      leverageGroup.visible = activeMode === 'leverage';

      // Smooth Camera Preset glide
      if (cameraPresetRef.current.active && cameraPresetRef.current.preset) {
        const preset = cameraPresetRef.current.preset;
        if (preset === 'iso') _targetPos.set(7.8, 5.4, 8.6);
        else if (preset === 'front') _targetPos.set(0, 3.8, 11.2);
        else _targetPos.set(0.01, 12.2, 3.2);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 6, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 6, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 6, delta);
        if (camera.position.distanceTo(_targetPos) < 0.04) {
          cameraPresetRef.current.active = false;
        }
      }

      if (activeMode === 'compounding') {
        const milestones = [0.25, 0.5, 0.75, 1];
        const maxRef = 4500000; // normalization reference
        milestones.forEach((frac, idx) => {
          const yr = Math.max(1, p.years * frac);
          const compVal = calcCompoundedCorpus(p.monthlySave, 0.12, yr);
          const targetG = THREE.MathUtils.clamp(0.45 + Math.pow(compVal / maxRef, 0.52) * 5.2, 0.45, 5.6);
          const gt = growthTowers[idx];
          gt.currentH = THREE.MathUtils.damp(gt.currentH, targetG, 7, delta);
          gt.shaft.scale.y = gt.currentH;
          gt.shaft.position.y = 0.22 + gt.currentH * 0.5;
          gt.collar.position.y = 0.22 + gt.currentH + 0.05;
          gt.cap.position.y = 0.22 + gt.currentH + 0.18;

          const leakVal = p.dailyLeak * 365 * yr;
          const targetL = THREE.MathUtils.clamp(0.35 + Math.pow(leakVal / maxRef, 0.52) * 4.5, 0.35, 4.8);
          const lt = leakTowers[idx];
          lt.currentH = THREE.MathUtils.damp(lt.currentH, targetL, 7, delta);
          lt.shaft.scale.y = lt.currentH;
          lt.shaft.position.y = 0.22 + lt.currentH * 0.5;
          lt.collar.position.y = 0.22 + lt.currentH + 0.04;
          lt.cap.position.y = 0.22 + lt.currentH + 0.14;
        });

        const fullComp = calcCompoundedCorpus(p.monthlySave, 0.12, p.years);
        const fullLeak = p.dailyLeak * 365 * p.years;
        const netRatio = Math.max(0.4, Math.min(5.5, 0.6 + (fullComp / Math.max(50000, fullComp + fullLeak)) * 4.4));
        deltaTargetH = THREE.MathUtils.damp(deltaTargetH, netRatio, 6, delta);
        deltaCore.scale.y = deltaTargetH;
        deltaCore.position.y = 0.24 + deltaTargetH * 0.5;
        deltaCrown.position.y = 0.24 + deltaTargetH + 0.55 + Math.sin(elapsed * 2.1) * 0.08;
        deltaCrown.rotation.y += delta * 0.9;
      } else if (activeMode === 'focus') {
        const focusFactor = THREE.MathUtils.clamp(p.deepFocusMins / 180, 0.15, 1.3);
        const wobbleAmp = THREE.MathUtils.clamp((p.scrollHours - 0.5) * 0.09, 0, 0.5);

        gyroCoreGroup.position.x = Math.sin(elapsed * 4.2) * wobbleAmp * 0.45;
        gyroCoreGroup.position.z = Math.cos(elapsed * 3.7) * wobbleAmp * 0.45;
        innerRing.rotation.y += delta * (1.2 * focusFactor);
        innerRing.rotation.z += delta * 0.55;
        outerRing.rotation.x += delta * 0.45;
        outerRing.rotation.y -= delta * (0.7 + wobbleAmp * 0.8);

        const activeSats = Math.max(1, Math.min(6, Math.round(p.deepFocusMins / 35)));
        focusSatellites.forEach((sat, idx) => {
          sat.visible = idx < activeSats;
          const angle = elapsed * (0.85 + idx * 0.1) + (idx * Math.PI * 2) / activeSats;
          const radius = 2.25 + (idx % 2) * 0.45;
          sat.position.set(
            Math.cos(angle) * radius,
            2.35 + Math.sin(angle * 2) * 0.35,
            Math.sin(angle) * radius
          );
          sat.rotation.y += delta * 1.4;
        });

        const visibleDebris = Math.max(
          2,
          Math.min(DEBRIS_COUNT, Math.round((p.scrollHours / 6) * DEBRIS_COUNT))
        );
        for (let i = 0; i < DEBRIS_COUNT; i++) {
          if (i >= visibleDebris) {
            _dummy.scale.setScalar(0.0001);
            _dummy.position.set(0, -10, 0);
          } else {
            const orbitR = 3.2 + (i % 5) * 0.52;
            const spd = 0.55 + (i % 4) * 0.28;
            const ang = elapsed * spd + i * 1.17;
            _dummy.position.set(
              Math.cos(ang) * orbitR,
              1.1 + ((i % 7) * 0.45) + Math.sin(elapsed * 2 + i) * 0.22,
              Math.sin(ang) * orbitR
            );
            _dummy.rotation.set(elapsed + i, elapsed * 0.8, i);
            _dummy.scale.setScalar(0.75 + (i % 3) * 0.25);
          }
          _dummy.updateMatrix();
          debrisInstanced.setMatrixAt(i, _dummy.matrix);
        }
        debrisInstanced.instanceMatrix.needsUpdate = true;
      } else {
        // Leverage Map
        const coreTarget = THREE.MathUtils.clamp(0.8 + (p.weeklySkillHours / 25) * 3.4, 0.8, 4.2);
        centerSkillH = THREE.MathUtils.damp(centerSkillH, coreTarget, 7, delta);
        cpShaft.scale.y = centerSkillH;
        cpShaft.position.y = 0.25 + centerSkillH * 0.5;
        cpCrown.position.y = 0.25 + centerSkillH + 0.14;
        cpCrown.rotation.y += delta * 0.5;

        const targets = [
          0.6 + (p.projectsShipped / 12) * 3.5, // Proof of work
          0.8 + (p.weeklySkillHours / 25) * 2.5, // Communication
          0.6 + (p.aiLeverage / 5) * 3.5, // Digital & AI
          0.7 + ((p.projectsShipped + p.aiLeverage) / 17) * 3.2, // Network
        ];
        nodePillars.forEach((np, idx) => {
          np.currentH = THREE.MathUtils.damp(np.currentH, targets[idx], 7, delta);
          np.shaft.scale.y = np.currentH;
          np.shaft.position.y = 0.2 + np.currentH * 0.5;
          np.crown.position.y = 0.2 + np.currentH + 0.4 + Math.sin(elapsed * 2 + idx) * 0.06;
          np.crown.rotation.y += delta * 1.1;
        });
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const triggerPreset = (preset: CameraPreset) => {
    cameraPresetRef.current = { preset, active: true };
  };

  return (
    <section id="visualizer" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-12">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Interactive 3D Concept Stage · Drag to orbit, scroll to zoom
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            See How Small Daily Choices Compound in 3D
          </h2>
        </div>

        {/* Mode Switcher Tabs */}
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/80 p-1"
          role="tablist"
          aria-label="3D Concept Models"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'compounding'}
            onClick={() => setMode('compounding')}
            className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'compounding'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Compounding Towers
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'focus'}
            onClick={() => setMode('focus')}
            className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'focus'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Focus Orbit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'leverage'}
            onClick={() => setMode('leverage')}
            className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'leverage'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Skill Leverage Map
          </button>
        </div>
      </div>

      {/* Main 3D Stage Container */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1120] shadow-sm">
        {/* Top-Left Live Readout Strip */}
        <div className="pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 bg-[#0B1120]/95 px-5 py-3.5">
          {mode === 'compounding' && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div>
                <div className="text-[11px] font-medium text-emerald-400">
                  Emerald Towers · {params.years}Y Compounded Value (12% est.)
                </div>
                <div className="font-mono text-lg font-semibold text-white tabular-nums">
                  {formatINR(metrics.compoundedTotal)}
                </div>
              </div>
              <div className="h-7 w-px bg-slate-800 hidden sm:block" />
              <div>
                <div className="text-[11px] font-medium text-rose-400">
                  Coral Towers · Impulse Leak Spent
                </div>
                <div className="font-mono text-lg font-semibold text-rose-200 tabular-nums">
                  {formatINR(metrics.impulseTotal)}
                </div>
              </div>
              <div className="h-7 w-px bg-slate-800 hidden sm:block" />
              <div>
                <div className="text-[11px] font-medium text-amber-300">
                  Gold Crown · Net Growth Gain
                </div>
                <div className="font-mono text-lg font-semibold text-amber-200 tabular-nums">
                  +{formatINR(metrics.growthGain)}
                </div>
              </div>
            </div>
          )}

          {mode === 'focus' && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div>
                <div className="text-[11px] font-medium text-emerald-400">
                  Emerald Satellites · Deep Focus / Year
                </div>
                <div className="font-mono text-lg font-semibold text-white tabular-nums">
                  {metrics.yearlyDeepHours} hrs/yr
                </div>
              </div>
              <div className="h-7 w-px bg-slate-800 hidden sm:block" />
              <div>
                <div className="text-[11px] font-medium text-rose-400">
                  Coral Debris · Mindless Scroll / Year
                </div>
                <div className="font-mono text-lg font-semibold text-rose-200 tabular-nums">
                  {metrics.yearlyScrollHours} hrs/yr
                </div>
              </div>
              <div className="h-7 w-px bg-slate-800 hidden sm:block" />
              <div>
                <div className="text-[11px] font-medium text-sky-300">
                  Attention Signal Ratio
                </div>
                <div className="font-mono text-lg font-semibold text-sky-200 tabular-nums">
                  {metrics.focusRatio}% Focused
                </div>
              </div>
            </div>
          )}

          {mode === 'leverage' && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div>
                <div className="text-[11px] font-medium text-sky-300">
                  Core Pillar · Annual Skill Practice
                </div>
                <div className="font-mono text-lg font-semibold text-white tabular-nums">
                  {metrics.yearlySkillHours} hrs/yr
                </div>
              </div>
              <div className="h-7 w-px bg-slate-800 hidden sm:block" />
              <div>
                <div className="text-[11px] font-medium text-emerald-400">
                  Multiplier Pillars · Proof + AI Leverage
                </div>
                <div className="font-mono text-lg font-semibold text-emerald-200 tabular-nums">
                  {params.projectsShipped} projects · {params.aiLeverage}x AI
                </div>
              </div>
              <div className="h-7 w-px bg-slate-800 hidden sm:block" />
              <div>
                <div className="text-[11px] font-medium text-amber-300">
                  Opportunity Surface Multiplier
                </div>
                <div className="font-mono text-lg font-semibold text-amber-200 tabular-nums">
                  {metrics.leverageScore}x Output
                </div>
              </div>
            </div>
          )}

          {/* Camera Presets */}
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => triggerPreset('iso')}
              className="rounded-md border border-slate-700 bg-slate-800/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              Iso
            </button>
            <button
              type="button"
              onClick={() => triggerPreset('front')}
              className="rounded-md border border-slate-700 bg-slate-800/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => triggerPreset('top')}
              className="rounded-md border border-slate-700 bg-slate-800/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              Top
            </button>
            <button
              type="button"
              onClick={() => {
                setParams(AGE_PROFILES[ageMode].visualizerDefaults);
                triggerPreset('iso');
              }}
              aria-label="Reset visualizer defaults"
              className="rounded-md border border-slate-700 bg-slate-800/90 p-1.5 text-slate-300 hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Dedicated 3D Canvas Viewport */}
        <div className="relative h-[360px] sm:h-[430px] w-full">
          {webglUnavailable ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center text-slate-300">
              <Box className="h-10 w-10 text-emerald-400" />
              <p className="text-sm font-semibold text-white">
                Interactive 3D Stage Fallback Mode
              </p>
              <p className="max-w-md text-xs text-slate-400">
                Your device paused WebGL rendering, but live calculations in the control dock below remain active.
              </p>
            </div>
          ) : (
            <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
          )}

          {/* Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center px-3 sm:px-6">
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5 text-emerald-400" />
                  Show Sliders
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  Hide Controls
                </>
              )}
            </button>

            {!dockCollapsed && (
              <div className="pointer-events-auto w-full max-w-4xl rounded-xl border border-slate-700/90 bg-slate-900/95 p-4 shadow-xl">
                {mode === 'compounding' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-300">Monthly Saved</span>
                        <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                          {formatINR(params.monthlySave)}/mo
                        </span>
                      </div>
                      <input
                        type="range"
                        min={500}
                        max={25000}
                        step={500}
                        value={params.monthlySave}
                        onChange={(e) =>
                          setParams((prev) => ({ ...prev, monthlySave: Number(e.target.value) }))
                        }
                        className="lab-slider w-full bg-slate-700"
                        aria-label="Monthly Saved Amount"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-300">Daily Impulse Leak</span>
                        <span className="font-mono font-semibold text-rose-400 tabular-nums">
                          {formatINR(params.dailyLeak)}/day
                        </span>
                      </div>
                      <input
                        type="range"
                        min={50}
                        max={1000}
                        step={25}
                        value={params.dailyLeak}
                        onChange={(e) =>
                          setParams((prev) => ({ ...prev, dailyLeak: Number(e.target.value) }))
                        }
                        className="lab-slider w-full bg-slate-700"
                        aria-label="Daily Impulse Leak"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-300">Time Horizon</span>
                        <span className="font-mono font-semibold text-amber-300 tabular-nums">
                          {params.years} years
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={15}
                        step={1}
                        value={params.years}
                        onChange={(e) =>
                          setParams((prev) => ({ ...prev, years: Number(e.target.value) }))
                        }
                        className="lab-slider w-full bg-slate-700"
                        aria-label="Time Horizon in Years"
                      />
                    </div>
                  </div>
                )}

                {mode === 'focus' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-300">Deep Focus Block</span>
                        <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                          {params.deepFocusMins} mins/day
                        </span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={240}
                        step={15}
                        value={params.deepFocusMins}
                        onChange={(e) =>
                          setParams((prev) => ({ ...prev, deepFocusMins: Number(e.target.value) }))
                        }
                        className="lab-slider w-full bg-slate-700"
                        aria-label="Daily Deep Focus Minutes"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-300">Mindless Scroll / Reels</span>
                        <span className="font-mono font-semibold text-rose-400 tabular-nums">
                          {params.scrollHours.toFixed(1)} hrs/day
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={6}
                        step={0.5}
                        value={params.scrollHours}
                        onChange={(e) =>
                          setParams((prev) => ({ ...prev, scrollHours: Number(e.target.value) }))
                        }
                        className="lab-slider w-full bg-slate-700"
                        aria-label="Daily Mindless Scroll Hours"
                      />
                    </div>
                  </div>
                )}

                {mode === 'leverage' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-300">Weekly Skill Build</span>
                        <span className="font-mono font-semibold text-sky-300 tabular-nums">
                          {params.weeklySkillHours} hrs/wk
                        </span>
                      </div>
                      <input
                        type="range"
                        min={2}
                        max={25}
                        step={1}
                        value={params.weeklySkillHours}
                        onChange={(e) =>
                          setParams((prev) => ({
                            ...prev,
                            weeklySkillHours: Number(e.target.value),
                          }))
                        }
                        className="lab-slider w-full bg-slate-700"
                        aria-label="Weekly Skill Building Hours"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-300">Proof Projects Shipped</span>
                        <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                          {params.projectsShipped} shipped
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={12}
                        step={1}
                        value={params.projectsShipped}
                        onChange={(e) =>
                          setParams((prev) => ({
                            ...prev,
                            projectsShipped: Number(e.target.value),
                          }))
                        }
                        className="lab-slider w-full bg-slate-700"
                        aria-label="Proof Projects Shipped"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-300">AI & Tool Leverage</span>
                        <span className="font-mono font-semibold text-amber-300 tabular-nums">
                          {params.aiLeverage}x workflow
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        value={params.aiLeverage}
                        onChange={(e) =>
                          setParams((prev) => ({ ...prev, aiLeverage: Number(e.target.value) }))
                        }
                        className="lab-slider w-full bg-slate-700"
                        aria-label="AI and Tool Leverage"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
