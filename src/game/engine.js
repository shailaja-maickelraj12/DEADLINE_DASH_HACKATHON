import * as THREE from 'three';
import { BUILDINGS, WORLD_HALF } from '../core/constants.js';
import { buildCampus } from './campus.js';
import { createStudentCharacter } from './character.js';
import { createCampusEntities } from './distractions.js';
import { createParticleSystem } from './particles.js';

/**
 * Core 3D engine handling Three.js rendering, lighting/day-night cycle,
 * third-person camera, WASD+Shift movement, collision resolution, and interaction zones.
 */
export class GameEngine {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x38bdf8);
    this.scene.fog = new THREE.FogExp2(0x93c5fd, 0.0082);

    this.camera = new THREE.PerspectiveCamera(
      56,
      window.innerWidth / window.innerHeight,
      0.5,
      240
    );

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    // Lighting rig (updates dynamically across the campus day)
    this.hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x3b4d3f, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
    this.sunLight.position.set(32, 48, 28);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 140;
    const d = 52;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0006;
    this.scene.add(this.sunLight);

    // Ambient subtle purple rim light for cohesive neon/gaming mood
    this.rimLight = new THREE.DirectionalLight(0xa855f7, 0.25);
    this.rimLight.position.set(-28, 18, -32);
    this.scene.add(this.rimLight);

    // Build campus, entities, particles
    this.campus = buildCampus(this.scene, BUILDINGS);
    this.entities = createCampusEntities(this.scene);
    this.particles = createParticleSystem(this.scene);

    // Player avatar (swapped when character changes)
    this.player = null;
    this.playerPos = new THREE.Vector3(0, 0, 15);
    this.playerYaw = Math.PI;
    this.camYaw = 0;
    this.camPitch = 0.44;
    this.camDist = 11.5;
    this.isDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.keys = new Set();
    this.nearbyZone = null;
    this.menuOrbitAngle = 0.45;
    this.elapsedAnim = 0;
    this.lastFrameTime = performance.now();
    this.rafId = null;

    // Bind events
    this.onResize = this.handleResize.bind(this);
    this.onKeyDown = this.handleKeyDown.bind(this);
    this.onKeyUp = this.handleKeyUp.bind(this);
    this.onMouseDown = this.handleMouseDown.bind(this);
    this.onMouseMove = this.handleMouseMove.bind(this);
    this.onMouseUp = this.handleMouseUp.bind(this);
    this.onWheel = this.handleWheel.bind(this);

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    this.renderer.domElement.addEventListener('wheel', this.onWheel, { passive: true });
  }

  setCharacter(characterDef) {
    if (this.player) {
      this.scene.remove(this.player.root);
    }
    this.player = createStudentCharacter(characterDef);
    this.player.root.position.copy(this.playerPos);
    this.player.root.rotation.y = this.playerYaw;
    this.scene.add(this.player.root);
  }

  resetPlayer() {
    this.playerPos.set(0, 0, 15);
    this.playerYaw = Math.PI;
    this.camYaw = 0;
    this.camPitch = 0.44;
    this.keys.clear();
    if (this.player) {
      this.player.root.position.copy(this.playerPos);
      this.player.root.rotation.y = this.playerYaw;
    }
    this.entities.reset();
    this.nearbyZone = null;
  }

  celebrateAtPlayer(colorHex = 0xfbbf24) {
    this.particles.spawnBurst(this.playerPos, colorHex, 28);
  }

  startLoop(getState) {
    this.getState = getState;
    this.lastFrameTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
      this.lastFrameTime = now;
      this.elapsedAnim += dt;
      this.frame(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  frame(dt) {
    const state = this.getState?.();
    if (!state) return;

    const isPlaying = state.screen === 'playing' && !state.activeModal;
    const dayRatio =
      state.screen === 'playing' || state.screen === 'paused' || state.screen === 'gameover'
        ? Math.max(0, Math.min(1, state.elapsed / Math.max(1, state.durationSec)))
        : 0.12 + Math.sin(this.elapsedAnim * 0.08) * 0.08;

    this.updateLighting(dayRatio);

    // Tracked & active buildings for beacon glow & floating labels
    const activeBuildingIds = new Set();
    const taskCountsByBuilding = {};
    for (const t of state.tasks) {
      if (t.status === 'active') {
        activeBuildingIds.add(t.buildingId);
        taskCountsByBuilding[t.buildingId] = (taskCountsByBuilding[t.buildingId] || 0) + 1;
      }
    }
    const trackedTask =
      state.tasks.find((t) => t.id === state.trackedTaskId && t.status === 'active') ||
      state.tasks.find((t) => t.status === 'active') ||
      null;
    const trackedBuildingId = trackedTask?.buildingId || null;

    this.campus.update(
      dt,
      this.elapsedAnim,
      dayRatio,
      activeBuildingIds,
      trackedBuildingId,
      taskCountsByBuilding
    );
    this.particles.update(dt);

    // Player movement & collisions
    let moving = false;
    let running = false;
    if (isPlaying && this.player) {
      const res = this.updateMovement(dt, state);
      moving = res.moving;
      running = res.running;
      this.callbacks.onMovementTick?.(dt, moving, running);
    }

    // Update character animation & floor pointer arrow toward tracked building
    if (this.player) {
      this.player.animate(dt, {
        moving,
        running,
        resting: state.activeModal === 'rest',
        boost: state.boostTimer > 0,
      });

      if (state.screen === 'playing' && trackedBuildingId) {
        const b = BUILDINGS.find((item) => item.id === trackedBuildingId);
        if (b) {
          this.player.setPointerTarget(b.interactX, b.interactZ, b.color, true);
        }
      } else {
        this.player.setPointerTarget(0, 0, 0xfbbf24, false);
      }
    }

    // Update NPC friends, social media pings, coffee pickups
    this.entities.update(dt, this.elapsedAnim, this.playerPos, isPlaying, {
      onDistraction: (info) => this.callbacks.onDistraction?.(info),
      onPickup: (kind) => this.callbacks.onPickup?.(kind),
    });

    // Interaction zone detection
    if (isPlaying) {
      let best = null;
      let bestDist = Infinity;
      for (const z of this.campus.interactionZones) {
        const dist = Math.hypot(this.playerPos.x - z.x, this.playerPos.z - z.z);
        if (dist <= z.radius && dist < bestDist) {
          best = z;
          bestDist = dist;
        }
      }
      if (best?.id !== this.nearbyZone?.id) {
        this.nearbyZone = best;
        this.callbacks.onZoneChange?.(best?.building || null);
      }
    } else if (this.nearbyZone) {
      this.nearbyZone = null;
      this.callbacks.onZoneChange?.(null);
    }

    // Camera framing per screen
    this.updateCamera(dt, state);

    // Notify HUD / engine tick callback
    if (isPlaying) {
      this.callbacks.onGameTick?.(dt);
    }

    this.renderer.render(this.scene, this.camera);
  }

  updateMovement(dt, state) {
    let moveForward = 0;
    let moveRight = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveForward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveForward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveRight += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveRight -= 1;

    const inputLen = Math.hypot(moveForward, moveRight);
    if (inputLen < 0.01) {
      return { moving: false, running: false };
    }

    moveForward /= inputLen;
    moveRight /= inputLen;

    // Camera-relative movement vectors
    const sinY = Math.sin(this.camYaw);
    const cosY = Math.cos(this.camYaw);
    const forwardX = -sinY;
    const forwardZ = -cosY;
    const rightX = cosY;
    const rightZ = -sinY;

    const dirX = forwardX * moveForward + rightX * moveRight;
    const dirZ = forwardZ * moveForward + rightZ * moveRight;

    const wantsRun = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const canRun = state.energy > 8;
    const running = wantsRun && canRun;

    const energyPenalty = state.energy < 20 ? 0.68 : state.energy < 40 ? 0.85 : 1.0;
    const boostMult = state.boostTimer > 0 ? 1.28 : 1.0;
    const baseSpeed = running
      ? 14.5 * state.character.bonuses.runSpeedMult
      : 9.2 * state.character.bonuses.speedMult;
    const speed = baseSpeed * energyPenalty * boostMult;

    const radius = 0.68;
    const nextX = Math.max(-WORLD_HALF, Math.min(WORLD_HALF, this.playerPos.x + dirX * speed * dt));
    const nextZ = Math.max(-WORLD_HALF, Math.min(WORLD_HALF, this.playerPos.z + dirZ * speed * dt));

    // Slide cleanly along X and Z separately against AABB colliders
    if (!this.collidesAt(nextX, this.playerPos.z, radius)) {
      this.playerPos.x = nextX;
    }
    if (!this.collidesAt(this.playerPos.x, nextZ, radius)) {
      this.playerPos.z = nextZ;
    }

    // Smoothly turn character toward movement direction
    const targetYaw = Math.atan2(dirX, dirZ);
    let diff = targetYaw - this.playerYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.playerYaw += diff * Math.min(1, dt * 13);

    this.player.root.position.copy(this.playerPos);
    this.player.root.rotation.y = this.playerYaw;

    return { moving: true, running };
  }

  collidesAt(x, z, radius) {
    for (const box of this.campus.colliders) {
      const closestX = Math.max(box.minX, Math.min(x, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - closestX;
      const dz = z - closestZ;
      if (dx * dx + dz * dz < radius * radius) {
        return true;
      }
    }
    return false;
  }

  updateCamera(dt, state) {
    if (state.screen === 'menu' || state.screen === 'instructions' || state.screen === 'leaderboard') {
      // Sweeping scenic aerial campus fly-around
      this.menuOrbitAngle += dt * 0.14;
      const r = 42;
      this.camera.position.set(
        Math.sin(this.menuOrbitAngle) * r,
        20 + Math.sin(this.menuOrbitAngle * 2) * 2.5,
        Math.cos(this.menuOrbitAngle) * r - 6
      );
      this.camera.lookAt(0, 2.5, -6);
      return;
    }

    if (state.screen === 'select') {
      // Frame the selected student hero nicely in the center-left foreground
      const angle = this.elapsedAnim * 0.55;
      if (this.player) {
        this.player.root.position.set(0, 0, 22);
        this.player.root.rotation.y = Math.sin(angle) * 0.65;
      }
      this.camera.position.lerp(new THREE.Vector3(2.8, 3.2, 27.6), Math.min(1, dt * 5));
      this.camera.lookAt(0, 1.85, 22);
      return;
    }

    // Third-person follow camera during gameplay / pause / game over
    const horizDist = this.camDist * Math.cos(this.camPitch);
    const vertDist = this.camDist * Math.sin(this.camPitch);
    const targetPos = new THREE.Vector3(
      this.playerPos.x + Math.sin(this.camYaw) * horizDist,
      Math.max(2.6, this.playerPos.y + 2.2 + vertDist),
      this.playerPos.z + Math.cos(this.camYaw) * horizDist
    );
    this.camera.position.lerp(targetPos, Math.min(1, dt * 8.5));
    this.camera.lookAt(this.playerPos.x, this.playerPos.y + 1.8, this.playerPos.z);
  }

  updateLighting(dayRatio) {
    // Smoothly transition sky from crisp morning blue -> golden sunset -> indigo twilight
    const morningSky = new THREE.Color(0x60a5fa);
    const noonSky = new THREE.Color(0x38bdf8);
    const sunsetSky = new THREE.Color(0xc084fc);
    const nightSky = new THREE.Color(0x1e1b4b);

    const sky = new THREE.Color();
    if (dayRatio < 0.35) {
      sky.lerpColors(morningSky, noonSky, dayRatio / 0.35);
    } else if (dayRatio < 0.72) {
      sky.lerpColors(noonSky, sunsetSky, (dayRatio - 0.35) / 0.37);
    } else {
      sky.lerpColors(sunsetSky, nightSky, (dayRatio - 0.72) / 0.28);
    }
    this.scene.background.copy(sky);
    this.scene.fog.color.copy(sky);
    this.scene.fog.density = 0.0068 + dayRatio * 0.004;

    const sunAngle = (0.15 + dayRatio * 0.72) * Math.PI;
    this.sunLight.position.set(Math.cos(sunAngle) * 52, Math.max(12, Math.sin(sunAngle) * 54), 26);

    const sunWarm = new THREE.Color(0xfffbeb);
    const sunSunset = new THREE.Color(0xfb923c);
    const sunDusk = new THREE.Color(0x6366f1);
    if (dayRatio < 0.55) {
      this.sunLight.color.lerpColors(sunWarm, sunSunset, dayRatio / 0.55);
      this.sunLight.intensity = 1.55 - dayRatio * 0.2;
      this.hemiLight.intensity = 0.9 - dayRatio * 0.15;
    } else {
      this.sunLight.color.lerpColors(sunSunset, sunDusk, (dayRatio - 0.55) / 0.45);
      this.sunLight.intensity = Math.max(0.55, 1.44 - (dayRatio - 0.55) * 1.9);
      this.hemiLight.intensity = Math.max(0.45, 0.82 - (dayRatio - 0.55) * 0.8);
    }
  }

  getPlayerPosition() {
    return { x: this.playerPos.x, z: this.playerPos.z, yaw: this.playerYaw };
  }

  getNearbyBuilding() {
    return this.nearbyZone?.building || null;
  }

  handleResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  handleKeyDown(e) {
    // Do not hijack typing in input fields
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    this.keys.add(e.code);

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === 'KeyE' && !e.repeat) {
      this.callbacks.onInteract?.();
    } else if (e.code === 'Escape' && !e.repeat) {
      this.callbacks.onEscape?.();
    } else if (e.code === 'Tab' && !e.repeat) {
      e.preventDefault();
      this.callbacks.onToggleDashboard?.();
    } else if (e.code === 'KeyM' && !e.repeat) {
      this.callbacks.onToggleMap?.();
    } else if (e.code === 'KeyH' && !e.repeat) {
      this.callbacks.onToggleHelp?.();
    } else if (e.code === 'KeyQ' && !e.repeat) {
      this.camYaw += 0.45;
    } else if (e.code === 'KeyR' && !e.repeat) {
      this.camYaw -= 0.45;
    }
  }

  handleKeyUp(e) {
    this.keys.delete(e.code);
  }

  handleMouseDown(e) {
    if (e.button !== 0 && e.button !== 2) return;
    this.isDragging = true;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
  }

  handleMouseMove(e) {
    if (!this.isDragging) return;
    const dx = e.clientX - this.lastMouseX;
    const dy = e.clientY - this.lastMouseY;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
    this.camYaw -= dx * 0.0065;
    this.camPitch = Math.max(0.22, Math.min(0.95, this.camPitch + dy * 0.0045));
  }

  handleMouseUp() {
    this.isDragging = false;
  }

  handleWheel(e) {
    this.camDist = Math.max(7.5, Math.min(20, this.camDist + e.deltaY * 0.01));
  }

  dispose() {
    this.stopLoop();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    this.renderer.dispose();
  }
}
