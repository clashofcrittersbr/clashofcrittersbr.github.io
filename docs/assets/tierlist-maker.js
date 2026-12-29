/* Tierlist Maker — classificação personalizada (S/A/B/C/Teste) distinta dos graus T1–T4. */
(() => {
  const TATARIS = [
    { id: "ashlarva", name: "Ashlarva" }, { id: "blowfin", name: "Blowfin" },
    { id: "blueflick", name: "Blueflick" }, { id: "budboo", name: "Budboo" },
    { id: "buddi", name: "Buddi" }, { id: "cactobud", name: "Cactobud" },
    { id: "capywata", name: "Capywata" }, { id: "cavyzap", name: "Cavyzap" },
    { id: "cheerling", name: "Cheerling" }, { id: "cindermunk", name: "Cindermunk" },
    { id: "clucky", name: "Clucky" }, { id: "cribbler", name: "Cribbler" },
    { id: "dewgrub", name: "Dewgrub" }, { id: "dolphie", name: "Dolphie" },
    { id: "dozy", name: "Dozy" }, { id: "drilleroo", name: "Drilleroo" },
    { id: "droppit", name: "Droppit" }, { id: "dumbopus", name: "Dumbopus" },
    { id: "flameow", name: "Flameow" }, { id: "fluffle", name: "Fluffle" },
    { id: "frostnip", name: "Frostnip" }, { id: "frugling", name: "Frugling" },
    { id: "fumekit", name: "Fumekit" }, { id: "funglet", name: "Funglet" },
    { id: "gibber", name: "Gibber" }, { id: "glowfly", name: "Glowfly" },
    { id: "goonbug", name: "Goonbug" }, { id: "gopher", name: "Gopher" },
    { id: "hootlet", name: "Hootlet" }, { id: "humbug", name: "Humbug" },
    { id: "joeyo", name: "Joeyo" }, { id: "kittazap", name: "Kittazap" },
    { id: "lollama", name: "Lollama" }, { id: "lullelly", name: "Lullelly" },
    { id: "manteeny", name: "Manteeny" }, { id: "maskfry", name: "Maskfry" },
    { id: "momopo", name: "Momopo" }, { id: "mudrump", name: "Mudrump" },
    { id: "pandaroo", name: "Pandaroo" }, { id: "poakie", name: "Poakie" },
    { id: "popa", name: "Popa" }, { id: "punchimp", name: "Punchimp" },
    { id: "pyropup", name: "Pyropup" }, { id: "ringtail", name: "Ringtail" },
    { id: "rubblet", name: "Rubblet" }, { id: "sackling", name: "Sackling" },
    { id: "sealing", name: "Sealing" }, { id: "shardsnail", name: "Shardsnail" },
    { id: "shellshy", name: "Shellshy" }, { id: "shrimpyro", name: "Shrimpyro" },
    { id: "skinklet", name: "Skinklet" }, { id: "snowcub", name: "Snowcub" },
    { id: "solpear", name: "Solpear" }, { id: "souphog", name: "Souphog" },
    { id: "sparkeet", name: "Sparkeet" }, { id: "sparkit", name: "Sparkit" },
    { id: "sparkrow", name: "Sparkrow" }, { id: "taptail", name: "Taptail" },
    { id: "tindercub", name: "Tindercub" }, { id: "voltfawn", name: "Voltfawn" },
    { id: "voltkit", name: "Voltkit" }, { id: "waddledo", name: "Waddledo" },
    { id: "wobbler", name: "Wobbler" }, { id: "zaplet", name: "Zaplet" },
    { id: "zappur", name: "Zappur" }, { id: "zapuni", name: "Zapuni" },
    { id: "zapup", name: "Zapup" }
  ];

  const STORAGE_KEY = "cocbr-tierlist-v1";
  const TIERS = ["S", "A", "B", "C", "Teste"];
  const LEGACY_MAP = { T1: "S", T2: "A", T3: "B", T4: "C", Teste: "Teste" };
  const normalize = (v) => String(v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const root = document.querySelector("#tierlist-app");
  if (!root) return;

  const state = { pool: [], rows: Object.fromEntries(TIERS.map((t) => [t, []])) };
  let searchTerm = "";
  let quickTarget = "S";
  let lastFocusedId = null;

  const feedback = (msg) => {
    if (window.notify) window.notify(msg);
    else {
      const live = root.querySelector("[data-tier-status]");
      if (live) live.textContent = msg;
    }
  };

  function hydrate(raw) {
    const known = new Set(TATARIS.map((t) => t.id));
    const placed = new Set();
    const rows = Object.fromEntries(TIERS.map((t) => [t, []]));
    if (raw && raw.rows && typeof raw.rows === "object") {
      for (const [k, list] of Object.entries(raw.rows)) {
        const dest = TIERS.includes(k) ? k : LEGACY_MAP[k];
        if (!dest || !Array.isArray(list)) continue;
        for (const id of list) {
          if (known.has(id) && !placed.has(id)) {
            rows[dest].push(id);
            placed.add(id);
          }
        }
      }
    }
    state.rows = rows;
    state.pool = TATARIS.map((t) => t.id).filter((id) => !placed.has(id));
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch { feedback("Não foi possível salvar neste navegador."); }
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.rows) { hydrate(saved); return; }
    } catch { /* usa lista padrão */ }
    state.pool = TATARIS.map((t) => t.id);
    state.rows = Object.fromEntries(TIERS.map((t) => [t, []]));
  }

  function item(id) {
    return TATARIS.find((t) => t.id === id) || { id, name: id };
  }

  function move(id, from, to) {
    if (from === to) return;
    if (from === "pool") state.pool = state.pool.filter((x) => x !== id);
    else state.rows[from] = state.rows[from].filter((x) => x !== id);
    if (to === "pool") state.pool.push(id);
    else state.rows[to].push(id);
    lastFocusedId = id;
    save();
    render();
    const status = root.querySelector("[data-tier-status]");
    if (status) status.textContent = `${item(id).name} movido para ${to === "pool" ? "Banco" : `faixa ${to}`}.`;
  }

  function createCard(id, from) {
    const info = item(id);
    const el = document.createElement("button");
    el.type = "button";
    el.className = "tierlist-card";
    el.dataset.tatariId = id;
    el.textContent = info.name;
    el.draggable = true;
    const next = from === "pool"
      ? quickTarget
      : TIERS[(TIERS.indexOf(from) + 1) % TIERS.length];
    el.title = `Toque para mover para ${next} ou arraste para qualquer faixa`;
    el.setAttribute("aria-label", `${info.name}. Toque para mover para ${next}.`);
    el.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", JSON.stringify({ id, from }));
    });
    el.addEventListener("click", () => move(id, from, next));
    return el;
  }

  function createZone(key, title, ids, from) {
    const box = document.createElement("section");
    box.className = "tierlist-zone";
    box.dataset.tier = key;
    box.setAttribute("aria-label", key === "pool" ? "Banco de Tataris" : `Faixa ${title}`);

    const heading = document.createElement("h2");
    heading.textContent = title;
    box.append(heading);

    const list = document.createElement("div");
    list.className = "tierlist-items";
    const visible = key === "pool" && searchTerm
      ? ids.filter((id) => normalize(item(id).name).includes(normalize(searchTerm)))
      : ids;

    if (!visible.length) {
      const empty = document.createElement("span");
      empty.className = "tierlist-empty";
      empty.textContent = key === "pool"
        ? (searchTerm ? "Nenhum Tatari corresponde à busca." : "Todos os Tataris foram classificados.")
        : "Arraste ou toque em um Tatari para adicionar.";
      list.append(empty);
    } else {
      visible.forEach((id) => list.append(createCard(id, from)));
    }
    box.append(list);

    box.addEventListener("dragover", (e) => {
      e.preventDefault();
      box.classList.add("is-dragover");
    });
    box.addEventListener("dragleave", () => box.classList.remove("is-dragover"));
    box.addEventListener("drop", (e) => {
      e.preventDefault();
      box.classList.remove("is-dragover");
      try {
        const p = JSON.parse(e.dataTransfer.getData("text/plain"));
        move(p.id, p.from, key);
      } catch { /* ignora payload inválido */ }
    });
    return box;
  }

  function buildChrome() {
    root.classList.add("tierlist-app");
    root.replaceChildren();

    const actions = document.createElement("div");
    actions.className = "tierlist-actions";

    const exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.textContent = "Exportar JSON";
    exportBtn.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "tierlist-urutataris-br.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      feedback("Tier list exportada em JSON.");
    });

    const importLabel = document.createElement("label");
    importLabel.className = "tier-import";
    importLabel.textContent = "Importar JSON";
    const importInput = document.createElement("input");
    importInput.type = "file";
    importInput.accept = "application/json,.json";
    importInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          hydrate(JSON.parse(reader.result));
          save();
          render();
          feedback("Tier list importada com sucesso.");
        } catch {
          feedback("Arquivo JSON inválido.");
        }
      };
      reader.readAsText(file);
    });
    importLabel.append(importInput);

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "tierlist-secondary";
    resetBtn.textContent = "Limpar classificação";
    resetBtn.addEventListener("click", async () => {
      const confirmed = window.confirmDialog
        ? await window.confirmDialog("Mover todos os Tataris de volta para o Banco?", { title: "Limpar classificação", action: "Limpar", danger: true })
        : true;
      if (!confirmed) return;
      state.pool = TATARIS.map((t) => t.id);
      TIERS.forEach((t) => { state.rows[t] = []; });
      save();
      render();
      feedback("Classificação limpa.");
    });

    actions.append(exportBtn, importLabel, resetBtn);

    const toolbar = document.createElement("div");
    toolbar.className = "tierlist-toolbar";

    const searchLabel = document.createElement("label");
    searchLabel.textContent = "Buscar no Banco";
    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.placeholder = "Ex.: Pyropup";
    searchInput.autocomplete = "off";
    searchInput.addEventListener("input", () => {
      searchTerm = searchInput.value.trim();
      renderZones();
    });
    searchLabel.append(searchInput);

    const targetLabel = document.createElement("label");
    targetLabel.textContent = "Ao tocar no Banco, enviar para";
    const targetSelect = document.createElement("select");
    TIERS.forEach((t) => targetSelect.add(new Option(`Faixa ${t}`, t)));
    targetSelect.value = quickTarget;
    targetSelect.addEventListener("change", () => {
      quickTarget = targetSelect.value;
      renderZones();
    });
    targetLabel.append(targetSelect);

    toolbar.append(searchLabel, targetLabel);

    const hint = document.createElement("p");
    hint.className = "tierlist-hint";
    hint.dataset.tierStatus = "";
    hint.setAttribute("role", "status");
    hint.setAttribute("aria-live", "polite");
    hint.textContent = "Toque em um Tatari do Banco para enviá-lo à faixa escolhida acima, ou arraste para qualquer posição.";

    const board = document.createElement("div");
    board.dataset.tierBoard = "";

    root.append(actions, toolbar, hint, board);
  }

  function renderZones() {
    const board = root.querySelector("[data-tier-board]");
    if (!board) return;
    const grid = document.createElement("div");
    grid.className = "tierlist-board";
    TIERS.forEach((t) => grid.append(createZone(t, t, state.rows[t], t)));
    board.replaceChildren(grid, createZone("pool", `Banco (${state.pool.length})`, state.pool, "pool"));

    if (lastFocusedId) {
      const target = board.querySelector(`[data-tatari-id="${lastFocusedId}"]`);
      if (target) target.focus({ preventScroll: true });
      lastFocusedId = null;
    }
  }

  function render() {
    renderZones();
  }

  load();
  buildChrome();
  render();
})();