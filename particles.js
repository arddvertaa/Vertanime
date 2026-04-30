/* ========================================
   VERTANIME — ANIMATED PARTICLES
   Floating glowing dots di background
   ======================================== */

(function () {
  const PARTICLE_COUNT = 80;

  const colors = [
    "rgba(75, 177, 255, VAL)",   // biru
    "rgba(160, 100, 255, VAL)",  // ungu
    "rgba(0, 220, 200, VAL)",    // cyan
    "rgba(255, 200, 80, VAL)",   // gold
    "rgba(255, 255, 255, VAL)",  // putih
  ];

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createParticle() {
    const el = document.createElement("div");
    el.classList.add("particle");

    const size = random(6, 18);
    const color = colors[Math.floor(Math.random() * colors.length)]
      .replace("VAL", random(0.7, 1.0).toFixed(2));

    const left = random(0, 100);
    const duration = random(6, 14);
    const delay = random(0, 5);

    el.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${left}%;
      bottom: -20px;
      background: ${color};
      box-shadow: 0 0 ${size * 3}px ${size}px ${color};
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      animation-name: floatUp;
    `;

    document.body.appendChild(el);
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    createParticle();
  }

  document.querySelectorAll(".particle").forEach(p => {
    p.addEventListener("animationend", () => {
      p.remove();
      createParticle();
    });
  });
})();