(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  let currentLang = localStorage.getItem("lc_portfolio_lang") || "it";
  if (!data.ui[currentLang]) currentLang = "it";
  let currentFilter = "all";

  const categoryLabels = {
    community: { it: "Comunità & Grant", en: "Community & Grants" },
    digital: { it: "Civic Tech & Digital", en: "Civic Tech & Digital" },
    international: { it: "Internazionale", en: "International" }
  };

  const t = (val) => {
    if (val && typeof val === "object" && !Array.isArray(val)) {
      return val[currentLang] ?? val.it ?? "";
    }
    return val ?? "";
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function applyTranslations() {
    document.documentElement.lang = currentLang;
    const dict = data.ui[currentLang];
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (dict[key] !== undefined) {
        node.textContent = dict[key];
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === currentLang);
    });
  }

  function renderProjects() {
    const grid = document.getElementById("projectsGrid");
    grid.replaceChildren();

    const filtered = data.projects.filter(
      (p) => currentFilter === "all" || p.category === currentFilter
    );

    filtered.forEach((project) => {
      const card = el("article", "project-card");

      const top = el("div", "project-card-top");
      top.appendChild(el("span", "category-badge", t(categoryLabels[project.category])));
      top.appendChild(el("span", "project-period", t(project.period)));
      card.appendChild(top);

      card.appendChild(el("h3", "", t(project.title)));
      card.appendChild(el("div", "project-org", t(project.org)));
      card.appendChild(el("p", "project-summary", t(project.summary)));

      const tagsWrap = el("div", "project-tags");
      if (project.highlightTag) {
        tagsWrap.appendChild(el("span", "tag tag-highlight", t(project.highlightTag)));
      }
      (t(project.tags) || []).forEach((tag) => {
        tagsWrap.appendChild(el("span", "tag", tag));
      });
      card.appendChild(tagsWrap);

      const actionBtn = el("button", "card-action", `${data.ui[currentLang].readMore} →`);
      actionBtn.type = "button";
      actionBtn.addEventListener("click", () => openModal(project));
      card.appendChild(actionBtn);

      grid.appendChild(card);
    });
  }

  function renderTimeline(containerId, items) {
    const container = document.getElementById(containerId);
    container.replaceChildren();

    items.forEach((item) => {
      const block = el("div", "timeline-item");
      const head = el("div", "timeline-head");
      head.appendChild(el("span", "", t(item.title)));
      head.appendChild(el("span", "project-period", t(item.period)));
      block.appendChild(head);
      block.appendChild(el("div", "timeline-sub", t(item.place)));
      block.appendChild(el("p", "", t(item.desc)));
      container.appendChild(block);
    });
  }

  function renderSkills() {
    const container = document.getElementById("skillsList");
    container.replaceChildren();
    (data.skills[currentLang] || []).forEach((skill) => {
      container.appendChild(el("span", "tag", skill));
    });
  }

  const modal = document.getElementById("projectModal");

  function openModal(project) {
    const details = project.details[currentLang];
    document.getElementById("modalBadge").textContent = t(categoryLabels[project.category]);
    document.getElementById("modalTitle").textContent = t(project.title);
    document.getElementById("modalMeta").textContent = `${t(project.org)} · ${t(project.period)}`;
    document.getElementById("modalContextText").textContent = details.context;
    document.getElementById("modalRoleText").textContent = details.role;
    document.getElementById("modalResultText").textContent = details.result;

    const noteEl = document.getElementById("modalDraftNote");
    if (details.draftNote) {
      noteEl.textContent = details.draftNote;
      noteEl.hidden = false;
    } else {
      noteEl.hidden = true;
    }

    modal.hidden = false;
    history.replaceState(null, "", `#${project.id}`);
  }

  function closeModal() {
    modal.hidden = true;
    if (location.hash) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }

  function renderAll() {
    applyTranslations();
    renderProjects();
    renderTimeline("educationList", data.education);
    renderTimeline("otherExpList", data.otherExperiences);
    renderSkills();
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentLang = btn.dataset.lang;
      localStorage.setItem("lc_portfolio_lang", currentLang);
      renderAll();
    });
  });

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      document.querySelectorAll(".filter-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      renderProjects();
    });
  });

  document.getElementById("modalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  renderAll();

  if (location.hash) {
    const targetId = location.hash.slice(1);
    const match = data.projects.find((p) => p.id === targetId);
    if (match) openModal(match);
  }
})();
