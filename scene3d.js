import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function isDarkMode() {
  return document.documentElement.getAttribute("data-theme") === "dark";
}

function getPalette(dark) {
  if (dark) {
    return {
      accent: 0x52b6b6,
      accentBright: 0x7fd4d4,
      accentDeep: 0x1e5c5c,
      ink: 0xe6e4de,
      slate: 0x6f7b85,
      wire: 0x3b4954,
      slabBase: 0x1e242b,
      slabTop: 0x262f38,
      slabAccent: 0x193f42,
      nodeBody: 0x2c3640,
      nodeAccent: 0x225a5d,
      nodeHighlight: 0x52b6b6,
      ring: 0x4f7d82,
      tube: 0x3d6d71,
      packet: 0x8be2e2,
      packetAlt: 0xe3b878,
      shadowOpacity: 0.42,
      ambientIntensity: 0.72,
      keyIntensity: 1.55,
      rimIntensity: 0.85,
      hemiSky: 0xaad4d4,
      hemiGround: 0x14181c,
      dustOpacity: 0.42
    };
  }
  return {
    accent: 0x0e5a5a,
    accentBright: 0x1c7e7e,
    accentDeep: 0x0b3f3f,
    ink: 0x1e262b,
    slate: 0x6d777d,
    wire: 0x5c7777,
    slabBase: 0xe6e7e0,
    slabTop: 0xffffff,
    slabAccent: 0xc9e1e1,
    nodeBody: 0xf4f5f2,
    nodeAccent: 0xc5dfdf,
    nodeHighlight: 0x0e5a5a,
    ring: 0x3e7474,
    tube: 0x4f8484,
    packet: 0x0e5a5a,
    packetAlt: 0xb87a2e,
    shadowOpacity: 0.14,
    ambientIntensity: 0.92,
    keyIntensity: 1.35,
    rimIntensity: 0.55,
    hemiSky: 0xffffff,
    hemiGround: 0xd7d6cc,
    dustOpacity: 0.34
  };
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) {
    return false;
  }
}

function makeContactShadowTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.55)");
  grad.addColorStop(0.55, "rgba(0, 0, 0, 0.16)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function makeGlowSpriteTexture(hexColor) {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const color = new THREE.Color(hexColor);
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.95)`);
  grad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, 0.35)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/* =========================================================================
   1. Hero Ambient 3D Architectural Core
   A refined sculptural astrolabe representing distributed BFSI microservices
   ========================================================================= */
function initHeroScene() {
  const canvas = document.getElementById("hero-3d-canvas");
  if (!canvas || !hasWebGL()) return;

  const container = canvas.parentElement;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0.5, 11.2);

  let palette = getPalette(isDarkMode());

  // Lighting
  const ambient = new THREE.AmbientLight(0xffffff, palette.ambientIntensity);
  const hemi = new THREE.HemisphereLight(palette.hemiSky, palette.hemiGround, 0.65);
  const keyLight = new THREE.DirectionalLight(0xffffff, palette.keyIntensity);
  keyLight.position.set(6, 7, 8);
  const rimLight = new THREE.DirectionalLight(palette.accentBright, palette.rimIntensity);
  rimLight.position.set(-7, -3, 4);
  scene.add(ambient, hemi, keyLight, rimLight);

  // Master sculptural group positioned elegantly toward the right side of the hero
  const root = new THREE.Group();
  scene.add(root);

  const coreGroup = new THREE.Group();
  root.add(coreGroup);

  // Outer translucent faceted shell (single-pass clearcoat glass for smooth 60fps everywhere)
  const outerGeo = new THREE.IcosahedronGeometry(1.18, 1);
  const outerMat = new THREE.MeshPhysicalMaterial({
    color: palette.accent,
    metalness: 0.12,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.2,
    flatShading: true,
    depthWrite: false
  });
  const outerShell = new THREE.Mesh(outerGeo, outerMat);
  coreGroup.add(outerShell);

  // Crisp architectural wireframe cage
  const wireGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.22, 1));
  const wireMat = new THREE.LineBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.42 });
  const wireCage = new THREE.LineSegments(wireGeo, wireMat);
  coreGroup.add(wireCage);

  // Inner polyhedron heart
  const heartGeo = new THREE.OctahedronGeometry(0.56, 0);
  const heartMat = new THREE.MeshStandardMaterial({
    color: palette.accentBright,
    emissive: palette.accent,
    emissiveIntensity: 0.32,
    metalness: 0.35,
    roughness: 0.22,
    flatShading: true
  });
  const heartMesh = new THREE.Mesh(heartGeo, heartMat);
  coreGroup.add(heartMesh);

  // 3 Gyroscopic Orbital Rings
  const ringConfigs = [
    { radius: 2.15, tube: 0.015, tiltX: 1.15, tiltY: 0.25, speed: 0.14, nodes: 4 },
    { radius: 2.95, tube: 0.012, tiltX: 0.65, tiltY: -0.68, speed: -0.095, nodes: 5 },
    { radius: 3.72, tube: 0.01, tiltX: 1.42, tiltY: 0.55, speed: 0.06, nodes: 3 }
  ];

  const ringMaterials = [];
  const nodeMaterials = [];
  const nodeHighlightMaterials = [];
  const ringGroups = [];
  const orbitNodes = [];
  const packetTracks = [];

  const boxNodeGeo = new RoundedBoxGeometry(0.24, 0.24, 0.24, 2, 0.05);
  const octNodeGeo = new THREE.OctahedronGeometry(0.16, 0);
  const packetGeo = new THREE.SphereGeometry(0.055, 12, 12);

  const packetMat = new THREE.MeshBasicMaterial({ color: palette.packet });
  const packetAltMat = new THREE.MeshBasicMaterial({ color: palette.packetAlt });
  const arcMat = new THREE.LineBasicMaterial({ color: palette.wire, transparent: true, opacity: 0.26 });

  ringConfigs.forEach((cfg, rIdx) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(cfg.tiltX, cfg.tiltY, 0);
    root.add(pivot);

    const rMat = new THREE.MeshStandardMaterial({
      color: palette.ring,
      metalness: 0.45,
      roughness: 0.35,
      transparent: true,
      opacity: 0.52 - rIdx * 0.08
    });
    ringMaterials.push(rMat);

    const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 128), rMat);
    pivot.add(ringMesh);

    const spinner = new THREE.Group();
    pivot.add(spinner);
    ringGroups.push({ pivot, spinner, speed: cfg.speed, baseTiltX: cfg.tiltX, baseTiltY: cfg.tiltY });

    for (let i = 0; i < cfg.nodes; i += 1) {
      const angle = (i / cfg.nodes) * Math.PI * 2 + rIdx * 0.7;
      const isAccent = i % 2 === 0;
      const nMat = new THREE.MeshStandardMaterial({
        color: isAccent ? palette.accent : palette.nodeBody,
        emissive: isAccent ? palette.accent : 0x000000,
        emissiveIntensity: isAccent ? 0.18 : 0,
        metalness: 0.3,
        roughness: 0.28
      });
      if (isAccent) nodeHighlightMaterials.push(nMat);
      else nodeMaterials.push(nMat);

      const mesh = new THREE.Mesh(isAccent ? octNodeGeo : boxNodeGeo, nMat);
      mesh.position.set(Math.cos(angle) * cfg.radius, Math.sin(angle) * cfg.radius, 0);
      spinner.add(mesh);
      orbitNodes.push(mesh);

      // Subtle filament connecting ring node toward the core hub
      const mid = mesh.position.clone().multiplyScalar(0.5);
      mid.z += (i % 2 === 0 ? 0.35 : -0.35);
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, mesh.position.clone());
      const linePts = curve.getPoints(20);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
      spinner.add(new THREE.Line(lineGeo, arcMat));

      // Animated data packet gliding along selected links
      if ((i + rIdx) % 2 === 0) {
        const useAlt = rIdx === 1 && i === 0;
        const pMesh = new THREE.Mesh(packetGeo, useAlt ? packetAltMat : packetMat);
        spinner.add(pMesh);
        packetTracks.push({
          mesh: pMesh,
          curve,
          t: Math.random(),
          speed: 0.16 + Math.random() * 0.14,
          dir: i % 2 === 0 ? 1 : -1
        });
      }
    }
  });

  // Subtle sparse floating motes
  const dustCount = 68;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i += 1) {
    const rad = 2.6 + Math.random() * 4.4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    dustPositions[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
    dustPositions[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta) * 0.72;
    dustPositions[i * 3 + 2] = rad * Math.cos(phi) - 0.8;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: palette.accent,
    size: 0.048,
    transparent: true,
    opacity: palette.dustOpacity,
    depthWrite: false
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  root.add(dust);

  // Dynamic theme update
  function applyTheme(dark) {
    palette = getPalette(dark);
    ambient.intensity = palette.ambientIntensity;
    hemi.color.setHex(palette.hemiSky);
    hemi.groundColor.setHex(palette.hemiGround);
    keyLight.intensity = palette.keyIntensity;
    rimLight.color.setHex(palette.accentBright);
    rimLight.intensity = palette.rimIntensity;

    outerMat.color.setHex(palette.accent);
    wireMat.color.setHex(palette.accent);
    heartMat.color.setHex(palette.accentBright);
    heartMat.emissive.setHex(palette.accent);

    ringMaterials.forEach((m) => m.color.setHex(palette.ring));
    nodeMaterials.forEach((m) => m.color.setHex(palette.nodeBody));
    nodeHighlightMaterials.forEach((m) => {
      m.color.setHex(palette.accent);
      m.emissive.setHex(palette.accent);
    });
    arcMat.color.setHex(palette.wire);
    packetMat.color.setHex(palette.packet);
    packetAltMat.color.setHex(palette.packetAlt);
    dustMat.color.setHex(palette.accent);
    dustMat.opacity = palette.dustOpacity;

    renderOnce();
  }
  window.addEventListener("themechange", (e) => {
    applyTheme(e.detail && e.detail.theme === "dark");
  });

  // Pointer parallax & scroll offset
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let scrollProgress = 0;

  function onPointerMove(e) {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }
  function onScroll() {
    const heroH = Math.max(container.clientHeight || 600, 1);
    scrollProgress = Math.min(Math.max(window.scrollY / heroH, 0), 1.4);
  }
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });

  function getHeroBaseY(w) {
    if (w >= 960) return -0.05;
    if (w >= 640) return 0.55;
    return 1.35;
  }

  // Sizing
  function resize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || 560;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);

    // Shift sculpture gracefully to the right edge on desktop, upper-right on mobile
    if (w >= 960) {
      root.position.set(3.85, getHeroBaseY(w), -0.9);
      root.scale.setScalar(1.02);
    } else if (w >= 640) {
      root.position.set(2.15, getHeroBaseY(w), -1.8);
      root.scale.setScalar(0.76);
    } else {
      root.position.set(1.2, getHeroBaseY(w), -2.4);
      root.scale.setScalar(0.56);
    }
    renderOnce();
  }

  let clock = new THREE.Clock();
  let elapsed = 0;
  let rafId = null;
  let inView = true;

  function updateFrame(dt) {
    elapsed += dt;
    pointer.x += (pointer.tx - pointer.x) * Math.min(dt * 4, 1);
    pointer.y += (pointer.ty - pointer.y) * Math.min(dt * 4, 1);

    const cw = container.clientWidth || window.innerWidth;
    root.rotation.y = elapsed * 0.055 + pointer.x * 0.22 + scrollProgress * 0.45;
    root.rotation.x = pointer.y * 0.14 - scrollProgress * 0.18;
    root.position.y = getHeroBaseY(cw) + Math.sin(elapsed * 0.55) * 0.11 - scrollProgress * 0.65;

    outerShell.rotation.y = elapsed * 0.14;
    outerShell.rotation.x = elapsed * 0.08;
    wireCage.rotation.y = elapsed * 0.14;
    wireCage.rotation.x = elapsed * 0.08;
    heartMesh.rotation.y = -elapsed * 0.35;
    heartMesh.rotation.z = elapsed * 0.22;
    const pulse = 1 + Math.sin(elapsed * 1.8) * 0.06;
    heartMesh.scale.setScalar(pulse);

    ringGroups.forEach((rg) => {
      rg.spinner.rotation.z += dt * rg.speed;
    });

    orbitNodes.forEach((n, idx) => {
      n.rotation.x += dt * (0.28 + (idx % 3) * 0.1);
      n.rotation.y += dt * (0.22 + (idx % 2) * 0.12);
    });

    packetTracks.forEach((pt) => {
      pt.t = (pt.t + dt * pt.speed * pt.dir + 1) % 1;
      pt.curve.getPointAt(pt.t, pt.mesh.position);
    });

    dust.rotation.y = -elapsed * 0.02;
  }

  function renderOnce() {
    renderer.render(scene, camera);
  }

  function animate() {
    if (!inView || document.hidden || REDUCED_MOTION) {
      rafId = null;
      return;
    }
    const dt = Math.min(clock.getDelta(), 0.05);
    updateFrame(dt);
    renderOnce();
    rafId = requestAnimationFrame(animate);
  }

  function start() {
    if (REDUCED_MOTION) {
      updateFrame(0.016);
      renderOnce();
      return;
    }
    if (rafId === null && inView && !document.hidden) {
      clock.getDelta();
      rafId = requestAnimationFrame(animate);
    }
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        if (inView) start();
        else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(container);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) start();
  });

  start();
}

/* =========================================================================
   2. Interactive 3D Architecture Explorer
   Bespoke sculpted 3D silhouettes per service, color-coded by layer,
   symmetrically aligned tiers, responsive non-overlapping pins, and
   live internal micro-animations.
   ========================================================================= */
function getLayerColors(dark) {
  if (dark) {
    return {
      edge:     { hex: 0x5fb4d4, css: "#5fb4d4", soft: 0x1e4050 },
      core:     { hex: 0x52b6b6, css: "#52b6b6", soft: 0x194244 },
      workflow: { hex: 0xe5b064, css: "#e5b064", soft: 0x4b381e },
      data:     { hex: 0x89a6d1, css: "#89a6d1", soft: 0x263449 },
      legacy:   { hex: 0x9aa3ad, css: "#9aa3ad", soft: 0x2b3036 },
      neutral:  { hex: 0xd9dee3, css: "#d9dee3", soft: 0x2c343d },
      slabBase: 0x1c2229,
      slabEdge: 0x41505e
    };
  }
  return {
    edge:     { hex: 0x3b82a0, css: "#3b82a0", soft: 0xd8eaf2 },
    core:     { hex: 0x0e5a5a, css: "#0e5a5a", soft: 0xcfe4e4 },
    workflow: { hex: 0xb57526, css: "#b57526", soft: 0xf4e6d2 },
    data:     { hex: 0x5a6d91, css: "#5a6d91", soft: 0xdce2ee },
    legacy:   { hex: 0x5f6873, css: "#5f6873", soft: 0xe2e5e9 },
    neutral:  { hex: 0x33404a, css: "#33404a", soft: 0xf3f4f0 },
    slabBase: 0xe6e7e0,
    slabEdge: 0x738789
  };
}

const ARCH_NODES_RUNTIME = [
  {
    id: "gateway",
    label: "API Gateway",
    shortLabel: "Gateway",
    layer: "edge",
    tier: "Edge Layer",
    title: "API Gateway & Edge Routing",
    desc: "Centralized ingress with TLS termination, rate limiting, correlation ID propagation, and request routing.",
    pos: [-1.65, 2.52, 0],
    pinY: 0.72
  },
  {
    id: "auth",
    label: "OAuth 2 / XSUAA",
    shortLabel: "Auth",
    layer: "edge",
    tier: "Edge Layer",
    title: "OAuth 2.0 / JWT & SAP XSUAA",
    desc: "Stateless RBAC security with Keycloak, HS256/RS256 JWT validation, and SAP BTP role-based scopes.",
    pos: [1.65, 2.52, 0],
    pinY: 0.72
  },
  {
    id: "dapr",
    label: "Dapr Sidecars",
    shortLabel: "Dapr",
    layer: "core",
    tier: "Core Layer",
    title: "14+ Reusable Dapr Building Blocks",
    desc: "Standardized pub/sub, state store, notifications, secrets, observability tracing, and REST/gRPC config.",
    pos: [-2.85, 0.85, 0],
    pinY: 0.74
  },
  {
    id: "core-services",
    label: "Spring Boot 3",
    shortLabel: "Spring",
    layer: "core",
    tier: "Core Layer",
    title: "Spring Boot 3 + Dapr Mesh",
    desc: "Stateless Java 21 microservices with Dapr sidecars for gRPC, idempotency, retries, and Resilience4j circuit breakers.",
    pos: [0, 0.85, 0],
    pinY: 0.86
  },
  {
    id: "sap-btp",
    label: "SAP BTP / Unifier",
    shortLabel: "SAP / Unifier",
    layer: "core",
    tier: "Core Layer",
    title: "SAP BTP OData v4 & Oracle Unifier",
    desc: "Cloud Foundry MTA extensions via Destination Service plus idempotent Primavera Unifier BP connectors.",
    pos: [2.85, 0.85, 0],
    pinY: 0.76
  },
  {
    id: "camunda",
    label: "Camunda BPMN",
    shortLabel: "Camunda",
    layer: "workflow",
    tier: "Workflow Layer",
    title: "Camunda / BPMN 2.0 Orchestration",
    desc: "Executes lending and policy state machines with service tasks, retries, SLAs, and human-in-the-loop reviews.",
    pos: [-2.85, -0.85, 0],
    pinY: 0.64
  },
  {
    id: "outbox",
    label: "Outbox Relay",
    shortLabel: "Outbox",
    layer: "workflow",
    tier: "Workflow Layer",
    title: "Transactional Outbox & Idempotency",
    desc: "Guarantees at-least-once event publishing with SHA-256 request deduplication and exponential backoff.",
    pos: [0, -0.85, 0],
    pinY: 0.66
  },
  {
    id: "kafka",
    label: "Kafka / DLQ",
    shortLabel: "Kafka",
    layer: "workflow",
    tier: "Workflow Layer",
    title: "Apache Kafka & Dead-Letter Queues",
    desc: "Partitioned domain event streaming by aggregate ID with safe replay and dead-letter monitoring.",
    pos: [2.85, -0.85, 0],
    pinY: 0.74
  },
  {
    id: "postgres",
    label: "PostgreSQL",
    shortLabel: "Postgres",
    layer: "data",
    tier: "Data Layer",
    title: "PostgreSQL & Bulk Upserts",
    desc: "ACID relational core with Flyway migrations, optimistic locking (@Version), and high-throughput batch upserts.",
    pos: [-2.85, -2.52, 0],
    pinY: 0.72
  },
  {
    id: "redis",
    label: "Redis Cache",
    shortLabel: "Redis",
    layer: "data",
    tier: "Data Layer",
    title: "Redis Distributed Cache",
    desc: "Low-latency reference data caching, rate-limit counters, and temporary workflow locks.",
    pos: [0, -2.52, 0],
    pinY: 0.7
  },
  {
    id: "external",
    label: "KYC / DMS / SMS",
    shortLabel: "Ext. APIs",
    layer: "data",
    tier: "Data Layer",
    title: "BFSI External API Integrations",
    desc: "Resilient integrations for Aadhaar/PAN KYC, credit bureaus, vehicle checks, Newgen DMS/OCR, and Twilio/SMTP.",
    pos: [2.85, -2.52, 0],
    pinY: 0.74
  }
];

const ARCH_EDGES_RUNTIME = [
  ["gateway", "core-services"],
  ["auth", "core-services"],
  ["auth", "sap-btp"],
  ["dapr", "core-services"],
  ["core-services", "sap-btp"],
  ["core-services", "camunda"],
  ["core-services", "outbox"],
  ["outbox", "kafka"],
  ["camunda", "postgres"],
  ["outbox", "postgres"],
  ["core-services", "redis"],
  ["kafka", "external"],
  ["sap-btp", "external"]
];

const ARCH_NODES_PIPELINE = [
  {
    id: "legacy",
    label: "Legacy Core",
    shortLabel: "Legacy",
    layer: "legacy",
    tier: "Stage 01",
    title: "Oracle ADF & Struts 2 Monoliths",
    desc: "Ingests task flows, XML configs, PL/SQL hooks, and Java classes with XXE-hardened static parsing.",
    pos: [-4.4, 0, 0],
    pinY: 0.96
  },
  {
    id: "guardrails",
    label: "Guardrails",
    shortLabel: "Guard",
    layer: "edge",
    tier: "Stage 02",
    title: "Security & Compliance Guardrails",
    desc: "Detects SQLi/JDBC leaks, blocks prompt injection, redacts PAN/Aadhaar/secrets, and scores readiness.",
    pos: [-2.2, 0, 0],
    pinY: 1.34
  },
  {
    id: "agents",
    label: "AI Agent Pods",
    shortLabel: "AI Pods",
    layer: "core",
    tier: "Stage 03",
    title: "AI Agent Pods & MCP Server",
    desc: "4-pod spec-driven pipeline powered by Claude skills and MCP JSON-RPC 2.0 tools driving automated analysis.",
    pos: [0, 0, 0],
    pinY: 1.06
  },
  {
    id: "specs",
    label: "BRD · DDD · BPMN",
    shortLabel: "Specs",
    layer: "workflow",
    tier: "Stage 04",
    title: "Specs, Domain Models & BPMN 2.0",
    desc: "Generates human-reviewable BRD rules, DDD bounded contexts, TSD contracts, and Camunda BPMN XML.",
    pos: [2.2, 0, 0],
    pinY: 1.3
  },
  {
    id: "target",
    label: "Spring + React",
    shortLabel: "Target",
    layer: "core",
    tier: "Stage 05",
    title: "Target Cloud-Native Services",
    desc: "Outputs clean Spring Boot 3 microservices, React UI modules, Flyway schemas, and BTP/Docker configs.",
    pos: [4.4, 0, 0],
    pinY: 0.98
  }
];

const ARCH_EDGES_PIPELINE = [
  ["legacy", "guardrails"],
  ["guardrails", "agents"],
  ["agents", "specs"],
  ["specs", "target"]
];

/* ---- Unique Sculpted 3D Service Builders ---- */
function makePart(geo, color, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    metalness: opts.metalness !== undefined ? opts.metalness : 0.25,
    roughness: opts.roughness !== undefined ? opts.roughness : 0.32,
    emissive: opts.emissive !== undefined ? opts.emissive : 0x000000,
    emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0,
    transparent: Boolean(opts.transparent),
    opacity: opts.opacity !== undefined ? opts.opacity : 1,
    flatShading: Boolean(opts.flatShading)
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.role = opts.role || "body"; // "accent" | "body" | "glow"
  if (opts.edges) {
    const eMat = new THREE.LineBasicMaterial({
      color: opts.edgeColor !== undefined ? opts.edgeColor : color,
      transparent: true,
      opacity: opts.edgeOpacity !== undefined ? opts.edgeOpacity : 0.45
    });
    const line = new THREE.LineSegments(new THREE.EdgesGeometry(geo), eMat);
    line.userData.isEdge = true;
    mesh.add(line);
  }
  return mesh;
}

function buildServiceSculpture(id, lc) {
  const g = new THREE.Group();
  const anims = []; // internal micro-animations per node

  const makePedestal = (radius = 0.62, y = -0.24, col = lc.soft) => {
    const base = makePart(
      new THREE.CylinderGeometry(radius, radius * 1.06, 0.08, 24),
      col,
      { role: "body", roughness: 0.55, metalness: 0.12 }
    );
    base.position.y = y;
    g.add(base);
  };

  if (id === "gateway") {
    // Beveled arch / ingress portal with glowing center node
    makePedestal(0.62, -0.26, lc.soft);
    const leftPillar = makePart(new RoundedBoxGeometry(0.18, 0.66, 0.24, 2, 0.03), lc.hex, { role: "accent", edges: true });
    leftPillar.position.set(-0.34, 0.1, 0);
    const rightPillar = makePart(new RoundedBoxGeometry(0.18, 0.66, 0.24, 2, 0.03), lc.hex, { role: "accent", edges: true });
    rightPillar.position.set(0.34, 0.1, 0);
    const beam = makePart(new RoundedBoxGeometry(0.98, 0.16, 0.28, 2, 0.03), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
    beam.position.set(0, 0.46, 0);
    const orb = makePart(new THREE.OctahedronGeometry(0.13, 0), lc.hex, { role: "glow", emissive: lc.hex, emissiveIntensity: 0.65, flatShading: true });
    orb.position.set(0, 0.12, 0);
    g.add(leftPillar, rightPillar, beam, orb);
    anims.push((t) => { orb.rotation.y = t * 1.4; orb.position.y = 0.12 + Math.sin(t * 2.4) * 0.03; });
  } else if (id === "auth") {
    // Security padlock vault with metallic shackle arch
    makePedestal(0.62, -0.26, lc.soft);
    const lockBody = makePart(new RoundedBoxGeometry(0.68, 0.5, 0.34, 3, 0.06), lc.hex, { role: "accent", edges: true });
    lockBody.position.set(0, 0.06, 0);
    const shackle = makePart(new THREE.TorusGeometry(0.2, 0.055, 12, 24, Math.PI), lc.soft, { role: "body", metalness: 0.65, roughness: 0.2 });
    shackle.position.set(0, 0.31, 0);
    const keyhole = makePart(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12), 0xffffff, { role: "glow", emissive: lc.hex, emissiveIntensity: 0.85 });
    keyhole.rotation.x = Math.PI / 2;
    keyhole.position.set(0, 0.08, 0.17);
    g.add(lockBody, shackle, keyhole);
    anims.push((t) => { keyhole.scale.setScalar(1 + Math.sin(t * 2.2) * 0.12); });
  } else if (id === "dapr") {
    // Twin coupled modules (main app + compact sidecar joined by bridge bars)
    makePedestal(0.66, -0.26, lc.soft);
    const mainApp = makePart(new RoundedBoxGeometry(0.5, 0.62, 0.44, 2, 0.05), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
    mainApp.position.set(-0.24, 0.09, 0);
    const sidecar = makePart(new RoundedBoxGeometry(0.32, 0.46, 0.36, 2, 0.04), lc.hex, { role: "accent", edges: true });
    sidecar.position.set(0.3, 0.01, 0);
    const pipe1 = makePart(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 10), lc.hex, { role: "glow", emissive: lc.hex, emissiveIntensity: 0.45 });
    pipe1.rotation.z = Math.PI / 2;
    pipe1.position.set(0.07, 0.14, 0);
    const pipe2 = pipe1.clone();
    pipe2.position.set(0.07, -0.05, 0);
    g.add(mainApp, sidecar, pipe1, pipe2);
    anims.push((t) => { sidecar.position.y = 0.01 + Math.sin(t * 1.9) * 0.02; });
  } else if (id === "core-services") {
    // Layered hexagonal Spring Boot core tower with rotating orbit ring
    makePedestal(0.72, -0.26, lc.soft);
    const hexBase = makePart(new THREE.CylinderGeometry(0.52, 0.56, 0.24, 6), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
    hexBase.position.y = -0.1;
    const hexCore = makePart(new THREE.CylinderGeometry(0.38, 0.42, 0.46, 6), lc.hex, { role: "accent", edges: true });
    hexCore.position.y = 0.25;
    const crown = makePart(new THREE.OctahedronGeometry(0.16, 0), 0xffffff, { role: "glow", emissive: lc.hex, emissiveIntensity: 0.85, flatShading: true });
    crown.position.y = 0.62;
    const ring = makePart(new THREE.TorusGeometry(0.62, 0.022, 10, 40), lc.hex, { role: "glow", emissive: lc.hex, emissiveIntensity: 0.5 });
    ring.rotation.x = Math.PI / 2 - 0.28;
    ring.position.y = 0.28;
    g.add(hexBase, hexCore, crown, ring);
    anims.push((t) => {
      ring.rotation.z = t * 0.7;
      crown.rotation.y = t * 1.3;
      crown.position.y = 0.62 + Math.sin(t * 2.1) * 0.035;
    });
  } else if (id === "sap-btp") {
    // Stepped enterprise cloud/integration hub with elevated node satellite
    makePedestal(0.66, -0.26, lc.soft);
    const tier1 = makePart(new RoundedBoxGeometry(0.92, 0.16, 0.56, 2, 0.04), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
    tier1.position.set(0, -0.12, 0);
    const tier2 = makePart(new RoundedBoxGeometry(0.66, 0.18, 0.44, 2, 0.04), lc.hex, { role: "accent", edges: true });
    tier2.position.set(-0.08, 0.06, 0);
    const tier3 = makePart(new RoundedBoxGeometry(0.4, 0.2, 0.34, 2, 0.04), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
    tier3.position.set(0.14, 0.26, 0);
    const sat = makePart(new THREE.SphereGeometry(0.1, 14, 14), lc.hex, { role: "glow", emissive: lc.hex, emissiveIntensity: 0.6 });
    sat.position.set(-0.26, 0.4, 0.05);
    const rod = makePart(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 8), lc.hex, { role: "accent" });
    rod.position.set(-0.26, 0.24, 0.05);
    g.add(tier1, tier2, tier3, rod, sat);
    anims.push((t) => { sat.scale.setScalar(1 + Math.sin(t * 2.6) * 0.1); });
  } else if (id === "camunda") {
    // Miniature 3D BPMN workflow: Start Ring -> Diamond Gateway -> Task Box -> End Ring
    makePedestal(0.66, -0.26, lc.soft);
    const track = makePart(new THREE.BoxGeometry(1.02, 0.035, 0.06), lc.hex, { role: "accent" });
    track.position.y = 0.08;
    const startRing = makePart(new THREE.TorusGeometry(0.11, 0.028, 10, 20), lc.hex, { role: "glow", emissive: lc.hex, emissiveIntensity: 0.5 });
    startRing.position.set(-0.42, 0.08, 0);
    const diamond = makePart(new RoundedBoxGeometry(0.22, 0.22, 0.14, 2, 0.02), lc.hex, { role: "accent", edges: true });
    diamond.rotation.z = Math.PI / 4;
    diamond.position.set(-0.1, 0.08, 0);
    const task = makePart(new RoundedBoxGeometry(0.26, 0.22, 0.18, 2, 0.03), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
    task.position.set(0.22, 0.08, 0);
    const endRing = makePart(new THREE.TorusGeometry(0.11, 0.042, 10, 20), lc.hex, { role: "accent" });
    endRing.position.set(0.47, 0.08, 0);
    g.add(track, startRing, diamond, task, endRing);
    anims.push((t) => { diamond.position.y = 0.08 + Math.sin(t * 2.0) * 0.025; });
  } else if (id === "outbox") {
    // Open tray with 3 staggered message envelope plates rising upward
    makePedestal(0.62, -0.26, lc.soft);
    const tray = makePart(new RoundedBoxGeometry(0.76, 0.14, 0.56, 2, 0.03), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
    tray.position.y = -0.14;
    const env1 = makePart(new RoundedBoxGeometry(0.56, 0.08, 0.36, 2, 0.02), lc.hex, { role: "accent" });
    env1.position.set(0, 0.02, 0);
    const env2 = makePart(new RoundedBoxGeometry(0.56, 0.08, 0.36, 2, 0.02), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
    env2.position.set(0, 0.16, 0);
    const env3 = makePart(new RoundedBoxGeometry(0.56, 0.08, 0.36, 2, 0.02), lc.hex, { role: "glow", emissive: lc.hex, emissiveIntensity: 0.4 });
    env3.position.set(0, 0.32, 0);
    g.add(tray, env1, env2, env3);
    anims.push((t) => {
      env2.position.y = 0.16 + Math.sin(t * 2.1) * 0.022;
      env3.position.y = 0.32 + Math.sin(t * 2.1 + 0.9) * 0.032;
    });
  } else if (id === "kafka") {
    // Iconic Kafka event hub: central vertical cylinder + 3 connected satellite nodes
    makePedestal(0.62, -0.26, lc.soft);
    const hub = makePart(new THREE.CylinderGeometry(0.11, 0.11, 0.62, 16), lc.hex, { role: "accent", edges: true });
    hub.position.set(-0.08, 0.12, 0);
    const topCap = makePart(new THREE.SphereGeometry(0.13, 14, 14), lc.hex, { role: "glow", emissive: lc.hex, emissiveIntensity: 0.55 });
    topCap.position.set(-0.08, 0.44, 0);
    const branches = [
      { pos: [0.34, 0.34, 0.06], r: 0.1 },
      { pos: [0.38, 0.06, -0.1], r: 0.1 },
      { pos: [-0.42, 0.2, 0.14], r: 0.085 }
    ];
    const sats = [];
    branches.forEach((b) => {
      const start = new THREE.Vector3(-0.08, 0.18, 0);
      const end = new THREE.Vector3(...b.pos);
      const dir = end.clone().sub(start);
      const rod = makePart(new THREE.CylinderGeometry(0.02, 0.02, dir.length(), 8), lc.soft, { role: "body" });
      rod.position.copy(start.clone().add(end).multiplyScalar(0.5));
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      const node = makePart(new THREE.SphereGeometry(b.r, 14, 14), lc.soft, { role: "body", edges: false });
      node.position.copy(end);
      g.add(rod, node);
      sats.push(node);
    });
    g.add(hub, topCap);
    anims.push((t) => {
      sats.forEach((s, i) => s.scale.setScalar(1 + Math.sin(t * 2.5 + i * 1.4) * 0.1));
    });
  } else if (id === "postgres") {
    // Classic 3-tier relational database cylinder stack
    makePedestal(0.6, -0.26, lc.soft);
    const discs = [];
    for (let i = 0; i < 3; i += 1) {
      const cyl = makePart(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 28), i === 2 ? lc.hex : lc.soft, {
        role: i === 2 ? "accent" : "body",
        edges: true,
        edgeColor: lc.hex
      });
      cyl.position.y = -0.12 + i * 0.24;
      g.add(cyl);
      discs.push(cyl);

      const band = makePart(new THREE.TorusGeometry(0.425, 0.014, 8, 32), lc.hex, {
        role: "glow",
        emissive: lc.hex,
        emissiveIntensity: 0.45
      });
      band.rotation.x = Math.PI / 2;
      band.position.y = cyl.position.y + 0.075;
      g.add(band);
    }
    anims.push((t) => { discs[2].position.y = 0.36 + Math.sin(t * 1.7) * 0.015; });
  } else if (id === "redis") {
    // 3 thin rotated diamond in-memory cache wafers floating cleanly
    makePedestal(0.6, -0.26, lc.soft);
    const wafers = [];
    for (let i = 0; i < 3; i += 1) {
      const w = makePart(new RoundedBoxGeometry(0.56, 0.08, 0.56, 2, 0.025), i === 1 ? lc.hex : lc.soft, {
        role: i === 1 ? "accent" : "body",
        edges: true,
        edgeColor: lc.hex
      });
      w.rotation.y = Math.PI / 4;
      w.position.y = -0.06 + i * 0.2;
      g.add(w);
      wafers.push(w);
    }
    anims.push((t) => {
      wafers.forEach((w, i) => {
        w.position.y = -0.06 + i * 0.2 + Math.sin(t * 2.2 + i * 0.7) * 0.02;
      });
    });
  } else if (id === "external") {
    // Sculpted 3-lobe cloud + small antenna mast representing external APIs
    makePedestal(0.64, -0.26, lc.soft);
    const cloudBase = makePart(new RoundedBoxGeometry(0.76, 0.22, 0.42, 3, 0.1), lc.soft, { role: "body" });
    cloudBase.position.set(0, -0.06, 0);
    const puffL = makePart(new THREE.SphereGeometry(0.22, 16, 16), lc.soft, { role: "body" });
    puffL.position.set(-0.22, 0.08, 0);
    const puffC = makePart(new THREE.SphereGeometry(0.28, 16, 16), lc.hex, { role: "accent" });
    puffC.position.set(0.02, 0.16, 0);
    const puffR = makePart(new THREE.SphereGeometry(0.19, 16, 16), lc.soft, { role: "body" });
    puffR.position.set(0.26, 0.05, 0);
    const beacon = makePart(new THREE.SphereGeometry(0.075, 12, 12), lc.hex, { role: "glow", emissive: lc.hex, emissiveIntensity: 0.75 });
    beacon.position.set(0.02, 0.5, 0);
    const stem = makePart(new THREE.CylinderGeometry(0.015, 0.015, 0.2, 8), lc.hex, { role: "accent" });
    stem.position.set(0.02, 0.39, 0);
    g.add(cloudBase, puffL, puffC, puffR, stem, beacon);
    anims.push((t) => { beacon.scale.setScalar(1 + Math.sin(t * 3.0) * 0.18); });
  } else if (id === "legacy") {
    // Pipeline Stage 1: Heavy stepped monolith tower with vertical fins
    const base = makePart(new RoundedBoxGeometry(1.18, 0.28, 0.96, 2, 0.03), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
    base.position.y = -0.34;
    const mid = makePart(new RoundedBoxGeometry(0.96, 0.62, 0.78, 2, 0.03), lc.hex, { role: "accent", edges: true });
    mid.position.y = 0.12;
    const cap = makePart(new RoundedBoxGeometry(0.72, 0.24, 0.58, 2, 0.03), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
    cap.position.y = 0.56;
    g.add(base, mid, cap);
    [-0.3, 0, 0.3].forEach((x) => {
      const fin = makePart(new THREE.BoxGeometry(0.07, 0.58, 0.84), lc.soft, { role: "body" });
      fin.position.set(x, 0.12, 0);
      g.add(fin);
    });
  } else if (id === "guardrails") {
    // Pipeline Stage 2: Crisp translucent security frame with glowing shield octagon
    const left = makePart(new RoundedBoxGeometry(0.14, 1.05, 0.28, 2, 0.03), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
    left.position.set(-0.46, 0.06, 0);
    const right = left.clone();
    right.position.x = 0.46;
    const top = makePart(new RoundedBoxGeometry(1.06, 0.14, 0.28, 2, 0.03), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
    top.position.set(0, 0.6, 0);
    const shield = makePart(new THREE.CylinderGeometry(0.32, 0.22, 0.12, 6), lc.hex, {
      role: "accent",
      emissive: lc.hex,
      emissiveIntensity: 0.32,
      edges: true
    });
    shield.rotation.x = Math.PI / 2;
    shield.position.set(0, 0.1, 0);
    const glass = makePart(new THREE.BoxGeometry(0.78, 0.92, 0.04), lc.hex, {
      role: "glow",
      transparent: true,
      opacity: 0.14
    });
    glass.position.set(0, 0.08, 0);
    g.add(left, right, top, glass, shield);
    anims.push((t) => { shield.position.y = 0.1 + Math.sin(t * 2.0) * 0.05; });
  } else if (id === "agents") {
    // Pipeline Stage 3: Floating crystal AI core with 4 orbiting engineering pods
    const core = makePart(new THREE.IcosahedronGeometry(0.36, 0), lc.hex, {
      role: "accent",
      emissive: lc.hex,
      emissiveIntensity: 0.38,
      flatShading: true,
      edges: true
    });
    core.position.y = 0.18;
    const halo = makePart(new THREE.TorusGeometry(0.68, 0.018, 10, 48), lc.hex, {
      role: "glow",
      emissive: lc.hex,
      emissiveIntensity: 0.55
    });
    halo.rotation.x = Math.PI / 2 - 0.32;
    halo.position.y = 0.18;
    const podPivot = new THREE.Group();
    podPivot.position.y = 0.18;
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2;
      const pod = makePart(new RoundedBoxGeometry(0.18, 0.18, 0.18, 2, 0.04), lc.soft, { role: "body", edges: true, edgeColor: lc.hex });
      pod.position.set(Math.cos(a) * 0.68, Math.sin(a) * 0.2, Math.sin(a) * 0.68);
      podPivot.add(pod);
    }
    g.add(core, halo, podPivot);
    anims.push((t) => {
      core.rotation.y = t * 0.7;
      core.rotation.x = t * 0.35;
      podPivot.rotation.y = -t * 0.9;
    });
  } else if (id === "specs") {
    // Pipeline Stage 4: Fanned BRD/DDD/TSD blueprint sheets + BPMN diamond
    const sheets = [];
    for (let i = 0; i < 3; i += 1) {
      const sheet = makePart(new RoundedBoxGeometry(0.68, 0.86, 0.06, 2, 0.015), i === 1 ? lc.hex : lc.soft, {
        role: i === 1 ? "accent" : "body",
        edges: true,
        edgeColor: lc.hex
      });
      sheet.position.set(-0.2 + i * 0.18, 0.08 + i * 0.03, -0.14 + i * 0.14);
      sheet.rotation.y = -0.22 + i * 0.18;
      g.add(sheet);
      sheets.push(sheet);
    }
    const diamond = makePart(new RoundedBoxGeometry(0.24, 0.24, 0.16, 2, 0.02), lc.hex, {
      role: "glow",
      emissive: lc.hex,
      emissiveIntensity: 0.45
    });
    diamond.rotation.z = Math.PI / 4;
    diamond.position.set(0.46, 0.02, 0.24);
    g.add(diamond);
    anims.push((t) => { diamond.position.y = 0.02 + Math.sin(t * 2.2) * 0.03; });
  } else if (id === "target") {
    // Pipeline Stage 5: Clean modern 3-service hexagonal cluster + React ellipse ring
    const pts = [[-0.36, -0.14, 0.2], [0.36, -0.14, 0.2], [0, 0.22, -0.16]];
    pts.forEach((p, idx) => {
      const svc = makePart(new THREE.CylinderGeometry(0.24, 0.26, 0.42, 6), idx === 2 ? lc.hex : lc.soft, {
        role: idx === 2 ? "accent" : "body",
        edges: true,
        edgeColor: lc.hex
      });
      svc.position.set(...p);
      g.add(svc);
    });
    const rRing = makePart(new THREE.TorusGeometry(0.68, 0.018, 10, 48), lc.hex, {
      role: "glow",
      emissive: lc.hex,
      emissiveIntensity: 0.5
    });
    rRing.rotation.set(1.18, 0.35, 0);
    rRing.position.y = 0.12;
    g.add(rRing);
    anims.push((t) => { rRing.rotation.z = t * 0.6; });
  }

  // Tag all child meshes for direct raycast selection
  g.traverse((obj) => {
    if (obj.isMesh) obj.userData.nodeId = id;
  });

  return { group: g, anims };
}

function initArchitectureScene() {
  const canvas = document.getElementById("arch-3d-canvas");
  const stage = document.getElementById("arch-3d-stage");
  const labelsEl = document.getElementById("arch-3d-labels");
  const fallbackEl = document.getElementById("arch-3d-fallback");
  const legendEl = document.getElementById("arch-3d-legend");
  if (!canvas || !stage || !labelsEl) return;

  if (!hasWebGL()) {
    canvas.hidden = true;
    labelsEl.hidden = true;
    if (fallbackEl) fallbackEl.hidden = false;
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    canvas.hidden = true;
    labelsEl.hidden = true;
    if (fallbackEl) fallbackEl.hidden = false;
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 100);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = 0.56;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.autoRotate = !REDUCED_MOTION;
  controls.autoRotateSpeed = 0.24;

  let dark = isDarkMode();
  let palette = getPalette(dark);
  let layerColors = getLayerColors(dark);

  const ambient = new THREE.AmbientLight(0xffffff, palette.ambientIntensity);
  const hemi = new THREE.HemisphereLight(palette.hemiSky, palette.hemiGround, 0.85);
  const keyLight = new THREE.DirectionalLight(0xffffff, palette.keyIntensity);
  keyLight.position.set(8, 12, 9);
  const rimLight = new THREE.DirectionalLight(palette.accentBright, palette.rimIntensity);
  rimLight.position.set(-8, 3, -7);
  scene.add(ambient, hemi, keyLight, rimLight);

  // Soft studio contact shadow underneath diorama
  const shadowTex = makeContactShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: palette.shadowOpacity,
    depthWrite: false
  });
  const shadowPlane = new THREE.Mesh(new THREE.CircleGeometry(5.6, 48), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -3.3;
  scene.add(shadowPlane);

  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  // Inspector UI
  const tierEl = document.getElementById("arch-inspector-tier");
  const titleEl = document.getElementById("arch-inspector-title");
  const descEl = document.getElementById("arch-inspector-desc");
  const togglePlayBtn = document.getElementById("arch-toggle-play");
  const resetViewBtn = document.getElementById("arch-reset-view");
  const viewBtns = document.querySelectorAll("[data-arch-view]");

  let currentView = "runtime";
  let isPlaying = !REDUCED_MOTION;
  let selectedId = "core-services";
  let hoveredId = null;

  let nodeRecords = []; // { data, group, anims, basePos, pinEl, lift, labelSpan }
  let packetItems = [];
  let glowSpriteTex = makeGlowSpriteTexture(palette.packet);

  const camTargetPos = new THREE.Vector3(4.9, 2.95, 10.6);
  const camTargetLook = new THREE.Vector3(0, 0.05, 0);
  let camLerping = false;

  function setCameraGoal(view, immediate) {
    const mobile = stage.clientWidth < 600;
    if (view === "pipeline") {
      camTargetPos.set(0.35, mobile ? 3.2 : 2.95, mobile ? 16.8 : 11.2);
      camTargetLook.set(0, 0.12, 0);
      shadowPlane.position.y = -1.15;
      shadowPlane.scale.set(1.25, 1.25, 1);
    } else {
      camTargetPos.set(mobile ? 3.0 : 5.4, mobile ? 3.15 : 3.2, mobile ? 14.4 : 11.4);
      camTargetLook.set(0, -0.04, 0);
      shadowPlane.position.y = -3.28;
      shadowPlane.scale.set(1, 1, 1);
    }
    if (immediate) {
      camera.position.copy(camTargetPos);
      controls.target.copy(camTargetLook);
      controls.update();
      camLerping = false;
    } else {
      camLerping = true;
    }
  }

  function updateInspector(data) {
    if (!data) return;
    const lc = layerColors[data.layer] || layerColors.core;
    if (tierEl) {
      tierEl.textContent = data.tier;
      tierEl.style.color = lc.css;
      tierEl.style.background = `color-mix(in srgb, ${lc.css} 16%, transparent)`;
    }
    if (titleEl) titleEl.textContent = data.title;
    if (descEl) descEl.textContent = data.desc;
  }

  function clearGroup(group) {
    while (group.children.length > 0) {
      const child = group.children[0];
      child.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      group.remove(child);
    }
  }

  function applyHighlightState(rec) {
    const isSel = rec.data.id === selectedId;
    const isHov = rec.data.id === hoveredId;
    const lc = layerColors[rec.data.layer] || layerColors.core;

    rec.group.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const role = obj.userData.role;
      if (isSel) {
        if (role === "body") {
          obj.material.emissive.setHex(lc.hex);
          obj.material.emissiveIntensity = 0.22;
        } else if (role === "accent") {
          obj.material.emissive.setHex(lc.hex);
          obj.material.emissiveIntensity = 0.45;
        }
      } else if (isHov) {
        if (role === "accent") {
          obj.material.emissive.setHex(lc.hex);
          obj.material.emissiveIntensity = 0.28;
        } else if (role === "body") {
          obj.material.emissive.setHex(lc.hex);
          obj.material.emissiveIntensity = 0.1;
        }
      } else {
        if (role === "body") {
          obj.material.emissive.setHex(0x000000);
          obj.material.emissiveIntensity = 0;
        } else if (role === "accent") {
          obj.material.emissive.setHex(lc.hex);
          obj.material.emissiveIntensity = dark ? 0.12 : 0.04;
        }
      }
    });

    rec.pinEl.style.setProperty("--pin-color", lc.css);
    rec.pinEl.classList.toggle("is-selected", isSel);
  }

  function selectNode(id) {
    selectedId = id;
    let found = null;
    nodeRecords.forEach((rec) => {
      applyHighlightState(rec);
      if (rec.data.id === id) found = rec.data;
    });
    if (found) updateInspector(found);
    renderOnce();
  }

  function updatePinTexts() {
    const narrow = stage.clientWidth < 600;
    nodeRecords.forEach((rec) => {
      rec.labelSpan.textContent = narrow ? rec.data.shortLabel : rec.data.label;
    });
  }

  function buildScene(view) {
    clearGroup(modelGroup);
    labelsEl.innerHTML = "";
    nodeRecords = [];
    packetItems = [];

    if (legendEl) legendEl.hidden = view !== "runtime";

    const nodes = view === "pipeline" ? ARCH_NODES_PIPELINE : ARCH_NODES_RUNTIME;
    const edges = view === "pipeline" ? ARCH_EDGES_PIPELINE : ARCH_EDGES_RUNTIME;
    const nodeMap = new Map();

    // Perfectly symmetrical floating architectural shelves
    if (view === "runtime") {
      const tiers = [
        { y: 2.52, w: 5.4, d: 1.85, layer: "edge" },
        { y: 0.85, w: 7.75, d: 2.05, layer: "core" },
        { y: -0.85, w: 7.75, d: 2.05, layer: "workflow" },
        { y: -2.52, w: 7.75, d: 2.05, layer: "data" }
      ];
      tiers.forEach((t) => {
        const lc = layerColors[t.layer];
        const sGeo = new RoundedBoxGeometry(t.w, 0.09, t.d, 2, 0.035);
        const sMat = new THREE.MeshStandardMaterial({
          color: layerColors.slabBase,
          metalness: 0.14,
          roughness: 0.56,
          transparent: true,
          opacity: dark ? 0.64 : 0.72
        });
        const slab = new THREE.Mesh(sGeo, sMat);
        slab.position.set(0, t.y - 0.34, 0);
        modelGroup.add(slab);

        const eLine = new THREE.LineSegments(
          new THREE.EdgesGeometry(sGeo),
          new THREE.LineBasicMaterial({ color: lc.hex, transparent: true, opacity: dark ? 0.42 : 0.36 })
        );
        eLine.position.copy(slab.position);
        modelGroup.add(eLine);
      });
    } else {
      const railGeo = new RoundedBoxGeometry(10.8, 0.1, 2.1, 2, 0.035);
      const rail = new THREE.Mesh(
        railGeo,
        new THREE.MeshStandardMaterial({
          color: layerColors.slabBase,
          metalness: 0.14,
          roughness: 0.55,
          transparent: true,
          opacity: dark ? 0.62 : 0.7
        })
      );
      rail.position.set(0, -0.58, 0);
      modelGroup.add(rail);
      const eLine = new THREE.LineSegments(
        new THREE.EdgesGeometry(railGeo),
        new THREE.LineBasicMaterial({ color: layerColors.core.hex, transparent: true, opacity: 0.32 })
      );
      eLine.position.copy(rail.position);
      modelGroup.add(eLine);
    }

    // Build unique sculpted node models
    nodes.forEach((n) => {
      const lc = layerColors[n.layer] || layerColors.core;
      const { group, anims } = buildServiceSculpture(n.id, lc);
      group.position.set(n.pos[0], n.pos[1], n.pos[2]);
      modelGroup.add(group);

      // Accessible crisp HTML projected pin with color-coded tier dot
      const pinEl = document.createElement("button");
      pinEl.type = "button";
      pinEl.className = "arch-3d-pin";
      pinEl.style.setProperty("--pin-color", lc.css);
      pinEl.setAttribute("aria-label", `${n.title}: ${n.desc}`);

      const dot = document.createElement("span");
      dot.className = "arch-3d-pin-dot";
      dot.setAttribute("aria-hidden", "true");
      const labelSpan = document.createElement("span");
      pinEl.append(dot, labelSpan);

      pinEl.addEventListener("click", (ev) => {
        ev.stopPropagation();
        selectNode(n.id);
      });
      pinEl.addEventListener("pointerenter", () => {
        hoveredId = n.id;
        applyHighlightState(rec);
        renderOnce();
      });
      pinEl.addEventListener("pointerleave", () => {
        if (hoveredId === n.id) hoveredId = null;
        applyHighlightState(rec);
        renderOnce();
      });
      labelsEl.appendChild(pinEl);

      const rec = {
        data: n,
        group,
        anims,
        basePos: new THREE.Vector3(n.pos[0], n.pos[1], n.pos[2]),
        pinEl,
        labelSpan,
        lift: 0
      };
      nodeRecords.push(rec);
      nodeMap.set(n.id, rec);
      applyHighlightState(rec);
    });

    updatePinTexts();

    // Smooth curved connections & glowing data packets
    const packetGeo = new THREE.SphereGeometry(view === "pipeline" ? 0.085 : 0.058, 12, 12);
    edges.forEach(([fromId, toId], idx) => {
      const a = nodeMap.get(fromId);
      const b = nodeMap.get(toId);
      if (!a || !b) return;

      const start = a.basePos.clone();
      const end = b.basePos.clone();
      const mid = start.clone().lerp(end, 0.5);
      const lc = layerColors[a.data.layer] || layerColors.core;

      if (view === "pipeline") {
        start.x += 0.65;
        end.x -= 0.65;
        mid.y += 0.36;
        mid.z += 0.25;
      } else {
        const dy = Math.abs(start.y - end.y);
        if (dy < 0.1) {
          mid.z += 0.6;
          mid.y += 0.18;
        } else {
          mid.z += idx % 2 === 0 ? 0.38 : -0.34;
        }
      }

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 26, view === "pipeline" ? 0.024 : 0.015, 8, false),
        new THREE.MeshStandardMaterial({
          color: lc.hex,
          metalness: 0.3,
          roughness: 0.4,
          transparent: true,
          opacity: dark ? 0.5 : 0.4
        })
      );
      modelGroup.add(tube);

      const pMat = new THREE.MeshBasicMaterial({ color: lc.hex });
      const pMesh = new THREE.Mesh(packetGeo, pMat);
      modelGroup.add(pMesh);

      const sMat = new THREE.SpriteMaterial({
        map: glowSpriteTex,
        color: lc.hex,
        transparent: true,
        opacity: dark ? 0.8 : 0.58,
        blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(sMat);
      sprite.scale.setScalar(view === "pipeline" ? 0.46 : 0.3);
      pMesh.add(sprite);

      packetItems.push({
        mesh: pMesh,
        curve,
        t: (idx * 0.17) % 1,
        speed: view === "pipeline" ? 0.4 : 0.25 + (idx % 3) * 0.07
      });
    });

    if (!nodeMap.has(selectedId)) {
      selectedId = view === "pipeline" ? "agents" : "core-services";
    }
    selectNode(selectedId);
  }

  function applyTheme(nextDark) {
    dark = nextDark;
    palette = getPalette(dark);
    layerColors = getLayerColors(dark);
    ambient.intensity = palette.ambientIntensity;
    hemi.color.setHex(palette.hemiSky);
    hemi.groundColor.setHex(palette.hemiGround);
    keyLight.intensity = palette.keyIntensity;
    rimLight.color.setHex(palette.accentBright);
    rimLight.intensity = palette.rimIntensity;
    shadowMat.opacity = palette.shadowOpacity;

    if (glowSpriteTex) glowSpriteTex.dispose();
    glowSpriteTex = makeGlowSpriteTexture(palette.packet);

    buildScene(currentView);
    renderOnce();
  }
  window.addEventListener("themechange", (e) => {
    applyTheme(e.detail && e.detail.theme === "dark");
  });

  // Direct raycast hover & click on any sculpted part
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };

  function getHitNodeId(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(
      nodeRecords.map((r) => r.group),
      true
    );
    for (let i = 0; i < hits.length; i += 1) {
      if (hits[i].object.userData.nodeId) return hits[i].object.userData.nodeId;
    }
    return null;
  }

  canvas.addEventListener("pointerdown", (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    camLerping = false;
  });

  canvas.addEventListener("pointermove", (e) => {
    const hit = getHitNodeId(e.clientX, e.clientY);
    if (hit !== hoveredId) {
      hoveredId = hit;
      canvas.style.cursor = hit ? "pointer" : "grab";
      nodeRecords.forEach(applyHighlightState);
      renderOnce();
    }
  });

  canvas.addEventListener("pointerleave", () => {
    if (hoveredId !== null) {
      hoveredId = null;
      canvas.style.cursor = "grab";
      nodeRecords.forEach(applyHighlightState);
      renderOnce();
    }
  });

  canvas.addEventListener("pointerup", (e) => {
    const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (moved < 6) {
      const hit = getHitNodeId(e.clientX, e.clientY);
      if (hit) selectNode(hit);
    }
  });

  // Project each node's exact top anchor to a crisp HTML pin pill
  const projVec = new THREE.Vector3();
  function updateLabels() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    nodeRecords.forEach((rec) => {
      projVec.copy(rec.group.position);
      projVec.y += rec.data.pinY;
      projVec.project(camera);
      const visible = projVec.z < 1 && projVec.x > -1.04 && projVec.x < 1.04 && projVec.y > -1.04 && projVec.y < 1.04;
      if (!visible) {
        rec.pinEl.style.opacity = "0";
        return;
      }
      const x = (projVec.x * 0.5 + 0.5) * w;
      const y = (-projVec.y * 0.5 + 0.5) * h;
      rec.pinEl.style.opacity = "1";
      rec.pinEl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    });
  }

  // Controls
  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const v = btn.getAttribute("data-arch-view");
      if (!v || v === currentView) return;
      currentView = v;
      viewBtns.forEach((b) => {
        const active = b.getAttribute("data-arch-view") === v;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      buildScene(currentView);
      setCameraGoal(currentView, false);
      renderOnce();
    });
  });

  if (togglePlayBtn) {
    togglePlayBtn.addEventListener("click", () => {
      isPlaying = !isPlaying;
      controls.autoRotate = isPlaying;
      togglePlayBtn.textContent = isPlaying ? "Pause" : "Play";
      togglePlayBtn.setAttribute("aria-pressed", isPlaying ? "false" : "true");
    });
    if (!isPlaying) {
      togglePlayBtn.textContent = "Play";
      togglePlayBtn.setAttribute("aria-pressed", "true");
    }
  }

  if (resetViewBtn) {
    resetViewBtn.addEventListener("click", () => {
      setCameraGoal(currentView, false);
    });
  }

  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    if (w < 600 && currentView === "runtime") {
      camera.fov = 50;
    } else if (w < 600 && currentView === "pipeline") {
      camera.fov = 62;
    } else {
      camera.fov = 34;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    updatePinTexts();
    renderOnce();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  const clock = new THREE.Clock();
  let elapsed = 0;
  let rafId = null;
  let inView = false;

  function updateFrame(dt) {
    if (isPlaying) {
      elapsed += dt;
      packetItems.forEach((p) => {
        p.t = (p.t + dt * p.speed) % 1;
        p.curve.getPointAt(p.t, p.mesh.position);
      });
    } else {
      packetItems.forEach((p) => {
        p.curve.getPointAt(p.t, p.mesh.position);
      });
    }

    nodeRecords.forEach((rec) => {
      const targetLift = rec.data.id === selectedId ? 0.1 : rec.data.id === hoveredId ? 0.06 : 0;
      rec.lift += (targetLift - rec.lift) * Math.min(dt * 10, 1);
      rec.group.position.y = rec.basePos.y + rec.lift;
      if (isPlaying) {
        rec.anims.forEach((fn) => fn(elapsed));
      }
    });

    if (camLerping) {
      camera.position.lerp(camTargetPos, Math.min(dt * 5.2, 1));
      controls.target.lerp(camTargetLook, Math.min(dt * 5.2, 1));
      if (camera.position.distanceTo(camTargetPos) < 0.03) {
        camLerping = false;
      }
    }
    controls.update();
    updateLabels();
  }

  function renderOnce() {
    updateLabels();
    renderer.render(scene, camera);
  }

  function animate() {
    if (!inView || document.hidden) {
      rafId = null;
      return;
    }
    const dt = Math.min(clock.getDelta(), 0.05);
    updateFrame(dt);
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  function start() {
    if (rafId === null && inView && !document.hidden) {
      clock.getDelta();
      rafId = requestAnimationFrame(animate);
    }
  }

  setCameraGoal("runtime", true);
  buildScene("runtime");
  resize();
  updateFrame(0.016);
  renderOnce();

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        if (inView) start();
        else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(stage);
  } else {
    inView = true;
    start();
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && inView) start();
  });
}

// Boot both Three.js scenes once DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initHeroScene();
    initArchitectureScene();
  });
} else {
  initHeroScene();
  initArchitectureScene();
}
