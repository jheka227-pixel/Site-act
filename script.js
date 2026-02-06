const canvas = document.getElementById("mapping-canvas");
const ctx = canvas.getContext("2d");
const cursorGlow = document.querySelector(".cursor-glow");
const heroCard = document.querySelector(".hero-card");
const intensityInput = document.querySelector(".range-control input");

const beams = Array.from({ length: 18 }, (_, index) => ({
  angle: (Math.PI * 2 * index) / 18,
  speed: 0.001 + Math.random() * 0.002,
  radius: 120 + Math.random() * 180,
}));

const bursts = [];
let width = 0;
let height = 0;
let mouseX = 0;
let mouseY = 0;
let intensity = 0.65;

const resize = () => {
  width = canvas.parentElement.clientWidth;
  height = canvas.parentElement.clientHeight;
  const scale = window.devicePixelRatio || 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(scale, scale);
};

const draw = (timestamp) => {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "rgba(11, 12, 16, 0.4)";
  ctx.fillRect(0, 0, width, height);

  const centerX = width * 0.55;
  const centerY = height * 0.45;

  beams.forEach((beam, index) => {
    const angle = beam.angle + timestamp * beam.speed;
    const x = centerX + Math.cos(angle) * beam.radius;
    const y = centerY + Math.sin(angle) * beam.radius;
    const gradient = ctx.createLinearGradient(centerX, centerY, x, y);
    gradient.addColorStop(0, `rgba(90, 242, 255, ${0.3 * intensity})`);
    gradient.addColorStop(1, "rgba(139, 92, 255, 0.05)");

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 1.2 + intensity;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(x, y);
    ctx.stroke();

    if (index % 4 === 0) {
      ctx.fillStyle = `rgba(90, 242, 255, ${0.5 * intensity})`;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  bursts.forEach((burst, index) => {
    burst.radius += burst.speed;
    burst.opacity -= 0.01;

    ctx.strokeStyle = `rgba(90, 242, 255, ${burst.opacity})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(burst.x, burst.y, burst.radius, 0, Math.PI * 2);
    ctx.stroke();

    if (burst.opacity <= 0) {
      bursts.splice(index, 1);
    }
  });

  const cardOffsetX = (mouseX / width - 0.5) * 16;
  const cardOffsetY = (mouseY / height - 0.5) * 16;
  heroCard.style.transform = `translate(${cardOffsetX}px, ${cardOffsetY}px)`;

  requestAnimationFrame(draw);
};

const pushBurst = (x, y) => {
  bursts.push({
    x,
    y,
    radius: 0,
    speed: 2 + Math.random() * 2,
    opacity: 0.8,
  });
};

const updateCursorGlow = (event) => {
  const { clientX, clientY } = event;
  mouseX = clientX - canvas.getBoundingClientRect().left;
  mouseY = clientY - canvas.getBoundingClientRect().top;
  cursorGlow.style.left = `${clientX}px`;
  cursorGlow.style.top = `${clientY}px`;
  cursorGlow.style.opacity = 1;
};

const setupThemeChips = () => {
  const chips = document.querySelectorAll(".chip");
  const themes = {
    neo: { accent: "#5af2ff", accent2: "#8b5cff" },
    warm: { accent: "#ffb84d", accent2: "#ff5ea8" },
    deep: { accent: "#6b7bff", accent2: "#34f5c5" },
  };

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((item) => item.classList.remove("is-active"));
      chip.classList.add("is-active");
      const theme = themes[chip.dataset.theme];
      document.documentElement.style.setProperty("--accent", theme.accent);
      document.documentElement.style.setProperty("--accent-2", theme.accent2);
    });
  });

  if (chips[0]) {
    chips[0].classList.add("is-active");
  }
};

const setupShowreel = () => {
  const shell = document.querySelector(".video-shell");
  if (!shell) return;
  const button = shell.querySelector(".play-button");
  const videoId = shell.dataset.video;

  button.addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
    iframe.allow = "autoplay; fullscreen";
    shell.innerHTML = "";
    shell.appendChild(iframe);
  });
};

const setupReveal = () => {
  const elements = document.querySelectorAll("section, .site-footer");
  elements.forEach((element) => element.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.15 }
  );

  elements.forEach((element) => observer.observe(element));
};

intensityInput.addEventListener("input", (event) => {
  intensity = Number(event.target.value) / 100;
});

canvas.addEventListener("pointermove", updateCursorGlow);
canvas.addEventListener("pointerdown", (event) => {
  const rect = canvas.getBoundingClientRect();
  pushBurst(event.clientX - rect.left, event.clientY - rect.top);
});

window.addEventListener("pointermove", updateCursorGlow);
window.addEventListener("resize", () => {
  resize();
});

resize();
requestAnimationFrame(draw);
setupThemeChips();
setupShowreel();
setupReveal();
