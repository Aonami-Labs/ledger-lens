// main.js — renders the whole one-pager from the content object.
// Generic on purpose: swap content.js and this produces a different product page.
import { ORG, content as c } from "./content.js";

const HOMEPAGE = "https://labs.aonamitech.com";
const ORG_URL = `https://github.com/${ORG}`;
const githubUrl = c.githubUrl || `https://github.com/${ORG}/${c.slug}`;

// ---- Inline SVG icons -----------------------------------------------------
const svg = (paths, extra = "") =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${paths}</svg>`;
const ICON = {
  mark: svg(
    `<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H18a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M4 7h16M8 11h8M8 15h5"/>`
  ),
  arrow: svg(`<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>`),
  check: svg(`<path d="M20 6 9 17l-5-5"/>`),
  chevron: svg(`<path d="M6 9l6 6 6-6"/>`),
  star: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 18.6 6.1 21.3l1.2-6.6L2.5 9.5l6.6-.9z"/></svg>`,
  github: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 1.5A10.5 10.5 0 0 0 1.5 12a10.5 10.5 0 0 0 7.18 9.96c.53.1.72-.23.72-.5v-1.8c-2.92.64-3.54-1.25-3.54-1.25-.48-1.21-1.17-1.54-1.17-1.54-.95-.65.08-.64.08-.64 1.06.08 1.61 1.09 1.61 1.09.94 1.6 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.33-.27-4.78-1.17-4.78-5.18 0-1.15.41-2.08 1.08-2.81-.11-.27-.47-1.34.1-2.79 0 0 .88-.28 2.88 1.07a10 10 0 0 1 5.24 0c2-1.35 2.88-1.07 2.88-1.07.57 1.45.21 2.52.1 2.79.67.73 1.08 1.66 1.08 2.81 0 4.02-2.46 4.9-4.8 5.16.38.33.71.97.71 1.96v2.9c0 .28.19.61.73.5A10.5 10.5 0 0 0 22.5 12 10.5 10.5 0 0 0 12 1.5z"/></svg>`,
  external: svg(`<path d="M7 17 17 7M9 7h8v8"/>`),
};

// ---- Helpers --------------------------------------------------------------
const esc = (s) =>
  String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));

function statusPill() {
  const map = {
    live: { cls: "status-live", label: "Live", node: '<span class="status-dot"></span>' },
    "in-progress": { cls: "status-in-progress", label: "In progress", node: '<span class="status-dot"></span>' },
    featured: { cls: "status-featured", label: "Featured release", node: `<span class="star">${ICON.star}</span>` },
  };
  const s = map[c.status] || map.live;
  return `<span class="status-pill ${s.cls}">${s.node}${esc(s.label)}</span>`;
}

// The two core buttons. `light` swaps GitHub/disabled styling for light bands.
function buttonRow({ heroStyle = false } = {}) {
  const access = c.primaryCta || {};
  const accessBtn = access.url
    ? `<a class="btn btn-access" href="${esc(access.url)}" target="_blank" rel="noopener">${esc(access.label || "Access")} ${ICON.arrow}</a>`
    : `<span class="btn btn-access" aria-disabled="true" role="button" tabindex="-1">Coming soon</span>`;
  const ghLabel = heroStyle
    ? `<span class="star">${ICON.star}</span> Star on GitHub`
    : `${ICON.github} GitHub`;
  const ghBtn = `<a class="btn btn-github" href="${esc(githubUrl)}" target="_blank" rel="noopener">${ghLabel}</a>`;
  return `<div class="btn-row">${accessBtn}${ghBtn}</div>`;
}

function heroBackground() {
  if (c.image) {
    return `<img class="hero-bg" src="${esc(c.image)}" alt="" loading="lazy" />`;
  }
  const initial = (c.name || "?").trim().charAt(0).toUpperCase();
  return `<div class="hero-fallback"><span class="ghost" aria-hidden="true">${esc(initial)}</span></div>`;
}

// ---- Sections -------------------------------------------------------------
function topbar() {
  return `
  <header class="topbar">
    <div class="container">
      <a class="brand-lockup" href="${HOMEPAGE}">
        <span class="mark">${ICON.mark}</span>
        <span>Aonami Labs<span class="by">Product</span></span>
      </a>
      <nav class="topnav" aria-label="Primary">
        <a href="${HOMEPAGE}">${ICON.arrow} <span class="hide-sm">All products</span></a>
        <a href="${esc(githubUrl)}" target="_blank" rel="noopener">${ICON.github} GitHub</a>
      </nav>
    </div>
  </header>`;
}

function hero() {
  return `
  <div class="hero-wrap">
    <div class="container">
      <section class="hero" aria-label="${esc(c.name)} introduction">
        ${heroBackground()}
        <div class="hero-scrim"></div>
        <div class="hero-inner">
          ${statusPill()}
          <div class="hero-tags">${(c.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
          <h1>${esc(c.hero.tagline)}</h1>
          <span class="repo-path">${ICON.github} ${esc(c.repo)}</span>
          <p class="subhead">${esc(c.hero.subhead)}</p>
          ${buttonRow({ heroStyle: true })}
        </div>
      </section>
    </div>
  </div>`;
}

function problem() {
  return `
  <section class="problem">
    <div class="container">
      <div class="eyebrow">Why</div>
      <p class="section-lead">${esc(c.problem)}</p>
    </div>
  </section>`;
}

function how() {
  return `
  <section class="how">
    <div class="container">
      <div class="eyebrow">How it works</div>
      <div class="steps">
        ${c.how
          .map(
            (s) => `
          <article class="step-card">
            <span class="num">${esc(s.step)}</span>
            <h3>${esc(s.title)}</h3>
            <p>${esc(s.text)}</p>
          </article>`
          )
          .join("")}
      </div>
    </div>
  </section>`;
}

function features() {
  return `
  <section class="features">
    <div class="container">
      <div class="eyebrow">Features</div>
      <div class="feature-grid">
        ${c.features
          .map(
            (f) => `
          <article class="feature">
            <span class="check">${ICON.check}</span>
            <h3>${esc(f.title)}</h3>
            <p>${esc(f.text)}</p>
          </article>`
          )
          .join("")}
      </div>
    </div>
  </section>`;
}

function audience() {
  return `
  <section class="audience">
    <div class="container">
      <span class="bar" aria-hidden="true"></span>
      <p>${esc(c.audience)}</p>
    </div>
  </section>`;
}

function trust() {
  return `
  <section class="trust">
    <div class="container">
      <div class="eyebrow">Open &amp; honest</div>
      <div class="trust-grid">
        ${c.trust
          .map((t) => `<div class="trust-row">${ICON.check}<span>${esc(t)}</span></div>`)
          .join("")}
      </div>
    </div>
  </section>`;
}

function ctaBand() {
  return `
  <section class="cta-band on-light">
    <div class="container">
      <h2>Get clean books out.</h2>
      <p>Rules do the obvious work. You review the rest.</p>
      ${buttonRow()}
    </div>
  </section>`;
}

function faq() {
  return `
  <section class="faq">
    <div class="container">
      <div class="eyebrow">FAQ</div>
      <div class="faq-list">
        ${c.faqs
          .map(
            (f, i) => `
          <div class="faq-item ${i === 0 ? "open" : ""}">
            <button class="faq-q" aria-expanded="${i === 0}" aria-controls="faq-a-${i}" id="faq-q-${i}">
              <span>${esc(f.q)}</span>
              <span class="chev" aria-hidden="true">${ICON.chevron}</span>
            </button>
            <div class="faq-a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}">
              <p>${esc(f.a)}</p>
            </div>
          </div>`
          )
          .join("")}
      </div>
    </div>
  </section>`;
}

function footer() {
  const year = new Date().getFullYear();
  return `
  <footer>
    <div class="container">
      <div class="foot-brand">
        <a class="brand-lockup" href="${HOMEPAGE}"><span class="mark">${ICON.mark}</span><span>Aonami Labs</span></a>
        <p>Utility-first, trust-first tools for people who move things — physical or digital. ${esc(c.name)} is one of them.</p>
      </div>
      <nav class="foot-links" aria-label="Footer">
        <a href="${HOMEPAGE}">Aonami Labs</a>
        <a href="${ORG_URL}" target="_blank" rel="noopener">GitHub org</a>
        <a href="https://aonamitech.com" target="_blank" rel="noopener">aonamitech.com</a>
        <a href="${esc(githubUrl)}/blob/main/LICENSE" target="_blank" rel="noopener">MIT license</a>
      </nav>
    </div>
    <div class="container"><div class="foot-bottom">© ${year} Aonami Labs · MIT · Review before filing — not accounting advice.</div></div>
  </footer>`;
}

// ---- Mount + interactions -------------------------------------------------
document.getElementById("app").innerHTML = [
  topbar(),
  `<main id="main">`,
  hero(),
  problem(),
  how(),
  features(),
  audience(),
  trust(),
  ctaBand(),
  faq(),
  `</main>`,
  footer(),
].join("");

document.title = `${c.name} — ${c.tags?.[0] || "Aonami Labs"} · Aonami Labs`;

// FAQ accordion — click + keyboard (button is natively operable).
document.querySelectorAll(".faq-q").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.closest(".faq-item");
    const open = item.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
  });
});
