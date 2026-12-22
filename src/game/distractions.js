import * as THREE from 'three';
import { FRIEND_NPC_CONFIGS, PICKUP_SPOTS, DISTRACTION_QUOTES } from '../core/constants.js';

/**
 * Manages roaming NPC friends (distractions), floating social-media ping hazards,
 * and glowing coffee/snack energy pickups on campus.
 */
export function createCampusEntities(scene) {
  const group = new THREE.Group();

  // --- ROAMING NPC FRIENDS ---
  const friends = FRIEND_NPC_CONFIGS.map((cfg, idx) => {
    const npc = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.9, 0.45),
      new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.6 })
    );
    body.position.y = 1.25;
    body.castShadow = true;
    const legs = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.78, 0.35),
      new THREE.MeshStandardMaterial({ color: cfg.pants, roughness: 0.8 })
    );
    legs.position.y = 0.42;
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.62, 0.62),
      new THREE.MeshStandardMaterial({ color: 0xe0ac69, roughness: 0.75 })
    );
    head.position.y = 2.02;
    head.castShadow = true;
    const hair = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.22, 0.66),
      new THREE.MeshStandardMaterial({ color: cfg.hair, roughness: 0.8 })
    );
    hair.position.y = 2.3;

    // Floating warning bubble above friend
    const bubble = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 0.8,
      })
    );
    bubble.position.y = 2.95;

    npc.add(body, legs, head, hair, bubble);
    npc.position.set(cfg.startX, 0, cfg.startZ);
    group.add(npc);

    return {
      mesh: npc,
      bubble,
      cfg,
      angle: idx * 1.6,
      cooldown: 0,
      phase: Math.random() * 10,
    };
  });

  // --- SOCIAL MEDIA PING HAZARDS ---
  const pingPositions = [
    { x: -16, z: -2 },
    { x: 16, z: -2 },
    { x: -9, z: 12 },
    { x: 9, z: 12 },
    { x: 0, z: -17 },
  ];
  const pings = pingPositions.map((pos, idx) => {
    const g = new THREE.Group();
    g.position.set(pos.x, 0, pos.z);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 1.9, 24),
      new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.12;

    const phone = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.15, 0.14),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0xec4899,
        emissiveIntensity: 0.65,
        roughness: 0.25,
      })
    );
    phone.position.y = 1.6;

    const notifDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 1.5 })
    );
    notifDot.position.set(0.32, 2.15, 0.12);

    g.add(ring, phone, notifDot);
    group.add(g);

    return {
      mesh: g,
      phone,
      ring,
      baseX: pos.x,
      baseZ: pos.z,
      phase: idx * 1.4,
      cooldown: 0,
      quote: DISTRACTION_QUOTES[idx % DISTRACTION_QUOTES.length],
    };
  });

  // --- COFFEE & ENERGY SNACK PICKUPS ---
  const pickups = PICKUP_SPOTS.map((spot, idx) => {
    const g = new THREE.Group();
    g.position.set(spot.x, 0, spot.z);

    if (spot.kind === 'coffee') {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.26, 0.85, 10),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
      );
      cup.position.y = 1.1;
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.33, 0.3, 0.34, 10),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 })
      );
      sleeve.position.y = 1.08;
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 0.14, 10),
        new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.4 })
      );
      lid.position.y = 1.56;
      g.add(cup, sleeve, lid);
    } else {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.55, 0.75),
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.45,
          roughness: 0.35,
        })
      );
      box.position.y = 1.15;
      g.add(box);
    }

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 0.98, 20),
      new THREE.MeshBasicMaterial({
        color: spot.kind === 'coffee' ? 0x10b981 : 0xfbbf24,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.13;
    g.add(halo);

    group.add(g);

    return {
      mesh: g,
      halo,
      kind: spot.kind,
      active: true,
      respawnTimer: 0,
      phase: idx * 0.9,
    };
  });

  scene.add(group);

  return {
    friends,
    pings,
    pickups,
    reset() {
      for (const f of friends) {
        f.cooldown = 0;
        f.mesh.position.set(f.cfg.startX, 0, f.cfg.startZ);
      }
      for (const p of pings) {
        p.cooldown = 0;
      }
      for (const pk of pickups) {
        pk.active = true;
        pk.respawnTimer = 0;
        pk.mesh.visible = true;
      }
    },
    update(dt, elapsed, playerPos, isPlaying, { onDistraction, onPickup }) {
      // Roaming friends
      for (const f of friends) {
        if (f.cooldown > 0) f.cooldown -= dt;
        if (isPlaying) {
          f.angle += (dt * f.cfg.speed) / Math.max(4, f.cfg.radius);
          const nx = f.cfg.startX + Math.cos(f.angle) * (f.cfg.radius * 0.6);
          const nz = f.cfg.startZ + Math.sin(f.angle * 0.85) * (f.cfg.radius * 0.55);
          const dx = nx - f.mesh.position.x;
          const dz = nz - f.mesh.position.z;
          f.mesh.position.set(nx, Math.abs(Math.sin(elapsed * 7 + f.phase)) * 0.08, nz);
          f.mesh.rotation.y = Math.atan2(dx, dz);
        }
        f.bubble.rotation.y += dt * 2.2;
        f.bubble.position.y = 2.95 + Math.sin(elapsed * 3.5 + f.phase) * 0.18;

        if (isPlaying && f.cooldown <= 0) {
          const dist = Math.hypot(playerPos.x - f.mesh.position.x, playerPos.z - f.mesh.position.z);
          if (dist < 2.25) {
            f.cooldown = 9.0;
            onDistraction?.({
              kind: 'friend',
              title: `${f.cfg.name} caught you chatting!`,
              quote: f.cfg.quote,
              focusLoss: 12,
              timeLoss: 8,
            });
          }
        }
      }

      // Social media pings
      for (const p of pings) {
        if (p.cooldown > 0) p.cooldown -= dt;
        const ox = Math.sin(elapsed * 0.75 + p.phase) * 2.4;
        const oz = Math.cos(elapsed * 0.65 + p.phase) * 1.9;
        p.mesh.position.set(p.baseX + ox, 0, p.baseZ + oz);
        p.phone.rotation.y += dt * 1.8;
        p.phone.position.y = 1.55 + Math.sin(elapsed * 3 + p.phase) * 0.22;
        p.ring.material.opacity = p.cooldown > 0 ? 0.14 : 0.45 + Math.sin(elapsed * 4 + p.phase) * 0.15;

        if (isPlaying && p.cooldown <= 0) {
          const dist = Math.hypot(playerPos.x - p.mesh.position.x, playerPos.z - p.mesh.position.z);
          if (dist < 2.15) {
            p.cooldown = 8.5;
            onDistraction?.({
              kind: 'social',
              title: 'Social Media Trap!',
              quote: p.quote,
              focusLoss: 14,
              timeLoss: 10,
            });
          }
        }
      }

      // Coffee & Snack pickups
      for (const pk of pickups) {
        if (!pk.active) {
          pk.respawnTimer -= dt;
          if (pk.respawnTimer <= 0) {
            pk.active = true;
            pk.mesh.visible = true;
          }
          continue;
        }
        pk.mesh.rotation.y += dt * 1.7;
        pk.mesh.children[0].position.y = 1.15 + Math.sin(elapsed * 3.4 + pk.phase) * 0.2;

        if (isPlaying) {
          const dist = Math.hypot(playerPos.x - pk.mesh.position.x, playerPos.z - pk.mesh.position.z);
          if (dist < 1.9) {
            pk.active = false;
            pk.respawnTimer = 26;
            pk.mesh.visible = false;
            onPickup?.(pk.kind);
          }
        }
      }
    },
  };
}
