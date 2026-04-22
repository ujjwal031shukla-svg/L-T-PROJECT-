/* ============================================================
   FINANCIAL CITY 3D ENGINE — ULTRA-PREMIUM OVERHAUL
   Each building is a unique architectural landmark, not a box.
   ============================================================ */

let scene, camera, renderer, cameraPivot;
let buildings = {};
let containerEl;
let animationFrameId;
const raycaster = new THREE.Raycaster();
const mouse     = new THREE.Vector2(0, 0);
const target    = new THREE.Vector2(0, 0);
let trackerCore, trackerRings = [], satellites = [];
let tooltipEl;
let currentReality = 'safe';

// ── Category meta-data ────────────────────────────────────────
const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Entertainment', 'Bills', 'Health', 'Other'];

const CATEGORY_META = {
    Food:          { color: 0xec4899, glow: '#ec4899', emoji: '🍽️',  shape: 'pyramid'   },
    Travel:        { color: 0x8b5cf6, glow: '#8b5cf6', emoji: '🚀',  shape: 'helix'     },
    Shopping:      { color: 0x06b6d4, glow: '#06b6d4', emoji: '🛍️',  shape: 'dome'      },
    Entertainment: { color: 0xf43f5e, glow: '#f43f5e', emoji: '🎬',  shape: 'spire'     },
    Bills:         { color: 0x10b981, glow: '#10b981', emoji: '⚡',   shape: 'obelisk'   },
    Health:        { color: 0x3b82f6, glow: '#3b82f6', emoji: '💊',   shape: 'crystal'   },
    Other:         { color: 0xa855f7, glow: '#a855f7', emoji: '📦',   shape: 'pagoda'    },
};

// ─────────────────────────────────────────────────────────────
//  SCENE INIT
// ─────────────────────────────────────────────────────────────
function init3DCity(containerId) {
    containerEl = document.getElementById(containerId);
    if (!containerEl) return;
    if (animationFrameId) cancelAnimationFrame(animationFrameId);

    const overlay = document.getElementById('danger-overlay');
    containerEl.innerHTML = '';
    if (overlay) containerEl.appendChild(overlay);

    // Tooltip
    if (!document.getElementById('city-tooltip-div')) {
        tooltipEl = document.createElement('div');
        tooltipEl.id = 'city-tooltip-div';
        tooltipEl.className = 'city-tooltip';
        document.body.appendChild(tooltipEl);
    } else {
        tooltipEl = document.getElementById('city-tooltip-div');
    }

    // ── Scene ──────────────────────────────────────────────────
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030409, 0.022);

    const W = containerEl.clientWidth;
    const H = containerEl.clientHeight;
    camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 1000);
    camera.position.set(0, 18, 30);
    camera.lookAt(0, 4, 0);

    cameraPivot = new THREE.Object3D();
    cameraPivot.add(camera);
    scene.add(cameraPivot);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    containerEl.appendChild(renderer.domElement);

    // ── Lighting ───────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x1a0a2e, 1.2));

    const pinkLight = new THREE.PointLight(0xec4899, 3.5, 60);
    pinkLight.position.set(-8, 20, 8);
    scene.add(pinkLight);

    const cyanLight = new THREE.PointLight(0x06b6d4, 2.5, 60);
    cyanLight.position.set(8, 20, -8);
    scene.add(cyanLight);

    const purpleLight = new THREE.PointLight(0x8b5cf6, 2.0, 50);
    purpleLight.position.set(0, 30, 0);
    scene.add(purpleLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight.position.set(20, 40, 20);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Ground spotlight pool
    scene.userData.pinkLight  = pinkLight;
    scene.userData.cyanLight  = cyanLight;
    scene.userData.purpleLight = purpleLight;

    // ── Ground Plane (Reflective) ──────────────────────────────
    buildGround();

    // ── Tech Rings ────────────────────────────────────────────
    buildRings();

    // ── Sky Dome ──────────────────────────────────────────────
    buildSkyDome();

    // ── Floating Data Particles ───────────────────────────────
    createParticles();

    // ── Holographic Central Core ──────────────────────────────
    buildCentralCore();

    // ── Unique Category Landmarks ─────────────────────────────
    createBuildings();

    // ── Events ────────────────────────────────────────────────
    window.addEventListener('resize', onWindowResize);
    containerEl.addEventListener('mousemove', onMouseMove);
    containerEl.addEventListener('click', onMouseClick);
    containerEl.addEventListener('mouseleave', () => {
        if (tooltipEl) tooltipEl.style.display = 'none';
    });

    animate();
}

// ─────────────────────────────────────────────────────────────
//  GROUND (Glossy neon-grid reflective floor)
// ─────────────────────────────────────────────────────────────
function buildGround() {
    // Main floor disc
    const floorGeo = new THREE.CylinderGeometry(22, 22, 0.12, 64);
    const floorMat = new THREE.MeshStandardMaterial({
        color: 0x050510,
        roughness: 0.05,
        metalness: 0.95,
        envMapIntensity: 1.2
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.receiveShadow = true;
    floor.position.y = -0.06;
    scene.add(floor);

    // Cyberpunk Grid
    const grid = new THREE.GridHelper(44, 80, 0x6366f1, 0x1e1b4b);
    grid.position.y = 0.02;
    grid.material.transparent = true;
    grid.material.opacity = 0.5;
    scene.add(grid);

    // Outer glow band
    const bandGeo = new THREE.TorusGeometry(22, 0.18, 16, 100);
    const bandMat = new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending });
    const band = new THREE.Mesh(bandGeo, bandMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.0;
    scene.scene = scene;
    scene.add(band);
    scene.userData.outerBand = band;
}

// ─────────────────────────────────────────────────────────────
//  TECH RINGS (orbit rings below each tower)
// ─────────────────────────────────────────────────────────────
function buildRings() {
    const configs = [
        { r: 13.5, tube: 0.06, color: 0x6366f1, opacity: 0.7, tilt: 0 },
        { r: 9.0,  tube: 0.05, color: 0xec4899, opacity: 0.6, tilt: 0.04 },
        { r: 5.0,  tube: 0.04, color: 0x06b6d4, opacity: 0.5, tilt: -0.06 },
    ];
    scene.userData.rings = [];
    configs.forEach(cfg => {
        const geo = new THREE.TorusGeometry(cfg.r, cfg.tube, 16, 120);
        const mat = new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: cfg.opacity, blending: THREE.AdditiveBlending });
        const ring = new THREE.Mesh(geo, mat);
        ring.rotation.x = Math.PI / 2 + cfg.tilt;
        ring.position.y = 0.05;
        scene.add(ring);
        scene.userData.rings.push(ring);
    });
}

// ─────────────────────────────────────────────────────────────
//  SKY DOME (star-field hemisphere)
// ─────────────────────────────────────────────────────────────
function buildSkyDome() {
    const geo = new THREE.SphereGeometry(200, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
        color: 0x000005,
        side: THREE.BackSide,
    });
    const dome = new THREE.Mesh(geo, mat);
    scene.add(dome);

    // Stars
    const starsGeo = new THREE.BufferGeometry();
    const count = 1200;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
        const theta = Math.random() * Math.PI * 2;
        const phi   = Math.random() * Math.PI * 0.5;
        const r     = 180 + Math.random() * 18;
        pos[i]   = r * Math.sin(phi) * Math.cos(theta);
        pos[i+1] = r * Math.cos(phi);
        pos[i+2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starsGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const starsMat = new THREE.PointsMaterial({ size: 0.4, color: 0xffffff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending });
    scene.add(new THREE.Points(starsGeo, starsMat));
}

// ─────────────────────────────────────────────────────────────
//  CENTRAL HOLOGRAPHIC CORE
// ─────────────────────────────────────────────────────────────
function buildCentralCore() {
    trackerCore = new THREE.Group();
    trackerCore.position.set(0, 18, 0);
    scene.add(trackerCore);

    // Crystalline diamond shape
    const cGeo = new THREE.OctahedronGeometry(1.8, 1);
    const cMat = new THREE.MeshStandardMaterial({ color: 0xec4899, metalness: 1.0, roughness: 0.0, emissive: 0xec4899, emissiveIntensity: 0.8, wireframe: false, transparent: true, opacity: 0.5 });
    trackerCore.add(new THREE.Mesh(cGeo, cMat));

    // Wireframe over it
    const wMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.3 });
    trackerCore.add(new THREE.Mesh(new THREE.OctahedronGeometry(1.82, 1), wMat));

    // Inner glow sphere
    const gMat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending });
    trackerCore.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 16), gMat));

    // Orbit rings
    trackerRings = [];
    [[2.4, 0x8b5cf6], [3.1, 0x06b6d4], [3.8, 0xec4899]].forEach(([r, c], i) => {
        const geo = new THREE.TorusGeometry(r, 0.025 + i * 0.01, 16, 100);
        const mat = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending });
        const ring = new THREE.Mesh(geo, mat);
        trackerCore.add(ring);
        trackerRings.push({ mesh: ring, speed: 0.018 + i * 0.012, sign: i % 2 === 0 ? 1 : -1 });
    });

    // Orbiting satellites
    satellites = [];
    for (let i = 0; i < 6; i++) {
        const geo = new THREE.TetrahedronGeometry(0.22, 0);
        const mat = new THREE.MeshStandardMaterial({ color: 0xa5b4fc, metalness: 0.9, roughness: 0.1, emissive: 0x6366f1, emissiveIntensity: 0.6 });
        const sat = new THREE.Mesh(geo, mat);
        scene.add(sat);
        satellites.push({ mesh: sat, angle: (Math.PI * 2 / 6) * i, radius: 4.5 + (i % 3) * 0.6, speed: 0.025 + Math.random() * 0.02, yOff: 18 });
    }
}

// ─────────────────────────────────────────────────────────────
//  LANDMARK BUILDERS  (one unique shape per category)
// ─────────────────────────────────────────────────────────────
function buildPyramid(color) {
    const g = new THREE.Group();
    // Core pyramid
    const coneGeo = new THREE.ConeGeometry(1.2, 1, 4);
    coneGeo.translate(0, 0.5, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0x08000f, roughness: 0.05, metalness: 1.0, transparent: true, opacity: 0.9 });
    g.add(new THREE.Mesh(coneGeo, mat));
    // Neon edge outline
    const eMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 1.0, blending: THREE.AdditiveBlending });
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(coneGeo), eMat));
    // Glowing apex sphere
    const apexGlow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.9 }));
    apexGlow.position.y = 1.05;
    g.add(apexGlow);
    return { group: g, edges: g.children[1], accent: apexGlow };
}

function buildHelix(color) {
    const g = new THREE.Group();
    // Tall thin central pillar
    const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.25, 1, 8),
        new THREE.MeshStandardMaterial({ color: 0x010008, roughness: 0.1, metalness: 0.95 })
    );
    pillar.geometry.translate(0, 0.5, 0);
    g.add(pillar);
    // Helical rings up the pillar
    const RINGS = 6;
    for (let i = 0; i < RINGS; i++) {
        const yr = (i / (RINGS - 1));
        const rGeo = new THREE.TorusGeometry(0.55 - yr * 0.2, 0.03, 8, 30);
        const rMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending });
        const rm = new THREE.Mesh(rGeo, rMat);
        rm.rotation.x = Math.PI / 2;
        rm.position.y = yr + 0.05;
        g.add(rm);
    }
    // Top glow
    const apex = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.9 }));
    apex.position.y = 1.08;
    g.add(apex);
    return { group: g, edges: g.children[1], accent: apex };
}

function buildDome(color) {
    const g = new THREE.Group();
    // Squat base cylinder
    const baseGeo = new THREE.CylinderGeometry(1.0, 1.1, 0.3, 16);
    baseGeo.translate(0, 0.15, 0);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x050015, roughness: 0.1, metalness: 0.9 });
    g.add(new THREE.Mesh(baseGeo, baseMat));
    // Dome glass
    const dGeo = new THREE.SphereGeometry(0.9, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    dGeo.translate(0, 0.3, 0);
    const dMat = new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.25, roughness: 0, metalness: 0.8, side: THREE.DoubleSide });
    g.add(new THREE.Mesh(dGeo, dMat));
    // Wireframe dome
    const wMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending });
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(dGeo), wMat));
    // Glowing top antenna
    const ant = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.9 }));
    ant.position.y = 1.22;
    g.add(ant);
    return { group: g, edges: g.children[2], accent: ant };
}

function buildSpire(color) {
    const g = new THREE.Group();
    // Wide base tapers to needle spire
    const steps = 5;
    for (let i = 0; i < steps; i++) {
        const r = 1.0 - i * 0.17;
        const h = 0.18;
        const geo = new THREE.CylinderGeometry(r * 0.85, r, h, 6);
        geo.translate(0, i * h + h / 2, 0);
        const mat = new THREE.MeshStandardMaterial({ color: 0x060010, roughness: 0.08, metalness: 0.95 });
        g.add(new THREE.Mesh(geo, mat));
    }
    // Needle
    const needleGeo = new THREE.ConeGeometry(0.12, 0.6, 6);
    needleGeo.translate(0, steps * 0.18 + 0.3, 0);
    const needleMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8, roughness: 0, metalness: 1 });
    g.add(new THREE.Mesh(needleGeo, needleMat));
    // Edge glows on each step
    for (let i = 0; i < steps; i++) {
        const eMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.5 - i * 0.06, blending: THREE.AdditiveBlending });
        g.add(new THREE.LineSegments(new THREE.EdgesGeometry(g.children[i].geometry), eMat));
    }
    const apex = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), new THREE.MeshBasicMaterial({ color, blending: THREE.AdditiveBlending, transparent: true, opacity: 1 }));
    apex.position.y = steps * 0.18 + 0.62;
    g.add(apex);
    return { group: g, edges: g.children[steps + 1], accent: apex };
}

function buildObelisk(color) {
    const g = new THREE.Group();
    // Tall rectangular obelisk
    const geo = new THREE.BoxGeometry(0.7, 1, 0.7);
    geo.translate(0, 0.5, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0x030010, roughness: 0.05, metalness: 1.0 });
    g.add(new THREE.Mesh(geo, mat));
    // Edges
    const eMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending });
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), eMat));
    // Horizontal ring bands
    [0.25, 0.5, 0.75].forEach(frac => {
        const hGeo = new THREE.TorusGeometry(0.55, 0.025, 8, 30);
        const hMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending });
        const hm = new THREE.Mesh(hGeo, hMat);
        hm.rotation.x = Math.PI / 2;
        hm.position.y = frac;
        g.add(hm);
    });
    const apex = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), new THREE.MeshBasicMaterial({ color, blending: THREE.AdditiveBlending, transparent: true, opacity: 1 }));
    apex.position.y = 1.18;
    g.add(apex);
    return { group: g, edges: g.children[1], accent: apex };
}

function buildCrystal(color) {
    const g = new THREE.Group();
    // Cluster of crystals at different angles
    const heights = [1.0, 0.7, 0.8, 0.65];
    const offsets = [[0,0], [0.35,-0.3], [-0.32,0.3], [0.25, 0.35]];
    heights.forEach((h, i) => {
        const cGeo = new THREE.ConeGeometry(0.22 - i*0.03, h, 5);
        cGeo.translate(offsets[i][0], h / 2, offsets[i][1]);
        const cMat = new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.55, roughness: 0, metalness: 0.3 });
        const cWire = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending });
        g.add(new THREE.Mesh(cGeo, cMat));
        g.add(new THREE.Mesh(new THREE.ConeGeometry(0.22 - i*0.03, h, 5), cWire));
        g.children[g.children.length - 1].geometry.translate(offsets[i][0], h / 2, offsets[i][1]);
    });
    const apex = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color, blending: THREE.AdditiveBlending, transparent: true, opacity: 1 }));
    apex.position.y = 1.1;
    g.add(apex);
    return { group: g, edges: g.children[1], accent: apex };
}

function buildPagoda(color) {
    const g = new THREE.Group();
    // Stacked tiered floors
    const tiers = 4;
    for (let i = 0; i < tiers; i++) {
        const r = 1.1 - i * 0.22;
        const geo = new THREE.CylinderGeometry(r, r + 0.12, 0.14, 8);
        geo.translate(0, i * 0.25 + 0.07, 0);
        const mat = new THREE.MeshStandardMaterial({ color: 0x040010, roughness: 0.1, metalness: 0.95 });
        g.add(new THREE.Mesh(geo, mat));
        // Each tier glowing rim
        const rimGeo = new THREE.TorusGeometry(r + 0.05, 0.025, 8, 40);
        const rimMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending });
        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = i * 0.25 + 0.13;
        g.add(rim);
    }
    // Spire
    const sGeo = new THREE.ConeGeometry(0.1, 0.35, 8);
    sGeo.translate(0, tiers * 0.25 + 0.18, 0);
    g.add(new THREE.Mesh(sGeo, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8, roughness: 0, metalness: 1 })));
    const apex = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshBasicMaterial({ color, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.95 }));
    apex.position.y = tiers * 0.25 + 0.38;
    g.add(apex);
    return { group: g, edges: g.children[1], accent: apex };
}

const SHAPE_BUILDERS = { pyramid: buildPyramid, helix: buildHelix, dome: buildDome, spire: buildSpire, obelisk: buildObelisk, crystal: buildCrystal, pagoda: buildPagoda };

// ─────────────────────────────────────────────────────────────
//  CREATE ALL BUILDINGS
// ─────────────────────────────────────────────────────────────
function createBuildings() {
    buildings = {};
    const RADIUS = 8.5;

    CATEGORIES.forEach((cat, index) => {
        const meta  = CATEGORY_META[cat];
        const angle = (index / CATEGORIES.length) * Math.PI * 2;
        const built = SHAPE_BUILDERS[meta.shape](meta.color);

        const group = built.group;
        group.position.x = Math.cos(angle) * RADIUS;
        group.position.z = Math.sin(angle) * RADIUS;
        group.position.y = 0;

        // ── Glowing base halo ring ──────────────────────────
        const haloGeo = new THREE.TorusGeometry(1.5, 0.04, 8, 60);
        const haloMat = new THREE.MeshBasicMaterial({ color: meta.color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.rotation.x = Math.PI / 2;
        halo.position.y = 0.05;
        group.add(halo);

        // ── Vertical light beam shooting upward ─────────────
        const beamGeo = new THREE.CylinderGeometry(0.08, 0.2, 1, 8, 1, true);
        beamGeo.translate(0, 0.5, 0);
        const beamMat = new THREE.MeshBasicMaterial({ color: meta.color, transparent: true, opacity: 0.2, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        group.add(beam);

        group.userData = {
            actualTargetScaleY: 0.1,
            targetScaleY: 0.001,
            baseColor: meta.color,
            glowColor: meta.glow,
            catName: cat,
            budgetPct: 0,
            isDanger: false,
            edgeMesh: built.edges,
            accentMesh: built.accent,
            haloMesh: halo,
            beamMesh: beam,
            shapeType: meta.shape,
            buildIndex: index,
        };
        group.scale.y = 0.001;

        // ── HTML label ────────────────────────────────────────
        const label = document.createElement('div');
        label.className = 'city-label';
        label.innerHTML = `${meta.emoji} ${cat}<span class="city-label-value">₹0</span>`;
        containerEl.appendChild(label);
        group.userData.label    = label;
        group.userData.valueSpan = label.querySelector('.city-label-value');

        scene.add(group);
        buildings[cat] = group;
    });
}

// ─────────────────────────────────────────────────────────────
//  FLOATING DATA PARTICLES
// ─────────────────────────────────────────────────────────────
function createParticles() {
    // Upward-drifting data orbs
    const geo = new THREE.BufferGeometry();
    const COUNT = 700;
    const pos = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const palette = [
        new THREE.Color(0xec4899), new THREE.Color(0x8b5cf6),
        new THREE.Color(0x06b6d4), new THREE.Color(0x10b981),
        new THREE.Color(0xfbbf24),
    ];
    for (let i = 0; i < COUNT * 3; i += 3) {
        pos[i]   = (Math.random() - 0.5) * 50;
        pos[i+1] = Math.random() * 50;
        pos[i+2] = (Math.random() - 0.5) * 50;
        const c = palette[Math.floor(Math.random() * palette.length)];
        colors[i] = c.r; colors[i+1] = c.g; colors[i+2] = c.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({ size: 0.18, vertexColors: true, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending });
    const particles = new THREE.Points(geo, mat);
    scene.userData.particles = particles;
    scene.add(particles);

    // Radial ground-level data streams
    const streamGeo = new THREE.BufferGeometry();
    const STREAMS = 60;
    const sp = new Float32Array(STREAMS * 6);
    for (let i = 0; i < STREAMS * 6; i += 6) {
        const a = Math.random() * Math.PI * 2;
        const r1 = 3 + Math.random() * 6;
        const r2 = r1 + 1.5 + Math.random() * 3;
        sp[i]   = Math.cos(a) * r1; sp[i+1] = 0.05; sp[i+2] = Math.sin(a) * r1;
        sp[i+3] = Math.cos(a) * r2; sp[i+4] = 0.05; sp[i+5] = Math.sin(a) * r2;
    }
    streamGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const streamMat = new THREE.LineBasicMaterial({ color: 0xff59e3, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending });
    scene.add(new THREE.LineSegments(streamGeo, streamMat));
}

// ─────────────────────────────────────────────────────────────
//  UPDATE FROM APP DATA
// ─────────────────────────────────────────────────────────────
window.update3DCity = function(categoryTotals, totalBudget, realityState = 'safe') {
    if (!scene) return;
    currentReality = realityState;
    const totalSpent    = Object.values(categoryTotals).reduce((a, b) => a + b, 0);
    const refBudget     = totalBudget > 0 ? totalBudget : totalSpent > 0 ? totalSpent : 1000;

    CATEGORIES.forEach(cat => {
        const amount = categoryTotals[cat] || 0;
        const b = buildings[cat];
        if (!b) return;

        const ratio     = amount / refBudget;
        b.userData.budgetPct = ratio * 100;

        // Height: logarithmic so small spends still look cool
        let newScaleY = Math.pow(ratio, 0.55) * 22;
        if (newScaleY < 4.0) newScaleY = 4.0 + ratio * 8 + Math.random() * 1.5;

        b.userData.actualTargetScaleY = newScaleY;
        if (!window.isCityRisen && !window.cityRiseTriggered) {
            window.cityRiseTriggered = true;
            setTimeout(window.triggerCityRise, 50);
        }
        if (window.isCityRisen) b.userData.targetScaleY = newScaleY;

        b.userData.valueSpan.innerText = ' ₹' + Math.floor(amount).toLocaleString();

        // Danger threshold: category eating >40% of budget
        const isOver = ratio >= 0.4;
        b.userData.isDanger = isOver;
        const col = isOver ? 0xef4444 : b.userData.baseColor;
        if (b.userData.edgeMesh && b.userData.edgeMesh.material) {
            b.userData.edgeMesh.material.color.setHex(col);
        }
        if (b.userData.haloMesh) b.userData.haloMesh.material.color.setHex(col);
        if (isOver) b.userData.label.classList.add('danger-label');
        else        b.userData.label.classList.remove('danger-label');
    });

    // Camera zoom-out as city grows
    const camTargetY = 18 + Math.min(12, (totalSpent / refBudget) * 6);
    camera.position.y += (camTargetY - camera.position.y) * 0.08;
};

// ─────────────────────────────────────────────────────────────
//  MOUSE INTERACTION
// ─────────────────────────────────────────────────────────────
function onWindowResize() {
    if (!containerEl || !camera || !renderer) return;
    camera.aspect = containerEl.clientWidth / containerEl.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(containerEl.clientWidth, containerEl.clientHeight);
}

function getAllMeshes() {
    const meshes = [];
    Object.values(buildings).forEach(b => {
        b.traverse(child => { if (child.isMesh) meshes.push(child); });
    });
    return meshes;
}

function onMouseMove(event) {
    if (!containerEl || !camera) return;
    const rect = containerEl.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width)  * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    target.x = mouse.x;
    target.y = mouse.y;

    raycaster.setFromCamera(mouse, camera);
    const hit = raycaster.intersectObjects(getAllMeshes(), true);

    // Reset all scales
    Object.values(buildings).forEach(b => {
        b.scale.x += (1.0 - b.scale.x) * 0.15;
        b.scale.z += (1.0 - b.scale.z) * 0.15;
    });

    if (hit.length > 0) {
        let obj = hit[0].object;
        while (obj.parent && !obj.userData.catName) obj = obj.parent;
        const cat = obj.userData.catName;
        if (cat && buildings[cat]) {
            const b = buildings[cat];
            b.scale.x += (1.25 - b.scale.x) * 0.25;
            b.scale.z += (1.25 - b.scale.z) * 0.25;
            if (tooltipEl) {
                tooltipEl.style.display = 'block';
                tooltipEl.innerHTML = `<strong style="color:${CATEGORY_META[cat].glow}">${CATEGORY_META[cat].emoji} ${cat}</strong><br/><span style="color:#e2e8f0">₹${Math.round(b.userData.budgetPct / 100 * (parseFloat(document.getElementById('monthly-budget')?.value)||0)).toLocaleString()}</span><br/><span style="opacity:0.7">${b.userData.budgetPct.toFixed(1)}% of budget</span>`;
                tooltipEl.style.left = (event.clientX + 16) + 'px';
                tooltipEl.style.top  = (event.clientY + 16) + 'px';
            }
            containerEl.style.cursor = 'pointer';
        }
    } else {
        if (tooltipEl) tooltipEl.style.display = 'none';
        containerEl.style.cursor = 'default';
    }
}

function onMouseClick(event) {
    if (!containerEl || !camera) return;
    const rect = containerEl.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width)  * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hit = raycaster.intersectObjects(getAllMeshes(), true);
    const panel = document.getElementById('city-detail-panel');

    if (hit.length > 0) {
        let obj = hit[0].object;
        while (obj.parent && !obj.userData.catName) obj = obj.parent;
        const cat = obj.userData.catName;
        if (cat && window.showCategoryDetails) window.showCategoryDetails(cat);
        if (panel) panel.style.display = 'flex';
    } else {
        if (panel) panel.style.display = 'none';
    }
}

// ─────────────────────────────────────────────────────────────
//  MAIN RENDER LOOP
// ─────────────────────────────────────────────────────────────
function animate() {
    animationFrameId = requestAnimationFrame(animate);
    const now  = Date.now();
    const time = now * 0.001;

    // ── Camera slow orbit ─────────────────────────────────────
    if (cameraPivot) cameraPivot.rotation.y += 0.0006;

    // ── Mouse-tracking camera parallax ───────────────────────
    const camTargetX = target.x * 7;
    const camBaseY   = camera.position.y;
    camera.position.x += (camTargetX - camera.position.x) * 0.04;
    camera.lookAt(0, 5, 0);

    // ── Ground ring animation ─────────────────────────────────
    if (scene.userData.rings) {
        scene.userData.rings.forEach((r, i) => {
            r.rotation.z = time * (0.08 + i * 0.04) * (i % 2 === 0 ? 1 : -1);
            r.material.opacity = 0.4 + Math.sin(time * 1.5 + i) * 0.2;
        });
    }

    // ── Outer band pulse ───────────────────────────────────────
    if (scene.userData.outerBand) {
        scene.userData.outerBand.material.opacity = 0.35 + Math.abs(Math.sin(time * 0.8)) * 0.4;
    }

    // ── Dynamic lights dance ──────────────────────────────────
    if (scene.userData.pinkLight) {
        scene.userData.pinkLight.position.x = Math.sin(time * 0.4) * 12;
        scene.userData.pinkLight.position.z = Math.cos(time * 0.4) * 12;
        scene.userData.cyanLight.position.x = Math.cos(time * 0.35) * 12;
        scene.userData.cyanLight.position.z = Math.sin(time * 0.35) * 12;
    }

    // ── Particles drift upward ────────────────────────────────
    if (scene.userData.particles) {
        const pa = scene.userData.particles.geometry.attributes.position.array;
        for (let i = 1; i < pa.length; i += 3) {
            pa[i] += 0.018;
            if (pa[i] > 50) pa[i] = 0;
        }
        scene.userData.particles.geometry.attributes.position.needsUpdate = true;
        scene.userData.particles.rotation.y += 0.0003;
    }

    // ── Buildings ─────────────────────────────────────────────
    Object.values(buildings).forEach((b, idx) => {
        const h  = b.userData.targetScaleY || 0.001;
        const ud = b.userData;

        // Smooth height interpolation
        b.scale.y += (h - b.scale.y) * 0.08;

        // Reality-mode height animations
        if (currentReality === 'warning') {
            b.scale.y = h + Math.sin(time * 1.2 + idx) * h * 0.04;
        } else if (currentReality === 'danger') {
            if (Math.random() > 0.65) b.scale.y = h * (0.75 + Math.random() * 0.5);
        }

        // Gentle float
        b.position.y = Math.sin(time * 0.9 + idx * 1.1) * 0.18;

        // ── Edge / halo glow pulse ────────────────────────────
        if (ud.edgeMesh && ud.edgeMesh.material) {
            ud.edgeMesh.material.opacity = ud.isDanger
                ? 0.4 + Math.abs(Math.sin(time * 4)) * 0.6
                : 0.6 + Math.sin(time * 1.5 + idx) * 0.3;
        }
        if (ud.haloMesh) {
            ud.haloMesh.material.opacity = 0.3 + Math.abs(Math.sin(time * 1.2 + idx)) * 0.4;
            ud.haloMesh.rotation.z += 0.008 * (idx % 2 === 0 ? 1 : -1);
        }

        // ── Beam scales with building ─────────────────────────
        if (ud.beamMesh) {
            ud.beamMesh.scale.y = h * 1.2;
            ud.beamMesh.material.opacity = (0.08 + Math.abs(Math.sin(time * 0.8 + idx)) * 0.12) * (ud.isDanger ? 2 : 1);
        }

        // ── Apex accent spin & glow ───────────────────────────
        if (ud.accentMesh) {
            ud.accentMesh.rotation.y += 0.04;
            ud.accentMesh.material.opacity = 0.7 + Math.abs(Math.sin(time * 2 + idx)) * 0.3;
            ud.accentMesh.position.y = (h + 0.3) / b.scale.y + 0.1; // Keep above roof
        }

        // Shape-specific extras
        if (ud.shapeType === 'helix') {
            b.rotation.y += 0.004;
        } else if (ud.shapeType === 'crystal') {
            b.rotation.y += 0.002;
            b.rotation.z = Math.sin(time * 0.5 + idx) * 0.04;
        }

        // ── HTML Label sync ───────────────────────────────────
        const topPos = new THREE.Vector3(0, b.scale.y + 1.2, 0);
        topPos.applyMatrix4(b.matrixWorld);
        topPos.project(camera);
        const lx = (topPos.x * 0.5 + 0.5) * containerEl.clientWidth;
        const ly = (topPos.y * -0.5 + 0.5) * containerEl.clientHeight;
        if (topPos.z < 1) {
            ud.label.style.display  = 'block';
            ud.label.style.transform = `translate(-50%, -100%) translate(${lx}px,${ly}px)`;
            ud.label.style.opacity   = String(Math.max(0.25, 1 - Math.abs(topPos.x) * 1.3));
        } else {
            ud.label.style.display = 'none';
        }
    });

    // ── Central Core ──────────────────────────────────────────
    if (trackerCore) {
        trackerCore.position.x += (target.x * 9 - trackerCore.position.x) * 0.05;
        trackerCore.position.z  = Math.sin(time * 0.5) * 2;
        trackerCore.children[0].rotation.y += 0.012;
        trackerCore.children[0].rotation.x += 0.006;
        trackerCore.children[0].material.emissiveIntensity = 0.6 + Math.sin(time * 2) * 0.4;
        trackerRings.forEach(r => {
            r.mesh.rotation.x  = Math.PI / 2 + target.y * 1.2;
            r.mesh.rotation.y += r.speed * r.sign;
            r.mesh.rotation.z  = target.x * 1.2;
        });
    }

    // ── Satellites ────────────────────────────────────────────
    satellites.forEach((sat, i) => {
        sat.angle += sat.speed;
        const tx = trackerCore.position.x + Math.cos(sat.angle) * sat.radius;
        const tz = trackerCore.position.z + Math.sin(sat.angle) * sat.radius;
        const ty = trackerCore.position.y + Math.sin(time * 2.5 + i) * 2.0;
        sat.mesh.position.x += (tx - sat.mesh.position.x) * 0.12;
        sat.mesh.position.y += (ty - sat.mesh.position.y) * 0.12;
        sat.mesh.position.z += (tz - sat.mesh.position.z) * 0.12;
        sat.mesh.rotation.x += 0.06;
        sat.mesh.rotation.y += 0.04;
    });

    // ── Fog / atmosphere shifts with reality ──────────────────
    if (scene.fog) {
        if (currentReality === 'danger') {
            scene.fog.color.lerp(new THREE.Color(0x280305), 0.04);
            scene.fog.density += (0.038 - scene.fog.density) * 0.04;
        } else if (currentReality === 'warning') {
            scene.fog.color.lerp(new THREE.Color(0x180a01), 0.04);
            scene.fog.density += (0.028 - scene.fog.density) * 0.04;
        } else {
            scene.fog.color.lerp(new THREE.Color(0x030409), 0.04);
            scene.fog.density += (0.022 - scene.fog.density) * 0.04;
        }
        renderer.setClearColor(scene.fog.color);
    }

    renderer.render(scene, camera);
}

// ─────────────────────────────────────────────────────────────
//  CINEMATIC CITY RISE
// ─────────────────────────────────────────────────────────────
window.isCityRisen    = false;
window.triggerCityRise = function () {
    console.log('🏙️ Financial City: Rising...');
    const keys = Object.keys(buildings);
    keys.forEach((cat, i) => {
        setTimeout(() => {
            const b = buildings[cat];
            if (b) b.userData.targetScaleY = b.userData.actualTargetScaleY;
            if (i === keys.length - 1) window.isCityRisen = true;
        }, i * 90);
    });
};

window.init3DCity   = init3DCity;
window.update3DCity = update3DCity;
