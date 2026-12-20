'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface HeroKitSlide {
  id: string;
  name: string;
  image: string;
  aspect: number; // width / height de la photo officielle originale
}

interface BotanicalHero3DProps {
  slides: HeroKitSlide[];
  activeSlideIndex: number;
  reducedMotion: boolean;
  isMobile: boolean;
  onReady?: () => void;
  onWebGLError?: () => void;
}

// ============================================================================
// SHADERS GLSL — FEUILLAGES 3D AU VENT, RAYONS SOLAIRES & PARTICULES DORÉES
// ============================================================================

const LEAF_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uWindStrength;
  uniform float uSeed;
  uniform float uGustPhase;
  varying vec2 vUv;
  varying float vBend;
  varying float vNormalShade;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // vUv.y = 0 à la tige (point d'attache), 1 à la pointe de la feuille
    float tip = clamp(uv.y, 0.0, 1.0);
    float bendFactor = tip * tip;
    vBend = bendFactor;

    // Rafales irrégulières multi-octaves (évite toute oscillation mécanique répétitive)
    float gustSlow = 0.65 + 0.35 * sin(uTime * 0.47 + uGustPhase) * cos(uTime * 0.29 - uSeed * 0.7);
    float gustQuick = 0.18 * sin(uTime * 1.15 + uSeed * 2.3);
    float windAmp = (gustSlow + gustQuick) * uWindStrength;

    // Balancement global de la feuille + déformation naturelle vers la pointe
    float swayX = sin(uTime * 1.05 + uSeed * 4.1 + tip * 1.8) * 0.24 * bendFactor * windAmp;
    float swayZ = cos(uTime * 0.88 + uSeed * 2.9 + tip * 1.4) * 0.18 * bendFactor * windAmp;

    // Frémissement individuel des bords de la feuille
    float edgeDist = abs(uv.x - 0.5) * 2.0;
    float flutter = sin(uTime * 2.6 + uSeed * 7.3 + uv.y * 5.2) * 0.045 * edgeDist * tip * windAmp;

    // Légère torsion organique autour de la nervure centrale
    float twistAngle = sin(uTime * 0.78 + uSeed * 3.7) * 0.14 * tip * windAmp;
    float c = cos(twistAngle);
    float s = sin(twistAngle);
    float rx = pos.x * c - pos.z * s;
    float rz = pos.x * s + pos.z * c;

    pos.x = rx + swayX;
    pos.z = rz + swayZ + flutter;
    pos.y -= abs(swayX) * 0.08 * tip;

    vNormalShade = clamp(0.55 + 0.45 * sin(uv.y * 2.2 + 0.4) + 0.15 * (1.0 - edgeDist), 0.0, 1.0);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const LEAF_FRAGMENT_SHADER = `
  uniform vec3 uBaseColor;
  uniform vec3 uTipColor;
  uniform vec3 uSunColor;
  uniform float uOpacity;
  uniform float uSoftEdge;
  uniform float uSunIntensity;
  varying vec2 vUv;
  varying float vBend;
  varying float vNormalShade;

  void main() {
    float x = (vUv.x - 0.5) * 2.0;
    float y = vUv.y;

    // Silhouette botanique effilée avec courbure naturelle
    float widthProfile = sin(pow(clamp(y, 0.001, 0.999), 0.68) * 3.14159265) * (1.0 - 0.1 * y);
    float distToEdge = widthProfile - abs(x);
    if (distToEdge < 0.0) discard;

    // Nervure centrale et nervures secondaires diagonales subtiles
    float midrib = exp(-abs(x) * 28.0) * (1.0 - y * 0.65);
    float veinWave = sin((y * 16.0 - abs(x) * 8.5) * 3.14159);
    float secondaryVeins = smoothstep(0.65, 1.0, veinWave) * 0.08 * (1.0 - abs(x));

    // Dégradé botanique naturel + lueur chaude translucide (subsurface scattering)
    vec3 col = mix(uBaseColor, uTipColor, pow(y, 0.85) * 0.85 + 0.1);
    col += vec3(0.06, 0.11, 0.04) * midrib + vec3(0.04, 0.08, 0.03) * secondaryVeins;

    // Reflet solaire chaud sur les bords et la pointe
    float rimGlow = (1.0 - smoothstep(0.0, 0.28, distToEdge)) * 0.45 + pow(y, 1.8) * 0.35;
    col = mix(col, uSunColor, clamp(rimGlow * uSunIntensity, 0.0, 0.52));
    col *= (0.78 + 0.28 * vNormalShade);

    float alpha = smoothstep(0.0, uSoftEdge, distToEdge) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

const SUNBEAM_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SUNBEAM_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uSeed;
  uniform float uIntensity;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;
  varying vec2 vUv;

  void main() {
    float radialX = 1.0 - abs(vUv.x - 0.5) * 2.0;
    float beamCore = pow(clamp(radialX, 0.0, 1.0), 2.0);

    float fadeTop = smoothstep(1.0, 0.68, vUv.y);
    float fadeBottom = smoothstep(0.0, 0.52, vUv.y);
    float verticalMask = fadeTop * fadeBottom;

    // Filtrage organique à travers la canopée en mouvement
    float shimmer1 = 0.5 + 0.5 * sin(vUv.x * 13.0 + uTime * 0.48 + uSeed * 2.1);
    float shimmer2 = 0.5 + 0.5 * sin(vUv.x * 21.0 - uTime * 0.34 + vUv.y * 2.4 + uSeed * 4.3);
    float canopyFilter = 0.6 + 0.25 * shimmer1 + 0.15 * shimmer2;

    // Cycle doux de 9 à 11 secondes sans répétition perceptible
    float breathe = 0.78 + 0.14 * sin(uTime * 0.56 + uSeed) + 0.08 * cos(uTime * 0.91 - uSeed * 1.4);

    float alpha = beamCore * verticalMask * canopyFilter * breathe * uIntensity;
    vec3 color = mix(uColorOuter, uColorInner, beamCore * 0.75 + (1.0 - vUv.y) * 0.25);

    gl_FragColor = vec4(color, alpha);
  }
`;

const MOTE_VERTEX_SHADER = `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += mod(uTime * 0.1 + aPhase * 5.2, 5.6) - 2.8;
    pos.x += sin(uTime * 0.38 + aPhase * 6.283) * 0.34 + cos(uTime * 0.24 + aPhase * 3.1) * 0.15;
    pos.z += cos(uTime * 0.31 + aPhase * 4.7) * 0.2;

    float life = sin(((pos.y + 2.8) / 5.6) * 3.14159265);
    float sparkle = 0.45 + 0.55 * sin(uTime * 1.45 + aPhase * 17.0);
    vAlpha = clamp(life * (0.3 + 0.7 * sparkle), 0.0, 0.85);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aScale * (215.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const MOTE_FRAGMENT_SHADER = `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.2);
    vec3 col = mix(vec3(0.86, 0.92, 0.68), vec3(1.0, 0.97, 0.85), glow);
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

// ============================================================================
// GÉOMÉTRIES & TEXTURES PROCÉDURALES LÉGÈRES
// ============================================================================

function createCurvedLeafGeometry(width = 1.0, length = 2.0): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(width, length, 10, 16);
  // Déplace le pivot à la base de la tige (y = 0 -> length) pour une oscillation réaliste
  geo.translate(0, length * 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const ny = y / length;
    // Courbure botanique arquée vers l'avant + léger creux au centre
    const archZ = -0.28 * ny * ny + 0.08 * Math.sin(ny * Math.PI) * (1.0 - (x / (width * 0.5)) ** 2);
    pos.setZ(i, archZ);
  }
  geo.computeVertexNormals();
  return geo;
}

function createTravertineCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#EFE7DA');
    grad.addColorStop(0.5, '#E4D6C1');
    grad.addColorStop(1, '#D7C5AC');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Veines minérales douces façon travertin naturel
    for (let i = 0; i < 42; i++) {
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(255, 252, 247, 0.32)' : 'rgba(138, 118, 92, 0.14)';
      ctx.lineWidth = 1 + (i % 4) * 1.2;
      ctx.beginPath();
      const y = (i / 42) * 512;
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 64) {
        ctx.lineTo(x, y + Math.sin(x * 0.015 + i) * 7);
      }
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createHaloCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 250);
    grad.addColorStop(0, 'rgba(252, 245, 224, 0.48)');
    grad.addColorStop(0.45, 'rgba(205, 226, 152, 0.24)');
    grad.addColorStop(0.75, 'rgba(140, 168, 138, 0.08)');
    grad.addColorStop(1, 'rgba(16, 47, 32, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Fin cercle lumineux architectural
    ctx.strokeStyle = 'rgba(232, 220, 199, 0.34)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(256, 256, 188, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedFrameAlphaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 512, 512);
    const r = 38;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(512 - r, 0);
    ctx.quadraticCurveTo(512, 0, 512, r);
    ctx.lineTo(512, 512 - r);
    ctx.quadraticCurveTo(512, 512, 512 - r, 512);
    ctx.lineTo(r, 512);
    ctx.quadraticCurveTo(0, 512, 0, 512 - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fill();
  }
  return new THREE.CanvasTexture(canvas);
}

interface FallingLeafState {
  mesh: THREE.Mesh;
  baseX: number;
  startY: number;
  endY: number;
  baseZ: number;
  speed: number;
  swayFreq: number;
  swayAmp: number;
  rotSpeedX: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  phase: number;
}

export default function BotanicalHero3D({
  slides,
  activeSlideIndex,
  reducedMotion,
  isMobile,
  onReady,
  onWebGLError,
}: BotanicalHero3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(activeSlideIndex);
  const onReadyRef = useRef(onReady);
  const onWebGLErrorRef = useRef(onWebGLError);

  activeIndexRef.current = activeSlideIndex;
  onReadyRef.current = onReady;
  onWebGLErrorRef.current = onWebGLError;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      onWebGLErrorRef.current?.();
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.45 : 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x102f20, 0.068);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 45);
    const isDesktopLayout = () => (container.clientWidth || window.innerWidth) >= 1024;
    const baseCamZ = isDesktopLayout() ? 7.5 : 8.2;
    camera.position.set(0, 0.25, baseCamZ);

    // Lumières chaudes Natural Luxury
    const ambientLight = new THREE.AmbientLight(0xf7f2e6, 0.88);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.55);
    sunLight.position.set(-4.5, 6.2, 5.0);
    scene.add(sunLight);

    const rimLight = new THREE.PointLight(0xdde9c5, 1.4, 16);
    rimLight.position.set(3.2, 2.4, -1.8);
    scene.add(rimLight);

    const roseWarmFill = new THREE.PointLight(0xf5e5e9, 0.55, 12);
    roseWarmFill.position.set(1.5, -1.2, 4.2);
    scene.add(roseWarmFill);

    // =========================================================================
    // GROUPE VITRINE PRODUIT & SOCLE NATUREL (STABLE & FIDÈLE AUX KITS OFFICIELS)
    // =========================================================================
    const stageGroup = new THREE.Group();
    const updateStagePlacement = () => {
      if (isDesktopLayout()) {
        stageGroup.position.set(1.75, -0.22, 0.2);
        stageGroup.scale.setScalar(1.0);
      } else {
        stageGroup.position.set(0, -0.35, 0.0);
        stageGroup.scale.setScalar(0.84);
      }
    };
    updateStagePlacement();
    scene.add(stageGroup);

    // Textures procédurales pour le socle en travertin naturel et le halo
    const travertineTex = createTravertineCanvasTexture();
    const haloTex = createHaloCanvasTexture();
    const roundedAlphaTex = createRoundedFrameAlphaTexture();

    // Halo lumineux subtil derrière les kits (pulsation très douce, jamais en rotation)
    const haloGeo = new THREE.PlaneGeometry(5.1, 5.1);
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.set(0, 0.35, -0.75);
    stageGroup.add(haloMesh);

    // Socle naturel en pierre travertin & bois noble à deux niveaux
    const stoneTopGeo = new THREE.CylinderGeometry(1.78, 1.88, 0.24, 48);
    const stoneMat = new THREE.MeshStandardMaterial({
      map: travertineTex,
      roughness: 0.62,
      metalness: 0.04,
      color: 0xf4ede0,
    });
    const stoneTop = new THREE.Mesh(stoneTopGeo, stoneMat);
    stoneTop.position.set(0, -1.42, 0.0);
    stageGroup.add(stoneTop);

    const woodBaseGeo = new THREE.CylinderGeometry(1.94, 2.08, 0.36, 48);
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x3b2c20,
      roughness: 0.82,
      metalness: 0.05,
    });
    const woodBase = new THREE.Mesh(woodBaseGeo, woodMat);
    woodBase.position.set(0, -1.72, 0.0);
    stageGroup.add(woodBase);

    // Filet doré champagne très fin sur la tranche du socle
    const ringGeo = new THREE.TorusGeometry(1.83, 0.015, 12, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xe8dcc7,
      roughness: 0.32,
      metalness: 0.65,
    });
    const plinthRing = new THREE.Mesh(ringGeo, ringMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.set(0, -1.3, 0.0);
    stageGroup.add(plinthRing);

    // Ombre douce de contact posée sur le marbre
    const shadowGeo = new THREE.CircleGeometry(1.48, 40);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x091b12,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -1.29, 0.04);
    stageGroup.add(contactShadow);

    // Cadre architectural minimaliste + Photographies officielles des kits complets
    const loader = new THREE.TextureLoader();
    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const kitMeshes: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      geo: THREE.PlaneGeometry;
      bezel: THREE.Mesh;
      bezelMat: THREE.MeshStandardMaterial;
      bezelGeo: THREE.PlaneGeometry;
      tex: THREE.Texture;
    }> = [];

    let loadedCount = 0;
    const baseHeight = 2.68;

    slides.forEach((slide, idx) => {
      const planeW = Math.min(3.35, baseHeight * slide.aspect);
      const planeH = planeW / slide.aspect;

      const tex = loader.load(slide.image, () => {
        loadedCount += 1;
        if (loadedCount === 1) {
          onReadyRef.current?.();
        }
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      tex.generateMipmaps = true;

      // Cadre champagne très fin derrière la photo officielle pour la profondeur 3D
      const bezelGeo = new THREE.PlaneGeometry(planeW + 0.11, planeH + 0.11);
      const bezelMat = new THREE.MeshStandardMaterial({
        color: 0xf7f2e7,
        alphaMap: roundedAlphaTex,
        transparent: true,
        opacity: idx === activeIndexRef.current ? 0.94 : 0,
        roughness: 0.45,
        metalness: 0.15,
      });
      const bezel = new THREE.Mesh(bezelGeo, bezelMat);
      bezel.position.set(0, -1.28 + planeH * 0.5 + 0.07, -0.025);
      stageGroup.add(bezel);

      // Photographie officielle complète — toneMapped: false pour 100 % de fidélité couleur/étiquettes
      const geo = new THREE.PlaneGeometry(planeW, planeH);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        alphaMap: roundedAlphaTex,
        transparent: true,
        opacity: idx === activeIndexRef.current ? 1 : 0,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, -1.28 + planeH * 0.5 + 0.07, 0.02);
      mesh.renderOrder = 2;
      stageGroup.add(mesh);

      kitMeshes.push({ mesh, mat, geo, bezel, bezelMat, bezelGeo, tex });
    });

    // =========================================================================
    // FEUILLAGES TROPICAUX 3D MULTI-PROFONDEURS (VERTEX DISPLACEMENT GLSL)
    // =========================================================================
    const leafGeo = createCurvedLeafGeometry(1.05, 2.35);
    const leafMaterials: THREE.ShaderMaterial[] = [];

    interface LeafSpec {
      pos: [number, number, number];
      rot: [number, number, number];
      scale: [number, number, number];
      baseColor: string;
      tipColor: string;
      wind: number;
      seed: number;
      opacity: number;
      softEdge: number;
      sunIntensity: number;
    }

    const desktopLeaves: LeafSpec[] = [
      // ARRIÈRE-PLAN CANOPÉE PROFONDE (z: -3.2 à -1.6)
      { pos: [-4.6, -2.6, -2.5], rot: [0.18, 0.25, -0.45], scale: [1.5, 1.75, 1], baseColor: '#0E281B', tipColor: '#2E5B37', wind: 0.72, seed: 1.1, opacity: 0.92, softEdge: 0.07, sunIntensity: 0.35 },
      { pos: [-3.2, 2.6, -2.8], rot: [0.25, 0.3, -2.4], scale: [1.55, 1.85, 1], baseColor: '#102F20', tipColor: '#3E6E3B', wind: 0.85, seed: 2.3, opacity: 0.88, softEdge: 0.08, sunIntensity: 0.48 },
      { pos: [0.1, 2.9, -2.6], rot: [0.22, -0.1, -2.85], scale: [1.35, 1.65, 1], baseColor: '#123322', tipColor: '#4E7D41', wind: 0.78, seed: 3.4, opacity: 0.85, softEdge: 0.08, sunIntensity: 0.55 },
      { pos: [4.2, 2.5, -2.3], rot: [0.2, -0.35, 2.35], scale: [1.6, 1.9, 1], baseColor: '#0F2C1D', tipColor: '#3B6A37', wind: 0.8, seed: 4.7, opacity: 0.9, softEdge: 0.07, sunIntensity: 0.45 },
      { pos: [4.9, -2.4, -2.1], rot: [0.15, -0.3, 0.42], scale: [1.55, 1.8, 1], baseColor: '#102F20', tipColor: '#43733B', wind: 0.75, seed: 5.5, opacity: 0.92, softEdge: 0.07, sunIntensity: 0.4 },

      // PLAN MOYEN AUTOUR DU SOCLE & DES PRODUITS (z: -1.1 à +0.5)
      { pos: [0.15, -2.05, -0.85], rot: [0.1, 0.2, 0.48], scale: [0.95, 1.25, 1], baseColor: '#193C29', tipColor: '#69974B', wind: 1.05, seed: 6.2, opacity: 0.96, softEdge: 0.04, sunIntensity: 0.62 },
      { pos: [0.35, -2.15, -0.55], rot: [0.16, 0.32, 0.86], scale: [0.85, 1.05, 1], baseColor: '#1E4A30', tipColor: '#7DA856', wind: 1.15, seed: 7.1, opacity: 0.96, softEdge: 0.04, sunIntensity: 0.68 },
      { pos: [3.35, -2.0, -0.8], rot: [0.12, -0.25, -0.44], scale: [1.05, 1.32, 1], baseColor: '#193C29', tipColor: '#629046', wind: 1.0, seed: 8.4, opacity: 0.96, softEdge: 0.04, sunIntensity: 0.58 },
      { pos: [3.55, -2.1, -0.4], rot: [0.18, -0.35, -0.82], scale: [0.92, 1.15, 1], baseColor: '#215034', tipColor: '#8CA86A', wind: 1.18, seed: 9.2, opacity: 0.95, softEdge: 0.04, sunIntensity: 0.72 },
      { pos: [2.4, -2.25, -1.05], rot: [0.05, -0.1, -0.15], scale: [0.9, 1.45, 1], baseColor: '#163825', tipColor: '#527B3C', wind: 0.95, seed: 10.6, opacity: 0.94, softEdge: 0.05, sunIntensity: 0.55 },
      { pos: [1.1, -2.2, -1.0], rot: [0.08, 0.12, 0.18], scale: [0.88, 1.4, 1], baseColor: '#163825', tipColor: '#5E8A45', wind: 0.98, seed: 11.3, opacity: 0.94, softEdge: 0.05, sunIntensity: 0.6 },

      // CÔTÉ GAUCHE — ENCADREMENT BOTANIQUE SUBTIL (laisse le texte parfaitement lisible)
      { pos: [-5.1, -2.3, -0.4], rot: [0.14, 0.35, -0.58], scale: [1.2, 1.5, 1], baseColor: '#133422', tipColor: '#48763C', wind: 1.1, seed: 12.1, opacity: 0.85, softEdge: 0.06, sunIntensity: 0.42 },
      { pos: [-5.2, 2.2, -0.5], rot: [0.18, 0.3, -2.25], scale: [1.15, 1.42, 1], baseColor: '#123120', tipColor: '#4E7D41', wind: 1.05, seed: 13.7, opacity: 0.8, softEdge: 0.06, sunIntensity: 0.52 },
      { pos: [5.1, 1.9, -0.3], rot: [0.14, -0.35, 2.2], scale: [1.25, 1.55, 1], baseColor: '#163A26', tipColor: '#67944C', wind: 1.12, seed: 14.4, opacity: 0.88, softEdge: 0.05, sunIntensity: 0.65 },
      { pos: [5.15, -1.9, 0.25], rot: [0.12, -0.38, 0.72], scale: [1.15, 1.45, 1], baseColor: '#193C29', tipColor: '#76A054', wind: 1.2, seed: 15.8, opacity: 0.9, softEdge: 0.05, sunIntensity: 0.65 },

      // PREMIER PLAN CINÉMATOGRAPHIQUE (profondeur de champ douce sur les bords extérieurs)
      { pos: [4.75, -2.4, 2.45], rot: [-0.08, -0.4, 0.62], scale: [1.25, 1.45, 1], baseColor: '#112D1E', tipColor: '#4B773C', wind: 1.32, seed: 16.5, opacity: 0.44, softEdge: 0.16, sunIntensity: 0.5 },
      { pos: [4.95, 2.35, 2.3], rot: [0.12, -0.32, 2.42], scale: [1.18, 1.38, 1], baseColor: '#112D1E', tipColor: '#568544', wind: 1.28, seed: 17.9, opacity: 0.38, softEdge: 0.18, sunIntensity: 0.55 },
      { pos: [-4.95, -2.45, 2.4], rot: [-0.06, 0.38, -0.58], scale: [1.22, 1.42, 1], baseColor: '#0E2619', tipColor: '#3C6634', wind: 1.24, seed: 18.4, opacity: 0.34, softEdge: 0.18, sunIntensity: 0.4 },
    ];

    const activeLeaves = isMobile
      ? desktopLeaves.filter((_, i) => i % 2 === 0 && i < 14)
      : desktopLeaves;

    for (const spec of activeLeaves) {
      const mat = new THREE.ShaderMaterial({
        vertexShader: LEAF_VERTEX_SHADER,
        fragmentShader: LEAF_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uWindStrength: { value: spec.wind },
          uSeed: { value: spec.seed },
          uGustPhase: { value: spec.seed * 0.65 },
          uBaseColor: { value: new THREE.Color(spec.baseColor) },
          uTipColor: { value: new THREE.Color(spec.tipColor) },
          uSunColor: { value: new THREE.Color('#F5E8C7') },
          uOpacity: { value: spec.opacity },
          uSoftEdge: { value: spec.softEdge },
          uSunIntensity: { value: spec.sunIntensity },
        },
        transparent: true,
        depthWrite: spec.opacity > 0.85,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(leafGeo, mat);
      mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      mesh.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
      mesh.scale.set(spec.scale[0], spec.scale[1], spec.scale[2]);
      scene.add(mesh);
      leafMaterials.push(mat);
    }

    // =========================================================================
    // FEUILLES 3D QUI SE DÉTACHENT ET TOMBENT LENTEMENT (DONT PREMIER PLAN)
    // =========================================================================
    const fallingGeo = createCurvedLeafGeometry(0.42, 0.82);
    fallingGeo.translate(0, -0.41, 0); // Centre le pivot pour les rotations pendant la chute
    const fallingLeaves: FallingLeafState[] = [];
    const fallingMats: THREE.ShaderMaterial[] = [];
    const fallingCount = isMobile ? 6 : 13;

    for (let i = 0; i < fallingCount; i++) {
      const isForeground = i < (isMobile ? 2 : 4);
      const seed = (i + 1) * 3.17;
      const mat = new THREE.ShaderMaterial({
        vertexShader: LEAF_VERTEX_SHADER,
        fragmentShader: LEAF_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uWindStrength: { value: 0.7 },
          uSeed: { value: seed },
          uGustPhase: { value: seed * 0.45 },
          uBaseColor: { value: new THREE.Color(isForeground ? '#245232' : '#35683B') },
          uTipColor: { value: new THREE.Color(isForeground ? '#94B86B' : '#B9D489') },
          uSunColor: { value: new THREE.Color('#FFF5D8') },
          uOpacity: { value: isForeground ? 0.56 : 0.82 },
          uSoftEdge: { value: isForeground ? 0.14 : 0.05 },
          uSunIntensity: { value: 0.65 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(fallingGeo, mat);
      const scale = isForeground ? 0.95 + (i % 3) * 0.22 : 0.55 + (i % 4) * 0.14;
      mesh.scale.setScalar(scale);

      const state: FallingLeafState = {
        mesh,
        baseX: -4.2 + ((i * 1.73) % 8.6),
        startY: 3.6 + (i % 4) * 0.7,
        endY: -3.5,
        baseZ: isForeground ? 2.1 + (i % 3) * 0.45 : -1.8 + (i % 5) * 0.55,
        speed: 0.22 + (i % 5) * 0.055,
        swayFreq: 0.45 + (i % 4) * 0.16,
        swayAmp: 0.48 + (i % 3) * 0.24,
        rotSpeedX: (i % 2 === 0 ? 1 : -1) * (0.35 + (i % 4) * 0.14),
        rotSpeedY: (i % 3 === 0 ? -1 : 1) * (0.48 + (i % 3) * 0.18),
        rotSpeedZ: (i % 2 === 0 ? -1 : 1) * (0.28 + (i % 5) * 0.11),
        phase: (i / fallingCount) * 14.0,
      };

      scene.add(mesh);
      fallingLeaves.push(state);
      fallingMats.push(mat);
    }

    // =========================================================================
    // RAYONS DE SOLEIL VOLUMÉTRIQUES & PARTICULES DORÉES
    // =========================================================================
    const beamMaterials: THREE.ShaderMaterial[] = [];
    const beamGeos: THREE.PlaneGeometry[] = [];
    const beamEntries: Array<{ mesh: THREE.Mesh; baseRotZ: number; seed: number }> = [];

    const beamSpecs = [
      { pos: [-0.15, 1.5, -0.6] as const, size: [3.2, 9.6] as const, rotZ: 0.52, seed: 1.2, intensity: 0.2, inner: '#FFF7D9', outer: '#A8D87B' },
      { pos: [1.15, 1.6, -0.4] as const, size: [2.9, 9.8] as const, rotZ: 0.44, seed: 2.8, intensity: 0.18, inner: '#FFFBE6', outer: '#92C76F' },
      { pos: [2.25, 1.35, -0.3] as const, size: [2.2, 8.8] as const, rotZ: 0.38, seed: 4.4, intensity: 0.15, inner: '#F5E5E9', outer: '#B4DA82' },
      { pos: [-1.85, 1.8, -0.9] as const, size: [2.8, 8.6] as const, rotZ: 0.6, seed: 6.1, intensity: 0.12, inner: '#F5F0E7', outer: '#7DA86A' },
    ];

    const activeBeams = isMobile ? beamSpecs.slice(0, 2) : beamSpecs;
    for (const spec of activeBeams) {
      const geo = new THREE.PlaneGeometry(spec.size[0], spec.size[1]);
      const mat = new THREE.ShaderMaterial({
        vertexShader: SUNBEAM_VERTEX_SHADER,
        fragmentShader: SUNBEAM_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uSeed: { value: spec.seed },
          uIntensity: { value: spec.intensity },
          uColorInner: { value: new THREE.Color(spec.inner) },
          uColorOuter: { value: new THREE.Color(spec.outer) },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      mesh.rotation.z = spec.rotZ;
      scene.add(mesh);
      beamGeos.push(geo);
      beamMaterials.push(mat);
      beamEntries.push({ mesh, baseRotZ: spec.rotZ, seed: spec.seed });
    }

    const moteCount = isMobile ? 22 : 54;
    const motePositions = new Float32Array(moteCount * 3);
    const moteScales = new Float32Array(moteCount);
    const motePhases = new Float32Array(moteCount);

    for (let i = 0; i < moteCount; i++) {
      const s = (i + 1) * 1.97;
      motePositions[i * 3] = 0.6 + Math.sin(s * 3.1) * 3.8;
      motePositions[i * 3 + 1] = Math.cos(s * 2.4) * 2.4;
      motePositions[i * 3 + 2] = -1.2 + (i % 6) * 0.55;
      moteScales[i] = 0.28 + (i % 5) * 0.14;
      motePhases[i] = i / moteCount + Math.sin(s) * 0.18;
    }

    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    moteGeo.setAttribute('aScale', new THREE.BufferAttribute(moteScales, 1));
    moteGeo.setAttribute('aPhase', new THREE.BufferAttribute(motePhases, 1));

    const moteMat = new THREE.ShaderMaterial({
      vertexShader: MOTE_VERTEX_SHADER,
      fragmentShader: MOTE_FRAGMENT_SHADER,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(moteGeo, moteMat));

    // =========================================================================
    // PARALLAXE CURSEUR DESKTOP, RESIZE & PAUSE SUR ONGLET INACTIF
    // =========================================================================
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      if (isMobile || reducedMotion) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerTarget.x = Math.max(-1, Math.min(1, nx));
      pointerTarget.y = Math.max(-1, Math.min(1, ny));
    };

    if (!isMobile) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateStagePlacement();
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let isHidden = document.hidden;
    const clock = new THREE.Clock();
    let elapsedTotal = 0;
    let rafId = 0;

    const onVisibilityChange = () => {
      isHidden = document.hidden;
      if (!isHidden) {
        clock.getDelta(); // évite un saut de delta au retour sur l'onglet
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // =========================================================================
    // BOUCLE D'ANIMATION 3D ORGANIQUE
    // =========================================================================
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (isHidden) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      if (!reducedMotion) {
        elapsedTotal += delta;
      }
      const t = elapsedTotal;

      // 1. Parallaxe curseur douce + mouvement cinématographique subtil de caméra
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.045;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.045;

      const camZ = isDesktopLayout() ? 7.5 : 8.2;
      const breathX = reducedMotion ? 0 : Math.sin(t * 0.34) * 0.18 + Math.cos(t * 0.21) * 0.08;
      const breathY = reducedMotion ? 0 : Math.cos(t * 0.29) * 0.11;
      const breathZ = reducedMotion ? 0 : Math.sin(t * 0.23) * 0.14;

      camera.position.x = breathX + pointerCurrent.x * 0.42;
      camera.position.y = 0.25 + breathY - pointerCurrent.y * 0.22;
      camera.position.z = camZ + breathZ;
      camera.lookAt(
        isDesktopLayout() ? 0.35 + pointerCurrent.x * 0.08 : 0,
        -0.05 - pointerCurrent.y * 0.05,
        0
      );

      // 2. Feuillages 3D oscillant individuellement au vent
      for (const mat of leafMaterials) {
        mat.uniforms.uTime.value = t;
      }

      // 3. Feuilles tombantes avec dérive courbe & rotations irrégulières 3D
      for (const leaf of fallingLeaves) {
        const span = leaf.startY - leaf.endY;
        const progress = ((t * leaf.speed + leaf.phase) % span) / span;
        const y = leaf.startY - progress * span;
        const xDrift =
          Math.sin(t * leaf.swayFreq + leaf.phase) * leaf.swayAmp +
          Math.cos(t * (leaf.swayFreq * 0.63) - leaf.phase) * (leaf.swayAmp * 0.45) +
          progress * 1.15;
        const zDrift = Math.cos(t * 0.42 + leaf.phase) * 0.32;

        leaf.mesh.position.set(leaf.baseX + xDrift, y, leaf.baseZ + zDrift);
        leaf.mesh.rotation.set(
          t * leaf.rotSpeedX + leaf.phase,
          t * leaf.rotSpeedY + Math.sin(t * 0.6 + leaf.phase) * 0.5,
          t * leaf.rotSpeedZ + Math.cos(t * 0.5 + leaf.phase) * 0.4
        );
      }
      for (const mat of fallingMats) {
        mat.uniforms.uTime.value = t;
      }

      // 4. Rayons de soleil & particules dorées
      for (const mat of beamMaterials) {
        mat.uniforms.uTime.value = t;
      }
      for (const entry of beamEntries) {
        entry.mesh.rotation.z = entry.baseRotZ + Math.sin(t * 0.31 + entry.seed) * 0.022;
      }
      moteMat.uniforms.uTime.value = t;

      // 5. Respiration douce du halo derrière le socle (géométrie stable)
      haloMat.opacity = 0.72 + Math.sin(t * 0.72) * 0.09;

      // 6. Transition douce entre les photographies officielles des kits complets (stables)
      const currentIdx = activeIndexRef.current;
      kitMeshes.forEach((entry, idx) => {
        const targetOp = idx === currentIdx ? 1 : 0;
        const lerpRate = reducedMotion ? 1 : Math.min(1, delta * 5.2);
        entry.mat.opacity += (targetOp - entry.mat.opacity) * lerpRate;
        entry.bezelMat.opacity += (targetOp * 0.94 - entry.bezelMat.opacity) * lerpRate;
        entry.mesh.visible = entry.mat.opacity > 0.01;
        entry.bezel.visible = entry.bezelMat.opacity > 0.01;
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (!isMobile) {
        window.removeEventListener('pointermove', onPointerMove);
      }

      leafGeo.dispose();
      leafMaterials.forEach((m) => m.dispose());
      fallingGeo.dispose();
      fallingMats.forEach((m) => m.dispose());
      beamGeos.forEach((g) => g.dispose());
      beamMaterials.forEach((m) => m.dispose());
      moteGeo.dispose();
      moteMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      haloTex.dispose();
      stoneTopGeo.dispose();
      stoneMat.dispose();
      travertineTex.dispose();
      woodBaseGeo.dispose();
      woodMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      roundedAlphaTex.dispose();
      kitMeshes.forEach((k) => {
        k.geo.dispose();
        k.mat.dispose();
        k.bezelGeo.dispose();
        k.bezelMat.dispose();
        k.tex.dispose();
      });
      renderer.dispose();
    };
  }, [isMobile, reducedMotion, slides]);

  return <div ref={containerRef} className="w-full h-full" aria-hidden="true" />;
}
