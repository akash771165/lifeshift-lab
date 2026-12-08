import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Box, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { AgeMode, AGE_PROFILES } from '../data/lifeverseData';

export type Sim3DMode = 'compounding' | 'focus' | 'leverage';
type CameraPreset = 'iso' | 'front' | 'top';

interface SimParams {
  dailySave: number;
  dailyFomoSpend: number;
  horizonDays: number;
  focusHabit: number;
  distractionLoad: number;
  roteMarks: number;
  stackedSkills: number;
  aiLeverage: number;
}

interface LifeVerse3DStageProps {
  ageMode: AgeMode;
  exploredModes: Sim3DMode[];
  onExploreMode: (mode: Sim3DMode) => void;
}

const _targetPos = new THREE.Vector3();
const _lookAtPos = new THREE.Vector3(0, 1.35, 0);
const _dummy = new THREE.Object3D();

function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

function calcDailyCompounded(dailyAmount: number, annualRate: number, days: number): number {
  const dailyRate = annualRate / 365;
  if (dailyRate === 0) return dailyAmount * days;
  return dailyAmount * ((Math.pow(1 + dailyRate, days) - 1) / dailyRate);
}

function createProceduralGridTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0c1322';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(16, 185, 129, 0.28)';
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
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.7)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.25)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const LifeVerse3DStage: React.FC<LifeVerse3DStageProps> = ({
  ageMode,
  exploredModes,
  onExploreMode,
}) => {
  const [mode, setMode] = useState<Sim3DMode>('compounding');
  const [params, setParams] = useState<SimParams>(
    () => AGE_PROFILES[ageMode].visualizerDefaults
  );
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<Sim3DMode>(mode);
  const paramsRef = useRef<SimParams>(params);
  const cameraPresetRef = useRef<{ preset: CameraPreset | null; active: boolean }>({
    preset: null,
    active: false,
  });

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
    // Mode A: Compounding vs Show-Off Trap
    const compoundedCorpus = calcDailyCompounded(params.dailySave, 0.12, params.horizonDays);
    const fomoWasted = params.dailyFomoSpend * params.horizonDays;
    const horizonLabel =
      params.horizonDays <= 35
        ? '30 Days'
        : params.horizonDays <= 400
        ? '1 Year'
        : `${Math.round(params.horizonDays / 365)} Years`;

    // Mode B: Focus vs Distraction Gravity
    const focusScore = Math.max(
      5,
      Math.min(100, Math.round(params.focusHabit * 0.85 - params.distractionLoad * 0.4 + 35))
    );
    const yearlyReclaimed = Math.round(((params.focusHabit / 100) * 2.5) * 365);

    // Mode C: Skill Stacking & Career Leverage
    const roteScore = Number((0.6 + (params.roteMarks / 100) * 0.6).toFixed(1));
    const stackedMultiplier = Number(
      (1 + params.stackedSkills * 0.75 * (0.7 + params.aiLeverage * 0.25)).toFixed(1)
    );

    return {
      compoundedCorpus,
      fomoWasted,
      horizonLabel,
      focusScore,
      yearlyReclaimed,
      roteScore,
      stackedMultiplier,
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
    const height = container.clientHeight || 440;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const onLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onRestored = () => setWebglUnavailable(false);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a101e);
    scene.fog = new THREE.FogExp2(0x0a101e, 0.028);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(7.6, 5.3, 8.6);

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

    // 3-Point Studio Lighting
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.8);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1d6, 2.25);
    key.position.set(6, 11, 7);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 28;
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 8;
    key.shadow.camera.bottom = -8;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x38bdf8, 1.2);
    rim.position.set(-7, 5, -6);
    scene.add(rim);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    const gridTex = track(createProceduralGridTexture());
    gridTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const shadowTex = track(createContactShadowTexture());

    // Ground Stage
    const floorGeo = track(new THREE.CylinderGeometry(8.5, 8.7, 0.24, 48));
    const floorMat = track(
      new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.78, metalness: 0.22 })
    );
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.12;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const rimRingGeo = track(new THREE.TorusGeometry(8.52, 0.05, 12, 72));
    const rimRingMat = track(
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.85 })
    );
    const rimRingMesh = new THREE.Mesh(rimRingGeo, rimRingMat);
    rimRingMesh.rotation.x = Math.PI / 2;
    rimRingMesh.position.y = 0.01;
    scene.add(rimRingMesh);

    const contactGeo = track(new THREE.PlaneGeometry(11.5, 11.5));
    const contactMat = track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      })
    );
    const contactMesh = new THREE.Mesh(contactGeo, contactMat);
    contactMesh.rotation.x = -Math.PI / 2;
    contactMesh.position.y = 0.02;
    scene.add(contactMesh);

    // Materials
    const plinthMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.35 })
    );
    const goldMat = track(
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.88 })
    );
    const emeraldMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        roughness: 0.24,
        metalness: 0.16,
        clearcoat: 0.75,
      })
    );
    const emeraldGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x059669,
        emissiveIntensity: 0.48,
        roughness: 0.28,
        metalness: 0.5,
      })
    );
    const coralMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xf43f5e,
        roughness: 0.34,
        metalness: 0.2,
        clearcoat: 0.45,
      })
    );
    const coralCapMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfb7185,
        emissive: 0xbe123c,
        emissiveIntensity: 0.38,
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
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.85 })
    );

    // =========================================================================
    // MODE A: Compounding vs Show-Off Trap (3D Towers)
    // =========================================================================
    const compoundingGroup = new THREE.Group();
    scene.add(compoundingGroup);

    const growthTowers: { shaft: THREE.Mesh; collar: THREE.Mesh; cap: THREE.Mesh; h: number }[] = [];
    const showOffTowers: {
      group: THREE.Group;
      shaft: THREE.Mesh;
      collar: THREE.Mesh;
      cap: THREE.Mesh;
      h: number;
    }[] = [];

    const plinthGeo = track(new THREE.BoxGeometry(1.15, 0.22, 1.15));
    const shaftGeo = track(new THREE.BoxGeometry(0.76, 1, 0.76));
    const collarGeo = track(new THREE.BoxGeometry(0.88, 0.1, 0.88));
    const capGeo = track(new THREE.CylinderGeometry(0.32, 0.44, 0.18, 4));

    const sinkTrayGeo = track(new THREE.CylinderGeometry(0.68, 0.75, 0.16, 24));
    const cylShaftGeo = track(new THREE.CylinderGeometry(0.36, 0.42, 1, 20));
    const cylCollarGeo = track(new THREE.TorusGeometry(0.41, 0.045, 10, 24));
    const cylCapGeo = track(new THREE.CylinderGeometry(0.24, 0.36, 0.16, 20));

    const xCols = [-3.2, -1.9, -0.6, 0.7];
    for (let i = 0; i < 4; i++) {
      // Growth Tower (Compounding)
      const gTower = new THREE.Group();
      gTower.position.set(xCols[i], 0.02, -0.9);
      const base = new THREE.Mesh(plinthGeo, plinthMat);
      base.position.y = 0.11;
      base.castShadow = true;
      base.receiveShadow = true;
      const shaft = new THREE.Mesh(shaftGeo, emeraldMat);
      shaft.position.y = 0.72;
      shaft.castShadow = true;
      const collar = new THREE.Mesh(collarGeo, goldMat);
      collar.position.y = 1.25;
      const cap = new THREE.Mesh(capGeo, emeraldGlowMat);
      cap.rotation.y = Math.PI / 4;
      cap.position.y = 1.38;
      gTower.add(base, shaft, collar, cap);
      compoundingGroup.add(gTower);
      growthTowers.push({ shaft, collar, cap, h: 1 });

      // Show-Off Trap Tower (Collapsing/Draining visual)
      const sTower = new THREE.Group();
      sTower.position.set(xCols[i], 0.02, 1.45);
      const sBase = new THREE.Mesh(sinkTrayGeo, plinthMat);
      sBase.position.y = 0.08;
      sBase.receiveShadow = true;
      const sShaft = new THREE.Mesh(cylShaftGeo, coralMat);
      sShaft.position.y = 0.65;
      sShaft.castShadow = true;
      const sCollar = new THREE.Mesh(cylCollarGeo, steelMat);
      sCollar.rotation.x = Math.PI / 2;
      sCollar.position.y = 1.15;
      const sCap = new THREE.Mesh(cylCapGeo, coralCapMat);
      sCap.position.y = 1.25;
      sTower.add(sBase, sShaft, sCollar, sCap);
      compoundingGroup.add(sTower);
      showOffTowers.push({ group: sTower, shaft: sShaft, collar: sCollar, cap: sCap, h: 0.7 });
    }

    // Net Worth Advantage Beacon on Right
    const beaconGroup = new THREE.Group();
    beaconGroup.position.set(2.9, 0.02, 0.25);
    const bBaseGeo = track(new THREE.CylinderGeometry(1.05, 1.18, 0.24, 6));
    const bBase = new THREE.Mesh(bBaseGeo, plinthMat);
    bBase.position.y = 0.12;
    bBase.castShadow = true;
    const bCoreGeo = track(new THREE.CylinderGeometry(0.48, 0.48, 1, 6));
    const bCore = new THREE.Mesh(bCoreGeo, cobaltMat);
    bCore.position.y = 0.74;
    bCore.castShadow = true;
    const bCrownGeo = track(new THREE.OctahedronGeometry(0.42, 0));
    const bCrown = new THREE.Mesh(bCrownGeo, goldMat);
    bCrown.position.y = 1.65;
    beaconGroup.add(bBase, bCore, bCrown);
    compoundingGroup.add(beaconGroup);

    // =========================================================================
    // MODE B: Focus vs Distraction Gravity
    // =========================================================================
    const focusGroup = new THREE.Group();
    focusGroup.visible = false;
    scene.add(focusGroup);

    const pedBaseGeo = track(new THREE.CylinderGeometry(1.6, 1.9, 0.24, 32));
    const pedBase = new THREE.Mesh(pedBaseGeo, plinthMat);
    pedBase.position.y = 0.12;
    pedBase.receiveShadow = true;
    const pedRingGeo = track(new THREE.TorusGeometry(1.68, 0.05, 10, 48));
    const pedRing = new THREE.Mesh(pedRingGeo, cobaltMat);
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.y = 0.25;
    focusGroup.add(pedBase, pedRing);

    const gyroCore = new THREE.Group();
    gyroCore.position.set(0, 2.35, 0);
    const coreSphereGeo = track(new THREE.SphereGeometry(0.7, 32, 32));
    const coreSphere = new THREE.Mesh(coreSphereGeo, goldMat);
    coreSphere.castShadow = true;
    const innerRingGeo = track(new THREE.TorusGeometry(1.08, 0.065, 16, 48));
    const innerRing = new THREE.Mesh(innerRingGeo, emeraldGlowMat);
    const outerRingGeo = track(new THREE.TorusGeometry(1.44, 0.055, 16, 56));
    const outerRing = new THREE.Mesh(outerRingGeo, steelMat);
    outerRing.rotation.x = Math.PI / 3;
    const axisPinGeo = track(new THREE.CylinderGeometry(0.06, 0.06, 2.25, 12));
    const axisPin = new THREE.Mesh(axisPinGeo, plinthMat);
    gyroCore.add(coreSphere, innerRing, outerRing, axisPin);
    focusGroup.add(gyroCore);

    // Focus Shield Satellites
    const focusSats: THREE.Group[] = [];
    const satGeo = track(new THREE.OctahedronGeometry(0.22, 0));
    const satHaloGeo = track(new THREE.TorusGeometry(0.32, 0.025, 8, 24));
    for (let i = 0; i < 6; i++) {
      const sat = new THREE.Group();
      const body = new THREE.Mesh(satGeo, emeraldMat);
      body.castShadow = true;
      const halo = new THREE.Mesh(satHaloGeo, goldMat);
      halo.rotation.x = Math.PI / 2;
      sat.add(body, halo);
      focusGroup.add(sat);
      focusSats.push(sat);
    }

    // Orbiting Distraction Shards (InstancedMesh)
    const SHARD_COUNT = 40;
    const shardGeo = track(new THREE.TetrahedronGeometry(0.2, 0));
    const shardInstanced = new THREE.InstancedMesh(shardGeo, coralMat, SHARD_COUNT);
    shardInstanced.frustumCulled = false;
    focusGroup.add(shardInstanced);

    // =========================================================================
    // MODE C: Skill Stacking & Career Leverage
    // =========================================================================
    const leverageGroup = new THREE.Group();
    leverageGroup.visible = false;
    scene.add(leverageGroup);

    // Left: Isolated "Rote Marks Only" Pillar
    const roteGroup = new THREE.Group();
    roteGroup.position.set(-3.3, 0.02, 0);
    const rBaseGeo = track(new THREE.BoxGeometry(1.2, 0.22, 1.2));
    const rBase = new THREE.Mesh(rBaseGeo, plinthMat);
    rBase.position.y = 0.11;
    rBase.castShadow = true;
    const rShaftGeo = track(new THREE.BoxGeometry(0.68, 1, 0.68));
    const rShaft = new THREE.Mesh(rShaftGeo, steelMat);
    rShaft.position.y = 0.72;
    rShaft.castShadow = true;
    const rCapGeo = track(new THREE.BoxGeometry(0.76, 0.14, 0.76));
    const rCap = new THREE.Mesh(rCapGeo, coralCapMat);
    rCap.position.y = 1.28;
    roteGroup.add(rBase, rShaft, rCap);
    leverageGroup.add(roteGroup);

    // Right: Stacked Opportunity Hub + Interconnected Skill Nodes
    const hubCenter = new THREE.Vector3(1.6, 0.02, 0);
    const hubGroup = new THREE.Group();
    hubGroup.position.copy(hubCenter);
    const hBaseGeo = track(new THREE.CylinderGeometry(1.1, 1.25, 0.24, 8));
    const hBase = new THREE.Mesh(hBaseGeo, plinthMat);
    hBase.position.y = 0.12;
    hBase.castShadow = true;
    const hShaftGeo = track(new THREE.CylinderGeometry(0.52, 0.62, 1, 8));
    const hShaft = new THREE.Mesh(hShaftGeo, emeraldMat);
    hShaft.position.y = 0.74;
    hShaft.castShadow = true;
    const hCrownGeo = track(new THREE.OctahedronGeometry(0.42, 0));
    const hCrown = new THREE.Mesh(hCrownGeo, goldMat);
    hCrown.position.y = 1.65;
    hubGroup.add(hBase, hShaft, hCrown);
    leverageGroup.add(hubGroup);

    const skillOffsets: [number, number][] = [
      [-0.5, -2.4],
      [3.7, -2.1],
      [3.7, 2.1],
      [-0.5, 2.4],
    ];
    const skillNodes: { group: THREE.Group; shaft: THREE.Mesh; crown: THREE.Mesh; h: number }[] = [];
    const nBaseGeo = track(new THREE.CylinderGeometry(0.66, 0.76, 0.18, 6));
    const nShaftGeo = track(new THREE.CylinderGeometry(0.32, 0.38, 1, 6));
    const nCrownGeo = track(new THREE.OctahedronGeometry(0.24, 0));

    skillOffsets.forEach(([sx, sz], idx) => {
      const ng = new THREE.Group();
      ng.position.set(sx, 0.02, sz);
      const nb = new THREE.Mesh(nBaseGeo, plinthMat);
      nb.position.y = 0.09;
      nb.castShadow = true;
      const ns = new THREE.Mesh(nShaftGeo, idx % 2 === 0 ? cobaltMat : emeraldMat);
      ns.position.y = 0.6;
      ns.castShadow = true;
      const nc = new THREE.Mesh(nCrownGeo, goldMat);
      nc.position.y = 1.25;
      ng.add(nb, ns, nc);
      leverageGroup.add(ng);
      skillNodes.push({ group: ng, shaft: ns, crown: nc, h: 1 });

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(hubCenter.x, 0.4, hubCenter.z),
        new THREE.Vector3((hubCenter.x + sx) * 0.5, 1.05, sz * 0.5),
        new THREE.Vector3(sx, 0.4, sz),
      ]);
      const tubeGeo = track(new THREE.TubeGeometry(curve, 24, 0.055, 8, false));
      const tubeMesh = new THREE.Mesh(tubeGeo, emeraldGlowMat);
      leverageGroup.add(tubeMesh);
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let beaconH = 1.2;
    let roteH = 1.2;
    let hubH = 1.6;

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

      compoundingGroup.visible = activeMode === 'compounding';
      focusGroup.visible = activeMode === 'focus';
      leverageGroup.visible = activeMode === 'leverage';

      if (cameraPresetRef.current.active && cameraPresetRef.current.preset) {
        const preset = cameraPresetRef.current.preset;
        if (preset === 'iso') _targetPos.set(7.6, 5.3, 8.6);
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
        const steps = [0.25, 0.5, 0.75, 1];
        const maxRef = 1400000;
        steps.forEach((frac, idx) => {
          const days = Math.max(7, p.horizonDays * frac);
          const compVal = calcDailyCompounded(p.dailySave, 0.12, days);
          const targetG = THREE.MathUtils.clamp(
            0.45 + Math.pow(compVal / maxRef, 0.44) * 5.2,
            0.45,
            5.6
          );
          const gt = growthTowers[idx];
          gt.h = THREE.MathUtils.damp(gt.h, targetG, 7, delta);
          gt.shaft.scale.y = gt.h;
          gt.shaft.position.y = 0.22 + gt.h * 0.5;
          gt.collar.position.y = 0.22 + gt.h + 0.05;
          gt.cap.position.y = 0.22 + gt.h + 0.18;

          // Show-Off tower visually collapses/tilts slightly as FOMO spend increases
          const fomoVal = p.dailyFomoSpend * days;
          const targetS = THREE.MathUtils.clamp(
            0.28 + Math.pow(fomoVal / maxRef, 0.44) * 3.8,
            0.28,
            4.2
          );
          const st = showOffTowers[idx];
          st.h = THREE.MathUtils.damp(st.h, targetS, 7, delta);
          st.shaft.scale.y = st.h;
          st.shaft.position.y = 0.16 + st.h * 0.5;
          st.collar.position.y = 0.16 + st.h + 0.04;
          st.cap.position.y = 0.16 + st.h + 0.14;
          const wobbleTilt = THREE.MathUtils.clamp((p.dailyFomoSpend / 1000) * 0.09, 0, 0.11);
          st.group.rotation.z = Math.sin(elapsed * 2 + idx) * wobbleTilt;
        });

        const totalComp = calcDailyCompounded(p.dailySave, 0.12, p.horizonDays);
        const targetB = THREE.MathUtils.clamp(
          0.6 + Math.pow(totalComp / maxRef, 0.45) * 4.5,
          0.6,
          5.0
        );
        beaconH = THREE.MathUtils.damp(beaconH, targetB, 6, delta);
        bCore.scale.y = beaconH;
        bCore.position.y = 0.24 + beaconH * 0.5;
        bCrown.position.y = 0.24 + beaconH + 0.55 + Math.sin(elapsed * 2.2) * 0.08;
        bCrown.rotation.y += delta * 1.0;
      } else if (activeMode === 'focus') {
        const habitScale = THREE.MathUtils.clamp(p.focusHabit / 100, 0.2, 1.3);
        const distScale = THREE.MathUtils.clamp(p.distractionLoad / 100, 0.05, 1.1);

        gyroCore.position.x = Math.sin(elapsed * 4.5) * distScale * 0.28;
        gyroCore.position.z = Math.cos(elapsed * 3.8) * distScale * 0.28;
        coreSphere.scale.setScalar(0.85 + habitScale * 0.35);
        innerRing.rotation.y += delta * (1.2 + habitScale);
        innerRing.rotation.z += delta * 0.6;
        outerRing.rotation.x += delta * 0.4;
        outerRing.rotation.y -= delta * (0.6 + distScale * 1.1);

        const activeSats = Math.max(1, Math.min(6, Math.round((p.focusHabit / 100) * 6)));
        focusSats.forEach((sat, idx) => {
          sat.visible = idx < activeSats;
          const ang = elapsed * (0.85 + idx * 0.12) + (idx * Math.PI * 2) / activeSats;
          const rad = 2.1 + (idx % 2) * 0.4;
          sat.position.set(
            Math.cos(ang) * rad,
            2.35 + Math.sin(ang * 2) * 0.3,
            Math.sin(ang) * rad
          );
          sat.rotation.y += delta * 1.5;
        });

        const visibleShards = Math.max(2, Math.round(distScale * SHARD_COUNT));
        // When focusHabit is strong, shards are pushed far out and shrunk; when distractionLoad is high, they pull inward and enlarge
        const pullRadius = 4.9 - distScale * 2.2 + habitScale * 0.8;
        const shardSize = 0.55 + distScale * 0.9 - habitScale * 0.25;
        for (let i = 0; i < SHARD_COUNT; i++) {
          if (i >= visibleShards) {
            _dummy.scale.setScalar(0.0001);
            _dummy.position.set(0, -10, 0);
          } else {
            const r = pullRadius + (i % 5) * 0.42;
            const spd = 0.55 + (i % 4) * 0.25;
            const ang = elapsed * spd + i * 1.13;
            _dummy.position.set(
              Math.cos(ang) * r,
              1.1 + (i % 7) * 0.4 + Math.sin(elapsed * 2 + i) * 0.2,
              Math.sin(ang) * r
            );
            _dummy.rotation.set(elapsed + i, elapsed * 0.9, i);
            _dummy.scale.setScalar(Math.max(0.25, shardSize));
          }
          _dummy.updateMatrix();
          shardInstanced.setMatrixAt(i, _dummy.matrix);
        }
        shardInstanced.instanceMatrix.needsUpdate = true;
      } else {
        // Skill Stacking & Career Leverage
        const targetRote = THREE.MathUtils.clamp(0.7 + (p.roteMarks / 100) * 1.4, 0.7, 2.1);
        roteH = THREE.MathUtils.damp(roteH, targetRote, 7, delta);
        rShaft.scale.y = roteH;
        rShaft.position.y = 0.22 + roteH * 0.5;
        rCap.position.y = 0.22 + roteH + 0.07;

        const targetHub = THREE.MathUtils.clamp(
          1.0 + (p.stackedSkills / 4) * 2.4 + (p.aiLeverage / 5) * 1.8,
          1.0,
          5.2
        );
        hubH = THREE.MathUtils.damp(hubH, targetHub, 7, delta);
        hShaft.scale.y = hubH;
        hShaft.position.y = 0.24 + hubH * 0.5;
        hCrown.position.y = 0.24 + hubH + 0.5 + Math.sin(elapsed * 2) * 0.08;
        hCrown.rotation.y += delta * 0.85;

        skillNodes.forEach((node, idx) => {
          const unlocked = idx < p.stackedSkills;
          const targetN = unlocked ? 1.4 + (p.aiLeverage / 5) * 1.8 : 0.25;
          node.h = THREE.MathUtils.damp(node.h, targetN, 7, delta);
          node.shaft.scale.y = node.h;
          node.shaft.position.y = 0.18 + node.h * 0.5;
          node.crown.visible = unlocked;
          node.crown.position.y = 0.18 + node.h + 0.35 + Math.sin(elapsed * 2 + idx) * 0.06;
          node.crown.rotation.y += delta * 1.2;
        });
      }

      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 440;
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
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const switchMode = (nextMode: Sim3DMode) => {
    setMode(nextMode);
    onExploreMode(nextMode);
  };

  const triggerPreset = (preset: CameraPreset) => {
    cameraPresetRef.current = { preset, active: true };
  };

  return (
    <section id="zone-3d" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-4 pb-10">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-400">
            Zone 1 · 3D Future Simulator · {exploredModes.length}/3 modes explored
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Play With Your Future in Real-Time 3D
          </h2>
        </div>

        {/* 3D Mode Switcher */}
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#111827] p-1"
          role="tablist"
          aria-label="3D Simulator Modes"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'compounding'}
            onClick={() => switchMode('compounding')}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'compounding'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Compounding vs Show-Off
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'focus'}
            onClick={() => switchMode('focus')}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'focus'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Focus vs Distraction Gravity
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'leverage'}
            onClick={() => switchMode('leverage')}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'leverage'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Skill Stacking Leverage
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0A101E]">
        {/* Top Live Readout Strip */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/90 bg-[#0D1424] px-5 py-3.5">
          {mode === 'compounding' && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div>
                <div className="text-[11px] font-medium text-emerald-400">
                  Emerald Towers · {metrics.horizonLabel} Compounded
                </div>
                <div className="font-mono text-lg font-bold text-white tabular-nums">
                  {formatINR(metrics.compoundedCorpus)}
                </div>
              </div>
              <div className="hidden h-7 w-px bg-slate-800 sm:block" />
              <div>
                <div className="text-[11px] font-medium text-rose-400">
                  Coral Towers · Show-Off / FOMO Burnt
                </div>
                <div className="font-mono text-lg font-bold text-rose-200 tabular-nums">
                  {formatINR(metrics.fomoWasted)}
                </div>
              </div>
              <div className="hidden h-7 w-px bg-slate-800 sm:block" />
              <div className="flex items-center gap-1.5">
                {([
                  [30, '30 Days'],
                  [365, '1 Year'],
                  [1825, '5 Years'],
                ] as const).map(([days, lbl]) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => {
                      setParams((prev) => ({ ...prev, horizonDays: days }));
                      onExploreMode('compounding');
                    }}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                      params.horizonDays === days
                        ? 'bg-amber-400 text-slate-950'
                        : 'border border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === 'focus' && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div>
                <div className="text-[11px] font-medium text-emerald-400">
                  Core Energy Stability
                </div>
                <div className="font-mono text-lg font-bold text-white tabular-nums">
                  {metrics.focusScore}% Locked-In
                </div>
              </div>
              <div className="hidden h-7 w-px bg-slate-800 sm:block" />
              <div>
                <div className="text-[11px] font-medium text-sky-400">
                  Annual Deep Hours Reclaimed
                </div>
                <div className="font-mono text-lg font-bold text-sky-200 tabular-nums">
                  {metrics.yearlyReclaimed} hrs/yr
                </div>
              </div>
              <div className="hidden h-7 w-px bg-slate-800 sm:block" />
              <div className="text-xs text-slate-400">
                Coral shards = Reels, Notifications & Overthinking
              </div>
            </div>
          )}

          {mode === 'leverage' && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div>
                <div className="text-[11px] font-medium text-slate-400">
                  Left Pillar · Rote Marks Alone
                </div>
                <div className="font-mono text-lg font-bold text-slate-300 tabular-nums">
                  {metrics.roteScore}x Baseline
                </div>
              </div>
              <div className="hidden h-7 w-px bg-slate-800 sm:block" />
              <div>
                <div className="text-[11px] font-medium text-emerald-400">
                  Right Hub · Stacked Skills + AI
                </div>
                <div className="font-mono text-lg font-bold text-emerald-300 tabular-nums">
                  {metrics.stackedMultiplier}x Opportunities
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => triggerPreset('iso')}
              className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              Iso
            </button>
            <button
              type="button"
              onClick={() => triggerPreset('front')}
              className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => triggerPreset('top')}
              className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              Top
            </button>
            <button
              type="button"
              onClick={() => {
                setParams(AGE_PROFILES[ageMode].visualizerDefaults);
                triggerPreset('iso');
              }}
              aria-label="Reset 3D view"
              className="rounded-md border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 3D Canvas Viewport */}
        <div className="relative h-[360px] sm:h-[430px] w-full">
          {webglUnavailable ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center text-slate-300">
              <Box className="h-10 w-10 text-emerald-400" />
              <p className="text-sm font-semibold text-white">3D Stage Ready in Fallback Mode</p>
              <p className="max-w-md text-xs text-slate-400">
                Use the live sliders below to simulate your compounding, focus, and skill stack numbers.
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
              className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-700 bg-[#111827] px-3 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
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
              <div className="pointer-events-auto w-full max-w-4xl rounded-xl border border-slate-700 bg-[#111827]/95 p-4 shadow-xl">
                {mode === 'compounding' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <div className="mb-1.5 flex justify-between text-xs">
                        <span className="text-slate-300">Daily Save / Skill</span>
                        <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                          {formatINR(params.dailySave)}/day
                        </span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={1000}
                        step={10}
                        value={params.dailySave}
                        onChange={(e) => {
                          setParams((p) => ({ ...p, dailySave: Number(e.target.value) }));
                          onExploreMode('compounding');
                        }}
                        className="lab-slider w-full bg-slate-700"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex justify-between text-xs">
                        <span className="text-slate-300">Impulse / FOMO Spend</span>
                        <span className="font-mono font-semibold text-rose-400 tabular-nums">
                          {formatINR(params.dailyFomoSpend)}/day
                        </span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={1000}
                        step={10}
                        value={params.dailyFomoSpend}
                        onChange={(e) => {
                          setParams((p) => ({ ...p, dailyFomoSpend: Number(e.target.value) }));
                          onExploreMode('compounding');
                        }}
                        className="lab-slider w-full bg-slate-700"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex justify-between text-xs">
                        <span className="text-slate-300">Time Horizon</span>
                        <span className="font-mono font-semibold text-amber-300 tabular-nums">
                          {metrics.horizonLabel}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={30}
                        max={1825}
                        step={30}
                        value={params.horizonDays}
                        onChange={(e) => {
                          setParams((p) => ({ ...p, horizonDays: Number(e.target.value) }));
                          onExploreMode('compounding');
                        }}
                        className="lab-slider w-full bg-slate-700"
                      />
                    </div>
                  </div>
                )}

                {mode === 'focus' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <div className="mb-1.5 flex justify-between text-xs">
                        <span className="text-slate-300">Focus Habit Strength</span>
                        <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                          {params.focusHabit}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={params.focusHabit}
                        onChange={(e) => {
                          setParams((p) => ({ ...p, focusHabit: Number(e.target.value) }));
                          onExploreMode('focus');
                        }}
                        className="lab-slider w-full bg-slate-700"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex justify-between text-xs">
                        <span className="text-slate-300">Distraction Pull (Reels / Pings)</span>
                        <span className="font-mono font-semibold text-rose-400 tabular-nums">
                          {params.distractionLoad}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={params.distractionLoad}
                        onChange={(e) => {
                          setParams((p) => ({ ...p, distractionLoad: Number(e.target.value) }));
                          onExploreMode('focus');
                        }}
                        className="lab-slider w-full bg-slate-700"
                      />
                    </div>
                  </div>
                )}

                {mode === 'leverage' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <div className="mb-1.5 flex justify-between text-xs">
                        <span className="text-slate-300">Rote Exam Marks</span>
                        <span className="font-mono font-semibold text-slate-300 tabular-nums">
                          {params.roteMarks}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={40}
                        max={98}
                        step={2}
                        value={params.roteMarks}
                        onChange={(e) => {
                          setParams((p) => ({ ...p, roteMarks: Number(e.target.value) }));
                          onExploreMode('leverage');
                        }}
                        className="lab-slider w-full bg-slate-700"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex justify-between text-xs">
                        <span className="text-slate-300">Practical Skills Stacked</span>
                        <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                          {params.stackedSkills} skills
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={4}
                        step={1}
                        value={params.stackedSkills}
                        onChange={(e) => {
                          setParams((p) => ({ ...p, stackedSkills: Number(e.target.value) }));
                          onExploreMode('leverage');
                        }}
                        className="lab-slider w-full bg-slate-700"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex justify-between text-xs">
                        <span className="text-slate-300">AI & Digital Multiplier</span>
                        <span className="font-mono font-semibold text-amber-300 tabular-nums">
                          {params.aiLeverage}x
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        value={params.aiLeverage}
                        onChange={(e) => {
                          setParams((p) => ({ ...p, aiLeverage: Number(e.target.value) }));
                          onExploreMode('leverage');
                        }}
                        className="lab-slider w-full bg-slate-700"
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
