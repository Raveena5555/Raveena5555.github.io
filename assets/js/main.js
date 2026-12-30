(function () {
  const config = window.PORTFOLIO_CONFIG || {};
  document.documentElement.classList.add("js");

  // Profile links: shown only when a URL is configured
  ["github", "linkedin"].forEach((name) => {
    if (!config[name]) return;
    document.getElementById(name + "-link").href = config[name];
    document.getElementById(name + "-item").hidden = false;
  });

  if (config.resume) {
    document.querySelectorAll(".js-resume").forEach((link) => (link.href = config.resume));
  }

  if (config.showPhone === false) {
    document.getElementById("phone-item").hidden = true;
  }

  document.getElementById("year").textContent = new Date().getFullYear();

  // Light / dark theme. The choice is remembered in this browser.
  const themeButton = document.getElementById("theme-toggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function setTheme(dark) {
    if (dark) document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
    const label = dark ? "Switch to light mode" : "Switch to dark mode";
    themeButton.setAttribute("aria-label", label);
    themeButton.title = label;
    themeColor.content = dark ? "#342D28" : "#F7F3ED";
  }

  setTheme(document.documentElement.dataset.theme === "dark");
  themeButton.addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    setTheme(dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch (error) { /* storage blocked: the choice lasts until refresh */ }
  });

  // Mobile menu
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("nav-menu");

  function setMenu(open) {
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  }

  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  // Experience section: fade in on scroll, one entry after another
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!calm && "IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, index) => {
            entry.target.style.transitionDelay = index * 150 + "ms";
            entry.target.classList.add("shown");
            reveal.unobserve(entry.target);
          });
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    document.querySelectorAll("#experience h2, #experience .timeline > li").forEach((node) => {
      node.classList.add("reveal");
      reveal.observe(node);
    });
  }

  // Highlight the section currently in view
  const links = [...menu.querySelectorAll("a")];
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) =>
          link.classList.toggle("active", link.hash === "#" + entry.target.id)
        );
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  document.querySelectorAll("main section[id]").forEach((section) => observer.observe(section));
})();
