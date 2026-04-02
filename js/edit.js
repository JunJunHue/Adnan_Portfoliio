(function () {
  const SESSION_KEY = "portfolio_edit_ok_v1";
  /** SHA-256 hex of password — change password by replacing hash in this file. */
  const PASSWORD_HASH_HEX =
    "1ad80df02f8ae9fe765b78a4e8d1f45ea60ddaeed76d4b45f96544cbebd66833";

  async function sha256Hex(str) {
    const buf = new TextEncoder().encode(str);
    const hash = await crypto.subtle.digest("SHA-256", buf);
    return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function isEditSession() {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  }

  function setEditSession(on) {
    if (on) sessionStorage.setItem(SESSION_KEY, "1");
    else sessionStorage.removeItem(SESSION_KEY);
  }

  function newId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("is-open");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("is-open");
  }

  function bulletsFromTextarea(text) {
    return text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
  }

  function bulletsToTextarea(arr) {
    return (arr || []).join("\n");
  }

  function skillsFromText(text) {
    return text
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function skillsToText(arr) {
    return (arr || []).join(", ");
  }

  function getData() {
    return window.__portfolioData;
  }

  function persistAndRender() {
    const d = getData();
    PortfolioStorage.saveData(d);
    PortfolioApp.render(d);
    attachCardListeners();
  }

  function attachCardListeners() {
    if (!isEditSession()) return;
    document.querySelectorAll("[data-kind]").forEach((card) => {
      card.style.cursor = "pointer";
      card.title = "Click to edit this card";
      card.onclick = (e) => {
        if (e.target.closest("a")) return;
        const id = card.getAttribute("data-id");
        const kind = card.getAttribute("data-kind");
        openEditorForCard(kind, id);
      };
    });
  }

  function openEditorForCard(kind, id) {
    const d = getData();
    if (kind === "experience") {
      const exp = (d.experiences || []).find((x) => x.id === id);
      if (exp) openExperienceModal(exp);
    } else if (kind === "work") {
      const w = (d.publishedWorks || []).find((x) => x.id === id);
      if (w) openWorkModal(w);
    } else if (kind === "leadership") {
      const l = (d.leadership || []).find((x) => x.id === id);
      if (l) openLeadershipModal(l);
    }
  }

  function wireLogin() {
    const form = document.getElementById("login-form");
    const err = document.getElementById("login-error");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      err.textContent = "";
      const pw = document.getElementById("login-password").value;
      const hex = await sha256Hex(pw);
      if (hex !== PASSWORD_HASH_HEX) {
        err.textContent = "That password is not correct.";
        return;
      }
      setEditSession(true);
      closeModal("modal-login");
      document.body.classList.add("edit-mode");
      document.getElementById("login-password").value = "";
      attachCardListeners();
    });
  }

  function wireLogout() {
    document.getElementById("btn-exit-edit").addEventListener("click", () => {
      setEditSession(false);
      document.body.classList.remove("edit-mode");
      PortfolioApp.render(getData());
    });
  }

  function wireAbout() {
    document.getElementById("btn-edit-about").addEventListener("click", () => {
      const d = getData();
      document.getElementById("about-body-input").value = d.about?.body || "";
      openModal("modal-about");
    });
    document.getElementById("save-about").addEventListener("click", () => {
      const d = getData();
      d.about = d.about || {};
      d.about.headline = d.about.headline || "About";
      d.about.body = document.getElementById("about-body-input").value.trim();
      persistAndRender();
      closeModal("modal-about");
    });
  }

  function wireProfile() {
    document.getElementById("btn-edit-profile").addEventListener("click", () => {
      const p = getData().profile || {};
      document.getElementById("pf-name").value = p.name || "";
      document.getElementById("pf-title").value = p.title || "";
      document.getElementById("pf-tagline").value = p.tagline || "";
      document.getElementById("pf-email").value = p.email || "";
      document.getElementById("pf-phone").value = p.phone || "";
      document.getElementById("pf-linkedin").value = p.linkedinUrl || "";
      document.getElementById("pf-location").value = p.location || "";
      document.getElementById("pf-edu").value = p.educationLine || "";
      openModal("modal-profile");
    });
    document.getElementById("save-profile").addEventListener("click", () => {
      const d = getData();
      d.profile = d.profile || {};
      const p = d.profile;
      p.name = document.getElementById("pf-name").value.trim();
      p.title = document.getElementById("pf-title").value.trim();
      p.tagline = document.getElementById("pf-tagline").value.trim();
      p.email = document.getElementById("pf-email").value.trim();
      p.phone = document.getElementById("pf-phone").value.trim();
      p.linkedinUrl = document.getElementById("pf-linkedin").value.trim();
      p.location = document.getElementById("pf-location").value.trim();
      p.educationLine = document.getElementById("pf-edu").value.trim();
      persistAndRender();
      closeModal("modal-profile");
    });
  }

  function openExperienceModal(exp) {
    document.getElementById("exp-id").value = exp.id || "";
    document.getElementById("exp-company").value = exp.company || "";
    document.getElementById("exp-role").value = exp.role || "";
    document.getElementById("exp-location").value = exp.location || "";
    document.getElementById("exp-start").value = exp.start || "";
    document.getElementById("exp-end").value = exp.end || "";
    document.getElementById("exp-bullets").value = bulletsToTextarea(exp.bullets);
    openModal("modal-experience");
  }

  function wireExperience() {
    document.getElementById("btn-add-experience").addEventListener("click", () => {
      openExperienceModal({
        id: newId("exp"),
        company: "",
        role: "",
        location: "",
        start: "",
        end: "",
        bullets: [],
      });
    });
    document.getElementById("save-experience").addEventListener("click", () => {
      const d = getData();
      d.experiences = d.experiences || [];
      let id = document.getElementById("exp-id").value.trim();
      const payload = {
        id: id || newId("exp"),
        company: document.getElementById("exp-company").value.trim(),
        role: document.getElementById("exp-role").value.trim(),
        location: document.getElementById("exp-location").value.trim(),
        start: document.getElementById("exp-start").value.trim(),
        end: document.getElementById("exp-end").value.trim(),
        bullets: bulletsFromTextarea(document.getElementById("exp-bullets").value),
      };
      const idx = d.experiences.findIndex((x) => x.id === payload.id);
      if (idx >= 0) d.experiences[idx] = payload;
      else d.experiences.push(payload);
      persistAndRender();
      closeModal("modal-experience");
    });
    document.getElementById("delete-experience").addEventListener("click", () => {
      const id = document.getElementById("exp-id").value.trim();
      if (!id) return;
      if (!confirm("Remove this experience card?")) return;
      const d = getData();
      d.experiences = (d.experiences || []).filter((x) => x.id !== id);
      persistAndRender();
      closeModal("modal-experience");
    });
  }

  function openWorkModal(w) {
    document.getElementById("work-id").value = w.id || "";
    document.getElementById("work-title").value = w.title || "";
    document.getElementById("work-subtitle").value = w.subtitle || "";
    document.getElementById("work-context").value = w.context || "";
    document.getElementById("work-link-url").value = w.linkUrl || "";
    document.getElementById("work-link-label").value = w.linkLabel || "";
    document.getElementById("work-bullets").value = bulletsToTextarea(w.bullets);
    openModal("modal-work");
  }

  function wireWork() {
    document.getElementById("btn-add-work").addEventListener("click", () => {
      openWorkModal({
        id: newId("work"),
        title: "",
        subtitle: "",
        context: "",
        linkUrl: "",
        linkLabel: "",
        bullets: [],
      });
    });
    document.getElementById("save-work").addEventListener("click", () => {
      const d = getData();
      d.publishedWorks = d.publishedWorks || [];
      let id = document.getElementById("work-id").value.trim();
      const payload = {
        id: id || newId("work"),
        title: document.getElementById("work-title").value.trim(),
        subtitle: document.getElementById("work-subtitle").value.trim(),
        context: document.getElementById("work-context").value.trim(),
        linkUrl: document.getElementById("work-link-url").value.trim(),
        linkLabel: document.getElementById("work-link-label").value.trim(),
        bullets: bulletsFromTextarea(document.getElementById("work-bullets").value),
      };
      const idx = d.publishedWorks.findIndex((x) => x.id === payload.id);
      if (idx >= 0) d.publishedWorks[idx] = payload;
      else d.publishedWorks.push(payload);
      persistAndRender();
      closeModal("modal-work");
    });
    document.getElementById("delete-work").addEventListener("click", () => {
      const id = document.getElementById("work-id").value.trim();
      if (!id) return;
      if (!confirm("Remove this published work?")) return;
      const d = getData();
      d.publishedWorks = (d.publishedWorks || []).filter((x) => x.id !== id);
      persistAndRender();
      closeModal("modal-work");
    });
  }

  function openLeadershipModal(l) {
    document.getElementById("lead-id").value = l.id || "";
    document.getElementById("lead-org").value = l.organization || "";
    document.getElementById("lead-role").value = l.role || "";
    document.getElementById("lead-location").value = l.location || "";
    document.getElementById("lead-start").value = l.start || "";
    document.getElementById("lead-end").value = l.end || "";
    document.getElementById("lead-bullets").value = bulletsToTextarea(l.bullets);
    openModal("modal-leadership");
  }

  function wireLeadership() {
    document.getElementById("btn-add-leadership").addEventListener("click", () => {
      openLeadershipModal({
        id: newId("lead"),
        organization: "",
        role: "",
        location: "",
        start: "",
        end: "",
        bullets: [],
      });
    });
    document.getElementById("save-leadership").addEventListener("click", () => {
      const d = getData();
      d.leadership = d.leadership || [];
      let id = document.getElementById("lead-id").value.trim();
      const payload = {
        id: id || newId("lead"),
        organization: document.getElementById("lead-org").value.trim(),
        role: document.getElementById("lead-role").value.trim(),
        location: document.getElementById("lead-location").value.trim(),
        start: document.getElementById("lead-start").value.trim(),
        end: document.getElementById("lead-end").value.trim(),
        bullets: bulletsFromTextarea(document.getElementById("lead-bullets").value),
      };
      const idx = d.leadership.findIndex((x) => x.id === payload.id);
      if (idx >= 0) d.leadership[idx] = payload;
      else d.leadership.push(payload);
      persistAndRender();
      closeModal("modal-leadership");
    });
    document.getElementById("delete-leadership").addEventListener("click", () => {
      const id = document.getElementById("lead-id").value.trim();
      if (!id) return;
      if (!confirm("Remove this leadership entry?")) return;
      const d = getData();
      d.leadership = (d.leadership || []).filter((x) => x.id !== id);
      persistAndRender();
      closeModal("modal-leadership");
    });
  }

  function wireSkills() {
    document.getElementById("btn-edit-skills").addEventListener("click", () => {
      document.getElementById("skills-input").value = skillsToText(getData().skills);
      openModal("modal-skills");
    });
    document.getElementById("save-skills").addEventListener("click", () => {
      const d = getData();
      d.skills = skillsFromText(document.getElementById("skills-input").value);
      persistAndRender();
      closeModal("modal-skills");
    });
  }

  function wireExportImport() {
    document.getElementById("btn-export").addEventListener("click", () => {
      const d = getData();
      const blob = PortfolioStorage.exportBlob(d);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "portfolio-backup.json";
      a.click();
      URL.revokeObjectURL(a.href);
    });
    document.getElementById("btn-import").addEventListener("click", () => {
      document.getElementById("import-file").click();
    });
    document.getElementById("import-file").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          PortfolioStorage.saveData(parsed);
          PortfolioApp.render(parsed);
          attachCardListeners();
          closeModal("modal-login");
        } catch {
          alert("That file is not valid JSON.");
        }
        e.target.value = "";
      };
      reader.readAsText(file);
    });
    document.getElementById("btn-reset-local").addEventListener("click", async () => {
      if (!confirm("Discard saved changes in this browser and reload defaults from portfolio.json?")) return;
      const fresh = PortfolioStorage.resetToBaseline();
      await PortfolioApp.render(fresh);
      attachCardListeners();
    });
  }

  function wireOwnerTrigger() {
    document.getElementById("owner-trigger").addEventListener("click", () => {
      if (isEditSession()) {
        document.body.classList.add("edit-mode");
        attachCardListeners();
      } else openModal("modal-login");
    });
  }

  function wireModalClose() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeModal(btn.getAttribute("data-close-modal"));
      });
    });
  }

  async function initAfterRender() {
    wireLogin();
    wireLogout();
    wireAbout();
    wireProfile();
    wireExperience();
    wireWork();
    wireLeadership();
    wireSkills();
    wireExportImport();
    wireOwnerTrigger();
    wireModalClose();

    if (isEditSession()) {
      document.body.classList.add("edit-mode");
      attachCardListeners();
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    try {
      await PortfolioStorage.loadBaseline();
      const data = await PortfolioStorage.getData();
      PortfolioApp.render(data);
      initAfterRender();
    } catch (e) {
      console.error(e);
      document.body.innerHTML =
        '<p style="padding:2rem;color:#fff;font-family:sans-serif">Could not load portfolio data. Serve this site over HTTP (not file://) or open via a local server.</p>';
    }
  });
})();
