// ============================================================================
// CONFIGURATION FOR FUTURE GLB / GLTF 3D CHARACTER MODEL
// ============================================================================
// To upgrade the hero from the 3D portrait stage to a rigged GLB/GLTF character:
// 1. Place your character file at: model/priya-character.glb
// 2. Change `enabled: false` below to `enabled: true`
const MODEL_CONFIG = {
  enabled: false,
  path: "model/priya-character.glb"
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ============================================================================
// 0. CINEMATIC WEBSITE OPENING & SCROLL PROGRESS BAR
// ============================================================================
const introCurtain = document.getElementById("intro-curtain");
const skipIntroButton = document.getElementById("skip-intro-btn");
let introDismissed = false;

function dismissIntroCurtain() {
  if (!introCurtain || introDismissed) return;
  introDismissed = true;
  introCurtain.classList.add("intro-exit");
  window.setTimeout(function () {
    introCurtain.classList.add("hidden");
  }, 920);
}

if (introCurtain) {
  if (prefersReducedMotion) {
    introCurtain.classList.add("hidden");
    introDismissed = true;
  } else {
    window.setTimeout(dismissIntroCurtain, 1850);
    if (skipIntroButton) {
      skipIntroButton.addEventListener("click", dismissIntroCurtain);
    }
    window.addEventListener("wheel", dismissIntroCurtain, { once: true, passive: true });
    window.addEventListener("touchstart", dismissIntroCurtain, { once: true, passive: true });
  }
}

function updateScrollProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
  document.documentElement.style.setProperty("--scroll-progress", progress.toFixed(4));
  return progress;
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
updateScrollProgress();

// ============================================================================
// 1. AUTOMATIC FOOTER YEAR
// ============================================================================
const currentYearElement = document.getElementById("current-year");
if (currentYearElement) {
  currentYearElement.textContent = new Date().getFullYear();
}

// ============================================================================
// 2. MOBILE NAVIGATION MENU TOGGLE
// ============================================================================
const menuToggleButton = document.getElementById("menu-toggle");
const navLinksContainer = document.getElementById("nav-links");
const navLinks = document.querySelectorAll(".nav-link");

if (menuToggleButton && navLinksContainer) {
  menuToggleButton.addEventListener("click", function () {
    const isOpen = navLinksContainer.classList.toggle("open");
    menuToggleButton.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      navLinksContainer.classList.remove("open");
      menuToggleButton.setAttribute("aria-expanded", "false");
    });
  });
}

// ============================================================================
// 3. ACTIVE NAVIGATION LINK ON SCROLL
// ============================================================================
const sections = document.querySelectorAll("main section[id]");

function updateActiveNavLink() {
  const scrollPosition = window.scrollY + 150;

  sections.forEach(function (section) {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute("id");

    if (scrollPosition >= top && scrollPosition < top + height) {
      navLinks.forEach(function (link) {
        link.classList.remove("active");
        if (link.getAttribute("href") === "#" + id) {
          link.classList.add("active");
        }
      });
    }
  });
}

window.addEventListener("scroll", updateActiveNavLink);

// ============================================================================
// 4. SMOOTH SCROLL REVEALS
// ============================================================================
const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && revealElements.length > 0) {
  document.documentElement.classList.add("js-reveal-ready");

  const revealObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  revealElements.forEach(function (element) {
    revealObserver.observe(element);
  });
}

// ============================================================================
// 5. FULL-VIEWPORT 3D SCROLL ENVIRONMENT + OPTIONAL GLB LOADER (WITH FALLBACK)
// ============================================================================
const ambient3dCanvas = document.getElementById("ambient-3d-canvas");

function initFallbackParticles(canvas) {
  if (!canvas || prefersReducedMotion) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const particles = [];
  const count = 42;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function populate() {
    particles.length = 0;
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.1 + Math.random() * 2.3,
        vy: 0.14 + Math.random() * 0.28,
        vx: (Math.random() - 0.5) * 0.18,
        depth: 0.4 + Math.random() * 0.9,
        alpha: 0.14 + Math.random() * 0.42
      });
    }
  }

  let lastScroll = window.scrollY;
  function render() {
    const scrollDelta = window.scrollY - lastScroll;
    lastScroll = window.scrollY;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(function (p) {
      p.y -= p.vy + scrollDelta * 0.12 * p.depth;
      p.x += p.vx;
      if (p.y < -12) p.y = canvas.height + 12;
      if (p.y > canvas.height + 12) p.y = -12;
      if (p.x < -12) p.x = canvas.width + 12;
      if (p.x > canvas.width + 12) p.x = -12;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245, 223, 141, " + p.alpha + ")";
      ctx.fill();
    });
    window.requestAnimationFrame(render);
  }

  resize();
  populate();
  render();

  window.addEventListener("resize", function () {
    resize();
    populate();
  });
}

function initThreeScrollEnvironment(canvas) {
  if (!canvas || typeof window.THREE === "undefined" || prefersReducedMotion) {
    initFallbackParticles(canvas);
    return;
  }

  try {
    const width = window.innerWidth;
    const height = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 120);
    camera.position.z = 9;

    // Sculptural 3D luxury golden rings floating across depth layers
    const ringGeo = new THREE.TorusGeometry(2.9, 0.016, 16, 120);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.24
    });
    const goldRing = new THREE.Mesh(ringGeo, ringMat);
    goldRing.position.set(2.2, 0.2, -1.5);
    goldRing.rotation.x = 1.15;
    scene.add(goldRing);

    const ringGeoTwo = new THREE.TorusGeometry(4.0, 0.012, 12, 120);
    const ringMatTwo = new THREE.MeshBasicMaterial({
      color: 0xf5df8d,
      transparent: true,
      opacity: 0.14
    });
    const goldRingTwo = new THREE.Mesh(ringGeoTwo, ringMatTwo);
    goldRingTwo.position.set(-1.6, -0.4, -4.5);
    goldRingTwo.rotation.x = 0.85;
    goldRingTwo.rotation.y = 0.45;
    scene.add(goldRingTwo);

    // 3D Starfield / Gold bokeh particles spanning deep Z-space for scroll flight
    const particleCount = 190;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particlesMat = new THREE.PointsMaterial({
      color: 0xf5df8d,
      size: 0.048,
      transparent: true,
      opacity: 0.62
    });
    const particleCloud = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particleCloud);

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      mouseX = (event.clientX / window.innerWidth - 0.5) * 0.7;
      mouseY = (event.clientY / window.innerHeight - 0.5) * 0.45;
    });

    window.addEventListener("resize", function () {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });

    function animate() {
      const scrollRatio = updateScrollProgress();

      goldRing.rotation.z += 0.0016;
      goldRing.rotation.y = scrollRatio * 1.4;
      goldRingTwo.rotation.z -= 0.0012;
      goldRingTwo.rotation.x = 0.85 + scrollRatio * 1.1;

      particleCloud.rotation.y = scrollRatio * 0.95 + 0.0004;

      const targetZ = 9 - scrollRatio * 5.2;
      camera.position.z += (targetZ - camera.position.z) * 0.06;
      camera.position.x += (mouseX - camera.position.x) * 0.04;
      camera.position.y += (-mouseY - scrollRatio * 1.1 - camera.position.y) * 0.04;
      camera.lookAt(0, -scrollRatio * 0.6, 0);

      renderer.render(scene, camera);
      window.requestAnimationFrame(animate);
    }

    animate();
  } catch (err) {
    initFallbackParticles(canvas);
  }
}

function initScrollChoreography() {
  if (prefersReducedMotion) return;

  // Use GSAP + ScrollTrigger when available, with native CSS/scroll fallback
  if (typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);

    const heroVisual = document.querySelector(".hero-visual");
    if (heroVisual) {
      gsap.to(heroVisual, {
        y: -36,
        scale: 0.96,
        ease: "none",
        scrollTrigger: {
          trigger: "#home",
          start: "top top",
          end: "bottom top",
          scrub: 0.8
        }
      });
    }

    document.querySelectorAll(".section:not(#home)").forEach(function (sec) {
      const header = sec.querySelector(".section-header");
      if (header) {
        gsap.fromTo(
          header,
          { opacity: 0.3, y: 34, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sec,
              start: "top 82%",
              once: true
            }
          }
        );
      }
    });
  }
}

function initOptionalGlbCharacter() {
  if (!MODEL_CONFIG.enabled || typeof window.THREE === "undefined" || typeof THREE.GLTFLoader === "undefined") {
    return;
  }

  const mount = document.getElementById("glb-character-mount");
  const portraitStage = document.getElementById("character-stage-inner");
  if (!mount) return;

  const width = mount.clientWidth || 360;
  const height = mount.clientHeight || 480;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 50);
  camera.position.set(0, 1.45, 2.6);

  const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.1);
  keyLight.position.set(2, 3, 3);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd4af37, 1.5);
  rimLight.position.set(-2, 2, -2);
  scene.add(rimLight);

  scene.add(new THREE.AmbientLight(0xffffff, 0.7));

  const clock = new THREE.Clock();
  let mixer = null;

  const loader = new THREE.GLTFLoader();
  loader.load(MODEL_CONFIG.path, function (gltf) {
    scene.add(gltf.scene);
    if (gltf.animations && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(gltf.scene);
      mixer.clipAction(gltf.animations[0]).play();
    }
    mount.classList.remove("hidden");
    if (portraitStage) portraitStage.classList.add("hidden");
  });

  function renderGlb() {
    if (mixer) mixer.update(clock.getDelta());
    renderer.render(scene, camera);
    window.requestAnimationFrame(renderGlb);
  }
  renderGlb();
}

window.addEventListener("DOMContentLoaded", function () {
  initThreeScrollEnvironment(ambient3dCanvas);
  initContactHubScene();
  initOptionalGlbCharacter();
  initScrollChoreography();
});

function initContactHubScene() {
  const canvas = document.getElementById("contact-hub-canvas");
  if (!canvas) return;
  const channels = ["Email", "Instagram", "LinkedIn", "Facebook", "Pinterest"];
  renderIsometricHubCanvas(canvas, ["Connect", "Collaborate"], channels, "CONNECT");
}

function renderIsometricHubCanvas(canvas, topLabels, botLabels, hubText) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let t = 0;
  let tiltX = 0;
  let tiltY = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 720;
    const h = canvas.clientHeight || 300;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function roundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawConduit(pts, phase, seed) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(pts[0][0] - 4, pts[0][1] + 5);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] - 4, pts[i][1] + 5);
    ctx.strokeStyle = "rgba(0,0,0,0.48)";
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = "#282833";
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = "#111116";
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.setLineDash([]);

    if (!prefersReducedMotion) {
      const u = (phase + seed) % 1;
      const seg = Math.floor(u * (pts.length - 1));
      const local = u * (pts.length - 1) - seg;
      const a = pts[seg];
      const b = pts[Math.min(seg + 1, pts.length - 1)];
      const px = a[0] + (b[0] - a[0]) * local;
      const py = a[1] + (b[1] - a[1]) * local;

      const g = ctx.createRadialGradient(px, py, 1, px, py, 26);
      g.addColorStop(0, "rgba(255, 240, 170, 0.95)");
      g.addColorStop(0.45, "rgba(212, 175, 55, 0.55)");
      g.addColorStop(1, "rgba(212, 175, 55, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = "#fff5c8";
      ctx.fill();
    }
    ctx.restore();
  }

  canvas.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    tiltX = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    tiltY = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
  });
  canvas.addEventListener("pointerleave", function () {
    tiltX = 0;
    tiltY = 0;
  });

  function draw() {
    const w = canvas.clientWidth || 720;
    const h = canvas.clientHeight || 300;
    const cx = w / 2 + tiltX;
    const cy = h * 0.48 + tiltY;

    const bg = ctx.createLinearGradient(w, 0, 0, h);
    bg.addColorStop(0, "#191610");
    bg.addColorStop(0.5, "#0d0d13");
    bg.addColorStop(1, "#060608");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Micro-dot matrix floor
    const gap = 20;
    for (let x = 10; x < w; x += gap) {
      for (let y = 10; y < h; y += gap) {
        const twinkle = Math.sin(t * 2.1 + x * 0.11 + y * 0.17);
        ctx.fillStyle = twinkle > 0.9 ? "rgba(245, 223, 141, 0.48)" : "rgba(255, 255, 255, 0.06)";
        ctx.fillRect(x, y, twinkle > 0.9 ? 2.4 : 1.5, twinkle > 0.9 ? 2.4 : 1.5);
      }
    }

    const phase = t * 0.3;
    const compact = w < 520;
    const topSpread = Math.min(w * 0.78, 560);
    const topCapW = Math.min(110, Math.max(66, (topSpread - 24) / topLabels.length));
    const topGap = compact ? 10 : 18;
    const topStart = cx - ((topCapW * topLabels.length + topGap * (topLabels.length - 1)) / 2);
    const topY = Math.max(24, h * 0.14);

    const botSpread = Math.min(w * 0.88, 760);
    const botGap = compact ? 6 : 12;
    const botTileW = Math.min(92, Math.max(46, (botSpread - botGap * (botLabels.length - 1)) / botLabels.length));
    const botStart = cx - ((botTileW * botLabels.length + botGap * (botLabels.length - 1)) / 2);
    const botY = h - (compact ? 48 : 56);

    topLabels.forEach(function (_, idx) {
      const tx = topStart + idx * (topCapW + topGap) + topCapW / 2;
      const hx = cx + (idx - (topLabels.length - 1) / 2) * 14;
      const midY = (topY + 28 + cy) / 2;
      drawConduit([[tx, topY + 26], [tx, midY], [hx, midY + 8], [hx, cy]], phase, idx * 0.24);
    });

    botLabels.forEach(function (_, idx) {
      const bx = botStart + idx * (botTileW + botGap) + botTileW / 2;
      const hx = cx + (idx - (botLabels.length - 1) / 2) * 10;
      const midY = (cy + botY) / 2;
      drawConduit([[hx, cy], [hx, midY], [bx, midY + 8], [bx, botY]], phase, 0.45 + idx * 0.15);
    });

    // Top 3D Capsules
    topLabels.forEach(function (label, idx) {
      const x = topStart + idx * (topCapW + topGap);
      ctx.fillStyle = "rgba(212, 175, 55, 0.2)";
      roundedRect(x - 2, topY + 4, topCapW + 2, 28, 8);
      ctx.fill();

      const g = ctx.createLinearGradient(x, topY, x, topY + 28);
      g.addColorStop(0, "#23232e");
      g.addColorStop(1, "#14141b");
      ctx.fillStyle = g;
      roundedRect(x, topY, topCapW, 28, 8);
      ctx.fill();
      ctx.strokeStyle = "rgba(245, 223, 141, 0.5)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#f5df8d";
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x + topCapW / 2, topY + 14);
    });

    // Central Beveled 3D Puck
    const r = compact ? 32 : 42;
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.beginPath();
    ctx.ellipse(cx - 8, cy + 10, r + 4, r + 2, 0, 0, Math.PI * 2);
    ctx.fill();

    const spill = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.9);
    spill.addColorStop(0, "rgba(212, 175, 55, 0.34)");
    spill.addColorStop(1, "rgba(212, 175, 55, 0)");
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy + 5, r, 0, Math.PI * 2);
    ctx.fillStyle = "#08080b";
    ctx.fill();

    const puckGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    puckGrad.addColorStop(0, "#252118");
    puckGrad.addColorStop(0.5, "#121218");
    puckGrad.addColorStop(1, "#09090d");
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = puckGrad;
    ctx.fill();

    const pulseAlpha = prefersReducedMotion ? 0.85 : 0.65 + 0.35 * Math.sin(t * 3);
    ctx.beginPath();
    ctx.arc(cx, cy, r - 7, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(245, 223, 141, " + pulseAlpha.toFixed(2) + ")";
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.fillStyle = "#f5df8d";
    ctx.font = (hubText.length > 3 ? "700 12px " : "700 18px ") + "Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(hubText, cx, cy + 1);

    // Bottom 3D Pedestal Tiles
    botLabels.forEach(function (label, idx) {
      const x = botStart + idx * (botTileW + botGap);
      ctx.fillStyle = "rgba(212, 175, 55, 0.18)";
      roundedRect(x - 2, botY + 4, botTileW + 2, 34, 8);
      ctx.fill();

      const tg = ctx.createLinearGradient(x, botY, x, botY + 34);
      tg.addColorStop(0, "#22222b");
      tg.addColorStop(1, "#121218");
      ctx.fillStyle = tg;
      roundedRect(x, botY, botTileW, 34, 8);
      ctx.fill();
      ctx.strokeStyle = "rgba(212, 175, 55, 0.42)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#f1efe9";
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x + botTileW / 2, botY + 17);
    });

    if (!prefersReducedMotion) {
      t += 0.016;
      window.requestAnimationFrame(draw);
    }
  }

  resize();
  window.addEventListener("resize", function () {
    resize();
    if (prefersReducedMotion) draw();
  });
  draw();
}

// ============================================================================
// 6. INTERACTIVE 3D HERO STAGE PARALLAX TILT
// ============================================================================
const heroStage = document.getElementById("hero-3d-stage");
const characterStageInner = document.getElementById("character-stage-inner");

if (heroStage && characterStageInner && !prefersReducedMotion) {
  let targetRx = 0;
  let targetRy = 0;
  let currentRx = 0;
  let currentRy = 0;
  let rafId = null;

  function stepTilt() {
    currentRx += (targetRx - currentRx) * 0.12;
    currentRy += (targetRy - currentRy) * 0.12;

    characterStageInner.style.setProperty("--rx", currentRx.toFixed(2) + "deg");
    characterStageInner.style.setProperty("--ry", currentRy.toFixed(2) + "deg");

    if (Math.abs(targetRx - currentRx) > 0.02 || Math.abs(targetRy - currentRy) > 0.02) {
      rafId = window.requestAnimationFrame(stepTilt);
    } else {
      rafId = null;
    }
  }

  heroStage.addEventListener("pointermove", function (event) {
    if (event.pointerType === "touch") return;
    const rect = heroStage.getBoundingClientRect();
    const xRatio = (event.clientX - rect.left) / rect.width - 0.5;
    const yRatio = (event.clientY - rect.top) / rect.height - 0.5;
    targetRy = xRatio * 14;
    targetRx = -yRatio * 12;
    if (rafId === null) rafId = window.requestAnimationFrame(stepTilt);
  });

  heroStage.addEventListener("pointerleave", function () {
    targetRx = 0;
    targetRy = 0;
    if (rafId === null) rafId = window.requestAnimationFrame(stepTilt);
  });
}

// ============================================================================
// 7. INTERACTIVE SKILL FILTERING & CARD SELECTION
// ============================================================================
const skillFilterButtons = document.querySelectorAll("[data-skill-filter]");
const skillCards = document.querySelectorAll(".skill-card");

skillFilterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const filter = button.getAttribute("data-skill-filter");

    skillFilterButtons.forEach(function (btn) {
      btn.classList.remove("active");
    });
    button.classList.add("active");

    skillCards.forEach(function (card) {
      const category = card.getAttribute("data-skill-category");
      if (filter === "all" || category === filter) {
        card.classList.remove("hidden");
      } else {
        card.classList.add("hidden");
      }
    });
  });
});

skillCards.forEach(function (card) {
  card.addEventListener("click", function () {
    const alreadySelected = card.classList.contains("skill-selected");
    skillCards.forEach(function (c) {
      c.classList.remove("skill-selected");
    });
    if (!alreadySelected) {
      card.classList.add("skill-selected");
    }
  });
});

// ============================================================================
// 8. EXPOSURE / PROJECT DETAILS MODAL
// ============================================================================
const projectModal = document.getElementById("project-modal");
const modalBackdrop = document.getElementById("modal-backdrop");
const modalCloseButton = document.getElementById("modal-close");
const modalDoneButton = document.getElementById("modal-done-btn");
const modalTitle = document.getElementById("modal-title");
const modalContext = document.getElementById("modal-context");
const modalSummary = document.getElementById("modal-summary");
const projectDetailButtons = document.querySelectorAll(".project-detail-btn");

function openModal(title, context, summary) {
  if (!projectModal) return;
  modalTitle.textContent = title;
  modalContext.textContent = context;
  modalSummary.textContent = summary;
  projectModal.classList.remove("hidden");
}

function closeModal() {
  if (!projectModal) return;
  projectModal.classList.add("hidden");
}

projectDetailButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    openModal(
      button.getAttribute("data-title"),
      button.getAttribute("data-context"),
      button.getAttribute("data-summary")
    );
  });
});

if (modalCloseButton) modalCloseButton.addEventListener("click", closeModal);
if (modalDoneButton) modalDoneButton.addEventListener("click", closeModal);
if (modalBackdrop) modalBackdrop.addEventListener("click", closeModal);

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && projectModal && !projectModal.classList.contains("hidden")) {
    closeModal();
  }
});

// ============================================================================
// 9. COPY EMAIL BUTTON
// ============================================================================
const copyEmailButton = document.getElementById("copy-email-btn");
const emailLink = document.getElementById("email-link");
const copyStatus = document.getElementById("copy-status");

if (copyEmailButton && emailLink && copyStatus) {
  copyEmailButton.addEventListener("click", function () {
    const emailAddress = emailLink.textContent.trim();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(emailAddress)
        .then(function () {
          copyStatus.textContent = "Email address copied to clipboard.";
        })
        .catch(function () {
          copyStatus.textContent = "Email: " + emailAddress;
        });
    } else {
      copyStatus.textContent = "Email: " + emailAddress;
    }
  });
}

// ============================================================================
// 10. HONEST CONTACT FORM HANDLER (NO FAKE SUCCESS MESSAGE)
// ============================================================================
const contactForm = document.getElementById("contact-form");
const visitorNameInput = document.getElementById("visitor-name");
const visitorEmailInput = document.getElementById("visitor-email");
const visitorMessageInput = document.getElementById("visitor-message");
const formFeedback = document.getElementById("form-feedback");

if (contactForm && visitorNameInput && visitorEmailInput && visitorMessageInput && formFeedback) {
  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = visitorNameInput.value.trim();
    const email = visitorEmailInput.value.trim();
    const message = visitorMessageInput.value.trim();

    if (name === "" || email === "" || message === "") {
      formFeedback.className = "form-feedback error";
      formFeedback.textContent = "Please fill in your name, email, and message.";
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      formFeedback.className = "form-feedback error";
      formFeedback.textContent = "Please enter a valid email address.";
      return;
    }

    const subject = encodeURIComponent("Portfolio Inquiry from " + name);
    const body = encodeURIComponent(
      "Name: " + name + "\nEmail: " + email + "\n\nMessage:\n" + message
    );
    const mailtoHref = "mailto:lodwalpriyayesme05@gmail.com?subject=" + subject + "&body=" + body;

    formFeedback.className = "form-feedback notice";
    formFeedback.innerHTML = "";

    const noticeText = document.createElement("p");
    noticeText.textContent =
      "No backend form service is connected to this static site yet, so this form does not submit automatically. You can send your message directly using your email app below:";

    const emailAction = document.createElement("a");
    emailAction.href = mailtoHref;
    emailAction.className = "btn btn-gold btn-sm";
    emailAction.textContent = "Open in Email App";

    formFeedback.appendChild(noticeText);
    formFeedback.appendChild(emailAction);
  });
}

// ============================================================================
// 11. MY ACHIEVEMENTS & EVENT MOMENTS — PHOTO LIGHTBOX
// ============================================================================
const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
const lightboxModal = document.getElementById("gallery-lightbox");
const lightboxBackdrop = document.getElementById("lightbox-backdrop");
const lightboxCloseBtn = document.getElementById("lightbox-close");
const lightboxPrevBtn = document.getElementById("lightbox-prev");
const lightboxNextBtn = document.getElementById("lightbox-next");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");

let activeGalleryIndex = -1;

function showGalleryItem(index) {
  if (!lightboxModal || !lightboxImg || galleryItems.length === 0) return;

  activeGalleryIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[activeGalleryIndex];
  const img = item.querySelector("img");
  const caption = (item.getAttribute("data-caption") || "").trim();

  if (img) {
    lightboxImg.src = img.getAttribute("src");
    lightboxImg.alt = img.getAttribute("alt") || "Event photograph";
  }

  if (lightboxCaption) {
    if (caption) {
      lightboxCaption.textContent = caption;
      lightboxCaption.classList.remove("hidden");
    } else {
      lightboxCaption.textContent = "";
      lightboxCaption.classList.add("hidden");
    }
  }

  lightboxModal.classList.remove("hidden");
}

function closeLightbox() {
  if (!lightboxModal) return;
  lightboxModal.classList.add("hidden");
  activeGalleryIndex = -1;
}

galleryItems.forEach(function (item, index) {
  item.addEventListener("click", function () {
    showGalleryItem(index);
  });
});

if (lightboxCloseBtn) lightboxCloseBtn.addEventListener("click", closeLightbox);
if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
if (lightboxPrevBtn) {
  lightboxPrevBtn.addEventListener("click", function () {
    showGalleryItem(activeGalleryIndex - 1);
  });
}
if (lightboxNextBtn) {
  lightboxNextBtn.addEventListener("click", function () {
    showGalleryItem(activeGalleryIndex + 1);
  });
}

document.addEventListener("keydown", function (event) {
  if (!lightboxModal || lightboxModal.classList.contains("hidden")) return;
  if (event.key === "Escape") {
    closeLightbox();
  } else if (event.key === "ArrowLeft") {
    showGalleryItem(activeGalleryIndex - 1);
  } else if (event.key === "ArrowRight") {
    showGalleryItem(activeGalleryIndex + 1);
  }
});
