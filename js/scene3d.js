import * as THREE from 'https://unpkg.com/three@0.169.0/build/three.module.js';

function createSoftTexture(drawFn, size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export class Scene3D {
  constructor(container, audioEngine) {
    this.container = container;
    this.audio = audioEngine;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      52,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      260
    );
    this.camera.position.set(0, 1.5, 14);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'default'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    this.clock = new THREE.Clock();
    this.paused = false;
    this.rafId = null;

    this.balloons = [];
    this.petals = [];
    this.hearts = [];
    this.bursts = [];
    this.cloudPanels = [];
    this.roadGroup = new THREE.Group();
    this.vehicleGroup = new THREE.Group();
    this.stadiumGroup = new THREE.Group();
    this.cloudGroup = new THREE.Group();

    this.transitionState = null;
    this.showHearts = false;
    this.vipBoost = false;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.setupLights();
    this.setupProps();
    this.setupRoadAndStadium();
    this.setupClouds();
    this.bindEvents();
    this.animate();
  }

  setupLights() {
    const ambient = new THREE.AmbientLight('#FFF5E8', 1.15);
    this.scene.add(ambient);

    const key = new THREE.DirectionalLight('#FFD9A0', 1.4);
    key.position.set(6, 12, 10);
    this.scene.add(key);

    const rim = new THREE.PointLight('#FF8C61', 2.2, 45);
    rim.position.set(-7, 4, 8);
    this.scene.add(rim);
  }

  setupProps() {
    const balloonColors = ['#E85D04', '#F5C518', '#C81D25', '#004BA0', '#EA4C89', '#2A9D8F'];
    const balloonGeo = new THREE.SphereGeometry(0.55, 18, 16);
    balloonGeo.scale(0.92, 1.15, 0.92);

    for (let i = 0; i < 10; i += 1) {
      const color = balloonColors[i % balloonColors.length];
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.35,
        metalness: 0.12,
        transparent: true,
        opacity: 0.9
      });
      const mesh = new THREE.Mesh(balloonGeo, mat);
      mesh.position.set((Math.random() - 0.5) * 12, -5 - Math.random() * 6, (Math.random() - 0.5) * 5);
      mesh.userData = {
        kind: 'balloon',
        speed: 0.55 + Math.random() * 0.45,
        swayPhase: Math.random() * Math.PI * 2
      };
      this.scene.add(mesh);
      this.balloons.push(mesh);
    }

    const petalTex = createSoftTexture((ctx, s) => {
      const grad = ctx.createRadialGradient(s * 0.5, s * 0.5, 4, s * 0.5, s * 0.5, s * 0.48);
      grad.addColorStop(0, 'rgba(255, 224, 178, 0.95)');
      grad.addColorStop(0.6, 'rgba(232, 120, 90, 0.7)');
      grad.addColorStop(1, 'rgba(232, 120, 90, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
    }, 64);

    const petalMat = new THREE.SpriteMaterial({ map: petalTex, transparent: true, opacity: 0.78 });
    for (let i = 0; i < 28; i += 1) {
      const sprite = new THREE.Sprite(petalMat.clone());
      sprite.scale.setScalar(0.32 + Math.random() * 0.35);
      sprite.position.set((Math.random() - 0.5) * 16, Math.random() * 12 - 2, (Math.random() - 0.5) * 8);
      sprite.userData = {
        fallSpeed: 0.65 + Math.random() * 0.85,
        drift: (Math.random() - 0.5) * 0.9,
        phase: Math.random() * Math.PI * 2
      };
      this.scene.add(sprite);
      this.petals.push(sprite);
    }

    const heartTex = createSoftTexture((ctx, s) => {
      ctx.fillStyle = '#FF5D8F';
      ctx.beginPath();
      ctx.moveTo(s * 0.5, s * 0.85);
      ctx.bezierCurveTo(s * 0.1, s * 0.58, s * 0.12, s * 0.22, s * 0.5, s * 0.4);
      ctx.bezierCurveTo(s * 0.88, s * 0.22, s * 0.9, s * 0.58, s * 0.5, s * 0.85);
      ctx.fill();
    }, 96);

    for (let i = 0; i < 12; i += 1) {
      const mat = new THREE.SpriteMaterial({ map: heartTex, transparent: true, opacity: 0 });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.setScalar(0.5 + Math.random() * 0.4);
      sprite.position.set((Math.random() - 0.5) * 10, -5 + Math.random() * 8, 1 + Math.random() * 3);
      sprite.userData = { speed: 0.8 + Math.random() * 0.7, phase: Math.random() * Math.PI * 2 };
      this.scene.add(sprite);
      this.hearts.push(sprite);
    }
  }

  setupRoadAndStadium() {
    this.roadGroup.visible = false;
    const roadGeo = new THREE.PlaneGeometry(7.5, 90);
    const roadMat = new THREE.MeshStandardMaterial({ color: '#1B1F2E', roughness: 0.75 });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, -3.5, -28);
    this.roadGroup.add(road);

    const lineGeo = new THREE.PlaneGeometry(0.24, 3.2);
    const lineMat = new THREE.MeshBasicMaterial({ color: '#F5C518' });
    for (let i = 0; i < 14; i += 1) {
      const dash = new THREE.Mesh(lineGeo, lineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, -3.46, -i * 6.5);
      this.roadGroup.add(dash);
    }
    this.scene.add(this.roadGroup);

    // Stylized 3D craft (car body or jet silhouette)
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.55, 3.4),
      new THREE.MeshStandardMaterial({ color: '#E8C574', metalness: 0.65, roughness: 0.25 })
    );
    hull.userData.part = 'hull';
    this.vehicleGroup.add(hull);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.45, 1.5),
      new THREE.MeshStandardMaterial({ color: '#121622', metalness: 0.4, roughness: 0.2 })
    );
    cabin.position.set(0, 0.42, -0.15);
    this.vehicleGroup.add(cabin);

    const wings = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.12, 1.2),
      new THREE.MeshStandardMaterial({ color: '#FAF3EB', metalness: 0.3, roughness: 0.4 })
    );
    wings.visible = false;
    wings.userData.part = 'wings';
    this.vehicleGroup.add(wings);

    this.vehicleGroup.visible = false;
    this.scene.add(this.vehicleGroup);

    // Top-down stadium ground reveal
    this.stadiumGroup.visible = false;
    this.stadiumGroup.position.set(0, -14, 0);
    const bowl = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 11.5, 48),
      new THREE.MeshBasicMaterial({ color: '#C86D51', side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
    );
    bowl.rotation.x = -Math.PI / 2;
    this.stadiumGroup.add(bowl);

    const pitch = new THREE.Mesh(
      new THREE.CircleGeometry(4.1, 48),
      new THREE.MeshBasicMaterial({ color: '#1E6B46', side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.y = 0.03;
    this.stadiumGroup.add(pitch);
    this.scene.add(this.stadiumGroup);
  }

  setupClouds() {
    const cloudTex = createSoftTexture((ctx, s) => {
      const grad = ctx.createRadialGradient(s * 0.5, s * 0.5, 8, s * 0.5, s * 0.5, s * 0.49);
      grad.addColorStop(0, 'rgba(250, 243, 235, 0.96)');
      grad.addColorStop(0.55, 'rgba(235, 224, 212, 0.65)');
      grad.addColorStop(1, 'rgba(235, 224, 212, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
    }, 160);

    this.cloudGroup.visible = false;
    const offsets = [
      [-4.2, 2.2, 4, -1],
      [4.2, 2.2, 4, 1],
      [-5.2, -1.6, 5.5, -1],
      [5.2, -1.6, 5.5, 1],
      [-3.5, 4.2, 3, -1],
      [3.5, 4.2, 3, 1],
      [-4.8, -4.0, 3.2, -1],
      [4.8, -4.0, 3.2, 1]
    ];

    offsets.forEach(([x, y, z, dir]) => {
      const mat = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.92 });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(11, 8, 1);
      sprite.position.set(x, y, z);
      sprite.userData = { baseX: x, baseY: y, dir };
      this.cloudGroup.add(sprite);
      this.cloudPanels.push(sprite);
    });
    this.scene.add(this.cloudGroup);
  }

  setSlideContext(slideIndex, palette, vipBoost = false) {
    this.vipBoost = Boolean(vipBoost);
    this.showHearts = slideIndex === 5 || slideIndex === 10 || this.vipBoost;
    const primary = palette?.primary || '#E85D04';
    this.balloons.forEach((b, idx) => {
      if (idx % 3 === 0) b.material.color.set(primary);
    });
  }

  spawnCrackerBurst(origin = new THREE.Vector3((Math.random() - 0.5) * 8, 3.5 + Math.random() * 2.5, -1)) {
    this.audio?.playSkyCracker();
    const colors = ['#FFD166', '#FF671F', '#FF5D8F', '#72EFDD', '#FAF3EB'];
    const count = this.vipBoost ? 26 : 16;
    const positions = new Float32Array(count * 3);
    const velocities = [];

    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 2.2 + Math.random() * 4.5;
      velocities.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed + 1.2,
          Math.sin(phi) * Math.sin(theta) * speed
        )
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 0.34,
      transparent: true,
      opacity: 1
    });
    const points = new THREE.Points(geo, mat);
    points.userData = { velocities, life: 0, maxLife: 1.15 };
    this.scene.add(points);
    this.bursts.push(points);
  }

  startRideTransition(ride, palette, onComplete) {
    if (this.reducedMotion) {
      onComplete?.();
      return;
    }

    const isJet = ride?.mode === 'sky';
    const hull = this.vehicleGroup.children.find((c) => c.userData.part === 'hull');
    const wings = this.vehicleGroup.children.find((c) => c.userData.part === 'wings');
    if (hull) hull.material.color.set(palette?.primary || '#E8C574');
    if (wings) wings.visible = isJet;

    this.vehicleGroup.visible = true;
    this.vehicleGroup.position.set(0, -1.2, 7.5);
    this.vehicleGroup.rotation.set(0, 0, 0);

    this.roadGroup.visible = !isJet;
    this.cloudGroup.visible = false;
    this.stadiumGroup.visible = false;

    this.cloudPanels.forEach((p) => {
      p.position.x = p.userData.baseX;
      p.position.y = p.userData.baseY;
      p.material.opacity = 0.94;
    });

    this.transitionState = {
      isJet,
      elapsed: 0,
      duration: 3.4,
      onComplete,
      done: false
    };
  }

  bindEvents() {
    this.onResize = () => {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = Math.max(1, w) / Math.max(1, h);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', this.onResize);

    this.onPointerDown = (e) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.balloons, false);
      if (hits.length > 0) {
        const b = hits[0].object;
        this.audio?.playBalloonPop();
        this.spawnCrackerBurst(b.position.clone());
        b.position.y = -6.5 - Math.random() * 3;
        b.position.x = (Math.random() - 0.5) * 12;
      } else if (Math.random() < 0.35) {
        const worldPt = new THREE.Vector3(this.pointer.x * 5.5, this.pointer.y * 3.5 + 1.5, -1);
        this.spawnCrackerBurst(worldPt);
      }
    };
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);

    this.onVisibility = () => {
        this.paused = document.hidden;
    };
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  animate() {
    if (this.paused) {
      this.rafId = requestAnimationFrame(() => this.animate());
      return;
    }
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this.balloons.forEach((b) => {
      b.position.y += b.userData.speed * delta * (this.vipBoost ? 1.35 : 1);
      b.position.x += Math.sin(elapsed * 1.2 + b.userData.swayPhase) * 0.012;
      if (b.position.y > 8.5) {
        b.position.y = -6.5 - Math.random() * 3;
        b.position.x = (Math.random() - 0.5) * 12;
      }
    });

    this.petals.forEach((p) => {
      p.position.y -= p.userData.fallSpeed * delta;
      p.position.x += (p.userData.drift + Math.sin(elapsed + p.userData.phase) * 0.35) * delta;
      if (p.position.y < -7) {
        p.position.y = 7.5;
        p.position.x = (Math.random() - 0.5) * 16;
      }
    });

    this.hearts.forEach((h) => {
      const targetOpacity = this.showHearts ? 0.85 : 0;
      h.material.opacity += (targetOpacity - h.material.opacity) * Math.min(1, delta * 4);
      if (h.material.opacity > 0.02) {
        h.position.y += h.userData.speed * delta;
        h.position.x += Math.sin(elapsed * 1.6 + h.userData.phase) * 0.015;
        if (h.position.y > 7.5) h.position.y = -6;
      }
    });

    for (let i = this.bursts.length - 1; i >= 0; i -= 1) {
      const pts = this.bursts[i];
      const { velocities } = pts.userData;
      pts.userData.life += delta;
      const posAttr = pts.geometry.getAttribute('position');
      for (let j = 0; j < velocities.length; j += 1) {
        velocities[j].y -= 4.8 * delta;
        posAttr.array[j * 3] += velocities[j].x * delta;
        posAttr.array[j * 3 + 1] += velocities[j].y * delta;
        posAttr.array[j * 3 + 2] += velocities[j].z * delta;
      }
      posAttr.needsUpdate = true;
      pts.material.opacity = Math.max(0, 1 - pts.userData.life / pts.userData.maxLife);
      if (pts.userData.life >= pts.userData.maxLife) {
        this.scene.remove(pts);
        pts.geometry.dispose();
        pts.material.dispose();
        this.bursts.splice(i, 1);
      }
    }

    if (this.transitionState && !this.transitionState.done) {
      const st = this.transitionState;
      st.elapsed += delta;
      const t = Math.min(1, st.elapsed / st.duration);

      if (st.isJet) {
        this.vehicleGroup.position.z = 7.5 - t * 28;
        this.vehicleGroup.position.y = -1.2 + Math.sin(t * Math.PI) * 3.8;
        this.cloudGroup.visible = t > 0.15 && t < 0.85;
        this.cloudPanels.forEach((p) => {
          p.position.x += p.userData.dir * delta * 4.5;
        });
      } else {
        this.roadGroup.position.z = (t * 26) % 6.5;
        this.vehicleGroup.position.z = 7.5 - Math.sin(t * Math.PI) * 3.5;
      }

      if (t >= 1) {
        st.done = true;
        this.vehicleGroup.visible = false;
        this.roadGroup.visible = false;
        this.cloudGroup.visible = false;
        this.stadiumGroup.visible = true;
        this.stadiumGroup.position.y = -2.5;
        st.onComplete?.();
      }
    }

    this.renderer.render(this.scene, this.camera);
    this.rafId = requestAnimationFrame(() => this.animate());
  }

  dispose() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.renderer.domElement?.removeEventListener('pointerdown', this.onPointerDown);
    this.renderer.dispose();
  }
}

