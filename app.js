const categories = window.WEBPEDIA_CATEGORIES.map((category) => ({
  ...category,
  links: category.links.trim().split(/\r?\n/).map((row) => {
    const [name, url, description, tags] = row.split("|");
    return { name, url, description, tags };
  }),
}));

const pageId = document.body.dataset.page;
const isHome = pageId === "all";
const activeCategory = categories.find((category) => category.id === pageId);
const searchInput = document.querySelector("#site-search");
const resourceGrid = document.querySelector("#resource-grid");
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const allLinks = categories.flatMap((category) => category.links.map((link) => ({ ...link, category })));
const pageLinks = activeCategory ? allLinks.filter((link) => link.category.id === pageId) : allLinks;

function createCategoryNav() {
  const nav = document.querySelector("#category-nav");
  const allLink = document.createElement("a");
  allLink.className = "nav-link";
  allLink.href = "index.html";
  allLink.textContent = "All websites";
  if (isHome) allLink.setAttribute("aria-current", "page");
  nav.append(allLink);

  for (const category of categories) {
    const link = document.createElement("a");
    link.className = "nav-link";
    link.href = category.page;
    link.textContent = category.label;
    if (category.id === pageId) link.setAttribute("aria-current", "page");
    nav.append(link);
  }
}

function createCategoryCards() {
  const grid = document.querySelector("#category-grid");
  for (const category of categories) {
    const link = document.createElement("a");
    link.className = "category-card";
    link.href = category.page;
    const title = document.createElement("strong");
    title.textContent = `${category.label} · ${category.links.length}`;
    const description = document.createElement("span");
    description.textContent = category.description;
    link.append(title, description);
    grid.append(link);
  }
}

function createResourceCard(category, item) {
  const link = document.createElement("a");
  link.className = "resource-card";
  link.href = item.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.dataset.category = category.label;
  link.dataset.search = `${item.name} ${item.description} ${item.tags}`;

  const top = document.createElement("div");
  top.className = "card-top";
  const label = document.createElement("span");
  label.className = "category-label";
  label.textContent = category.label;
  const arrow = document.createElement("span");
  arrow.className = "external-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  top.append(label, arrow);

  const title = document.createElement("h3");
  title.textContent = item.name;
  const description = document.createElement("p");
  description.textContent = item.description;
  link.append(top, title, description);
  return link;
}

function createAdSlot() {
  const slot = document.createElement("aside");
  slot.className = "ad-slot ad-inline";
  slot.dataset.adSlot = "webpedia-inline";
  slot.setAttribute("aria-label", "Advertisement");
  slot.innerHTML = '<span class="ad-label">ADVERTISEMENT</span><div><strong>Your ad could live here</strong><p>Ad preview only. Connect an ad provider to display campaigns.</p></div><span class="ad-side-note">AD SPACE</span>';
  return slot;
}

function renderLinks(links) {
  resourceGrid.replaceChildren();
  links.forEach(({ category, ...item }, index) => {
    resourceGrid.append(createResourceCard(category, item));
    if (index === 7 && links.length > 8) resourceGrid.append(createAdSlot());
  });
}

function updateDirectory() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  for (const card of resourceGrid.querySelectorAll(".resource-card")) {
    const isVisible = !query || `${card.querySelector("h3").textContent} ${card.dataset.search} ${card.dataset.category}`.toLowerCase().includes(query);
    card.hidden = !isVisible;
    if (isVisible) visibleCount++;
  }

  for (const ad of resourceGrid.querySelectorAll(".ad-slot")) ad.hidden = visibleCount === 0;
  resultCount.textContent = `${visibleCount} ${visibleCount === 1 ? "website" : "websites"}`;
  emptyState.style.display = visibleCount === 0 ? "block" : "none";
}

function initializePage() {
  createCategoryNav();
  if (isHome) {
    createCategoryCards();
  } else {
    const categoryDirectory = document.querySelector("#category-directory");
    if (categoryDirectory) categoryDirectory.hidden = true;
    document.querySelector("#eyebrow").textContent = `${activeCategory.links.length} curated links`;
    document.querySelector("#page-title").textContent = activeCategory.label;
    document.querySelector("#page-description").textContent = activeCategory.description;
    document.querySelector("#directory-title").textContent = `Websites for ${activeCategory.label}`;
    document.querySelector("#directory-description").textContent = "Handpicked places to start, explore, and come back to.";
    document.title = `Webpedia — ${activeCategory.label}`;
  }

  renderLinks(pageLinks);
  updateDirectory();
}

function initializeTheme() {
  const selector = document.querySelector("#theme-select");
  const savedTheme = localStorage.getItem("webpedia-theme") || "system";
  selector.value = ["system", "light", "dark"].includes(savedTheme) ? savedTheme : "system";

  function applyTheme(theme) {
    if (theme === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.dataset.theme = theme;
    localStorage.setItem("webpedia-theme", theme);
  }

  applyTheme(selector.value);
  selector.addEventListener("change", () => applyTheme(selector.value));
}

searchInput.addEventListener("input", updateDirectory);
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape" && document.activeElement === searchInput) {
    searchInput.value = "";
    updateDirectory();
    searchInput.blur();
  }
});

initializePage();
initializeTheme();
