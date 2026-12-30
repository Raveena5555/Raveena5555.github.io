// Builds one expandable card per entry in projects-data.js, with "View More"
// and drag-and-drop ordering saved in this browser.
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

  function dragHandle(project) {
    const handle = el("button", "drag-handle");
    handle.type = "button";
    handle.title = "Drag to reorder (or use the arrow keys)";
    handle.setAttribute("aria-label", "Move " + project.name + ". Use the arrow keys.");
    handle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v3H8zM13 5h3v3h-3zM8 10.5h3v3H8zM13 10.5h3v3h-3zM8 16h3v3H8zM13 16h3v3h-3z"/></svg>';
    return handle;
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
      dragHandle(project),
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
    item.dataset.id = project.id;
    const wrap = el("div", "project-item-inner");
    wrap.append(article);
    item.append(wrap);
    return item;
  }

  // ----- Order, "View More" and edit mode -----
  const VISIBLE = 3;
  const STORAGE_KEY = "selfProjectOrder";
  const defaultOrder = window.SELF_PROJECTS.map((project) => project.id);
  const items = new Map(window.SELF_PROJECTS.map((project) => [project.id, card(project)]));
  const byId = (id) => document.getElementById(id);
  const more = byId("view-more");
  const status = byId("order-status");
  let showAll = false;
  let editing = false;

  // localStorage can be unavailable (privacy settings), so every access is guarded
  function savedOrder() {
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (error) { /* use the default order */ }
    if (!Array.isArray(saved)) saved = [];
    // ignore removed projects, and add new ones at the end
    const known = [...new Set(saved)].filter((id) => items.has(id));
    return known.concat(defaultOrder.filter((id) => !known.includes(id)));
  }

  const currentOrder = () => [...list.children].map((item) => item.dataset.id);

  function applyOrder(order) {
    order.forEach((id) => list.append(items.get(id)));
    update();
  }

  function update() {
    [...list.children].forEach((item, index) =>
      item.classList.toggle("collapsed", !editing && !showAll && index >= VISIBLE)
    );
    list.classList.toggle("editing", editing);
    more.hidden = editing || items.size <= VISIBLE;
    more.textContent = showAll ? "Show Less ↑" : "View More Projects ↓";
    more.setAttribute("aria-expanded", String(showAll));
    byId("order-edit").hidden = editing;
    ["order-save", "order-reset", "order-cancel"].forEach((id) => (byId(id).hidden = !editing));
  }

  function setEditing(on, message) {
    endDrag();
    editing = on;
    status.textContent = message;
    update();
    byId(on ? "order-save" : "order-edit").focus({ preventScroll: true });
    byId("order-bar").scrollIntoView({ block: "nearest" });
  }

  more.addEventListener("click", () => {
    showAll = !showAll;
    update();
    if (!showAll) byId("self-projects").scrollIntoView({ block: "start" });
  });

  byId("order-edit").addEventListener("click", () =>
    setEditing(true, "Drag a project by its handle, then select Save Order.")
  );

  byId("order-save").addEventListener("click", () => {
    let message = "Order saved in this browser.";
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentOrder()));
    } catch (error) {
      message = "This browser blocked saving, so the order will reset on refresh.";
    }
    setEditing(false, message);
  });

  byId("order-reset").addEventListener("click", () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) { /* nothing was saved */ }
    applyOrder(defaultOrder);
    status.textContent = "Default order restored.";
  });

  byId("order-cancel").addEventListener("click", () => {
    applyOrder(savedOrder());
    setEditing(false, "");
  });

  // ----- Drag and drop (pointer events, so it works with mouse and touch) -----
  let dragged = null;
  let pointerX = 0;
  let pointerY = 0;
  let frame = 0;

  // Take the place of whichever card the pointer is over (works for one or two columns)
  function place() {
    const cards = [...list.children];
    const target = cards.find((item) => {
      const box = item.getBoundingClientRect();
      return pointerX >= box.left && pointerX <= box.right && pointerY >= box.top && pointerY <= box.bottom;
    });
    if (!target) {
      // past the last card, including the empty cell beside it
      const last = cards[cards.length - 1].getBoundingClientRect();
      const below = pointerY > last.bottom || (pointerY > last.top && pointerX > last.right);
      if (below && cards[cards.length - 1] !== dragged) list.append(dragged);
    } else if (target !== dragged) {
      if (cards.indexOf(dragged) < cards.indexOf(target)) target.after(dragged);
      else target.before(dragged);
    }
  }

  // Scroll the page while dragging near the top or bottom edge
  function autoScroll() {
    const edge = 90;
    const step = pointerY < edge ? -10 : pointerY > innerHeight - edge ? 10 : 0;
    if (step) {
      window.scrollBy({ top: step, behavior: "instant" });
      place();
    }
    frame = requestAnimationFrame(autoScroll);
  }

  function onMove(event) {
    pointerX = event.clientX;
    pointerY = event.clientY;
    place();
  }

  function endDrag() {
    if (!dragged) return;
    cancelAnimationFrame(frame);
    dragged.classList.remove("dragging");
    document.body.classList.remove("is-dragging");
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", endDrag);
    window.removeEventListener("pointercancel", endDrag);
    dragged = null;
  }

  list.addEventListener("pointerdown", (event) => {
    const handle = event.target.closest(".drag-handle");
    if (!handle || !editing || event.button !== 0) return;
    event.preventDefault();
    endDrag();
    dragged = handle.closest(".project-item");
    pointerX = event.clientX;
    pointerY = event.clientY;
    dragged.classList.add("dragging");
    document.body.classList.add("is-dragging");
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    frame = requestAnimationFrame(autoScroll);
  });

  list.addEventListener("keydown", (event) => {
    const handle = event.target.closest(".drag-handle");
    if (!handle || !editing || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const item = handle.closest(".project-item");
    const back = event.key === "ArrowUp" || event.key === "ArrowLeft";
    const other = back ? item.previousElementSibling : item.nextElementSibling;
    if (!other) return;
    if (back) other.before(item);
    else other.after(item);
    handle.focus();
    status.textContent = "Moved to position " + (currentOrder().indexOf(item.dataset.id) + 1) + " of " + items.size + ".";
  });

  let width = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    releaseCardHeights(0);
  });

  list.replaceChildren();
  byId("order-bar").hidden = false;
  applyOrder(savedOrder());
})();
