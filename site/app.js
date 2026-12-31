const STORAGE_KEY = "open_arsenal_saved_v1";
const THEME_KEY = "open_arsenal_theme_v1";

const state = {
  categories: [],
  tools: [],
  activeCategory: "all",
  activeTag: "all",
  query: "",
  saved: new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")),
  selectedTool: null,
};

const els = {
  catNav: document.getElementById("categoryNav"),
  toolGrid: document.getElementById("toolGrid"),
  activeHeading: document.getElementById("activeHeading"),
  resultCount: document.getElementById("resultCount"),
  emptyState: document.getElementById("emptyState"),
  searchInput: document.getElementById("searchInput"),
  savedCount: document.getElementById("savedCount"),
  savedBtn: document.getElementById("savedBtn"),
  exportBtn: document.getElementById("exportBtn"),
  themeBtn: document.getElementById("themeBtn"),
  resetBtn: document.getElementById("resetBtn"),
  tagBar: document.getElementById("tagBar"),
  drawerBackdrop: document.getElementById("drawerBackdrop"),
  drawerTitle: document.getElementById("drawerTitle"),
  drawerMeta: document.getElementById("drawerMeta"),
  drawerSummary: document.getElementById("drawerSummary"),
  drawerTags: document.getElementById("drawerTags"),
  drawerCmdWrap: document.getElementById("drawerCmdWrap"),
  drawerCmd: document.getElementById("drawerCmd"),
  drawerCopyCmd: document.getElementById("drawerCopyCmd"),
  drawerSaveBtn: document.getElementById("drawerSaveBtn"),
  drawerLink: document.getElementById("drawerLink"),
  drawerClose: document.getElementById("drawerClose"),
  toast: document.getElementById("toast"),
};

function showToast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    els.toast.hidden = true;
  }, 1800);
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  els.themeBtn.textContent = theme === "dark" ? "Light" : "Dark";
}

function saveBookmarks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.saved]));
  els.savedCount.textContent = String(state.saved.size);
}

function toggleSave(id) {
  if (state.saved.has(id)) {
    state.saved.delete(id);
    showToast("Removed from saved stack");
  } else {
    state.saved.add(id);
    showToast("Saved to your stack");
  }
  saveBookmarks();
  renderTools();
  if (state.selectedTool && state.selectedTool.id === id) {
    els.drawerSaveBtn.textContent = state.saved.has(id) ? "Remove from stack" : "Save to stack";
  }
}

function categoryName(id) {
  if (id === "all") return "All tools";
  return state.categories.find((c) => c.id === id)?.name || id;
}

function getFilteredTools() {
  const q = state.query.trim().toLowerCase();
  return state.tools.filter((tool) => {
    if (state.activeCategory !== "all" && tool.category !== state.activeCategory) return false;
    if (state.activeTag === "saved" && !state.saved.has(tool.id)) return false;
    if (
      state.activeTag !== "all" &&
      state.activeTag !== "saved" &&
      tool.pricing !== state.activeTag &&
      !tool.tags.includes(state.activeTag)
    ) {
      return false;
    }
    if (q) {
      const hay = `${tool.name} ${tool.summary} ${tool.category} ${tool.pricing} ${tool.tags.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderCategories() {
  els.catNav.innerHTML = "";
  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = `cat-btn${state.activeCategory === "all" ? " is-active" : ""}`;
  allBtn.innerHTML = `<span>All tools</span><span class="cat-count">${state.tools.length}</span>`;
  allBtn.addEventListener("click", () => {
    state.activeCategory = "all";
    renderCategories();
    renderTools();
  });
  els.catNav.appendChild(allBtn);

  for (const cat of state.categories) {
    const count = state.tools.filter((t) => t.category === cat.id).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cat-btn${state.activeCategory === cat.id ? " is-active" : ""}`;
    btn.innerHTML = `<span>${cat.name}</span><span class="cat-count">${count}</span>`;
    btn.addEventListener("click", () => {
      state.activeCategory = cat.id;
      renderCategories();
      renderTools();
    });
    els.catNav.appendChild(btn);
  }
}

function renderTools() {
  const items = getFilteredTools();
  els.activeHeading.textContent =
    state.activeTag === "saved" ? "Saved stack" : categoryName(state.activeCategory);
  els.resultCount.textContent = `${items.length} ${items.length === 1 ? "item" : "items"}`;
  els.toolGrid.innerHTML = "";
  els.emptyState.hidden = items.length > 0;

  for (const tool of items) {
    const saved = state.saved.has(tool.id);
    const row = document.createElement("article");
    row.className = "tool-row";

    const tagsMarkup = tool.tags.map((t) => `<span>${t}</span>`).join("");
    row.innerHTML = `
      <div class="tool-main">
        <div class="tool-title-line">
          <button type="button" class="tool-open-btn">${tool.name}</button>
          <span class="tool-pricing">${tool.pricing}</span>
        </div>
        <p class="tool-summary">${tool.summary}</p>
        ${tagsMarkup ? `<div class="tool-tags">${tagsMarkup}</div>` : ""}
      </div>
      <div class="tool-actions">
        <button type="button" class="save-btn${saved ? " is-saved" : ""}">${saved ? "Saved" : "Save"}</button>
        <a class="visit-link" href="${tool.url}" target="_blank" rel="noreferrer">Open</a>
      </div>
    `;

    row.querySelector(".tool-open-btn").addEventListener("click", () => openDrawer(tool));
    row.querySelector(".save-btn").addEventListener("click", () => toggleSave(tool.id));
    els.toolGrid.appendChild(row);
  }
}

function openDrawer(tool) {
  state.selectedTool = tool;
  els.drawerTitle.textContent = tool.name;
  els.drawerMeta.textContent = `${categoryName(tool.category)} | ${tool.pricing}`;
  els.drawerSummary.textContent = tool.summary;
  els.drawerTags.innerHTML = tool.tags.map((t) => `<span>${t}</span>`).join("");
  if (tool.cmd) {
    els.drawerCmdWrap.hidden = false;
    els.drawerCmd.textContent = tool.cmd;
  } else {
    els.drawerCmdWrap.hidden = true;
  }
  els.drawerSaveBtn.textContent = state.saved.has(tool.id) ? "Remove from stack" : "Save to stack";
  els.drawerLink.href = tool.url;
  els.drawerBackdrop.hidden = false;
  els.drawerClose.focus();
}

function closeDrawer() {
  els.drawerBackdrop.hidden = true;
  state.selectedTool = null;
}

function bindEvents() {
  els.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderTools();
  });

  els.tagBar.querySelectorAll(".tag-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeTag = btn.dataset.tag;
      els.tagBar.querySelectorAll(".tag-btn").forEach((other) => {
        const active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-selected", String(active));
      });
      renderTools();
    });
  });

  els.savedBtn.addEventListener("click", () => {
    const savedTab = els.tagBar.querySelector('[data-tag="saved"]');
    if (savedTab) savedTab.click();
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
  });

  els.exportBtn.addEventListener("click", async () => {
    const selected = state.tools.filter((t) => state.saved.has(t.id));
    if (selected.length === 0) {
      showToast("Save at least one tool to export");
      return;
    }
    const md = [
      "# My Free Tool Stack (via Open Arsenal)",
      "",
      ...selected.map((t) => `- [${t.name}](${t.url}) — ${t.summary}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(md);
      showToast(`Copied ${selected.length} tool(s) as Markdown`);
    } catch {
      showToast("Clipboard unavailable");
    }
  });

  els.themeBtn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next);
  });

  els.resetBtn.addEventListener("click", () => {
    state.activeCategory = "all";
    state.activeTag = "all";
    state.query = "";
    els.searchInput.value = "";
    els.tagBar.querySelectorAll(".tag-btn").forEach((b) => {
      const active = b.dataset.tag === "all";
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    renderCategories();
    renderTools();
  });

  els.drawerClose.addEventListener("click", closeDrawer);
  els.drawerBackdrop.addEventListener("click", (e) => {
    if (e.target === els.drawerBackdrop) closeDrawer();
  });
  els.drawerSaveBtn.addEventListener("click", () => {
    if (state.selectedTool) toggleSave(state.selectedTool.id);
  });
  els.drawerCopyCmd.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(els.drawerCmd.textContent);
      showToast("Install command copied");
    } catch {
      showToast("Clipboard unavailable");
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.drawerBackdrop.hidden) {
      closeDrawer();
    } else if (
      (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) &&
      document.activeElement !== els.searchInput
    ) {
      e.preventDefault();
      els.searchInput.focus();
    }
  });
}

async function init() {
  setTheme(localStorage.getItem(THEME_KEY) || "dark");
  saveBookmarks();
  bindEvents();

  const res = await fetch("./data/tools.json");
  if (!res.ok) {
    els.toolGrid.innerHTML = '<div class="empty-state"><p>Failed to load tools dataset. Refresh to retry.</p></div>';
    return;
  }
  const data = await res.json();
  state.categories = data.categories;
  state.tools = data.tools;
  renderCategories();
  renderTools();
}

init();
