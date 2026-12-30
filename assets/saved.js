(() => {
  const key = "design-reservoir-saved-v1";
  // Old bookmarks and shared lists use these paths as IDs. Only the directory
  // manifest can supply a destination, never a URL from a shared list.
  const valid = path => typeof path === "string" && /^browse\/(resources|weeks)\/[a-z0-9-]+\/$/.test(path);
  const unique = ids => [...new Set(ids.filter(valid))];
  const byId = id => document.getElementById(id);
  const status = (id, message) => {
    const node = byId(id);
    if (node) node.textContent = message;
  };
  const storageError = "This browser could not save your changes.";

  function read() {
    try {
      return unique(JSON.parse(localStorage.getItem(key) || "[]"));
    } catch {
      return null;
    }
  }

  function write(ids) {
    try {
      localStorage.setItem(key, JSON.stringify(unique(ids)));
      return true;
    } catch {
      return false;
    }
  }

  function updateButtons() {
    const saved = new Set(read() || []);
    for (const link of document.querySelectorAll("[data-saved-link]")) link.hidden = !saved.size;
    for (const button of document.querySelectorAll("button[data-record-path]")) {
      const {recordPath, recordName} = button.dataset;
      if (!valid(recordPath)) continue;
      const active = saved.has(recordPath);
      button.setAttribute("aria-pressed", String(active));
      button.setAttribute("aria-label", "Save " + (recordName || "resource"));
      button.textContent = active ? "Saved" : "Save";
      button.hidden = false;
    }
  }

  const controls = byId("savedControls");
  if (!controls) {
    document.addEventListener("click", event => {
      const button = event.target.closest("button[data-record-path]");
      if (!button) return;
      const {recordPath, recordName} = button.dataset;
      if (!valid(recordPath)) return;
      const ids = read();
      if (!ids) return status("saveStatus", storageError);
      const remove = ids.includes(recordPath);
      if (!write(remove ? ids.filter(id => id !== recordPath) : [...ids, recordPath])) {
        return status("saveStatus", storageError);
      }
      updateButtons();
      status("saveStatus", (recordName || "Resource") + (remove ? " removed from your list." : " saved on this browser."));
    });

    // The homepage replaces the first static cards on load and after each
    // search, filter or page change. Observe just the cards, not their labels.
    const directory = byId("list");
    if (directory) new MutationObserver(updateButtons).observe(directory, {childList: true});
    window.addEventListener("storage", updateButtons);
    window.addEventListener("pageshow", updateButtons);
    updateButtons();
    return;
  }

  const params = new URLSearchParams(location.search);
  const shared = params.has("list");
  const incoming = unique((params.get("list") || "").split(","));
  const list = byId("savedList"), share = byId("shareSaved"), clear = byId("clearSaved");
  const message = text => status("savedStatus", text);
  const fallback = byId("shareFallback");
  controls.hidden = false;
  clear.textContent = shared ? "Save shared list to my browser" : "Clear my list";
  let records;
  let current = [];

  function render() {
    const ids = shared ? incoming : read();
    current = ids || [];
    list.replaceChildren();
    fallback.hidden = true;
    share.disabled = clear.disabled = !current.length;
    if (!ids) return message("This browser could not open your saved list.");
    if (!current.length) return message(shared ? "This shared list is empty." : "No saved resources yet.");
    if (!records) return message("Loading resources…");

    let unavailable = 0;
    for (const id of current) {
      const row = records.get(id);
      const name = row?.name || id.split("/")[2].replace(/-[a-z0-9]+$/, "").replace(/-/g, " ");
      const item = document.createElement("li");
      if (/^https?:\/\//i.test(row?.url || "")) {
        const a = document.createElement("a");
        a.href = row.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = name;
        item.append(a);
      } else {
        item.append(name + " (link unavailable)");
        unavailable++;
      }
      if (!shared) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Remove";
        button.setAttribute("aria-label", "Remove " + name);
        button.addEventListener("click", () => {
          const latest = read();
          if (!latest || !write(latest.filter(path => path !== id))) return message(storageError);
          render();
        });
        item.append(" ", button);
      }
      if (row?.description) {
        const p = document.createElement("p");
        p.className = "description";
        p.textContent = row.description;
        item.append(p);
      }
      list.append(item);
    }
    const count = current.length;
    message(count + (shared ? " shared" : " saved") + (count === 1 ? " resource." : " resources.") +
      (unavailable ? " Some links are unavailable. Refresh to try again." : ""));
  }

  share.addEventListener("click", async () => {
    const url = new URL("/saved/", location.origin);
    url.searchParams.set("list", current.join(","));
    if (url.href.length > 7000) return message("This list is too long to share in one link.");
    try {
      await navigator.clipboard.writeText(url.href);
      message("Share link copied.");
    } catch {
      fallback.hidden = false;
      const input = byId("shareUrl");
      input.value = url.href;
      input.select();
      message("Copy the link below.");
    }
  });

  clear.addEventListener("click", () => {
    if (shared) {
      const ids = read();
      return message(ids && write([...ids, ...current]) ? "Shared resources saved to your browser." : storageError);
    }
    if (confirm("Clear the saved list on this browser?")) {
      if (!write([])) return message(storageError);
      render();
    }
  });

  window.addEventListener("storage", render);
  window.addEventListener("pageshow", render);
  render();
  fetch("/data/browse-manifest.json", {cache: "no-cache"})
    .then(response => {
      if (!response.ok) throw Error();
      return response.json();
    })
    .then(data => { records = new Map(data.paths.map(row => [row.path, row])); })
    .catch(() => { records = new Map(); })
    .then(render);
})();
