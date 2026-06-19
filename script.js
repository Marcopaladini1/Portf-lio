const cursor = document.querySelector(".cursor");
const magneticItems = document.querySelectorAll(".magnetic");
const navLinks = document.querySelectorAll(".nav-pill a:not(.nav-logo)");
const sections = [...document.querySelectorAll("section[id]")];
const supportsCustomCursor = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.18 });

document.querySelectorAll(".reveal, .split-text").forEach((item) => {
  revealObserver.observe(item);
});

document.querySelectorAll(".split-text").forEach((title) => {
  const words = title.textContent.trim().split(/\s+/);
  title.textContent = "";

  words.forEach((word, index) => {
    const span = document.createElement("span");
    span.className = "word";
    span.textContent = word;
    span.style.transitionDelay = `${index * 42}ms`;
    title.appendChild(span);

    if (index < words.length - 1) {
      title.appendChild(document.createTextNode(" "));
    }
  });
});

if (cursor && supportsCustomCursor) {
  window.addEventListener("mousemove", (event) => {
    cursor.classList.add("is-visible");
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;

    const hoveredElement = document.elementFromPoint(event.clientX, event.clientY);

    if (hoveredElement && hoveredElement.closest(".dark-cursor-area")) {
      cursor.classList.add("is-light");
    } else {
      cursor.classList.remove("is-light");
    }

    const stage = document.querySelector("[data-parallax]");
    if (!stage) return;

    const x = (event.clientX / window.innerWidth - 0.5) * 2;
    const y = (event.clientY / window.innerHeight - 0.5) * 2;

    stage.querySelectorAll(".depth-1").forEach((item) => {
      item.style.transform = `translate3d(${x * 10}px, ${y * 7}px, 0) rotateY(${x * 8}deg)`;
    });

    stage.querySelectorAll(".depth-2").forEach((item) => {
      item.style.transform = `translate3d(${x * 18}px, ${y * 12}px, 0) rotateY(${x * 10}deg)`;
    });

    stage.querySelectorAll(".depth-3").forEach((item) => {
      item.style.transform = `translate3d(${x * 28}px, ${y * 16}px, 0) rotateY(${x * 12}deg)`;
    });

    stage.querySelectorAll(".depth-4").forEach((item) => {
      item.style.transform = `translate3d(${x * 36}px, ${y * 22}px, 0) rotateY(${x * 14}deg)`;
    });
  });

  window.addEventListener("mouseleave", () => {
    cursor.classList.remove("is-visible");
  });

  magneticItems.forEach((item) => {
    item.addEventListener("mouseenter", () => cursor.classList.add("is-hovering"));
    item.addEventListener("mouseleave", () => {
      cursor.classList.remove("is-hovering");
      item.style.transform = "";
    });

    item.addEventListener("mousemove", (event) => {
      const rect = item.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;

      item.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px)`;
    });
  });
} else if (cursor) {
  cursor.remove();
}

function updateActiveNav() {
  const scrollPosition = window.scrollY + window.innerHeight * 0.32;

  sections.forEach((section) => {
    const top = section.offsetTop;
    const bottom = top + section.offsetHeight;

    if (scrollPosition >= top && scrollPosition < bottom) {
      navLinks.forEach((link) => link.classList.remove("active"));

      const current = document.querySelector(`.nav-pill a:not(.nav-logo)[href="#${section.id}"]`);
      if (current) current.classList.add("active");
    }
  });
}

function parallaxOnScroll() {
  const scroll = window.scrollY;
  const hero = document.querySelector(".hero");
  const stage = document.querySelector(".orbital-stage");
  const heroContent = document.querySelector(".hero-content");

  if (!hero || !stage || !heroContent) return;

  const heroHeight = hero.offsetHeight;
  const progress = Math.min(scroll / heroHeight, 1);

  stage.style.translate = `-50% ${-10 + progress * 26}%`;
  heroContent.style.transform = `translateY(${progress * 80}px)`;
  heroContent.style.opacity = `${1 - progress * 1.2}`;
}

window.addEventListener("scroll", () => {
  if (!smoothScrollEnabled) {
    updateActiveNav();
    parallaxOnScroll();
  }
});

let currentScroll = window.scrollY;
let targetScroll = window.scrollY;
let smoothScrollEnabled = window.innerWidth > 768;
let isSmoothScrolling = false;

const smoothFactor = 0.085;
const wheelMultiplier = 1.05;

function getMaxScroll() {
  return document.documentElement.scrollHeight - window.innerHeight;
}

function smoothAnchorScrollTo(targetPosition) {
  const startPosition = window.scrollY;
  const finalPosition = Math.max(0, Math.min(targetPosition, getMaxScroll()));
  const distance = finalPosition - startPosition;
  const duration = 850;
  const startTime = performance.now();

  function easeOutCubic(progress) {
    return 1 - Math.pow(1 - progress, 3);
  }

  function animate(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOutCubic(progress);

    window.scrollTo(0, startPosition + distance * easedProgress);

    updateActiveNav();
    parallaxOnScroll();

    if (progress < 1) {
      requestAnimationFrame(animate);
    }
  }

  requestAnimationFrame(animate);
}

function startSmoothScroll() {
  if (isSmoothScrolling || !smoothScrollEnabled) return;

  isSmoothScrolling = true;

  function animateSmoothScroll() {
    currentScroll += (targetScroll - currentScroll) * smoothFactor;

    if (Math.abs(targetScroll - currentScroll) < 0.5) {
      currentScroll = targetScroll;
    }

    window.scrollTo(0, currentScroll);

    updateActiveNav();
    parallaxOnScroll();

    if (Math.abs(targetScroll - currentScroll) > 0.5) {
      requestAnimationFrame(animateSmoothScroll);
    } else {
      isSmoothScrolling = false;
    }
  }

  requestAnimationFrame(animateSmoothScroll);
}

window.addEventListener("wheel", (event) => {
  const openedModal = document.querySelector(".project-modal.is-open");

  if (openedModal) {
    const modalContent = openedModal.querySelector(".project-modal-content");

    if (modalContent && modalContent.contains(event.target)) {
      return;
    }

    event.preventDefault();
    return;
  }

  if (!smoothScrollEnabled) return;

  event.preventDefault();

  targetScroll += event.deltaY * wheelMultiplier;
  targetScroll = Math.max(0, Math.min(targetScroll, getMaxScroll()));

  startSmoothScroll();
}, { passive: false });

window.addEventListener("resize", () => {
  smoothScrollEnabled = window.innerWidth > 768;
  currentScroll = window.scrollY;
  targetScroll = window.scrollY;
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href");

    if (!href || href === "#") return;

    const target = document.querySelector(href);

    if (!target) return;

    event.preventDefault();

    const header = document.querySelector(".site-header");
    const headerHeight = header ? header.offsetHeight + 24 : 0;

    const targetPosition =
      target.getBoundingClientRect().top + window.scrollY - headerHeight;

    if (smoothScrollEnabled) {
  targetScroll = Math.max(0, Math.min(targetPosition, getMaxScroll()));
  startSmoothScroll();
} else {
  smoothAnchorScrollTo(targetPosition);
}
  });
});

updateActiveNav();
parallaxOnScroll();

const projectsData = {
  "bally-carnaval": {
    category: "KEYVISUAL",
    title: "Bally Carnaval",
    description: "Campanha fictícia desenvolvida para Bally, atual marca número 1 do mercado. O conceito foi fechar uma collab com a influenciadora Mari Menezes para atingir o público jovem na época do Carnaval. No projeto podemos ver as habilidades de geração de modelos com I.A a partir de prints, conceito de composição, diagramação, color grading e ambientação.",
    layout: "grid",
    images: [
      "images/bally-carnaval-1.png",
      "images/bally-carnaval-2.png",
      "images/bally-carnaval-3.png",
      "images/bally-carnaval-4.png",
      "images/bally-carnaval-5.png",
      "images/bally-carnaval-6.jpg",
      "images/bally-carnaval-7.png",
      "images/bally-carnaval-8.png",
      "images/bally-carnaval-9.png"
    ]
  },

  sifpay: {
    category: "Identidade visual",
    title: "Sifpay",
    description: "A identidade visual da Sifpay foi desenvolvida com o objetivo de transmitir tecnologia, segurança e simplicidade em um mercado onde confiança é essencial. A proposta estética parte de uma linguagem limpa, moderna e direta, utilizando formas suaves, composição minimalista e uma paleta visual que reforça a sensação de fluidez digital. O projeto busca posicionar a marca como uma solução financeira acessível, confiável e contemporânea, equilibrando profissionalismo com proximidade. Cada escolha visual foi pensada para facilitar a leitura, fortalecer o reconhecimento da marca e criar uma presença sólida em ambientes digitais.",
    layout: "grid",
    images: [
      "images/sifpay-1.png",
      "images/sifpay-2.png",
      "images/sifpay-3.png",
      "images/sifpay-4.png"
    ]
  },

  "fakhar-black": {
    category: "CAMPANHA DE LANÇAMENTO",
    title: "Fakhar Black",
    description: "Campanha visual desenvolvida para o lançamento do perfume Fakhar Black, com peças para carrossel, banner e material de PDV.",
    layout: "single",
    images: [
      "images/case-fakhar-black.png"
    ]
  },

  "controle-ps5": {
  category: "CGI",
  title: "Controle PS5",
  description: "Composição visual para produto gamer com iluminação dramática, atmosfera premium e foco total no objeto.",
  layout: "grid",
  media: [
    {
      type: "image",
      src: "images/controle-ps5-1.png"
    },
    {
      type: "image",
      src: "images/controle-ps5-2.png"
    },
    {
      type: "image",
      src: "images/controle-ps5-3.png"
    },
    {
      type: "video",
      src: "images/controle-ps5-video.mp4"
    }
  ]
}
};

const projectModal = document.querySelector("#project-modal");
const projectModalCategory = document.querySelector("#project-modal-category");
const projectModalTitle = document.querySelector("#project-modal-title");
const projectModalDescription = document.querySelector("#project-modal-description");
const projectModalGallery = document.querySelector("#project-modal-gallery");
const projectLinks = document.querySelectorAll("[data-project]");
const closeModalButtons = document.querySelectorAll("[data-close-modal]");

function openProjectModal(projectKey) {
  const project = projectsData[projectKey];

  if (!project || !projectModal) return;

  projectModalCategory.textContent = project.category;
  projectModalTitle.textContent = project.title;
  projectModalDescription.textContent = project.description;

  projectModalGallery.innerHTML = "";

projectModalGallery.classList.remove("is-single", "is-grid");

if (project.layout === "single") {
  projectModalGallery.classList.add("is-single");
} else {
  projectModalGallery.classList.add("is-grid");
}

const projectMedia = project.media || project.images.map((imageSrc) => ({
  type: "image",
  src: imageSrc
}));

projectMedia.forEach((item) => {
  if (item.type === "video") {
    const video = document.createElement("video");

    video.src = item.src;
    video.controls = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";

    projectModalGallery.appendChild(video);
    return;
  }

  const image = document.createElement("img");
  image.src = item.src;
  image.alt = `Imagem do projeto ${project.title}`;

  projectModalGallery.appendChild(image);
});

  projectModal.classList.add("is-open");
  projectModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeProjectModal() {
  if (!projectModal) return;

  projectModal.classList.remove("is-open");
  projectModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

projectLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();

    const projectKey = link.dataset.project;
    openProjectModal(projectKey);
  });
});

closeModalButtons.forEach((button) => {
  button.addEventListener("click", closeProjectModal);
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeProjectModal();
  }
});