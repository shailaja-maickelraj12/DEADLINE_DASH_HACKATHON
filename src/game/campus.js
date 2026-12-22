import * as THREE from 'three';

/**
 * Helper to create crisp CanvasTexture signs, banners, and murals for campus buildings.
 */
function makeSignTexture(text, subtext, bg = '#1e1b4b', accent = '#a855f7', textColor = '#f8fafc') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 140;
  const ctx = canvas.getContext('2d');

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, bg);
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Border frame
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  // Top accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(16, 16, canvas.width - 32, 8);

  // Main label
  ctx.fillStyle = textColor;
  ctx.font = 'bold 48px "Fredoka", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, subtext ? 66 : 74);

  if (subtext) {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 22px "Inter", "Segoe UI", sans-serif';
    ctx.fillText(subtext.toUpperCase(), canvas.width / 2, 108);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle asphalt speckle
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGrassTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2d6a4f';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const shade = ['#34795a', '#265c44', '#3b8764', '#2b654c'][i % 4];
    ctx.fillStyle = shade;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 4, 4 + Math.random() * 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMuralTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const shapes = [
    { x: 64, y: 40, r: 72, c: '#ec4899' },
    { x: 230, y: 140, r: 84, c: '#8b5cf6' },
    { x: 390, y: 70, r: 68, c: '#06b6d4' },
    { x: 430, y: 185, r: 52, c: '#fbbf24' },
  ];
  for (const s of shapes) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = s.c;
    ctx.globalAlpha = 0.78;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px "Fredoka", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CREATE • SHIP • DEMO', canvas.width / 2, canvas.height / 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawBuildingLabelCanvas(canvas, building, subText, isTracked = false) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Rounded pill background
  const pad = 10;
  const r = 28;
  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(w - pad - r, pad);
  ctx.quadraticCurveTo(w - pad, pad, w - pad, pad + r);
  ctx.lineTo(w - pad, h - pad - r);
  ctx.quadraticCurveTo(w - pad, h - pad, w - pad - r, h - pad);
  ctx.lineTo(pad + r, h - pad);
  ctx.quadraticCurveTo(pad, h - pad, pad, h - pad - r);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();

  ctx.fillStyle = isTracked ? 'rgba(46, 16, 101, 0.96)' : 'rgba(9, 13, 32, 0.9)';
  ctx.fill();
  ctx.lineWidth = isTracked ? 8 : 5;
  ctx.strokeStyle = isTracked ? '#fbbf24' : building.hex;
  ctx.stroke();

  // Building title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px "Fredoka", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${building.icon} ${building.name.toUpperCase()}`, w / 2, 54);

  // Status subtitle pill
  ctx.fillStyle = isTracked ? '#fbbf24' : building.hex;
  ctx.font = 'bold 26px "Inter", "Segoe UI", sans-serif';
  ctx.fillText(subText, w / 2, 102);
}

function makeBuildingLabelSprite(building) {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 148;
  const initialSub = building.id === 'rest' ? 'RECHARGE ENERGY & FOCUS' : building.role.toUpperCase();
  drawBuildingLabelCanvas(canvas, building, initialSub, false);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(13.5, 3.6, 1);
  sprite.renderOrder = 10;
  return { sprite, canvas, texture, lastKey: initialSub };
}

/**
 * Builds the detailed 3D college campus with buildings, colliders, interaction zones,
 * quad fountain, roads, lamps, benches, trees, and animated decorations.
 */
export function buildCampus(scene, buildingsConfig) {
  const group = new THREE.Group();
  const colliders = []; // { minX, maxX, minZ, maxZ }
  const interactionZones = []; // { id, building, x, z, radius, ring, beacon }
  const lampBulbs = [];
  const lampLights = [];
  const windowMeshes = [];
  const floatingFlags = [];

  const addBoxCollider = (x, z, w, d, pad = 0.35) => {
    colliders.push({
      minX: x - w / 2 - pad,
      maxX: x + w / 2 + pad,
      minZ: z - d / 2 - pad,
      maxZ: z + d / 2 + pad,
    });
  };

  // --- GROUND ---
  const grassMat = new THREE.MeshStandardMaterial({
    map: makeGrassTexture(),
    roughness: 0.92,
    metalness: 0.02,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Subtle decorative hills around perimeter
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x1e4d3a, roughness: 0.95 });
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const dist = 76 + (i % 3) * 10;
    const radius = 14 + (i % 4) * 4;
    const hill = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 8), hillMat);
    hill.scale.set(1.3, 0.38 + (i % 3) * 0.1, 1.0);
    hill.position.set(Math.cos(angle) * dist, -1.5, Math.sin(angle) * dist);
    group.add(hill);
  }

  // --- PERIMETER LOOP ROAD ---
  const roadMat = new THREE.MeshStandardMaterial({ map: makeRoadTexture(), roughness: 0.85 });
  const roadWidth = 6.2;
  const roadSpan = 96;
  const roadOffset = 46;
  const makeRoadStrip = (w, d, x, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), roadMat);
    m.position.set(x, 0.04, z);
    m.receiveShadow = true;
    group.add(m);
  };
  makeRoadStrip(roadSpan, roadWidth, 0, roadOffset);
  makeRoadStrip(roadSpan, roadWidth, 0, -roadOffset);
  makeRoadStrip(roadWidth, roadSpan, roadOffset, 0);
  makeRoadStrip(roadWidth, roadSpan, -roadOffset, 0);

  // Dashed lane lines
  const dashMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 });
  for (let i = -40; i <= 40; i += 6) {
    const hDashN = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.09, 0.25), dashMat);
    hDashN.position.set(i, 0.055, -roadOffset);
    const hDashS = hDashN.clone();
    hDashS.position.set(i, 0.055, roadOffset);
    group.add(hDashN, hDashS);

    const vDashE = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.09, 2.6), dashMat);
    vDashE.position.set(roadOffset, 0.055, i);
    const vDashW = vDashE.clone();
    vDashW.position.set(-roadOffset, 0.055, i);
    group.add(vDashE, vDashW);
  }

  // Campus walkways (warm stone pavers)
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.88 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 });

  const makePath = (x1, z1, x2, z2, width = 4.2) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, len), pathMat);
    mesh.position.set((x1 + x2) / 2, 0.05, (z1 + z2) / 2);
    mesh.rotation.y = angle;
    mesh.receiveShadow = true;
    group.add(mesh);

    const border = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.08, len + 0.2), curbMat);
    border.position.set((x1 + x2) / 2, 0.03, (z1 + z2) / 2);
    border.rotation.y = angle;
    border.receiveShadow = true;
    group.add(border);
  };

  makePath(0, 44, 0, -28, 5.2); // South gate -> Exam Hall
  makePath(0, 0, -24, -10, 3.8); // Quad -> Library
  makePath(0, 0, 24, -10, 3.8); // Quad -> Computer Lab
  makePath(0, 13, -18, 13, 3.8); // South Quad -> Project Room
  makePath(0, 13, 18, 13, 3.8); // South Quad -> Rest Area
  makePath(-24, -9.5, 24, -9.5, 3.2); // Library <-> Lab cross path

  // Central Plaza Circle
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(9.6, 10.1, 0.14, 32),
    new THREE.MeshStandardMaterial({ color: 0xe2dcd0, roughness: 0.85 })
  );
  plaza.position.set(0, 0.06, 0);
  plaza.receiveShadow = true;
  group.add(plaza);

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(6.8, 7.35, 32),
    new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.6, side: THREE.DoubleSide })
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.set(0, 0.145, 0);
  group.add(innerRing);

  // --- CENTRAL FOUNTAIN ---
  const fountainGroup = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.15,
    metalness: 0.4,
    transparent: true,
    opacity: 0.88,
  });

  const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.85, 20), stoneMat);
  basinOuter.position.y = 0.42;
  basinOuter.castShadow = true;
  basinOuter.receiveShadow = true;
  fountainGroup.add(basinOuter);

  const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(2.95, 2.95, 0.15, 20), waterMat);
  waterPool.position.y = 0.78;
  fountainGroup.add(waterPool);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 2.3, 12), stoneMat);
  pillar.position.y = 1.6;
  pillar.castShadow = true;
  fountainGroup.add(pillar);

  const upperBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 0.55, 0.45, 16), stoneMat);
  upperBowl.position.y = 2.65;
  upperBowl.castShadow = true;
  fountainGroup.add(upperBowl);

  const jetTop = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.3, 12), waterMat);
  jetTop.position.y = 3.45;
  fountainGroup.add(jetTop);

  // Animated water droplets
  const droplets = [];
  for (let i = 0; i < 12; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), waterMat);
    d.userData = { angle: (i / 12) * Math.PI * 2, phase: Math.random() };
    fountainGroup.add(d);
    droplets.push(d);
  }
  group.add(fountainGroup);
  addBoxCollider(0, 0, 6.8, 6.8, 0.2);

  // --- WELCOME ARCH (South entrance) ---
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, 32);
  const archColMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.55 });
  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.6, 1.1), archColMat);
  leftPillar.position.set(-4.6, 3.3, 0);
  leftPillar.castShadow = true;
  const rightPillar = leftPillar.clone();
  rightPillar.position.set(4.6, 3.3, 0);
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.3, 1.4), archColMat);
  topBeam.position.set(0, 6.8, 0);
  topBeam.castShadow = true;

  const archSign = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 1.8, 0.35),
    new THREE.MeshBasicMaterial({
      map: makeSignTexture('DEADLINE UNIVERSITY', 'EST. 2026 • SURVIVE THE DAY', '#1e1b4b', '#a855f7'),
    })
  );
  archSign.position.set(0, 6.85, 0.72);
  const archSignBack = archSign.clone();
  archSignBack.position.z = -0.72;
  archSignBack.rotation.y = Math.PI;
  archGroup.add(leftPillar, rightPillar, topBeam, archSign, archSignBack);
  group.add(archGroup);
  addBoxCollider(-4.6, 32, 1.1, 1.1, 0.2);
  addBoxCollider(4.6, 32, 1.1, 1.1, 0.2);

  // --- PERIMETER LOW FENCE ---
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const postMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65 });
  for (let i = -52; i <= 52; i += 8) {
    // North, East, West, South (skip gate center)
    const addFencePost = (px, pz) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.8, 0.6), postMat);
      p.position.set(px, 0.9, pz);
      group.add(p);
    };
    addFencePost(i, -52);
    if (Math.abs(i) > 7) addFencePost(i, 52);
    addFencePost(-52, i);
    addFencePost(52, i);
  }
  const railN = new THREE.Mesh(new THREE.BoxGeometry(104, 0.28, 0.28), fenceMat);
  railN.position.set(0, 1.25, -52);
  const railW = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 104), fenceMat);
  railW.position.set(-52, 1.25, 0);
  const railE = railW.clone();
  railE.position.set(52, 1.25, 0);
  group.add(railN, railW, railE);

  // --- HELPER: Building Window Grid ---
  const addWindowRow = (parent, count, y, z, spacing, w, h, color = 0xfef3c7, rotY = 0) => {
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.25,
      roughness: 0.2,
      metalness: 0.5,
    });
    windowMeshes.push(mat);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
    const start = -((count - 1) * spacing) / 2;
    for (let i = 0; i < count; i++) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), mat);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, h + 0.28, 0.09), frameMat);
      if (rotY === 0) {
        pane.position.set(start + i * spacing, y, z);
        frame.position.set(start + i * spacing, y, z - 0.02);
      } else {
        pane.position.set(z, y, start + i * spacing);
        pane.rotation.y = rotY;
        frame.position.set(z, y, start + i * spacing);
        frame.rotation.y = rotY;
      }
      parent.add(frame, pane);
    }
  };

  // --- HELPER: Floating Interaction Zone + Beacon ---
  const addInteractionZone = (b) => {
    const ringMat = new THREE.MeshBasicMaterial({
      color: b.color,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(b.interactRadius - 0.5, b.interactRadius, 36), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(b.interactX, 0.15, b.interactZ);
    group.add(ring);

    const discMat = new THREE.MeshBasicMaterial({
      color: b.color,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
    });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(b.interactRadius - 0.45, 32), discMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(b.interactX, 0.13, b.interactZ);
    group.add(disc);

    // Floating crystal beacon above building roof
    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.15, 0),
      new THREE.MeshStandardMaterial({
        color: b.color,
        emissive: b.color,
        emissiveIntensity: 0.85,
        roughness: 0.15,
        metalness: 0.35,
      })
    );
    beacon.position.set(b.x, b.h + 4.8, b.z);
    group.add(beacon);

    // Always-camera-facing floating 3D nameplate above building
    const label = makeBuildingLabelSprite(b);
    label.sprite.position.set(b.x, b.h + 8.6, b.z);
    group.add(label.sprite);

    interactionZones.push({
      id: b.id,
      building: b,
      x: b.interactX,
      z: b.interactZ,
      radius: b.interactRadius,
      ring,
      disc,
      beacon,
      label,
      baseLabelY: b.h + 8.6,
      baseBeaconY: b.h + 4.8,
    });
  };

  // --- BUILD THE 5 MAIN CAMPUS BUILDINGS ---
  for (const b of buildingsConfig) {
    const bg = new THREE.Group();
    bg.position.set(b.x, 0, b.z);

    if (b.id === 'library') {
      // Warm academic brick library with clock pediment & columns
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(b.w, b.h, b.d),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82 })
      );
      body.position.y = b.h / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      bg.add(body);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 0.8, 0.75, b.d + 0.8),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
      );
      trim.position.y = b.h + 0.15;
      bg.add(trim);

      // Sloped roof
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(11.4, 3.2, 4),
        new THREE.MeshStandardMaterial({ color: 0x3b2f4a, roughness: 0.7 })
      );
      roof.position.y = b.h + 2.05;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      bg.add(roof);

      // Porch columns
      const colMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.55 });
      for (const cx of [-4.2, -1.6, 1.6, 4.2]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 5.4, 12), colMat);
        col.position.set(cx, 2.7, b.d / 2 + 1.2);
        col.castShadow = true;
        bg.add(col);
      }
      const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.7, 3.2), colMat);
      porchRoof.position.set(0, 5.55, b.d / 2 + 1.0);
      bg.add(porchRoof);

      const door = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 3.6, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.65 })
      );
      door.position.set(0, 1.8, b.d / 2 + 0.1);
      bg.add(door);

      addWindowRow(bg, 4, 6.8, b.d / 2 + 0.08, 3.2, 1.8, 2.1, 0xfde68a);
      addWindowRow(bg, 4, 3.0, b.d / 2 + 0.08, 3.6, 1.5, 2.2, 0xfde68a);

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(8.6, 2.1, 0.3),
        new THREE.MeshBasicMaterial({
          map: makeSignTexture('LIBRARY', 'ASSIGNMENTS & RESEARCH', '#451a03', '#f59e0b'),
        })
      );
      sign.position.set(0, 6.9, b.d / 2 + 2.35);
      bg.add(sign);
    } else if (b.id === 'lab') {
      // Sleek modern glass & navy Computer Lab with cyan LEDs
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(b.w, b.h, b.d),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.45 })
      );
      body.position.y = b.h / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      bg.add(body);

      const glassBand = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 0.15, 2.8, b.d + 0.15),
        new THREE.MeshStandardMaterial({
          color: 0x06b6d4,
          emissive: 0x0891b2,
          emissiveIntensity: 0.42,
          roughness: 0.12,
          metalness: 0.6,
        })
      );
      glassBand.position.y = 5.4;
      windowMeshes.push(glassBand.material);
      bg.add(glassBand);

      const ledStrip = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 0.5, 0.35, b.d + 0.5),
        new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.2 })
      );
      ledStrip.position.y = b.h + 0.12;
      bg.add(ledStrip);

      // Rooftop satellite dish & server box
      const unit = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 1.4, 2.4),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
      );
      unit.position.set(-4.2, b.h + 0.7, -1.5);
      bg.add(unit);

      const dish = new THREE.Mesh(
        new THREE.ConeGeometry(1.4, 0.7, 14),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.3 })
      );
      dish.position.set(4.5, b.h + 1.5, 0);
      dish.rotation.x = Math.PI * 0.7;
      bg.add(dish);

      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.35, 3.0),
        new THREE.MeshStandardMaterial({ color: 0x0e7490, metalness: 0.4 })
      );
      awning.position.set(0, 3.6, b.d / 2 + 1.4);
      bg.add(awning);

      const door = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 3.2, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35 })
      );
      door.position.set(0, 1.6, b.d / 2 + 0.1);
      bg.add(door);

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(8.8, 2.1, 0.3),
        new THREE.MeshBasicMaterial({
          map: makeSignTexture('COMPUTER LAB', 'CODING ASSESSMENTS', '#082f49', '#06b6d4'),
        })
      );
      sign.position.set(0, b.h + 1.2, b.d / 2 + 0.3);
      bg.add(sign);
    } else if (b.id === 'exam') {
      // Grand Neoclassical Examination Hall
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 3.0, 0.85, b.d + 4.4),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 })
      );
      plinth.position.set(0, 0.42, 0.8);
      plinth.receiveShadow = true;
      bg.add(plinth);

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(b.w, b.h, b.d),
        new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.65 })
      );
      body.position.y = b.h / 2 + 0.6;
      body.castShadow = true;
      body.receiveShadow = true;
      bg.add(body);

      const colMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 });
      for (const cx of [-8.2, -4.9, -1.7, 1.7, 4.9, 8.2]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 8.5, 14), colMat);
        col.position.set(cx, 5.0, b.d / 2 + 1.6);
        col.castShadow = true;
        bg.add(col);
      }

      const cornice = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1.4, 1.1, b.d + 3.8), colMat);
      cornice.position.set(0, b.h + 0.7, 0.8);
      bg.add(cornice);

      // Dome crown
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(5.2, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0x7e22ce, metalness: 0.35, roughness: 0.35 })
      );
      dome.position.y = b.h + 1.2;
      dome.castShadow = true;
      bg.add(dome);

      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.3, 2.2, 8),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.75, roughness: 0.25 })
      );
      spire.position.y = b.h + 7.1;
      bg.add(spire);

      // Glowing grand doors
      const door = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 4.5, 0.32),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.25, roughness: 0.4 })
      );
      door.position.set(0, 3.0, b.d / 2 + 0.12);
      bg.add(door);

      addWindowRow(bg, 6, 7.6, b.d / 2 + 0.08, 3.2, 1.6, 2.6, 0xe9d5ff);

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(10.8, 2.2, 0.32),
        new THREE.MeshBasicMaterial({
          map: makeSignTexture('EXAMINATION HALL', 'EXAMS & POP QUIZZES', '#2e1065', '#c084fc'),
        })
      );
      sign.position.set(0, 9.7, b.d / 2 + 2.85);
      bg.add(sign);
    } else if (b.id === 'project') {
      // Creative Studio Innovation Hub
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(b.w, b.h, b.d),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.68 })
      );
      body.position.y = b.h / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      bg.add(body);

      const accentBand = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 0.3, 1.2, b.d + 0.3),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.5 })
      );
      accentBand.position.y = b.h - 0.5;
      bg.add(accentBand);

      const mural = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 4.4, 8.8),
        new THREE.MeshBasicMaterial({ map: makeMuralTexture() })
      );
      mural.position.set(b.w / 2 + 0.14, 3.5, 0);
      bg.add(mural);

      // Slanted skylight roof
      const skylight = new THREE.Mesh(
        new THREE.BoxGeometry(8.5, 1.2, 8.5),
        new THREE.MeshStandardMaterial({
          color: 0xf472b6,
          emissive: 0xdb2777,
          emissiveIntensity: 0.35,
          roughness: 0.2,
          metalness: 0.4,
        })
      );
      skylight.position.set(0, b.h + 0.5, 0);
      skylight.rotation.z = -0.14;
      windowMeshes.push(skylight.material);
      bg.add(skylight);

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(8.4, 2.0, 0.3),
        new THREE.MeshBasicMaterial({
          map: makeSignTexture('PROJECT ROOM', 'TEAM DEMOS & PITCHES', '#500724', '#ec4899'),
        })
      );
      sign.position.set(b.w / 2 + 0.45, b.h + 1.0, 0);
      sign.rotation.y = Math.PI / 2;
      bg.add(sign);
    } else if (b.id === 'rest') {
      // Cozy Student Lounge Café Pavilion
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(b.w, 0.45, b.d),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 })
      );
      deck.position.y = 0.22;
      deck.receiveShadow = true;
      bg.add(deck);

      // Wooden pergola posts
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
      for (const px of [-b.w / 2 + 0.8, b.w / 2 - 0.8]) {
        for (const pz of [-b.d / 2 + 0.8, b.d / 2 - 0.8]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.55, b.h, 0.55), woodMat);
          post.position.set(px, b.h / 2, pz);
          post.castShadow = true;
          bg.add(post);
        }
      }

      // Canopy roof (emerald & cream stripes feel)
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 1.2, 0.7, b.d + 1.2),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.65 })
      );
      canopy.position.y = b.h + 0.2;
      canopy.castShadow = true;
      bg.add(canopy);

      // Cozy interior counter & espresso machine
      const counter = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.4, 7.6),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 })
      );
      counter.position.set(2.5, 1.15, 0);
      bg.add(counter);

      const coffeeMachine = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 1.1, 1.5),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.25 })
      );
      coffeeMachine.position.set(2.5, 2.3, -1.6);
      bg.add(coffeeMachine);

      // Colorful beanbag chairs
      const beanColors = [0xf43f5e, 0xfbbf24, 0x38bdf8, 0xa855f7];
      beanColors.forEach((c, idx) => {
        const bag = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 12, 10),
          new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })
        );
        bag.scale.set(1.1, 0.65, 1.1);
        bag.position.set(-3.2, 0.85, -3.5 + idx * 2.35);
        bg.add(bag);
      });

      // Warm fairy light bulbs along fascia
      for (let i = -5; i <= 5; i += 2.5) {
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xfbbf24, emissiveIntensity: 1.3 })
        );
        bulb.position.set(-b.w / 2 - 0.1, b.h - 0.3, i);
        bg.add(bulb);
        lampBulbs.push(bulb.material);
      }

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(8.2, 2.0, 0.3),
        new THREE.MeshBasicMaterial({
          map: makeSignTexture('REST AREA CAFÉ', 'RECHARGE ENERGY & FOCUS', '#064e3b', '#10b981'),
        })
      );
      sign.position.set(-b.w / 2 - 0.45, b.h + 1.0, 0);
      sign.rotation.y = -Math.PI / 2;
      bg.add(sign);
    }

    group.add(bg);
    addBoxCollider(b.x, b.z, b.w, b.d, 0.45);
    addInteractionZone(b);
  }

  // --- TREES (Stylized mix of rounded & pine trees) ---
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.92 });
  const leafColors = [0x22c55e, 0x16a34a, 0x15803d, 0x4ade80, 0x84cc16, 0xf59e0b];
  const makeTree = (x, z, scale = 1, kind = 'round') => {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.46 * scale, 2.4 * scale, 8), trunkMat);
    trunk.position.y = 1.2 * scale;
    trunk.castShadow = true;
    t.add(trunk);

    const leafColor = leafColors[Math.abs(Math.round(x * 7 + z * 13)) % leafColors.length];
    const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.8 });

    if (kind === 'pine') {
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.9 * scale, 3.0 * scale, 8), leafMat);
      c1.position.y = 3.1 * scale;
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.4 * scale, 2.5 * scale, 8), leafMat);
      c2.position.y = 4.6 * scale;
      c2.castShadow = true;
      t.add(c1, c2);
    } else {
      const crown1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.85 * scale, 1), leafMat);
      crown1.position.set(0, 3.4 * scale, 0);
      crown1.castShadow = true;
      const crown2 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25 * scale, 1), leafMat);
      crown2.position.set(0.75 * scale, 4.15 * scale, 0.4 * scale);
      crown2.castShadow = true;
      t.add(crown1, crown2);
    }
    group.add(t);
    addBoxCollider(x, z, 1.1 * scale, 1.1 * scale, 0.25);
  };

  const treeCoords = [
    [-38, -32, 1.15, 'pine'], [-38, -12, 1.0, 'round'], [-39, 4, 1.2, 'round'], [-39, 28, 1.1, 'pine'],
    [38, -32, 1.15, 'pine'], [39, -12, 1.05, 'round'], [39, 3, 1.1, 'round'], [38, 28, 1.15, 'pine'],
    [-20, -37, 1.1, 'pine'], [20, -37, 1.1, 'pine'], [-12, -39, 0.9, 'round'], [12, -39, 0.9, 'round'],
    [-16, 30, 1.05, 'round'], [16, 30, 1.05, 'round'], [-28, 34, 1.2, 'pine'], [28, 34, 1.2, 'pine'],
    [-10, 26, 0.95, 'round'], [10, 26, 0.95, 'round'], [-11, -18, 0.88, 'round'], [11, -18, 0.88, 'round'],
  ];
  treeCoords.forEach(([x, z, s, k]) => makeTree(x, z, s, k));

  // --- BENCHES ---
  const benchWood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });
  const benchLeg = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.5, roughness: 0.5 });
  const makeBench = (x, z, rotY = 0) => {
    const b = new THREE.Group();
    b.position.set(x, 0, z);
    b.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.85), benchWood);
    seat.position.y = 0.62;
    seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.68, 0.14), benchWood);
    back.position.set(0, 1.02, -0.36);
    back.rotation.x = -0.15;
    back.castShadow = true;
    const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.72), benchLeg);
    l1.position.set(-1.0, 0.31, 0);
    const l2 = l1.clone();
    l2.position.set(1.0, 0.31, 0);
    b.add(seat, back, l1, l2);
    group.add(b);
  };
  makeBench(-7.8, 0, Math.PI / 2);
  makeBench(7.8, 0, -Math.PI / 2);
  makeBench(0, -8.2, 0);
  makeBench(0, 8.2, Math.PI);
  makeBench(-13, 21, 0);
  makeBench(13, 21, 0);

  // --- CAMPUS LAMP POSTS ---
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 });
  const makeLamp = (x, z, withLight = false) => {
    const l = new THREE.Group();
    l.position.set(x, 0, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 5.2, 8), poleMat);
    pole.position.y = 2.6;
    pole.castShadow = true;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.4, 8), poleMat);
    cap.position.y = 5.45;
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.2,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), bulbMat);
    bulb.position.y = 5.1;
    l.add(pole, cap, bulb);
    group.add(l);
    lampBulbs.push(bulbMat);

    if (withLight) {
      const pt = new THREE.PointLight(0xffd27d, 0, 18, 1.5);
      pt.position.set(x, 4.9, z);
      group.add(pt);
      lampLights.push(pt);
    }
  };
  makeLamp(-5.5, 22, true);
  makeLamp(5.5, 22, true);
  makeLamp(-14, -7, true);
  makeLamp(14, -7, true);
  makeLamp(-6, -22, false);
  makeLamp(6, -22, false);
  makeLamp(-13, 16, false);
  makeLamp(13, 16, false);

  // --- FLOWER PLANTERS ---
  const flowerColors = [0xf43f5e, 0xfbbf24, 0xc084fc, 0x38bdf8];
  const makePlanter = (x, z) => {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 0.9, 0.65, 10),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85 })
    );
    pot.position.set(x, 0.32, z);
    group.add(pot);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 7, 7),
        new THREE.MeshStandardMaterial({ color: flowerColors[(i + Math.abs(x)) % flowerColors.length] })
      );
      bloom.position.set(x + Math.cos(a) * 0.48, 0.78, z + Math.sin(a) * 0.48);
      group.add(bloom);
    }
  };
  makePlanter(-6, 6);
  makePlanter(6, 6);
  makePlanter(-6, -6);
  makePlanter(6, -6);

  // --- FESTIVE PENNANT BANNER FLAGS ---
  const flagColors = [0xa855f7, 0x06b6d4, 0xf43f5e, 0xfbbf24, 0x10b981];
  for (let i = -3; i <= 3; i++) {
    const flag = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.95, 3),
      new THREE.MeshStandardMaterial({ color: flagColors[Math.abs(i) % flagColors.length], roughness: 0.5 })
    );
    flag.position.set(i * 1.4, 5.5 - Math.cos(i * 0.4) * 0.25, 22);
    flag.rotation.z = Math.PI;
    flag.userData = { baseRotX: 0, phase: i * 0.7 };
    group.add(flag);
    floatingFlags.push(flag);
  }
  const stringLine = new THREE.Mesh(
    new THREE.BoxGeometry(11.2, 0.06, 0.06),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc })
  );
  stringLine.position.set(0, 5.75, 22);
  group.add(stringLine);

  // --- VENDING MACHINE near Computer Lab ---
  const vend = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 2.8, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.3 })
  );
  vend.position.set(16.8, 1.4, -13.2);
  vend.castShadow = true;
  const vendGlow = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.6, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.9 })
  );
  vendGlow.position.set(16.8, 1.65, -12.62);
  group.add(vend, vendGlow);

  // --- STYLIZED CAMPUS SHUTTLE BUS parked on outer road ---
  const bus = new THREE.Group();
  bus.position.set(-22, 0.45, 45);
  const busBody = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 2.4, 2.6),
    new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.45 })
  );
  busBody.position.y = 1.4;
  busBody.castShadow = true;
  const busStripe = new THREE.Mesh(
    new THREE.BoxGeometry(7.26, 0.4, 2.64),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24 })
  );
  busStripe.position.y = 1.1;
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
  for (const wx of [-2.3, 2.3]) {
    for (const wz of [-1.32, 1.32]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.35, 12), wheelMat);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.2, wz);
      bus.add(w);
    }
  }
  bus.add(busBody, busStripe);
  group.add(bus);

  // --- CLOUDS ---
  const clouds = [];
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    transparent: true,
    opacity: 0.85,
  });
  for (let i = 0; i < 10; i++) {
    const cg = new THREE.Group();
    const parts = 3;
    for (let p = 0; p < parts; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(2.6 + (p === 1 ? 1.1 : 0), 8, 8), cloudMat);
      puff.scale.set(1.3, 0.65, 1);
      puff.position.x = (p - 1) * 2.8;
      cg.add(puff);
    }
    cg.position.set((Math.random() - 0.5) * 140, 26 + Math.random() * 12, (Math.random() - 0.5) * 120);
    cg.userData = { speed: 0.9 + Math.random() * 1.1 };
    group.add(cg);
    clouds.push(cg);
  }

  scene.add(group);

  return {
    group,
    colliders,
    interactionZones,
    update(
      dt,
      elapsed,
      dayRatio,
      activeBuildingIds = new Set(),
      trackedBuildingId = null,
      taskCountsByBuilding = {}
    ) {
      // Animate fountain droplets
      for (const d of droplets) {
        const t = (elapsed * 0.95 + d.userData.phase) % 1;
        const r = 0.25 + t * 2.35;
        const y = 2.95 + Math.sin(t * Math.PI) * 1.4 - t * 2.1;
        d.position.set(Math.cos(d.userData.angle) * r, y, Math.sin(d.userData.angle) * r);
      }

      // Animate flags & clouds
      for (const f of floatingFlags) {
        f.rotation.x = Math.sin(elapsed * 3.2 + f.userData.phase) * 0.24;
      }
      for (const c of clouds) {
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 85) c.position.x = -85;
      }

      // Animate building beacons & rings based on active/tracked tasks
      for (const zone of interactionZones) {
        const isRest = zone.id === 'rest';
        const hasTask = activeBuildingIds.has(zone.id);
        const isTracked = trackedBuildingId === zone.id;
        const pulse = 1 + Math.sin(elapsed * (isTracked ? 5.5 : 3.2)) * (isTracked ? 0.08 : 0.04);
        zone.ring.scale.set(pulse, pulse, 1);
        zone.ring.material.opacity = isTracked ? 0.95 : hasTask || isRest ? 0.62 : 0.24;
        zone.disc.material.opacity = isTracked ? 0.26 : hasTask || isRest ? 0.14 : 0.05;

        zone.beacon.visible = hasTask || isRest;
        zone.beacon.position.y = zone.baseBeaconY + Math.sin(elapsed * 2.8 + zone.x) * 0.65;
        zone.beacon.rotation.y += dt * (isTracked ? 2.6 : 1.3);
        const bScale = isTracked ? 1.35 : hasTask ? 1.0 : 0.72;
        zone.beacon.scale.setScalar(bScale);

        // Update floating always-visible building nameplate
        const count = taskCountsByBuilding[zone.id] || 0;
        const subText = isRest
          ? '☕ RECHARGE ENERGY & FOCUS'
          : count > 0
            ? `${count} TASK${count > 1 ? 'S' : ''} ASSIGNED`
            : '✓ ALL CLEAR';
        const stateKey = `${subText}|${isTracked ? 1 : 0}`;
        if (zone.label && zone.label.lastKey !== stateKey) {
          zone.label.lastKey = stateKey;
          drawBuildingLabelCanvas(zone.label.canvas, zone.building, subText, isTracked);
          zone.label.texture.needsUpdate = true;
        }
        if (zone.label) {
          zone.label.sprite.position.y = zone.baseLabelY + Math.sin(elapsed * 2.1 + zone.x * 0.2) * 0.35;
        }
      }

      // Turn on warm campus lamps & window glow as day shifts toward sunset/dusk
      const duskFactor = Math.max(0, Math.min(1, (dayRatio - 0.45) / 0.45));
      for (const mat of lampBulbs) {
        mat.emissiveIntensity = 0.2 + duskFactor * 2.1;
      }
      for (const pt of lampLights) {
        pt.intensity = duskFactor * 34;
      }
      for (const wm of windowMeshes) {
        wm.emissiveIntensity = 0.22 + duskFactor * 0.85;
      }
    },
  };
}
