// Builds one expandable card per entry in projects-data.js, with "View More".
(function () {
  const list = document.getElementById("self-project-list");
  if (!list || !window.SELF_PROJECTS) return;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function listOf(className, items, label) {
    const ul = el("ul", className);
    if (label) ul.setAttribute("aria-label", label);
    items.forEach((item) => ul.append(el("li", "", item)));
    return ul;
  }

  function repoLink(project, className, text) {
    const link = el("a", className, text);
    link.href = project.repo;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function diagram(project) {
    const wrap = el("div", "diagram");
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", project.name + " architecture flow");
    const flow = el("ol", "flow");
    project.architecture.forEach((step) => {
      const row = el("li", step.length > 1 ? "flow-step branch" : "flow-step");
      step.forEach((item) => row.append(el("span", "flow-box", item)));
      flow.append(row);
    });
    wrap.append(flow);
    return wrap;
  }

  // Sections without content are left out.
  function section(title, content) {
    if (!content || (Array.isArray(content) && !content.length)) return [];
    return [el("h4", "", title), ...[content].flat()];
  }

  function repoButton(project) {
    return project.private
      ? el("span", "repo-private", "Private repository")
      : repoLink(project, "btn btn-secondary", "View GitHub Repository");
  }

  // While any card is open, the compact part of every card keeps its height,
  // so no button moves when a neighbour grows.
  let releaseTimer;

  function holdCardHeights() {
    clearTimeout(releaseTimer);
    if (list.classList.contains("has-open")) return;
    const heads = [...list.querySelectorAll(".project-head")];
    const heights = heads.map((head) => head.offsetHeight);
    heads.forEach((head, index) => (head.style.minHeight = heights[index] + "px"));
    list.classList.add("has-open");
  }

  function releaseCardHeights(delay) {
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(() => {
      if (delay && list.querySelector(".project.open")) return;
      list.querySelectorAll(".project-head").forEach((head) => (head.style.minHeight = ""));
      list.classList.remove("has-open");
    }, delay);
  }

  function card(project) {
    const article = el("article", "card project");
    const detailsId = project.id + "-details";

    article.append(
      el("p", "eyebrow", project.categories.join(" · ")),
      el("h3", "", project.name)
    );

    const toggle = el("button", "btn btn-primary", "View Details");
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", detailsId);

    const actions = el("div", "project-actions");
    actions.append(toggle, repoButton(project));

    const details = el("div", "project-details");
    details.id = detailsId;
    const inner = el("div", "project-details-inner");

    const note = project.architectureNote && el("p", "note", project.architectureNote);
    inner.append(
      ...section("Project Overview", project.overview && el("p", "", project.overview)),
      ...section("Problem Statement", project.problem && el("p", "", project.problem)),
      ...section("Solution", project.solution && el("p", "", project.solution)),
      ...section("Key Features", project.features && listOf("bullets", project.features)),
      ...section("Architecture Diagram", project.architecture && [diagram(project), note].filter(Boolean)),
      ...section("Technology Stack", listOf("tags", project.tech)),
      ...section("My Implementation", project.implementation && listOf("bullets", project.implementation)),
      ...section("GitHub Repository", project.private
        ? el("p", "note", "This repository is private.")
        : repoLink(project, "repo-url", project.repo.replace("https://", "")))
    );
    details.append(inner);

    // One button both expands and collapses
    toggle.addEventListener("click", () => {
      const open = !article.classList.contains("open");
      if (open) holdCardHeights();
      article.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Collapse Details" : "View Details";
      if (!open) releaseCardHeights(350); // after the closing transition
    });

    // The compact part of the card; the details open underneath it
    const head = el("div", "project-head");
    head.append(
      el("p", "project-summary", project.summary),
      listOf("tags", project.tech, "Technologies"),
      actions
    );
    article.append(head, details);

    const item = el("div", "project-item");
    const wrap = el("div", "project-item-inner");
    wrap.append(article);
    item.append(wrap);
    return item;
  }

  // ----- "View More" -----
  const VISIBLE = 3;
  const items = window.SELF_PROJECTS.map(card);
  const more = document.getElementById("view-more");
  let showAll = false;

  function update() {
    items.forEach((item, index) => item.classList.toggle("collapsed", !showAll && index >= VISIBLE));
    more.hidden = items.length <= VISIBLE;
    more.textContent = showAll ? "Show Less ↑" : "View More Projects ↓";
    more.setAttribute("aria-expanded", String(showAll));
  }

  more.addEventListener("click", () => {
    showAll = !showAll;
    update();
    if (!showAll) document.getElementById("self-projects").scrollIntoView({ block: "start" });
  });

  let width = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    releaseCardHeights(0);
  });

  list.replaceChildren(...items);
  update();
})();
