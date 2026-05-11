/* ============================================================
   AMAN SINGH — PORTFOLIO JAVASCRIPT
   Handles:
     1. Navbar scroll behaviour & active link
     2. Mobile menu toggle
     3. Scroll-reveal animations (IntersectionObserver)
     4. Hero canvas — animated node network
     5. Back-to-top button
     6. Active nav link on scroll (spy)
     7. Contact form demo handler
     8. Footer year
   ============================================================ */

"use strict";

/* ============================================================
   1. NAVBAR — scroll state
   ============================================================ */
const navbar = document.getElementById("navbar");

window.addEventListener("scroll", () => {
  if (window.scrollY > 40) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }
  handleBackToTop();
  updateActiveNavLink();
});


/* ============================================================
   2. MOBILE MENU TOGGLE
   ============================================================ */
const hamburger = document.getElementById("hamburger");
const navLinks  = document.getElementById("navLinks");

hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("open");
  navLinks.classList.toggle("open");
});

// Close menu when a link is clicked
navLinks.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    hamburger.classList.remove("open");
    navLinks.classList.remove("open");
  });
});


/* ============================================================
   3. SCROLL-REVEAL ANIMATIONS
   Uses IntersectionObserver to add .visible class when
   elements with .reveal enter the viewport.
   ============================================================ */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        // Stop observing once revealed (one-shot animation)
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);

document.querySelectorAll(".reveal").forEach(el => {
  revealObserver.observe(el);
});


/* ============================================================
   4. HERO CANVAS — Animated Node Network
   Draws nodes connected by lines when close enough.
   Nodes drift slowly and bounce off edges.
   Accent: #00d4aa with low opacity for subtlety.
   ============================================================ */
(function initHeroCanvas() {
  const canvas = document.getElementById("heroCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  // Config
  const NODE_COUNT      = 55;
  const MAX_DIST        = 140;   // max distance for connecting lines
  const NODE_RADIUS_MIN = 1;
  const NODE_RADIUS_MAX = 2.5;
  const SPEED_MAX       = 0.35;
  const ACCENT_COLOR    = "0, 212, 170"; // RGB of --accent

  let nodes = [];
  let animId;

  // Resize canvas to match its CSS size
  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width  = rect.width;
    canvas.height = rect.height;
  }

  // Create nodes with random positions and velocities
  function createNodes() {
    nodes = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      nodes.push({
        x:  Math.random() * canvas.width,
        y:  Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * SPEED_MAX * 2,
        vy: (Math.random() - 0.5) * SPEED_MAX * 2,
        r:  NODE_RADIUS_MIN + Math.random() * (NODE_RADIUS_MAX - NODE_RADIUS_MIN),
        // Opacity between 0.2 and 0.6 for variety
        opacity: 0.2 + Math.random() * 0.4,
      });
    }
  }

  // Main draw loop
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update positions
    nodes.forEach(n => {
      n.x += n.vx;
      n.y += n.vy;

      // Bounce off edges
      if (n.x < 0 || n.x > canvas.width)  n.vx *= -1;
      if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
    });

    // Draw connections
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx   = nodes[i].x - nodes[j].x;
        const dy   = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MAX_DIST) {
          // Fade lines by distance
          const alpha = (1 - dist / MAX_DIST) * 0.18;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(${ACCENT_COLOR}, ${alpha})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    nodes.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ACCENT_COLOR}, ${n.opacity})`;
      ctx.fill();
    });

    animId = requestAnimationFrame(draw);
  }

  // Handle resize
  function onResize() {
    cancelAnimationFrame(animId);
    resizeCanvas();
    createNodes();
    draw();
  }

  // Init
  resizeCanvas();
  createNodes();
  draw();

  window.addEventListener("resize", debounce(onResize, 200));
})();


/* ============================================================
   5. BACK-TO-TOP BUTTON
   ============================================================ */
const backToTopBtn = document.getElementById("backToTop");

function handleBackToTop() {
  if (window.scrollY > 400) {
    backToTopBtn.classList.add("visible");
  } else {
    backToTopBtn.classList.remove("visible");
  }
}

backToTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});


/* ============================================================
   6. ACTIVE NAV LINK (scroll spy)
   Highlights the nav link for the section currently in view.
   ============================================================ */
const sections = document.querySelectorAll("section[id]");
const navLinkEls = document.querySelectorAll(".nav-link");

function updateActiveNavLink() {
  let currentId = "";

  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      currentId = section.getAttribute("id");
    }
  });

  navLinkEls.forEach(link => {
    link.classList.remove("active");
    if (link.getAttribute("href") === `#${currentId}`) {
      link.classList.add("active");
    }
  });
}


/* ============================================================
   7. CONTACT FORM — Demo handler
   Shows a success message on submit. To make it real,
   integrate with Formspree (formspree.io) or EmailJS.
   ============================================================ */
function handleFormSubmit() {
  const name    = document.getElementById("name").value.trim();
  const email   = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();

  // Simple validation
  if (!name || !email || !message) {
    // Shake the submit button as feedback
    const btn = document.getElementById("submitBtn");
    btn.style.animation = "shake 0.4s ease";
    setTimeout(() => { btn.style.animation = ""; }, 400);

    // Highlight empty fields
    ["name", "email", "message"].forEach(id => {
      const el = document.getElementById(id);
      if (!el.value.trim()) {
        el.style.borderColor = "rgba(255, 100, 100, 0.5)";
        el.addEventListener("input", () => {
          el.style.borderColor = "";
        }, { once: true });
      }
    });
    return;
  }

  // In a real project, POST to your Formspree or EmailJS endpoint here.
  // For now, show success UI.
  document.getElementById("contactForm").style.display  = "none";
  document.getElementById("formSuccess").style.display  = "flex";
  document.getElementById("formSuccess").style.flexDirection = "column";
  document.getElementById("formSuccess").style.alignItems = "center";
  document.getElementById("formSuccess").style.gap = "0.5rem";
}

/* Shake keyframe injected via JS for simplicity */
const shakeStyle = document.createElement("style");
shakeStyle.textContent = `
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20%  { transform: translateX(-6px); }
  40%  { transform: translateX(6px); }
  60%  { transform: translateX(-4px); }
  80%  { transform: translateX(4px); }
}`;
document.head.appendChild(shakeStyle);


/* ============================================================
   8. FOOTER — Current year
   ============================================================ */
const footerYear = document.getElementById("footerYear");
if (footerYear) {
  footerYear.textContent = new Date().getFullYear();
}


/* ============================================================
   UTILITY — Debounce function
   Prevents resize/scroll handlers firing too often.
   ============================================================ */
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}
