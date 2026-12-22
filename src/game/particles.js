import * as THREE from 'three';

/**
 * Lightweight 3D burst particles (confetti/sparkles) for task completion & pickups.
 */
export function createParticleSystem(scene) {
  const bursts = [];
  const geo = new THREE.BoxGeometry(0.24, 0.24, 0.24);

  function spawnBurst(origin, colorHex = 0xfbbf24, count = 24) {
    const palette = [colorHex, 0xa855f7, 0x06b6d4, 0x10b981, 0xfbbf24, 0xf43f5e];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length],
        transparent: true,
        opacity: 1,
      });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(origin.x, origin.y + 2.2, origin.z);
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.8 + Math.random() * 5.2;
      scene.add(m);
      bursts.push({
        mesh: m,
        vx: Math.cos(angle) * speed,
        vy: 5.5 + Math.random() * 4.5,
        vz: Math.sin(angle) * speed,
        life: 0.9 + Math.random() * 0.5,
        maxLife: 1.4,
      });
    }
  }

  function update(dt) {
    for (let i = bursts.length - 1; i >= 0; i--) {
      const p = bursts[i];
      p.life -= dt;
      if (p.life <= 0) {
        scene.remove(p.mesh);
        p.mesh.material.dispose();
        bursts.splice(i, 1);
        continue;
      }
      p.vy -= 14 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += dt * 7;
      p.mesh.rotation.y += dt * 6;
      p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
    }
  }

  return { spawnBurst, update };
}
