const topbar = document.querySelector(".topbar");
const nav = topbar?.querySelector(".nav");
const toggle = topbar?.querySelector(".mobile-menu-toggle");
if (topbar && nav && toggle) {
  const overlay = document.createElement("div");
  overlay.className = "mobile-menu-overlay";
  overlay.hidden = true;
  const panel = document.createElement("aside");
  panel.className = "mobile-menu-panel";
  panel.setAttribute("aria-label", nav.getAttribute("aria-label") || "Navigation");
  panel.innerHTML = '<div class="mobile-menu-head"><strong>Menu</strong><button class="mobile-menu-close" type="button" aria-label="Close menu">×</button></div>';
  const mobileNav = nav.cloneNode(true);
  mobileNav.className = "mobile-nav";
  panel.append(mobileNav);
  overlay.append(panel);
  document.body.append(overlay);
  const closeButton = panel.querySelector(".mobile-menu-close");
  const close = () => {
    overlay.hidden = true;
    document.documentElement.classList.remove("mobile-menu-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  };
  toggle.addEventListener("click", () => {
    overlay.hidden = false;
    document.documentElement.classList.add("mobile-menu-open");
    toggle.setAttribute("aria-expanded", "true");
    closeButton.focus();
  });
  closeButton.addEventListener("click", close);
  overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });
  panel.addEventListener("click", (event) => { if (event.target.closest("a")) close(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !overlay.hidden) close(); });
}

const data = (() => { try { return JSON.parse(document.querySelector("#locale-data")?.textContent || "{}"); } catch { return {}; } })();
const tools = Array.isArray(data.tools) ? data.tools : [];
const normalize = (value) => String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase(data.locale || "en");
const searchButton = document.querySelector("[data-open-command]");
if (searchButton) {
  const dialog = document.createElement("dialog");
  dialog.className = "command-palette";
  dialog.setAttribute("aria-label", data.ui?.searchTools || "Search tools");
  dialog.innerHTML = `<form method="dialog" class="command-card"><button class="close-button command-close" type="button" aria-label="Close">×</button><label><span>${data.ui?.searchTools || "Search tools"}</span><input type="search" autocomplete="off"></label><ul class="command-results" role="listbox"></ul></form>`;
  document.body.append(dialog);
  const input = dialog.querySelector("input"), results = dialog.querySelector(".command-results");
  const render = () => {
    const query = normalize(input.value.trim());
    const matches = tools.filter((tool) => !query || normalize(`${tool.title} ${tool.description}`).includes(query)).slice(0, 10);
    results.replaceChildren();
    for (const tool of matches) {
      const item = document.createElement("li"), link = document.createElement("a");
      link.href = tool.url; link.setAttribute("role", "option");
      const title = document.createElement("strong"), description = document.createElement("small");
      title.textContent = tool.title; description.textContent = tool.description;
      link.append(title, description); item.append(link); results.append(item);
    }
    if (!matches.length) { const empty = document.createElement("li"); empty.textContent = data.ui?.noTools || "No matching tools"; empty.setAttribute("role", "status"); results.append(empty); }
  };
  const open = () => { render(); dialog.showModal(); input.focus(); };
  searchButton.addEventListener("click", open);
  dialog.querySelector(".command-close").addEventListener("click", () => dialog.close());
  input.addEventListener("input", render);
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  document.addEventListener("keydown", (event) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); open(); } });
}

if (data.locale && data.tool) {
  try {
    const key = `formatnest_recent_${data.locale}`;
    const prior = JSON.parse(localStorage.getItem(key) || "[]").filter((item) => tools.some((tool) => tool.url === item.url));
    const current = tools.find((tool) => tool.url === location.pathname || tool.url === `${location.pathname.replace(/\/$/, "")}/`);
    if (current) localStorage.setItem(key, JSON.stringify([current, ...prior.filter((item) => item.url !== current.url)].slice(0, 6)));
  } catch {}
}
const recentList = document.querySelector("#localizedRecentList");
if (recentList && data.locale) {
  try {
    const recent = JSON.parse(localStorage.getItem(`formatnest_recent_${data.locale}`) || "[]").filter((item) => tools.some((tool) => tool.url === item.url));
    if (recent.length) {
      for (const item of recent) { const tool = tools.find((entry) => entry.url === item.url); const li = document.createElement("li"), link = document.createElement("a"); link.href = tool.url; link.textContent = tool.title; li.append(link); recentList.append(li); }
      recentList.closest("section").hidden = false;
    }
  } catch {}
}
