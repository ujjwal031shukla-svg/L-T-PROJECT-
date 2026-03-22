let scene, camera, renderer, cameraPivot;
let buildings = {}; // Map categories to building groups
let containerEl;
let animationFrameId;
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let tooltipEl;
let currentReality = 'safe';

const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Entertainment', 'Bills', 'Health', 'Other'];
const BUILDING_COLORS = {
    'Food': 0x6366f1,        // Indigo
    'Travel': 0x10b981,      // Emerald
    'Shopping': 0xf59e0b,    // Amber
    'Entertainment': 0xec4899, // Pink
    'Bills': 0x8b5cf6,       // Violet
    'Health': 0x0ea5e9,      // Sky
    'Other': 0x94a3b8        // Slate
};

function init3DCity(containerId) {
    containerEl = document.getElementById(containerId);
    if (!containerEl) return;

    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    
    // Clear out except the overlay
    const overlay = document.getElementById('danger-overlay');
    containerEl.innerHTML = '';
    if(overlay) containerEl.appendChild(overlay);

    // Create Hover Tooltip
    if (!document.getElementById('city-tooltip-div')) {
        tooltipEl = document.createElement('div');
        tooltipEl.id = 'city-tooltip-div';
        tooltipEl.className = 'city-tooltip';
        document.body.appendChild(tooltipEl);
    } else {
        tooltipEl = document.getElementById('city-tooltip-div');
    }

    // Scene setup
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0c14, 0.025); // Deep dense fog for glowing ambiance

    // Camera setup
    const width = containerEl.clientWidth;
    const height = containerEl.clientHeight;
    camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 15, 25);
    camera.lookAt(0, 3, 0);

    // Camera Pivot for smooth orbiting
    cameraPivot = new THREE.Object3D();
    cameraPivot.add(camera);
    scene.add(cameraPivot);

    // Renderer setup
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Soft luxury shadows
    containerEl.appendChild(renderer.domElement);

    // Advanced Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5); 
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xa5b4fc, 1.8, 50); // Soft central glow
    pointLight.position.set(0, 10, 0);
    scene.add(pointLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(15, 30, 15);
    dirLight.castShadow = true;
    dirLight.shadow.bias = -0.0001;
    scene.add(dirLight);

    // Premium Foundation
    // Glowing Tech Grid
    const gridColor = new THREE.Color(0x6366f1).multiplyScalar(0.4);
    const gridHelper = new THREE.GridHelper(60, 40, gridColor, 0x1a1c29);
    gridHelper.position.y = 0.01;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.6;
    scene.add(gridHelper);

    // Inner Tech Ring under the city
    const ringGeo = new THREE.TorusGeometry(12, 0.05, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.6 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.02;
    scene.add(ring);

    // Outer Tech Ring
    const ring2Geo = new THREE.TorusGeometry(8, 0.03, 16, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.4 });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 0.02;
    scene.add(ring2);

    // Floating Particles for "Magic/Data" Atmosphere
    createParticles();

    // Create Holographic Skyscrapers
    createBuildings();

    // Resize handler
    window.addEventListener('resize', onWindowResize);

    // Raycaster Mouse Movement & Click
    containerEl.addEventListener('mousemove', onMouseMove);
    containerEl.addEventListener('click', onMouseClick);
    containerEl.addEventListener('mouseleave', () => { if(tooltipEl) tooltipEl.style.display = 'none'; });

    // Start render loop
    animate();
}

function onWindowResize() {
    if (!containerEl || !camera || !renderer) return;
    camera.aspect = containerEl.clientWidth / containerEl.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(containerEl.clientWidth, containerEl.clientHeight);
}

function createBuildings() {
    buildings = {}; // reset
    const radius = 6.5; // Circular arrangement inside the tech rings

    CATEGORIES.forEach((cat, index) => {
        const angle = (index / CATEGORIES.length) * Math.PI * 2;
        const colorHex = BUILDING_COLORS[cat] || BUILDING_COLORS['Other'];

        const group = new THREE.Group();
        group.position.x = Math.cos(angle) * radius;
        group.position.z = Math.sin(angle) * radius;
        group.position.y = 0;

        // Compose Scifi Skyscraper
        const baseWidth = 2.2;
        
        // 1. Solid Core (Dark Glossy Glass)
        const coreGeo = new THREE.BoxGeometry(baseWidth * 0.8, 1, baseWidth * 0.8);
        coreGeo.translate(0, 0.5, 0); // Pivot at bottom
        const coreMat = new THREE.MeshStandardMaterial({ 
            color: 0x0a0c14,
            roughness: 0.1,
            metalness: 0.9,
            transparent: true,
            opacity: 0.95
        });
        const core = new THREE.Mesh(coreGeo, coreMat);
        core.castShadow = true;
        core.receiveShadow = true;
        
        // 2. Neon Wireframe Cage (Holographic edges)
        const edgeGeo = new THREE.EdgesGeometry(coreGeo);
        const edgeMat = new THREE.LineBasicMaterial({
            color: colorHex,
            linewidth: 2,
            transparent: true,
            opacity: 0.9
        });
        const cage = new THREE.LineSegments(edgeGeo, edgeMat);

        group.add(core);
        group.add(cage);

        // Target scaling for animation
        group.userData = { 
            targetScaleY: 0.1, 
            baseColor: colorHex,
            coreMesh: core,
            cageMesh: cage,
            isDanger: false,
            catName: cat,
            budgetPct: 0
        };
        group.scale.y = 0.1;

        // HTML Label perfectly synced to 3D position
        const label = document.createElement('div');
        label.className = 'city-label';
        label.innerText = cat;
        // Also add the value!
        const valueLabel = document.createElement('span');
        valueLabel.className = 'city-label-value';
        valueLabel.innerText = '₹0';
        label.appendChild(valueLabel);
        
        containerEl.appendChild(label);
        group.userData.label = label;
        group.userData.valueSpan = valueLabel;

        scene.add(group);
        buildings[cat] = group;
    });
}

function createParticles() {
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 200;
    const posArray = new Float32Array(particleCount * 3);
    
    for(let i=0; i < particleCount * 3; i+=3) {
        posArray[i] = (Math.random() - 0.5) * 50; // x
        posArray[i+1] = Math.random() * 25;       // y
        posArray[i+2] = (Math.random() - 0.5) * 50; // z
    }
    
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particleMaterial = new THREE.PointsMaterial({
        size: 0.12,
        color: 0xa5b4fc,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending
    });
    
    scene.userData.particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(scene.userData.particles);
}

// Pass new data to update the city dynamically
window.update3DCity = function(categoryTotals, totalBudget, realityState = 'safe') {
    if (!scene) return;
    currentReality = realityState;
    const maxHeight = 16; // Skyscrapers can go up to 16 units high
    const totalSpent = Object.values(categoryTotals).reduce((a,b)=>a+b, 0);
    const referenceBudget = totalBudget > 0 ? totalBudget : totalSpent > 0 ? totalSpent : 1000;

    CATEGORIES.forEach(cat => {
        const amount = categoryTotals[cat] || 0;
        const b = buildings[cat];
        
        if (b) {
            // Apply a logarithmic/power curve so smaller items are still visible
            const ratio = amount / referenceBudget;
            b.userData.budgetPct = (ratio * 100);
            
            let newScaleY = (Math.pow(ratio, 0.75)) * maxHeight; 
            if (newScaleY < 0.2) newScaleY = 0.2; 
            
            b.userData.targetScaleY = newScaleY;
            
            // Format number gracefully: 1K, 2.5K etc or raw
            b.userData.valueSpan.innerText = ' ₹' + Math.floor(amount).toLocaleString();

            // Danger limit! If a single category dominates more than 40% of the entire budget
            if (ratio >= 0.4) { 
                b.userData.isDanger = true;
                b.userData.cageMesh.material.color.setHex(0xef4444);
                b.userData.label.classList.add('danger-label');
            } else {
                b.userData.isDanger = false;
                b.userData.cageMesh.material.color.setHex(b.userData.baseColor);
                b.userData.label.classList.remove('danger-label');
            }
        }
    });

    // Subtly adjust camera height based on total spent volume so you can see the huge city
    const cameraTargetY = 15 + Math.min(10, (totalSpent / referenceBudget) * 5);
    camera.position.y += (cameraTargetY - camera.position.y) * 0.1;
}

function onMouseMove(event) {
    if (!containerEl || !camera) return;
    const rect = containerEl.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    raycaster.setFromCamera(mouse, camera);
    
    // Only intersect the solid cores
    const targets = Object.values(buildings).map(b => b.userData.coreMesh);
    const intersects = raycaster.intersectObjects(targets);
    
    // Reset all scales from hover
    Object.values(buildings).forEach(b => {
        b.scale.x += (1.0 - b.scale.x) * 0.2;
        b.scale.z += (1.0 - b.scale.z) * 0.2;
    });

    if (intersects.length > 0) {
        const hitGroup = intersects[0].object.parent;
        const cat = hitGroup.userData.catName;
        const pct = hitGroup.userData.budgetPct;
        
        hitGroup.scale.x += (1.2 - hitGroup.scale.x) * 0.3;
        hitGroup.scale.z += (1.2 - hitGroup.scale.z) * 0.3;
        
        if (tooltipEl) {
            tooltipEl.style.display = 'block';
            tooltipEl.innerHTML = `<strong>${cat}</strong><br/><span style="color:#a5b4fc">${pct.toFixed(1)}% of Budget</span>`;
            tooltipEl.style.left = event.clientX + 15 + 'px';
            tooltipEl.style.top = event.clientY + 15 + 'px';
        }
        containerEl.style.cursor = 'pointer';
    } else {
        if (tooltipEl) tooltipEl.style.display = 'none';
        containerEl.style.cursor = 'default';
    }
}

function onMouseClick(event) {
    if (!containerEl || !camera) return;
    const rect = containerEl.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    raycaster.setFromCamera(mouse, camera);
    const targets = Object.values(buildings).map(b => b.userData.coreMesh);
    const intersects = raycaster.intersectObjects(targets);

    const detailPanel = document.getElementById('city-detail-panel');
    if (intersects.length > 0) {
        const hitGroup = intersects[0].object.parent;
        const cat = hitGroup.userData.catName;
        
        // Pass click data directly to Intelligence Engine UI
        if(window.showCategoryDetails) window.showCategoryDetails(cat);
        
        if (detailPanel) detailPanel.style.display = 'flex';
    } else {
        if (detailPanel) detailPanel.style.display = 'none';
    }
}

function animate() {
    animationFrameId = requestAnimationFrame(animate);

    if (cameraPivot) {
        cameraPivot.rotation.y += 0.001;
    }

    if (buildings) {
        Object.values(buildings).forEach(b => {
             if(b.userData.cageMesh) b.userData.cageMesh.rotation.y -= 0.002;
        });

        const now = Date.now();
        const time = now * 0.005; // speed for reality pulsing
        
        // Fire mouse hover physics update
        if (mouse.x !== 0 && mouse.y !== 0) onMouseMove({clientX: mouse.x, clientY: mouse.y});

        // Smooth Interpolation for Buildings & sync UI labels
        Object.values(buildings).forEach((b, index) => {
            const h = b.userData.targetScaleY;
            
            // Base interpolation
            b.scale.y += (h - b.scale.y) * 0.1;
            
            // Financial Reality Physics Overrides
            if (currentReality === 'warning') {
                // Organic pulsing
                b.scale.y = h + Math.sin((time * 0.5) + index) * Math.max(0.1, h * 0.05);
            } else if (currentReality === 'danger') {
                // Chaotic glitch flickering
                if (Math.random() > 0.6) b.scale.y = h * (0.8 + Math.random() * 0.4);
            }

            // Particle floating upward (Data stream effect)
            if (scene.userData.particles) {
                const positions = scene.userData.particles.geometry.attributes.position.array;
                for(let i=1; i < positions.length; i+=3) {
                    positions[i] += 0.008; // float up
                    if (positions[i] > 25) positions[i] = 0; // reset
                }
                scene.userData.particles.geometry.attributes.position.needsUpdate = true;
            }

            // Hover effect (sine wave) offset by building index
            b.position.y = Math.sin(now * 0.003 + index) * 0.15;

            // Danger Pulse Effect: if overspending, rapid pulse
            if (b.userData.isDanger) {
                const pulse = Math.abs(Math.sin(now * 0.005));
                b.userData.cageMesh.material.opacity = 0.4 + pulse * 0.6;
            } else {
                b.userData.cageMesh.material.opacity = 0.9;
            }

            // Sync HTML Label perfectly to the 3D top of the building
            const topPos = new THREE.Vector3(0, 1, 0); // Local top
            // Calculate absolute world pos
            topPos.y = b.scale.y + 0.5; // Slightly above hovering roof
            topPos.applyMatrix4(b.matrixWorld);
            topPos.project(camera); // map to -1 to 1 screen space

            const x = (topPos.x * .5 + .5) * containerEl.clientWidth;
            const y = (topPos.y * -.5 + .5) * containerEl.clientHeight;

            // Only show labels when camera is facing them (z < 1)
            if (topPos.z < 1) {
                b.userData.label.style.display = 'block';
                b.userData.label.style.transform = `translate(-50%, -100%) translate(${x}px,${y}px)`;
                
                // Fade effect based on distance to screen center
                const distFromCenter = Math.abs(topPos.x); // -1 to 1
                b.userData.label.style.opacity = Math.max(0.3, 1 - distFromCenter * 1.5);
            } else {
                b.userData.label.style.display = 'none';
            }
        });
        
        // Smooth scene fog & ambient transition for Reality Mode
        if (scene && scene.fog) {
            if (currentReality === 'danger') {
                scene.fog.color.lerp(new THREE.Color(0x2a0508), 0.05);
                scene.fog.density += (0.04 - scene.fog.density) * 0.05;
            } else if (currentReality === 'warning') {
                scene.fog.color.lerp(new THREE.Color(0x1a1505), 0.05);
                scene.fog.density += (0.03 - scene.fog.density) * 0.05;
            } else {
                scene.fog.color.lerp(new THREE.Color(0x0a0c14), 0.05);
                scene.fog.density += (0.025 - scene.fog.density) * 0.05;
            }
            renderer.setClearColor(scene.fog.color); // Match background
        }
    }

    renderer.render(scene, camera);
}

// Expose to window
window.init3DCity = init3DCity;
