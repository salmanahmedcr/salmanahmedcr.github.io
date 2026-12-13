const search = document.querySelector("#directorySearch");
const status = document.querySelector("#directoryStatus");
const empty = document.querySelector("#directoryEmpty");
const directory = document.querySelector("#toolDirectory");
const categories = [...document.querySelectorAll(".directory-category")];
const categoryLinks = [...document.querySelectorAll(".directory-category-nav a")];
const filters = [...document.querySelectorAll("[data-directory-filter]")];
const subcategoryKeys = new Set([...document.querySelectorAll(".directory-subcategory")].map((group) => group.dataset.subcategory));
const items = categories.flatMap((category) =>
  [...category.querySelectorAll("[data-directory-item]")].map((item) => ({
    category,
    item,
    text: item.dataset.search || item.textContent.toLowerCase(),
  })),
);
const originalCount = items.length;
let activeFilter = "all";
let activeSubcategory = "all";
let searchTimer;
let lastTrackedSearch = "";

function track(name, params) {
  window.formatnestAnalytics?.track(name, params);
}

function filterDirectory() {
  const query = search.value.trim().toLocaleLowerCase();
  const terms = query.split(/\s+/).filter(Boolean);
  let visibleCount = 0;
  let visibleCategories = 0;

  for (const category of categories) {
    const categoryMatches = activeFilter === "all" || category.dataset.directoryKey === activeFilter;
    const categoryItems = items.filter((entry) => entry.category === category);
    let matchCount = 0;

    for (const entry of categoryItems) {
      const subgroupMatches = activeSubcategory === "all" || entry.item.dataset.subcategory === activeSubcategory;
      const matches = categoryMatches && subgroupMatches && terms.every((term) => entry.text.includes(term));
      entry.item.hidden = !matches;
      if (matches) matchCount++;
    }

    category.hidden = !categoryMatches || (terms.length > 0 && matchCount === 0);
    category.open = categoryMatches && (terms.length > 0 || activeFilter !== "all" || activeSubcategory !== "all"
      ? matchCount > 0
      : category.dataset.initialOpen === "true");

    for (const subgroup of category.querySelectorAll(".directory-subcategory")) {
      const subgroupItems = [...subgroup.querySelectorAll("[data-directory-item]")];
      const subgroupMatches = subgroupItems.filter((item) => !item.hidden).length;
      subgroup.hidden = !categoryMatches || (activeSubcategory !== "all" && subgroup.dataset.subcategory !== activeSubcategory) || (terms.length > 0 && subgroupMatches === 0);
      subgroup.open = (terms.length > 0 || activeSubcategory !== "all") && subgroupMatches > 0;
    }

    visibleCount += matchCount;
    if (matchCount) visibleCategories++;
  }

  for (const link of categoryLinks) {
    const category = document.querySelector(link.getAttribute("href"));
    link.hidden = !category || category.hidden;
  }

  empty.hidden = visibleCount > 0;
  if (terms.length) {
    status.textContent = `Showing ${visibleCount} of ${originalCount} tools in ${visibleCategories} categories.`;
  } else if (activeSubcategory !== "all") {
    status.textContent = `Showing ${visibleCount} ${document.querySelector(`[data-directory-filter="${activeSubcategory}"]`)?.textContent.trim() || "calculator"} tools.`;
  } else if (activeFilter === "all") {
    status.textContent = `Showing ${originalCount} tools in ${categories.length} categories.`;
  } else {
    const category = categories.find((item) => item.dataset.directoryKey === activeFilter);
    status.textContent = `Showing ${visibleCount} tools in ${category?.querySelector(".directory-category-name")?.textContent || "this category"}.`;
  }

  clearTimeout(searchTimer);
  if (query.length < 2) {
    lastTrackedSearch = "";
    return;
  }
  if (query === lastTrackedSearch) return;
  searchTimer = setTimeout(() => {
    lastTrackedSearch = query;
    track("catalog_search", {
      query_length: Math.min(query.length, 200),
      results_count: visibleCount,
      category: activeSubcategory === "all" ? activeFilter : activeSubcategory,
    });
  }, 500);
}

for (const [index, category] of categories.entries()) {
  category.dataset.initialOpen = String(index === 0);
}

search?.addEventListener("input", filterDirectory);
search?.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && search.value) {
    search.value = "";
    filterDirectory();
  }
});

filters.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.dataset.directoryFilter;
    if (subcategoryKeys.has(selected)) {
      activeFilter = "calculators";
      activeSubcategory = selected;
    } else {
      activeFilter = selected;
      activeSubcategory = "all";
    }
    filters.forEach((filter) => filter.setAttribute("aria-pressed", String(filter === button)));
    track("directory_filter_selected", { category: activeSubcategory === "all" ? activeFilter : activeSubcategory });
    filterDirectory();
  });
});

for (const link of categoryLinks) {
  link.addEventListener("click", () => {
    const category = document.querySelector(link.getAttribute("href"));
    if (category) {
      category.open = true;
      track("directory_category_selected", { category: category.dataset.directoryKey });
    }
  });
}

directory?.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link) return;
  const category = link.closest(".directory-category");
  track("directory_tool_clicked", {
    link_url: link.getAttribute("href"),
    category: category?.dataset.directoryKey,
  });
});

directory?.addEventListener("click", (event) => {
  const summary = event.target.closest?.(".directory-subcategory > summary");
  if (!summary) return;
  const subgroup = summary.parentElement;
  track("calculator_subcategory_selected", { category: subgroup.dataset.subcategory });
});

filterDirectory();
