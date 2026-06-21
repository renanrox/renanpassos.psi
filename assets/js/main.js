/*
 * Links de contato: altere apenas este bloco para atualizar os canais do site.
 * Deixe o WhatsApp vazio caso não queira exibir esse contato.
 */
const CONTACT_LINKS = {
  instagram: "",
  linkedin: "",
  email: "",
  github: "",
  youtube: "https://www.youtube.com/channel/UCiD3LzY9D6zJUohnKOoC_iw",
  whatsapp: "",
};

const root = document.documentElement;
const body = document.body;
const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navPanel = document.querySelector(".nav-panel");
const navLinks = [...document.querySelectorAll('.nav-panel a[href^="#"]')];
const themeToggle = document.querySelector(".theme-toggle");
const backToTop = document.querySelector(".back-to-top");
const contactFeedback = document.querySelector("#contact-feedback");

function openMenu() {
  navPanel.classList.add("open");
  menuToggle.setAttribute("aria-expanded", "true");
  menuToggle.setAttribute("aria-label", "Fechar menu");
  body.classList.add("menu-open");
}

function closeMenu() {
  navPanel.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menu");
  body.classList.remove("menu-open");
}

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  isOpen ? closeMenu() : openMenu();
});

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetSelector = link.getAttribute("href");
    const target = document.querySelector(targetSelector);
    if (!target) return;

    event.preventDefault();
    closeMenu();
    history.pushState(null, "", targetSelector);
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  });
});

window.addEventListener(
  "load",
  () => {
    if (!location.hash) return;
    const initialTarget = document.querySelector(location.hash);
    if (!initialTarget) return;
    window.requestAnimationFrame(() => initialTarget.scrollIntoView({ behavior: "auto", block: "start" }));
  },
  { once: true },
);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navPanel?.classList.contains("open")) {
    closeMenu();
    menuToggle.focus();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 860) closeMenu();
});

function getPreferredTheme() {
  const savedTheme = localStorage.getItem("renan-theme");
  if (savedTheme === "dark" || savedTheme === "light") return savedTheme;
  return "light";
}

function setTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem("renan-theme", theme);
  const darkModeEnabled = theme === "dark";
  themeToggle?.setAttribute(
    "aria-label",
    darkModeEnabled ? "Ativar modo claro" : "Ativar modo escuro",
  );
  themeToggle?.setAttribute(
    "title",
    darkModeEnabled ? "Ativar modo claro" : "Ativar modo escuro",
  );
}

setTheme(getPreferredTheme());

themeToggle?.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

function updateScrollUI() {
  const hasScrolled = window.scrollY > 16;
  header?.classList.toggle("scrolled", hasScrolled);
  backToTop?.classList.toggle("visible", window.scrollY > 650);
}

updateScrollUI();
window.addEventListener("scroll", updateScrollUI, { passive: true });

backToTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const observedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("active", isCurrent);
          if (isCurrent) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-35% 0px -55%", threshold: 0 },
  );

  observedSections.forEach((section) => sectionObserver.observe(section));
}

document.querySelectorAll("[data-contact]").forEach((link) => {
  const contactName = link.dataset.contact;
  const contactUrl = CONTACT_LINKS[contactName]?.trim();

  if (contactUrl) {
    link.href = contactUrl;
    link.removeAttribute("aria-disabled");
    if (!contactUrl.startsWith("mailto:") && !contactUrl.startsWith("tel:")) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    if (link.hasAttribute("data-optional")) link.hidden = false;
    return;
  }

  link.setAttribute("aria-disabled", "true");
  link.setAttribute("title", `Configure o link de ${contactName} em assets/js/main.js`);
  link.addEventListener("click", (event) => {
    event.preventDefault();
    contactFeedback.textContent = `O link de ${contactName} ainda precisa ser configurado em assets/js/main.js.`;
    window.setTimeout(() => {
      contactFeedback.textContent = "";
    }, 4500);
  });
});

const yearElement = document.querySelector("#current-year");
if (yearElement) yearElement.textContent = new Date().getFullYear();
