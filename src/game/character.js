import * as THREE from 'three';

/**
 * Builds an expressive, stylized 3D college student avatar with articulated limbs,
 * backpack, shoes, hair, and character-specific accessory (glasses/cap/headphones/scarf).
 */
export function createStudentCharacter(characterDef) {
  const c = characterDef.colors;
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: c.skin, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: c.hair, roughness: 0.82 });
  const topMat = new THREE.MeshStandardMaterial({ color: c.top, roughness: 0.58 });
  const accentMat = new THREE.MeshStandardMaterial({ color: c.accent, roughness: 0.5 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: c.pants, roughness: 0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: c.shoes, roughness: 0.45 });
  const bagMat = new THREE.MeshStandardMaterial({ color: c.bag, roughness: 0.65 });

  // Soft ground shadow disc directly under character
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 16),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  root.add(shadow);

  // Body pivot for bounce animation
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  // Legs
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.2, 0.88, 0);
  const legGeo = new THREE.BoxGeometry(0.27, 0.72, 0.28);
  const shoeGeo = new THREE.BoxGeometry(0.3, 0.2, 0.44);
  const lLeg = new THREE.Mesh(legGeo, pantsMat);
  lLeg.position.y = -0.35;
  lLeg.castShadow = true;
  const lShoe = new THREE.Mesh(shoeGeo, shoeMat);
  lShoe.position.set(0, -0.76, 0.07);
  lShoe.castShadow = true;
  leftLegPivot.add(lLeg, lShoe);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.2, 0.88, 0);
  const rLeg = lLeg.clone();
  const rShoe = lShoe.clone();
  rightLegPivot.add(rLeg, rShoe);
  bodyPivot.add(leftLegPivot, rightLegPivot);

  // Torso (hoodie/jacket)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.96, 0.5), topMat);
  torso.position.y = 1.36;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Accent stripe / zipper panel
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.88, 0.52), accentMat);
  stripe.position.set(0, 1.36, 0.01);
  bodyPivot.add(stripe);

  // Backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.74, 0.34), bagMat);
  pack.position.set(0, 1.4, -0.38);
  pack.castShadow = true;
  bodyPivot.add(pack);
  const packPocket = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.32, 0.14), accentMat);
  packPocket.position.set(0, 1.24, -0.58);
  bodyPivot.add(packPocket);

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.56, 1.72, 0);
  const armGeo = new THREE.BoxGeometry(0.24, 0.68, 0.25);
  const handGeo = new THREE.SphereGeometry(0.13, 8, 8);
  const lArm = new THREE.Mesh(armGeo, topMat);
  lArm.position.y = -0.32;
  lArm.castShadow = true;
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.y = -0.7;
  leftArmPivot.add(lArm, lHand);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.56, 1.72, 0);
  const rArm = lArm.clone();
  const rHand = lHand.clone();
  rightArmPivot.add(rArm, rHand);
  bodyPivot.add(leftArmPivot, rightArmPivot);

  // Head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.98, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.68), skinMat);
  head.position.y = 0.34;
  head.castShadow = true;
  headPivot.add(head);

  // Hair cap
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.26, 0.74), hairMat);
  hairTop.position.y = 0.64;
  headPivot.add(hairTop);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.44, 0.2), hairMat);
  hairBack.position.set(0, 0.44, -0.28);
  headPivot.add(hairBack);

  // Eyes & smile
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.05), eyeMat);
  lEye.position.set(-0.16, 0.36, 0.34);
  const rEye = lEye.clone();
  rEye.position.x = 0.16;
  const smile = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.05, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x7c2d12 })
  );
  smile.position.set(0, 0.18, 0.34);
  headPivot.add(lEye, rEye, smile);

  // Character-specific accessories
  if (characterDef.accessory === 'glasses') {
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.7, roughness: 0.2 });
    const lRim = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.06), rimMat);
    lRim.position.set(-0.16, 0.36, 0.37);
    const rRim = lRim.clone();
    rRim.position.x = 0.16;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.05), rimMat);
    bridge.position.set(0, 0.37, 0.37);
    headPivot.add(lRim, rRim, bridge);
  } else if (characterDef.accessory === 'cap') {
    const capCrown = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.2, 0.76), accentMat);
    capCrown.position.y = 0.74;
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.42), accentMat);
    brim.position.set(0, 0.66, 0.44);
    headPivot.add(capCrown, brim);
  } else if (characterDef.accessory === 'headphones') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 16, Math.PI), accentMat);
    band.position.y = 0.46;
    const lCup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 12), accentMat);
    lCup.rotation.z = Math.PI / 2;
    lCup.position.set(-0.39, 0.34, 0);
    const rCup = lCup.clone();
    rCup.position.x = 0.39;
    headPivot.add(band, lCup, rCup);
  } else if (characterDef.accessory === 'scarf') {
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.6), accentMat);
    scarf.position.set(0, 1.84, 0);
    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 0.12), accentMat);
    scarfTail.position.set(0.22, 1.56, 0.31);
    bodyPivot.add(scarf, scarfTail);
  }

  bodyPivot.add(headPivot);

  // Subtle floating waypointer chevron ring at feet pointing toward tracked task
  const pointerGroup = new THREE.Group();
  const pointerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.15, 24),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  pointerRing.rotation.x = -Math.PI / 2;
  pointerRing.position.y = 0.1;
  const arrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.72, 4),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.85,
      roughness: 0.3,
    })
  );
  arrow.rotation.x = Math.PI / 2;
  arrow.position.set(0, 0.22, 1.55);
  pointerGroup.add(pointerRing, arrow);
  root.add(pointerGroup);

  let animPhase = 0;

  return {
    root,
    pointerGroup,
    pointerArrow: arrow,
    pointerRing,
    setPointerTarget(targetX, targetZ, colorHex = 0xfbbf24, visible = true) {
      pointerGroup.visible = visible;
      if (!visible) return;
      const dx = targetX - root.position.x;
      const dz = targetZ - root.position.z;
      const angle = Math.atan2(dx, dz);
      pointerGroup.rotation.y = angle;
      arrow.material.color.setHex(colorHex);
      arrow.material.emissive.setHex(colorHex);
      pointerRing.material.color.setHex(colorHex);
    },
    animate(dt, { moving = false, running = false, resting = false, boost = false } = {}) {
      if (moving) {
        const freq = running ? 14 : 9;
        const amp = running ? 0.85 : 0.52;
        animPhase += dt * freq;
        const swing = Math.sin(animPhase) * amp;
        leftLegPivot.rotation.x = swing;
        rightLegPivot.rotation.x = -swing;
        leftArmPivot.rotation.x = -swing * 0.9;
        rightArmPivot.rotation.x = swing * 0.9;
        bodyPivot.position.y = Math.abs(Math.sin(animPhase)) * (running ? 0.18 : 0.09);
        bodyPivot.rotation.x = running ? 0.16 : 0.05;
        headPivot.rotation.z = Math.sin(animPhase * 0.5) * 0.05;
      } else if (resting) {
        animPhase += dt * 2.5;
        leftLegPivot.rotation.x *= 0.85;
        rightLegPivot.rotation.x *= 0.85;
        leftArmPivot.rotation.x = -0.3;
        rightArmPivot.rotation.x = -0.3;
        bodyPivot.position.y = Math.sin(animPhase) * 0.04;
        bodyPivot.rotation.x = 0;
      } else {
        animPhase += dt * 2.4;
        leftLegPivot.rotation.x *= 0.82;
        rightLegPivot.rotation.x *= 0.82;
        leftArmPivot.rotation.x *= 0.82;
        rightArmPivot.rotation.x *= 0.82;
        bodyPivot.position.y = Math.sin(animPhase) * 0.035;
        bodyPivot.rotation.x *= 0.82;
        headPivot.rotation.z = Math.sin(animPhase * 0.6) * 0.03;
      }

      if (boost) {
        pointerRing.scale.setScalar(1.12 + Math.sin(animPhase * 2) * 0.08);
      } else {
        pointerRing.scale.setScalar(1.0);
      }
    },
  };
}
