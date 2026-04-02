(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  function esc(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function renderList(items, mapFn) {
    return items.map(mapFn).join("");
  }

  function setMeta(data) {
    const t = data.meta?.siteTitle || `${data.profile?.name || "Portfolio"}`;
    document.title = t;
  }

  function renderHero(profile) {
    const phone = profile.phone
      ? `<a href="tel:${String(profile.phone).replace(/\D/g, "")}">${esc(profile.phone)}</a>`
      : "";
    const mail = profile.email
      ? `<a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>`
      : "";
    const li = profile.linkedinUrl
      ? `<a href="${esc(profile.linkedinUrl)}" target="_blank" rel="noopener">LinkedIn</a>`
      : "";

    const metaParts = [esc(profile.location || ""), mail, phone, li].filter(Boolean);
    return `
      <div class="hero__inner">
        <p class="hero__eyebrow">${esc(profile.educationLine || "")}</p>
        <h1>${esc(profile.name || "")}</h1>
        <p class="hero__title">${esc(profile.title || "")}</p>
        <p class="hero__tagline">${esc(profile.tagline || "")}</p>
        <div class="hero__meta">${metaParts.join(" · ")}</div>
        <div class="hero__cta">
          ${profile.email ? `<a class="btn btn--primary" href="mailto:${esc(profile.email)}">Get in touch</a>` : ""}
          ${profile.linkedinUrl ? `<a class="btn btn--ghost" href="${esc(profile.linkedinUrl)}" target="_blank" rel="noopener">LinkedIn</a>` : ""}
        </div>
      </div>`;
  }

  function renderAbout(about) {
    return `<p class="about__body">${esc(about.body || "")}</p>`;
  }

  function renderExperienceCard(exp) {
    const bullets = renderList(exp.bullets || [], (b) => `<li>${esc(b)}</li>`);
    return `
      <article class="card" data-id="${esc(exp.id)}" data-kind="experience">
        <div class="card__header">
          <h3 class="card__company">${esc(exp.company || "")}</h3>
          <p class="card__role">${esc(exp.role || "")}</p>
          <p class="card__meta">${esc(exp.location || "")} · ${esc(exp.start || "")} – ${esc(exp.end || "")}</p>
        </div>
        <ul>${bullets}</ul>
      </article>`;
  }

  function renderWorkCard(w) {
    const bullets = renderList(w.bullets || [], (b) => `<li>${esc(b)}</li>`);
    const link =
      w.linkUrl && w.linkLabel
        ? `<a class="work-link" href="${esc(w.linkUrl)}" target="_blank" rel="noopener">${esc(w.linkLabel)} →</a>`
        : w.linkUrl
          ? `<a class="work-link" href="${esc(w.linkUrl)}" target="_blank" rel="noopener">View →</a>`
          : "";
    return `
      <article class="card work-card" data-id="${esc(w.id)}" data-kind="work">
        <div class="card__header">
          <h3 class="card__company">${esc(w.title || "")}</h3>
          <p class="work-card__subtitle">${esc(w.subtitle || "")}</p>
          <p class="card__meta">${esc(w.context || "")}</p>
        </div>
        <ul>${bullets}</ul>
        ${link}
      </article>`;
  }

  function renderLeadershipCard(l) {
    const bullets = renderList(l.bullets || [], (b) => `<li>${esc(b)}</li>`);
    return `
      <article class="card" data-id="${esc(l.id)}" data-kind="leadership">
        <div class="card__header">
          <h3 class="card__company">${esc(l.organization || "")}</h3>
          <p class="card__role">${esc(l.role || "")}</p>
          <p class="card__meta">${esc(l.location || "")} · ${esc(l.start || "")} – ${esc(l.end || "")}</p>
        </div>
        <ul>${bullets}</ul>
      </article>`;
  }

  function renderSkills(skills) {
    return renderList(skills || [], (s) => `<span class="skill-pill">${esc(s)}</span>`);
  }

  async function render(data) {
    setMeta(data);
    const profile = data.profile || {};
    $("#hero-content").innerHTML = renderHero(profile);
    $("#about-content").innerHTML = renderAbout(data.about || {});

    const exps = data.experiences || [];
    $("#experience-grid").innerHTML = exps.length
      ? renderList(exps, renderExperienceCard)
      : '<p class="about__body">No experiences yet. Use Edit mode to add your first card.</p>';

    const works = data.publishedWorks || [];
    $("#works-grid").innerHTML = works.length
      ? renderList(works, renderWorkCard)
      : '<p class="about__body">No published works yet.</p>';

    const leads = data.leadership || [];
    $("#leadership-grid").innerHTML = leads.length
      ? renderList(leads, renderLeadershipCard)
      : '<p class="about__body">No leadership entries yet.</p>';

    $("#skills-pills").innerHTML = renderSkills(data.skills);

    const year = new Date().getFullYear();
    $("#footer-copy").textContent = `© ${year} ${profile.name || ""}. All rights reserved.`;

    window.__portfolioData = data;
  }

  window.PortfolioApp = { render, esc };
})();
