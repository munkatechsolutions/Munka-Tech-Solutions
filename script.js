const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = document.querySelectorAll(".site-nav a");
const revealItems = document.querySelectorAll(".reveal");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const techBackground = document.getElementById("techBackground");

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    menuToggle.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("is-open");
      menuToggle.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.16,
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "Thank you. Your message is ready to be connected to your preferred email or form service.";
    contactForm.reset();
  });
}

function initTechBackground(canvas) {
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return;
  }

  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0, y: 0, active: false };
  const host = canvas.parentElement;

  let animationFrame = 0;
  let resizeFrame = 0;
  let nodes = [];
  let pulses = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let reducedMotion = mediaQuery.matches;

  const createNodes = () => {
    const area = width * height;
    const baseCount = Math.max(22, Math.min(68, Math.floor(area / 14000)));
    const count = reducedMotion ? Math.floor(baseCount * 0.55) : baseCount;

    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * (reducedMotion ? 0.08 : 0.18),
      vy: (Math.random() - 0.5) * (reducedMotion ? 0.08 : 0.18),
      radius: Math.random() * 1.8 + 0.8,
      glow: Math.random() * 0.55 + 0.45,
    }));
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pointer.x = width * 0.6;
    pointer.y = height * 0.38;
    createNodes();
    pulses = [];
  };

  const requestResize = () => {
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(resize);
  };

  const addPulse = () => {
    if (!nodes.length || pulses.length > 4) {
      return;
    }

    const node = nodes[Math.floor(Math.random() * nodes.length)];

    pulses.push({
      x: node.x,
      y: node.y,
      radius: 2,
      life: 0,
      maxLife: reducedMotion ? 80 : 120,
    });
  };

  const updateNodes = () => {
    nodes.forEach((node) => {
      const driftX = pointer.active ? (pointer.x - node.x) * 0.00002 : 0;
      const driftY = pointer.active ? (pointer.y - node.y) * 0.00002 : 0;

      node.x += node.vx + driftX;
      node.y += node.vy + driftY;

      if (node.x < -20) node.x = width + 20;
      if (node.x > width + 20) node.x = -20;
      if (node.y < -20) node.y = height + 20;
      if (node.y > height + 20) node.y = -20;
    });
  };

  const drawBase = () => {
    const baseGradient = ctx.createLinearGradient(0, 0, 0, height);
    baseGradient.addColorStop(0, "rgba(6, 14, 24, 0.24)");
    baseGradient.addColorStop(1, "rgba(12, 21, 36, 0.08)");
    ctx.fillStyle = baseGradient;
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(width * 0.5, height * 0.82, 0, width * 0.5, height * 0.82, width * 0.5);
    glow.addColorStop(0, "rgba(56, 182, 255, 0.22)");
    glow.addColorStop(0.42, "rgba(56, 182, 255, 0.08)");
    glow.addColorStop(1, "rgba(56, 182, 255, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  };

  const drawGrid = (time) => {
    const gap = 52;
    const drift = (time * 0.01) % gap;

    ctx.strokeStyle = "rgba(130, 182, 255, 0.07)";
    ctx.lineWidth = 1;

    for (let x = -gap; x < width + gap; x += gap) {
      ctx.beginPath();
      ctx.moveTo(x + drift, 0);
      ctx.lineTo(x + drift, height);
      ctx.stroke();
    }

    for (let y = -gap; y < height + gap; y += gap) {
      ctx.beginPath();
      ctx.moveTo(0, y + drift * 0.35);
      ctx.lineTo(width, y + drift * 0.35);
      ctx.stroke();
    }
  };

  const drawConnections = (time) => {
    const maxDistance = reducedMotion ? 110 : 150;

    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];

      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.hypot(dx, dy);

        if (distance > maxDistance) {
          continue;
        }

        const opacity = (1 - distance / maxDistance) * (reducedMotion ? 0.12 : 0.22);
        const shift = (Math.sin(time * 0.001 + (a.x + b.y) * 0.01) + 1) * 0.5;

        ctx.strokeStyle = `rgba(114, 188, 255, ${opacity})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        if (!reducedMotion && shift > 0.8) {
          const px = a.x + (b.x - a.x) * shift;
          const py = a.y + (b.y - a.y) * shift;

          ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
          ctx.beginPath();
          ctx.arc(px, py, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  };

  const drawNodes = () => {
    nodes.forEach((node) => {
      ctx.fillStyle = `rgba(56, 182, 255, ${0.18 * node.glow})`;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius * 3.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 255, 255, ${0.92 * node.glow})`;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const drawPulses = () => {
    pulses = pulses.filter((pulse) => pulse.life < pulse.maxLife);

    pulses.forEach((pulse) => {
      pulse.life += 1;
      pulse.radius += reducedMotion ? 0.18 : 0.32;
      const opacity = 1 - pulse.life / pulse.maxLife;

      ctx.strokeStyle = `rgba(114, 188, 255, ${opacity * 0.34})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2);
      ctx.stroke();
    });
  };

  const animate = (time) => {
    ctx.clearRect(0, 0, width, height);
    drawBase();
    drawGrid(time);
    updateNodes();
    drawConnections(time);
    drawNodes();
    drawPulses();

    if (!reducedMotion && Math.random() > 0.976) {
      addPulse();
    }

    animationFrame = window.requestAnimationFrame(animate);
  };

  const onPointerMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = pointer.x >= 0 && pointer.x <= rect.width && pointer.y >= 0 && pointer.y <= rect.height;
  };

  const onPointerLeave = () => {
    pointer.active = false;
  };

  const onReducedMotionChange = (event) => {
    reducedMotion = event.matches;
    resize();
  };

  const resizeObserver =
    typeof ResizeObserver === "function" ? new ResizeObserver(requestResize) : null;

  if (resizeObserver) {
    resizeObserver.observe(host);
  }

  window.addEventListener("resize", requestResize);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerleave", onPointerLeave);
  mediaQuery.addEventListener("change", onReducedMotionChange);

  resize();
  animate(0);

  return () => {
    if (resizeObserver) {
      resizeObserver.disconnect();
    }
    window.cancelAnimationFrame(animationFrame);
    window.cancelAnimationFrame(resizeFrame);
    window.removeEventListener("resize", requestResize);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerleave", onPointerLeave);
    mediaQuery.removeEventListener("change", onReducedMotionChange);
  };
}

initTechBackground(techBackground);
