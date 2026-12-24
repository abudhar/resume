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
   Drag to orbit, switch between Runtime Topology & AI Modernization Flow,
   and hover/click any node to inspect architectural details.
   ========================================================================= */
const ARCH_NODES_RUNTIME = [
  {
    id: "gateway",
    label: "API Gateway",
    tier: "Edge Layer",
    title: "API Gateway & Edge Routing",
    desc: "Centralized ingress with TLS termination, rate limiting, correlation ID propagation, and request routing.",
    pos: [-1.4, 2.08, 0],
    size: [1.7, 0.36, 0.92],
    accent: false
  },
  {
    id: "auth",
    label: "OAuth 2 / XSUAA",
    tier: "Edge Layer",
    title: "OAuth 2.0 / JWT & SAP XSUAA",
    desc: "Stateless RBAC security with Keycloak, HS256/RS256 JWT validation, and SAP BTP role-based scopes.",
    pos: [1.4, 2.08, 0],
    size: [1.7, 0.36, 0.92],
    accent: false
  },
  {
    id: "core-services",
    label: "Spring Boot 3",
    tier: "Core Layer",
    title: "Spring Boot 3 + Dapr Mesh",
    desc: "Stateless Java 21 microservices with Dapr sidecars for gRPC, idempotency, retries, and Resilience4j circuit breakers.",
    pos: [0, 0.72, 0],
    size: [1.8, 0.44, 1.02],
    accent: true
  },
  {
    id: "dapr",
    label: "Dapr Sidecars",
    tier: "Core Layer",
    title: "14+ Reusable Dapr Building Blocks",
    desc: "Standardized pub/sub, state store, notifications, secrets, observability tracing, and REST/gRPC config.",
    pos: [-2.45, 0.72, 0.12],
    size: [1.42, 0.38, 0.88],
    accent: true
  },
  {
    id: "sap-btp",
    label: "SAP BTP / Unifier",
    tier: "Core Layer",
    title: "SAP BTP OData v4 & Oracle Unifier",
    desc: "Cloud Foundry MTA extensions via Destination Service plus idempotent Primavera Unifier BP connectors.",
    pos: [2.45, 0.72, 0.12],
    size: [1.5, 0.38, 0.88],
    accent: false
  },
  {
    id: "camunda",
    label: "Camunda BPMN",
    tier: "Workflow Layer",
    title: "Camunda / BPMN 2.0 Orchestration",
    desc: "Executes lending and policy state machines with service tasks, retries, SLAs, and human-in-the-loop reviews.",
    pos: [-1.85, -0.62, 0.1],
    size: [1.6, 0.38, 0.92],
    accent: true
  },
  {
    id: "outbox",
    label: "Outbox Relay",
    tier: "Workflow Layer",
    title: "Transactional Outbox & Idempotency",
    desc: "Guarantees at-least-once event publishing with SHA-256 request deduplication and exponential backoff.",
    pos: [0, -0.62, 0.1],
    size: [1.45, 0.38, 0.92],
    accent: false
  },
  {
    id: "kafka",
    label: "Kafka / DLQ",
    tier: "Workflow Layer",
    title: "Apache Kafka & Dead-Letter Queues",
    desc: "Partitioned domain event streaming by aggregate ID with safe replay and dead-letter monitoring.",
    pos: [1.85, -0.62, 0.1],
    size: [1.5, 0.38, 0.92],
    accent: false
  },
  {
    id: "postgres",
    label: "PostgreSQL",
    tier: "Data Layer",
    title: "PostgreSQL & Bulk Upserts",
    desc: "ACID relational core with Flyway migrations, optimistic locking (@Version), and high-throughput batch upserts.",
    pos: [-1.95, -1.96, 0.05],
    size: [1.55, 0.4, 0.92],
    accent: false
  },
  {
    id: "redis",
    label: "Redis Cache",
    tier: "Data Layer",
    title: "Redis Distributed Cache",
    desc: "Low-latency reference data caching, rate-limit counters, and temporary workflow locks.",
    pos: [0, -1.96, 0.05],
    size: [1.35, 0.4, 0.92],
    accent: false
  },
  {
    id: "external",
    label: "KYC / DMS / SMS",
    tier: "Data Layer",
    title: "BFSI External API Integrations",
    desc: "Resilient integrations for Aadhaar/PAN KYC, credit bureaus, vehicle checks, Newgen DMS/OCR, and Twilio/SMTP.",
    pos: [1.95, -1.96, 0.05],
    size: [1.6, 0.4, 0.92],
    accent: false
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
  ["camunda", "sap-btp"],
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
    tier: "Stage 01",
    title: "Oracle ADF & Struts 2 Monoliths",
    desc: "Ingests task flows, XML configs, PL/SQL hooks, and Java classes with XXE-hardened static parsing.",
    pos: [-3.9, 0.0, 0.25],
    size: [1.38, 1.35, 1.05],
    accent: false
  },
  {
    id: "guardrails",
    label: "Guardrails",
    tier: "Stage 02",
    title: "Security & Compliance Guardrails",
    desc: "Detects SQLi/JDBC leaks, blocks prompt injection, redacts PAN/Aadhaar/secrets, and scores readiness.",
    pos: [-1.95, 0.22, -0.05],
    size: [1.32, 1.25, 1.05],
    accent: false
  },
  {
    id: "agents",
    label: "AI Agent Pods",
    tier: "Stage 03",
    title: "AI Agent Pods & MCP Server",
    desc: "4-pod spec-driven pipeline powered by Claude skills and MCP JSON-RPC 2.0 tools driving automated analysis.",
    pos: [0, 0.45, -0.25],
    size: [1.46, 1.48, 1.15],
    accent: true
  },
  {
    id: "specs",
    label: "BRD · DDD · BPMN",
    tier: "Stage 04",
    title: "Specs, Domain Models & BPMN 2.0",
    desc: "Generates human-reviewable BRD rules, DDD bounded contexts, TSD contracts, and Camunda BPMN XML.",
    pos: [1.95, 0.22, -0.05],
    size: [1.38, 1.28, 1.05],
    accent: true
  },
  {
    id: "target",
    label: "Spring Boot + React",
    tier: "Stage 05",
    title: "Target Cloud-Native Services",
    desc: "Outputs clean Spring Boot 3 microservices, React UI modules, Flyway schemas, and BTP/Docker configs.",
    pos: [3.9, 0.0, 0.25],
    size: [1.42, 1.38, 1.05],
    accent: false
  }
];

const ARCH_EDGES_PIPELINE = [
  ["legacy", "guardrails"],
  ["guardrails", "agents"],
  ["agents", "specs"],
  ["specs", "target"]
];

function initArchitectureScene() {
  const canvas = document.getElementById("arch-3d-canvas");
  const stage = document.getElementById("arch-3d-stage");
  const labelsEl = document.getElementById("arch-3d-labels");
  const fallbackEl = document.getElementById("arch-3d-fallback");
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
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 100);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = 0.52;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.autoRotate = !REDUCED_MOTION;
  controls.autoRotateSpeed = 0.45;

  let palette = getPalette(isDarkMode());

  const ambient = new THREE.AmbientLight(0xffffff, palette.ambientIntensity);
  const hemi = new THREE.HemisphereLight(palette.hemiSky, palette.hemiGround, 0.72);
  const keyLight = new THREE.DirectionalLight(0xffffff, palette.keyIntensity);
  keyLight.position.set(7, 10, 8);
  const rimLight = new THREE.DirectionalLight(palette.accentBright, palette.rimIntensity);
  rimLight.position.set(-7, 2, -6);
  scene.add(ambient, hemi, keyLight, rimLight);

  // Soft studio contact shadow underneath architecture stack
  const shadowTex = makeContactShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: palette.shadowOpacity,
    depthWrite: false
  });
  const shadowPlane = new THREE.Mesh(new THREE.CircleGeometry(4.8, 48), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -2.65;
  scene.add(shadowPlane);

  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  // Inspector UI elements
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

  let nodeRecords = []; // { data, mesh, edgeLine, mat, basePos, pinEl, lift }
  let slabMaterials = [];
  let slabEdgeMaterials = [];
  let tubeMaterials = [];
  let packetItems = []; // { mesh, curve, t, speed, mat, sprite }
  let glowSpriteTex = makeGlowSpriteTexture(palette.packet);

  // Camera transition target
  const camTargetPos = new THREE.Vector3(5.6, 2.7, 7.6);
  const camTargetLook = new THREE.Vector3(0, -0.05, 0);
  let camLerping = false;

  function setCameraGoal(view, immediate) {
    if (view === "pipeline") {
      camTargetPos.set(0.6, 2.55, 8.85);
      camTargetLook.set(0, 0.1, 0);
      shadowPlane.position.y = -1.25;
      shadowPlane.scale.set(1.3, 1.3, 1);
    } else {
      camTargetPos.set(5.45, 2.55, 7.45);
      camTargetLook.set(0, -0.05, 0);
      shadowPlane.position.y = -2.65;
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
    if (tierEl) tierEl.textContent = data.tier;
    if (titleEl) titleEl.textContent = data.title;
    if (descEl) descEl.textContent = data.desc;
  }

  function clearGroup(group) {
    while (group.children.length > 0) {
      const child = group.children[0];
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
      group.remove(child);
    }
  }

  function applyNodeMaterialState(rec) {
    const isSel = rec.data.id === selectedId;
    const isHov = rec.data.id === hoveredId;
    if (isSel) {
      rec.mat.color.setHex(palette.nodeHighlight);
      rec.mat.emissive.setHex(palette.accent);
      rec.mat.emissiveIntensity = 0.28;
      rec.edgeMat.color.setHex(palette.accentBright);
      rec.edgeMat.opacity = 0.9;
    } else if (isHov) {
      rec.mat.color.setHex(rec.data.accent ? palette.nodeAccent : palette.nodeBody);
      rec.mat.emissive.setHex(palette.accent);
      rec.mat.emissiveIntensity = 0.16;
      rec.edgeMat.color.setHex(palette.accent);
      rec.edgeMat.opacity = 0.72;
    } else {
      rec.mat.color.setHex(rec.data.accent ? palette.nodeAccent : palette.nodeBody);
      rec.mat.emissive.setHex(rec.data.accent ? palette.accent : 0x000000);
      rec.mat.emissiveIntensity = rec.data.accent ? 0.08 : 0;
      rec.edgeMat.color.setHex(palette.wire);
      rec.edgeMat.opacity = 0.42;
    }
    rec.pinEl.classList.toggle("is-selected", isSel);
  }

  function selectNode(id) {
    selectedId = id;
    let found = null;
    nodeRecords.forEach((rec) => {
      applyNodeMaterialState(rec);
      if (rec.data.id === id) found = rec.data;
    });
    if (found) updateInspector(found);
    renderOnce();
  }

  function buildScene(view) {
    clearGroup(modelGroup);
    labelsEl.innerHTML = "";
    nodeRecords = [];
    slabMaterials = [];
    slabEdgeMaterials = [];
    tubeMaterials = [];
    packetItems = [];

    const nodes = view === "pipeline" ? ARCH_NODES_PIPELINE : ARCH_NODES_RUNTIME;
    const edges = view === "pipeline" ? ARCH_EDGES_PIPELINE : ARCH_EDGES_RUNTIME;
    const nodeMap = new Map();

    // Build floating horizontal architectural strata for Runtime Topology
    if (view === "runtime") {
      const tierY = [2.08, 0.72, -0.62, -1.96];
      tierY.forEach((y, idx) => {
        const w = idx === 0 ? 5.25 : idx === 1 ? 6.85 : 6.2;
        const d = idx === 0 ? 1.85 : 2.15;
        const slabGeo = new RoundedBoxGeometry(w, 0.08, d, 2, 0.03);
        const sMat = new THREE.MeshStandardMaterial({
          color: idx === 1 ? palette.slabAccent : palette.slabBase,
          metalness: 0.12,
          roughness: 0.55,
          transparent: true,
          opacity: isDarkMode() ? 0.62 : 0.72
        });
        slabMaterials.push(sMat);
        const slab = new THREE.Mesh(slabGeo, sMat);
        slab.position.set(0, y - 0.25, 0.05);
        modelGroup.add(slab);

        const eGeo = new THREE.EdgesGeometry(slabGeo);
        const eMat = new THREE.LineBasicMaterial({
          color: idx === 1 ? palette.accent : palette.wire,
          transparent: true,
          opacity: 0.32
        });
        slabEdgeMaterials.push(eMat);
        const eLine = new THREE.LineSegments(eGeo, eMat);
        eLine.position.copy(slab.position);
        modelGroup.add(eLine);
      });
    } else {
      // Sleek floating spine rail under the AI modernization pipeline
      const spineGeo = new RoundedBoxGeometry(9.6, 0.09, 2.15, 2, 0.03);
      const sMat = new THREE.MeshStandardMaterial({
        color: palette.slabBase,
        metalness: 0.15,
        roughness: 0.52,
        transparent: true,
        opacity: isDarkMode() ? 0.58 : 0.68
      });
      slabMaterials.push(sMat);
      const spine = new THREE.Mesh(spineGeo, sMat);
      spine.position.set(0, -0.82, 0.05);
      modelGroup.add(spine);

      const eMat = new THREE.LineBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.26 });
      slabEdgeMaterials.push(eMat);
      const eLine = new THREE.LineSegments(new THREE.EdgesGeometry(spineGeo), eMat);
      eLine.position.copy(spine.position);
      modelGroup.add(eLine);
    }

    // Build beveled interactive node blocks
    nodes.forEach((n) => {
      const geo = new RoundedBoxGeometry(n.size[0], n.size[1], n.size[2], 3, 0.065);
      const mat = new THREE.MeshStandardMaterial({
        color: n.accent ? palette.nodeAccent : palette.nodeBody,
        metalness: 0.18,
        roughness: 0.32
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(n.pos[0], n.pos[1], n.pos[2]);
      mesh.userData.nodeId = n.id;
      modelGroup.add(mesh);

      const edgeMat = new THREE.LineBasicMaterial({ color: palette.wire, transparent: true, opacity: 0.42 });
      const edgeLine = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      mesh.add(edgeLine);

      // Accessible crisp HTML projected pin
      const pinEl = document.createElement("button");
      pinEl.type = "button";
      pinEl.className = "arch-3d-pin";
      pinEl.textContent = n.label;
      pinEl.setAttribute("aria-label", `${n.title}: ${n.desc}`);
      pinEl.addEventListener("click", (ev) => {
        ev.stopPropagation();
        selectNode(n.id);
      });
      pinEl.addEventListener("pointerenter", () => {
        hoveredId = n.id;
        applyNodeMaterialState(rec);
        renderOnce();
      });
      pinEl.addEventListener("pointerleave", () => {
        if (hoveredId === n.id) hoveredId = null;
        applyNodeMaterialState(rec);
        renderOnce();
      });
      labelsEl.appendChild(pinEl);

      const rec = {
        data: n,
        mesh,
        edgeLine,
        edgeMat,
        mat,
        basePos: new THREE.Vector3(n.pos[0], n.pos[1], n.pos[2]),
        pinEl,
        lift: 0
      };
      nodeRecords.push(rec);
      nodeMap.set(n.id, rec);
      applyNodeMaterialState(rec);
    });

    // Curved connections & flowing data packets
    const packetGeo = new THREE.SphereGeometry(view === "pipeline" ? 0.08 : 0.055, 14, 14);
    edges.forEach(([fromId, toId], idx) => {
      const a = nodeMap.get(fromId);
      const b = nodeMap.get(toId);
      if (!a || !b) return;

      const start = a.basePos.clone();
      const end = b.basePos.clone();
      const mid = start.clone().lerp(end, 0.5);

      if (view === "pipeline") {
        mid.y += 0.55;
        mid.z += 0.25;
      } else {
        const dy = Math.abs(start.y - end.y);
        if (dy < 0.1) {
          mid.z += 0.52;
          mid.y += 0.12;
        } else {
          mid.z += 0.35 * (idx % 2 === 0 ? 1 : -1);
        }
      }

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tubeGeo = new THREE.TubeGeometry(curve, 28, view === "pipeline" ? 0.022 : 0.014, 8, false);
      const tMat = new THREE.MeshStandardMaterial({
        color: palette.tube,
        metalness: 0.3,
        roughness: 0.4,
        transparent: true,
        opacity: view === "pipeline" ? 0.65 : 0.45
      });
      tubeMaterials.push(tMat);
      modelGroup.add(new THREE.Mesh(tubeGeo, tMat));

      const useAlt = idx % 4 === 1;
      const pMat = new THREE.MeshBasicMaterial({ color: useAlt ? palette.packetAlt : palette.packet });
      const pMesh = new THREE.Mesh(packetGeo, pMat);
      modelGroup.add(pMesh);

      const sMat = new THREE.SpriteMaterial({
        map: glowSpriteTex,
        color: useAlt ? palette.packetAlt : palette.packet,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(sMat);
      sprite.scale.setScalar(view === "pipeline" ? 0.45 : 0.32);
      pMesh.add(sprite);

      packetItems.push({
        mesh: pMesh,
        curve,
        t: (idx * 0.19) % 1,
        speed: view === "pipeline" ? 0.38 : 0.24 + (idx % 3) * 0.07,
        mat: pMat,
        sMat,
        useAlt
      });
    });

    // Ensure selected node belongs to current view
    if (!nodeMap.has(selectedId)) {
      selectedId = view === "pipeline" ? "agents" : "core-services";
    }
    selectNode(selectedId);
  }

  function applyTheme(dark) {
    palette = getPalette(dark);
    ambient.intensity = palette.ambientIntensity;
    hemi.color.setHex(palette.hemiSky);
    hemi.groundColor.setHex(palette.hemiGround);
    keyLight.intensity = palette.keyIntensity;
    rimLight.color.setHex(palette.accentBright);
    rimLight.intensity = palette.rimIntensity;
    shadowMat.opacity = palette.shadowOpacity;

    if (glowSpriteTex) glowSpriteTex.dispose();
    glowSpriteTex = makeGlowSpriteTexture(palette.packet);

    slabMaterials.forEach((m, i) => {
      m.color.setHex(i === 1 && currentView === "runtime" ? palette.slabAccent : palette.slabBase);
      m.opacity = dark ? 0.62 : 0.72;
    });
    slabEdgeMaterials.forEach((m, i) => {
      m.color.setHex(i === 1 && currentView === "runtime" ? palette.accent : palette.wire);
    });
    tubeMaterials.forEach((m) => m.color.setHex(palette.tube));
    packetItems.forEach((p) => {
      const col = p.useAlt ? palette.packetAlt : palette.packet;
      p.mat.color.setHex(col);
      p.sMat.color.setHex(col);
      p.sMat.map = glowSpriteTex;
      p.sMat.needsUpdate = true;
    });
    nodeRecords.forEach(applyNodeMaterialState);
    renderOnce();
  }
  window.addEventListener("themechange", (e) => {
    applyTheme(e.detail && e.detail.theme === "dark");
  });

  // Raycasting for direct hover & click on 3D blocks
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };

  function getHitNodeId(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(
      nodeRecords.map((r) => r.mesh),
      false
    );
    return hits.length > 0 ? hits[0].object.userData.nodeId : null;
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
      nodeRecords.forEach(applyNodeMaterialState);
      renderOnce();
    }
  });

  canvas.addEventListener("pointerleave", () => {
    if (hoveredId !== null) {
      hoveredId = null;
      canvas.style.cursor = "grab";
      nodeRecords.forEach(applyNodeMaterialState);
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

  // Project 3D positions to crisp HTML overlay pins
  const projVec = new THREE.Vector3();
  function updateLabels() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    nodeRecords.forEach((rec) => {
      projVec.copy(rec.mesh.position);
      projVec.y += rec.data.size[1] * 0.5 + 0.16;
      projVec.project(camera);
      const visible = projVec.z < 1 && projVec.x > -1.05 && projVec.x < 1.05 && projVec.y > -1.05 && projVec.y < 1.05;
      if (!visible) {
        rec.pinEl.style.opacity = "0";
        return;
      }
      const x = (projVec.x * 0.5 + 0.5) * w;
      const y = (-projVec.y * 0.5 + 0.5) * h;
      rec.pinEl.style.opacity = "1";
      rec.pinEl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    });
  }

  // Controls wired up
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

  // Responsive sizing
  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    // Slightly pull camera back on narrower mobile screens so full stack fits cleanly
    if (w < 640 && currentView === "runtime") {
      camera.fov = 48;
    } else if (w < 640 && currentView === "pipeline") {
      camera.fov = 58;
    } else {
      camera.fov = 34;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderOnce();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  // Render loop with IntersectionObserver pause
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

    // Smooth hover/selection lift on 3D blocks
    nodeRecords.forEach((rec) => {
      const targetLift = rec.data.id === selectedId ? 0.12 : rec.data.id === hoveredId ? 0.08 : 0;
      rec.lift += (targetLift - rec.lift) * Math.min(dt * 10, 1);
      const bob = isPlaying ? Math.sin(elapsed * 1.1 + rec.basePos.x * 0.7) * 0.018 : 0;
      rec.mesh.position.y = rec.basePos.y + rec.lift + bob;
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

  // Initial setup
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
