(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  let currentLang = localStorage.getItem("lc_portfolio_lang") || "it";
  if (!data.ui[currentLang]) currentLang = "it";
  let currentFilter = "all";

  const categoryLabels = {
    community: { it: "Comunità & Rigenerazione", en: "Community & Regeneration" },
    digital: { it: "Civic Tech", en: "Civic Tech" },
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

  function createCoverSvg(theme) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 800 450");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.setAttribute("aria-hidden", "true");

    const themes = {
      map: {
        bg1: "#162d4c",
        bg2: "#2c5f8a",
        accent: "#7ec8e3",
        markup:
          '<path d="M0 320 Q200 260 410 310 T800 250 L800 450 L0 450 Z" fill="rgba(255,255,255,0.06)"/>' +
          '<path d="M90 140 L260 220 L460 150 L680 240" stroke="rgba(126,200,227,0.45)" stroke-width="3" stroke-dasharray="8 8" fill="none"/>' +
          '<circle cx="260" cy="220" r="14" fill="#7ec8e3"/><circle cx="260" cy="220" r="28" stroke="#7ec8e3" stroke-opacity="0.4" stroke-width="2" fill="none"/>' +
          '<circle cx="460" cy="150" r="12" fill="#f3c677"/><circle cx="460" cy="150" r="26" stroke="#f3c677" stroke-opacity="0.4" stroke-width="2" fill="none"/>' +
          '<circle cx="680" cy="240" r="10" fill="#7ec8e3"/>'
      },
      community: {
        bg1: "#1e375a",
        bg2: "#3b6b8c",
        accent: "#e5b567",
        markup:
          '<circle cx="640" cy="120" r="140" fill="rgba(229,181,103,0.13)"/>' +
          '<circle cx="290" cy="230" r="64" stroke="rgba(255,255,255,0.28)" stroke-width="3" fill="rgba(255,255,255,0.06)"/>' +
          '<circle cx="400" cy="230" r="64" stroke="rgba(229,181,103,0.7)" stroke-width="3" fill="rgba(229,181,103,0.12)"/>' +
          '<circle cx="510" cy="230" r="64" stroke="rgba(255,255,255,0.28)" stroke-width="3" fill="rgba(255,255,255,0.06)"/>'
      },
      architecture: {
        bg1: "#19304f",
        bg2: "#355c7d",
        accent: "#d4a359",
        markup:
          '<g stroke="rgba(255,255,255,0.16)" stroke-width="2" fill="none">' +
          '<rect x="140" y="95" width="520" height="260" rx="8"/>' +
          '<line x1="340" y1="95" x2="340" y2="355"/>' +
          '<line x1="510" y1="95" x2="510" y2="355"/>' +
          '<rect x="175" y="135" width="130" height="80" stroke="#d4a359" stroke-opacity="0.75"/>' +
          '<rect x="375" y="210" width="100" height="105" stroke="#7ec8e3" stroke-opacity="0.6"/>' +
          '</g>'
      },
      mountains: {
        bg1: "#183252",
        bg2: "#2f6488",
        accent: "#f0c27b",
        markup:
          '<circle cx="630" cy="115" r="42" fill="rgba(240,194,123,0.32)"/>' +
          '<path d="M0 360 L190 190 L330 300 L500 140 L670 290 L800 200 L800 450 L0 450 Z" fill="rgba(255,255,255,0.10)"/>' +
          '<path d="M0 410 L240 250 L430 355 L610 225 L800 340 L800 450 L0 450 Z" fill="rgba(255,255,255,0.08)"/>'
      }
    };

    const cfg = themes[theme] || themes.community;
    svg.innerHTML =
      `<defs><linearGradient id="g-${theme}" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="${cfg.bg1}"/><stop offset="100%" stop-color="${cfg.bg2}"/>` +
      `</linearGradient></defs>` +
      `<rect width="800" height="450" fill="url(#g-${theme})"/>` +
      cfg.markup;

    return svg;
  }

  function renderCoverInto(container, project, keepChildren) {
    if (!keepChildren) {
      container.replaceChildren();
    } else {
      Array.from(container.children).forEach((child) => {
        if (!child.classList.contains("modal-close")) {
          child.remove();
        }
      });
    }

    if (project.coverImage) {
      const img = document.createElement("img");
      img.src = project.coverImage;
      img.alt = t(project.title);
      img.loading = "lazy";
      img.addEventListener("error", () => {
        img.replaceWith(createCoverSvg(project.coverTheme));
      });
      container.appendChild(img);
    } else {
      container.appendChild(createCoverSvg(project.coverTheme));
    }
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

      const cover = el("div", "project-cover");
      renderCoverInto(cover, project, false);
      cover.appendChild(el("span", "cover-badge-overlay", t(categoryLabels[project.category])));
      card.appendChild(cover);

      const body = el("div", "project-body");

      const metaRow = el("div", "project-meta-row");
      metaRow.appendChild(el("span", "project-org", t(project.location)));
      metaRow.appendChild(el("span", "project-period", t(project.period)));
      body.appendChild(metaRow);

      body.appendChild(el("h3", "", t(project.title)));
      body.appendChild(el("p", "project-summary", t(project.summary)));

      const tagsWrap = el("div", "project-tags");
      if (project.highlightTag) {
        tagsWrap.appendChild(el("span", "tag tag-highlight", t(project.highlightTag)));
      }
      (t(project.tags) || []).forEach((tag) => {
        tagsWrap.appendChild(el("span", "tag", tag));
      });
      body.appendChild(tagsWrap);

      const actionsRow = el("div", "card-actions-row");
      const actionBtn = el("button", "card-action", `${data.ui[currentLang].readMore} →`);
      actionBtn.type = "button";
      actionBtn.addEventListener("click", () => openModal(project));
      actionsRow.appendChild(actionBtn);

      if (Array.isArray(project.links) && project.links.length > 0) {
        const primaryLink = project.links.find((l) => l.primary) || project.links[0];
        const ext = el("a", "card-external-link", `${t(primaryLink.label)} ↗`);
        ext.href = primaryLink.url;
        ext.target = "_blank";
        ext.rel = "noopener noreferrer";
        actionsRow.appendChild(ext);
      }

      body.appendChild(actionsRow);

      card.appendChild(body);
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

  function renderStatsInto(container, stats) {
    container.replaceChildren();
    const dict = data.ui[currentLang];

    // 1. KPI Cards
    const kpiGrid = el("div", "stats-kpis");
    stats.kpis.forEach((kpi) => {
      const card = el("div", "kpi-card");
      card.appendChild(el("div", "kpi-value", kpi.value));
      card.appendChild(el("div", "kpi-label", t(kpi.label)));
      card.appendChild(el("div", "kpi-sub", t(kpi.sub)));
      kpiGrid.appendChild(card);
    });
    container.appendChild(kpiGrid);

    // 2. Attendance Bar Chart (SVG)
    const chartPanel = el("div", "chart-panel");
    const head = el("div", "chart-head");
    head.appendChild(el("div", "chart-title", dict.modalChartAttendance));

    const legend = el("div", "chart-legend");
    const l1 = document.createElement("span");
    const d1 = el("span", "legend-dot");
    d1.style.background = "#1e375a";
    l1.append(d1, currentLang === "it" ? "Ospiti" : "Guests");
    const l2 = document.createElement("span");
    const d2 = el("span", "legend-dot");
    d2.style.background = "#78a6cc";
    l2.append(d2, currentLang === "it" ? "Staff / Altri" : "Staff / Others");
    const l3 = document.createElement("span");
    const d3 = el("span", "legend-dot");
    d3.style.background = "#b88428";
    l3.append(d3, currentLang === "it" ? "Media (45,7)" : "Avg (45.7)");
    legend.append(l1, l2, l3);
    head.appendChild(legend);
    chartPanel.appendChild(head);

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    const W = 680;
    const H = 200;
    const padL = 30;
    const padR = 10;
    const padT = 14;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxVal = 75;

    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("class", "chart-svg");

    // Y gridlines
    [0, 25, 50, 75].forEach((val) => {
      const y = padT + plotH - (val / maxVal) * plotH;
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", padL);
      line.setAttribute("x2", W - padR);
      line.setAttribute("y1", y);
      line.setAttribute("y2", y);
      line.setAttribute("stroke", "#dce3ec");
      line.setAttribute("stroke-width", "1");
      svg.appendChild(line);

      const txt = document.createElementNS(ns, "text");
      txt.setAttribute("x", padL - 6);
      txt.setAttribute("y", y + 3);
      txt.setAttribute("text-anchor", "end");
      txt.setAttribute("font-size", "10");
      txt.setAttribute("fill", "#64748b");
      txt.textContent = String(val);
      svg.appendChild(txt);
    });

    // Average line
    const avgY = padT + plotH - (stats.avgAttendance / maxVal) * plotH;
    const avgLine = document.createElementNS(ns, "line");
    avgLine.setAttribute("x1", padL);
    avgLine.setAttribute("x2", W - padR);
    avgLine.setAttribute("y1", avgY);
    avgLine.setAttribute("y2", avgY);
    avgLine.setAttribute("stroke", "#b88428");
    avgLine.setAttribute("stroke-width", "1.5");
    avgLine.setAttribute("stroke-dasharray", "5 4");
    svg.appendChild(avgLine);

    const tooltip = el("div", "chart-tooltip", dict.modalChartAttendanceHint);
    const step = plotW / stats.events.length;
    const barW = Math.max(12, step - 8);

    stats.events.forEach((ev, idx) => {
      const x = padL + idx * step + (step - barW) / 2;
      const totalH = (ev.actual / maxVal) * plotH;
      const guestsClamped = Math.min(ev.guests, ev.actual);
      const guestH = (guestsClamped / maxVal) * plotH;
      const topY = padT + plotH - totalH;
      const guestY = padT + plotH - guestH;

      const g = document.createElementNS(ns, "g");
      g.setAttribute("class", "chart-bar-group");

      const rectTotal = document.createElementNS(ns, "rect");
      rectTotal.setAttribute("x", x);
      rectTotal.setAttribute("y", topY);
      rectTotal.setAttribute("width", barW);
      rectTotal.setAttribute("height", totalH);
      rectTotal.setAttribute("rx", "3");
      rectTotal.setAttribute("fill", "#78a6cc");
      g.appendChild(rectTotal);

      const rectGuests = document.createElementNS(ns, "rect");
      rectGuests.setAttribute("x", x);
      rectGuests.setAttribute("y", guestY);
      rectGuests.setAttribute("width", barW);
      rectGuests.setAttribute("height", guestH);
      rectGuests.setAttribute("rx", "2");
      rectGuests.setAttribute("fill", "#1e375a");
      g.appendChild(rectGuests);

      if (idx % 2 === 0 || idx === stats.events.length - 1) {
        const lbl = document.createElementNS(ns, "text");
        lbl.setAttribute("x", x + barW / 2);
        lbl.setAttribute("y", H - 7);
        lbl.setAttribute("text-anchor", "middle");
        lbl.setAttribute("font-size", "9.5");
        lbl.setAttribute("fill", "#526075");
        lbl.textContent = ev.label;
        svg.appendChild(lbl);
      }

      const showTip = () => {
        const msg =
          currentLang === "it"
            ? `${ev.date} · ${ev.type} (${ev.place}) · ${ev.dish} — ${ev.actual} presenti (${ev.guests} ospiti, ${ev.staff} staff)`
            : `${ev.date} · ${ev.place} · ${ev.dish} — ${ev.actual} total (${ev.guests} guests, ${ev.staff} staff)`;
        tooltip.textContent = msg;
      };
      g.addEventListener("mouseenter", showTip);
      g.addEventListener("click", showTip);
      svg.appendChild(g);
    });

    chartPanel.appendChild(svg);
    chartPanel.appendChild(tooltip);
    container.appendChild(chartPanel);

    // 3. Network composition & Venues split
    const split = el("div", "stats-split");

    const netPanel = el("div", "chart-panel");
    netPanel.appendChild(el("div", "chart-title", dict.modalChartNetwork));
    const netList = el("div", "hbar-list");
    const maxComp = Math.max(...stats.composition.map((c) => c.total));
    stats.composition.forEach((item) => {
      const row = el("div", "hbar-row");
      const meta = el("div", "hbar-meta");
      meta.appendChild(el("span", "", t(item.label)));
      const avgTxt = currentLang === "it" ? `media ${item.avg}` : `avg ${item.avg}`;
      const valNode = el("strong", "", `${item.total} (${avgTxt})`);
      meta.appendChild(valNode);
      const track = el("div", "hbar-track");
      const fill = el("div", "hbar-fill");
      fill.style.width = `${Math.round((item.total / maxComp) * 100)}%`;
      fill.style.background = item.color;
      track.appendChild(fill);
      row.append(meta, track);
      netList.appendChild(row);
    });
    netPanel.appendChild(netList);

    const venPanel = el("div", "chart-panel");
    venPanel.appendChild(el("div", "chart-title", dict.modalChartVenues));
    const venList = el("div", "hbar-list");
    const maxVen = Math.max(...stats.venues.map((v) => v.count));
    stats.venues.forEach((v) => {
      const row = el("div", "hbar-row");
      const meta = el("div", "hbar-meta");
      meta.appendChild(el("span", "", t(v.label)));
      meta.appendChild(el("strong", "", String(v.count)));
      const track = el("div", "hbar-track");
      const fill = el("div", "hbar-fill");
      fill.style.width = `${Math.round((v.count / maxVen) * 100)}%`;
      fill.style.background = "#3d75a6";
      track.appendChild(fill);
      row.append(meta, track);
      venList.appendChild(row);
    });
    venPanel.appendChild(venList);

    split.append(netPanel, venPanel);
    container.appendChild(split);
  }

  const modal = document.getElementById("projectModal");

  function openModal(project) {
    const details = project.details[currentLang];
    renderCoverInto(document.getElementById("modalCover"), project, true);

    document.getElementById("modalBadge").textContent = t(categoryLabels[project.category]);
    document.getElementById("modalTitle").textContent = t(project.title);
    document.getElementById("modalMeta").textContent = `${t(project.org)} · ${t(project.location)} · ${t(project.period)}`;
    document.getElementById("modalRoleText").textContent = t(project.role);
    document.getElementById("modalContextText").textContent = details.context;
    document.getElementById("modalSkillsText").textContent = details.skills;

    const listEl = document.getElementById("modalActivitiesList");
    listEl.replaceChildren();
    (details.activities || []).forEach((item) => {
      listEl.appendChild(el("li", "", item));
    });

    const linksSection = document.getElementById("modalLinksSection");
    const linksContainer = document.getElementById("modalLinksContainer");
    linksContainer.replaceChildren();
    if (Array.isArray(project.links) && project.links.length > 0) {
      project.links.forEach((lnk) => {
        const a = el("a", lnk.primary ? "btn btn-primary" : "btn btn-outline", `${t(lnk.label)} ↗`);
        a.href = lnk.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        linksContainer.appendChild(a);
      });
      linksSection.hidden = false;
    } else {
      linksSection.hidden = true;
    }

    const statsSection = document.getElementById("modalStatsSection");
    const statsContainer = document.getElementById("modalStatsContainer");
    if (project.stats) {
      renderStatsInto(statsContainer, project.stats);
      statsSection.hidden = false;
    } else {
      statsContainer.replaceChildren();
      statsSection.hidden = true;
    }

    const gallerySection = document.getElementById("modalGallerySection");
    const galleryContainer = document.getElementById("modalGalleryContainer");
    galleryContainer.replaceChildren();

    if (Array.isArray(project.gallery) && project.gallery.length > 0) {
      const grid = el("div", "modal-gallery");
      project.gallery.forEach((photo) => {
        const fig = el("figure", "gallery-item");
        const link = document.createElement("a");
        link.href = photo.src;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        const img = document.createElement("img");
        img.src = photo.src;
        img.alt = t(photo.caption) || t(project.title);
        img.loading = "lazy";
        link.appendChild(img);
        fig.appendChild(link);
        if (photo.caption) {
          fig.appendChild(el("figcaption", "", t(photo.caption)));
        }
        grid.appendChild(fig);
      });
      galleryContainer.appendChild(grid);
      gallerySection.hidden = false;
    } else {
      gallerySection.hidden = true;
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

    if (!modal.hidden && location.hash) {
      const openProject = data.projects.find((p) => p.id === location.hash.slice(1));
      if (openProject) openModal(openProject);
    }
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
