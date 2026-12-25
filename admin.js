"use strict";

/* ==========================================================
   KinoNur admin paneli. data.js, config.js, store.js dan keyin ulanadi.
   ========================================================== */
(() => {
  /* ---------- Yordamchilar ---------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const DAY = 864e5;

  const ICONS = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    cloud: '<path d="M7 17a4 4 0 0 1-.5-8A6 6 0 0 1 18 8.5a4.3 4.3 0 0 1 .5 8.5"/><path d="M12 21v-9M9 15l3-3 3 3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    screen: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    bell: '<path d="M6 16v-6a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    reel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="7" r="1.6"/><circle cx="17" cy="12" r="1.6"/><circle cx="12" cy="17" r="1.6"/><circle cx="7" cy="12" r="1.6"/>',
    star: '<path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.8 6.4 20l1.3-6.2L3 9.5l6.3-.7z"/>',
    database: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    clapper: '<rect x="3" y="10" width="18" height="10" rx="2"/><path d="M3.6 10l-.8-3.6 17-3.6.8 3.6zM7.6 5.4l3 3M13 4.3l3 3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.500 3 3.500 15 0 18M12 3c-3.500 3-3.500 15 0 18"/>',
    ul: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    ol: '<path d="M10 6h10M10 12h10M10 18h10M4 4h1v5M3.500 9h2M3.500 15h2.500L3.500 19H6"/>',
    link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.500l5.500 3.500-5.500 3.500z"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    rocket: '<path d="M14 4c3-1 6-1 6-1s0 3-1 6c-1.500 4-6 7-8 8l-4-4c1-2 4-7 7-9zM9 13l-4-1 3-4h4M11 15l1 4 4-3v-4M5 16c-1.500 1-2 5-2 5s4-.5 5-2"/><circle cx="15" cy="9" r="1.500"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.500-4M4 4v4h4M4 13a8 8 0 0 0 14.500 4M20 20v-4h-4"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
    more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>',
    logout: '<path d="M9 4H5v16h4M14 8l4 4-4 4M18 12H9"/>',
  };
  const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  const ic = (name) => `<i data-icon="${name}">${svg(name)}</i>`;

  const GENRES = ["Triller", "Fantastika", "Sarguzasht", "Drama", "Detektiv", "Jangari", "Komediya", "Qo'rqinchli", "Multfilm", "Melodrama"];
  const LANGS = ["O'zbek tilida", "Rus tilida", "Ingliz tilida", "Subtitr"];
  const STATUS = { aktiv: "Aktiv", "tez-kunda": "Tez kunda", qoralama: "Qoralama" };
  const QUALITIES = ["1080", "720", "480"];
  const PAGE_SIZE = 6;
  const DEMO_IDS = new Set(FILMS.map((film) => film.id));
  const PLACEHOLDER = "images/poster-yoq.svg";

  const state = {
    films: [],
    loaded: false,
    loadError: "",
    page: 1,
    filter: "all",
    query: "",
    editing: null,
    poster: null, // yangi: {blob, preview, label}; mavjud: {ref, preview, label}
    demoPoster: null, // data.js kinosining saytdagi rasmi (o'chirilmaydi)
    video: null, // yangi fayl: {file, quality, minutes}
    videos: {}, // tahrirlanayotgan kinoning mavjud videolari
    uploads: [],
    saving: false,
    dirty: false,
    ticket: 0,
  };

  const form = $("#film-form");
  const editor = $("#editor");
  const field = (name) => form.elements.namedItem(name);

  /* ---------- Xotira ---------- */
  function stored(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }
  function store(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  const profile = { name: "Admin", avatar: "", ...stored("kinonur:profil", {}) };
  let notes = stored("kinonur:xabarlar", null);
  if (!Array.isArray(notes)) {
    notes = [{ text: "Admin panelga xush kelibsiz!", time: Date.now(), read: false }];
    if (Store.mode === "local") notes.push({ text: "Sinov rejimi yoqilgan. Supabase'ni Sozlamalardan ulang.", time: Date.now(), read: false });
    store("kinonur:xabarlar", notes);
  }

  /* ---------- Formatlash ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const dateText = (d) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
  const timeText = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  function sizeText(bytes) {
    const number = (value) => value.toFixed(value < 10 ? 1 : 0).replace(/\.0$/, "");
    if (bytes >= 1024 ** 3) return `${number(bytes / 1024 ** 3)} GB`;
    if (bytes >= 1024 ** 2) return `${number(bytes / 1024 ** 2)} MB`;
    if (bytes > 0) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return "0 MB";
  }
  const normalize = (text) => String(text).toLowerCase().replace(/[ʻʼ‘’`´']/g, "'");

  /* ---------- Xabar, oyna, menyu ---------- */
  function toast(message, kind = "ok") {
    const node = document.createElement("div");
    node.className = `toast ${kind}`;
    node.textContent = message;
    $("#toasts").append(node);
    setTimeout(() => node.remove(), kind === "err" ? 7000 : 3500);
  }

  function fail(error) {
    if (error?.code === "auth") return showLogin(error.message);
    toast(error?.message || "Noma'lum xato yuz berdi", "err");
  }

  function modal({ title, body, buttons = [], onOpen }) {
    closePop();
    return new Promise((resolve) => {
      const dialog = document.createElement("dialog");
      let result = null;
      const close = (value = null) => {
        result = value;
        dialog.close();
      };
      dialog.className = "modal";
      dialog.innerHTML = `
        <header><h2>${esc(title)}</h2><button type="button" class="icon-btn" data-close aria-label="Yopish">${ic("close")}</button></header>
        <div class="modal-body">${body}</div>
        ${buttons.length ? `<footer>${buttons.map((b, i) => `<button type="button" class="btn ${b.kind || "ghost"}" data-button="${i}">${esc(b.label)}</button>`).join("")}</footer>` : ""}`;
      dialog.addEventListener("click", (event) => {
        const button = event.target.closest("[data-button]");
        if (button) close(buttons[button.dataset.button].value);
        else if (event.target === dialog || event.target.closest("[data-close]")) close();
      });
      dialog.addEventListener("close", () => {
        dialog.remove();
        resolve(result);
      });
      document.body.append(dialog);
      dialog.showModal();
      onOpen?.(dialog, close);
    });
  }

  const confirmBox = (title, text, label, danger = false) =>
    modal({
      title,
      body: `<p>${esc(text)}</p>`,
      buttons: [{ label: "Bekor qilish", value: false }, { label, value: true, kind: danger ? "danger" : "primary" }],
    }).then(Boolean);

  async function promptBox(title, label, placeholder) {
    let input;
    const ok = await modal({
      title,
      body: `<label class="field"><span>${esc(label)}</span><input type="url" placeholder="${esc(placeholder)}"></label>`,
      buttons: [{ label: "Bekor qilish", value: false }, { label: "Qo'shish", value: true, kind: "primary" }],
      onOpen: (dialog, close) => {
        input = $("input", dialog);
        input.focus();
        input.addEventListener("keydown", (event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          close(true);
        });
      },
    });
    return ok ? input.value.trim() : "";
  }

  let pop = null;
  function closePop() {
    if (!pop) return;
    pop.node.remove();
    pop.anchor.setAttribute("aria-expanded", "false");
    pop = null;
  }
  function openPop(anchor, html, onClick) {
    const same = pop?.anchor === anchor;
    closePop();
    if (same) return;
    const node = document.createElement("div");
    node.className = "pop";
    node.innerHTML = html;
    node.addEventListener("click", (event) => {
      const button = event.target.closest("button, a");
      if (!button) return;
      closePop();
      onClick?.(button.dataset.pop);
    });
    document.body.append(node);
    const rect = anchor.getBoundingClientRect();
    const left = Math.max(12, Math.min(rect.right - node.offsetWidth, document.documentElement.clientWidth - node.offsetWidth - 12));
    let top = rect.bottom + 6;
    if (top + node.offsetHeight > innerHeight - 8) top = Math.max(8, rect.top - node.offsetHeight - 6);
    node.style.left = `${left}px`;
    node.style.top = `${top}px`;
    anchor.setAttribute("aria-expanded", "true");
    pop = { node, anchor };
  }

  /* ---------- Xabarnomalar ---------- */
  function renderBell() {
    const unread = notes.filter((n) => !n.read).length;
    const badge = $("#bell-badge");
    badge.textContent = unread;
    badge.hidden = !unread;
    $("#bell").setAttribute("aria-label", unread ? `Xabarnomalar, ${unread} ta yangi` : "Xabarnomalar");
  }
  function notify(text) {
    notes = [{ text, time: Date.now(), read: false }, ...notes].slice(0, 30);
    store("kinonur:xabarlar", notes);
    renderBell();
  }
  function openBell() {
    const list = notes.length
      ? notes.map((n) => {
        const d = new Date(n.time);
        return `<span class="note ${n.read ? "" : "unread"}">${esc(n.text)}<small>${dateText(d)}, ${timeText(d)}</small></span>`;
      }).join("") + `<button type="button" data-pop="clear">${ic("trash")}Hammasini tozalash</button>`
      : `<p class="empty">Xabarnoma yo'q</p>`;
    openPop($("#bell"), list, (action) => {
      if (action !== "clear") return;
      notes = [];
      store("kinonur:xabarlar", notes);
      renderBell();
    });
    if (!pop) return;
    notes = notes.map((n) => ({ ...n, read: true }));
    store("kinonur:xabarlar", notes);
    renderBell();
  }

  /* ---------- Yuqori qism ---------- */
  function renderUser() {
    const name = profile.name || "Admin";
    $("#user-name").textContent = name;
    $("#hello-name").textContent = name;
    $$(".avatar").forEach((node) => {
      const picture = String(profile.avatar).startsWith("data:image/");
      node.style.backgroundImage = picture ? `url("${profile.avatar}")` : "";
      node.textContent = picture ? "" : name.trim().charAt(0).toUpperCase();
    });
  }
  function renderOnline() {
    const status = $("#user-status");
    status.textContent = navigator.onLine ? "Online" : "Oflayn";
    status.classList.toggle("off", !navigator.onLine);
  }
  function tick() {
    const now = new Date();
    $("#today").textContent = dateText(now);
    $("#today").dateTime = now.toISOString().slice(0, 10);
    $("#clock").textContent = timeText(now);
  }

  /* ---------- Ko'rsatkichlar ---------- */
  const addedAt = (film) => Date.parse(film.yaratilgan) || 0;
  const isFresh = (film) => film.holat === "aktiv" && Date.now() - addedAt(film) < 30 * DAY;

  function usedBytes() {
    const files = new Map();
    state.films.forEach((film) => (film.fayllar || []).forEach((file) => files.set(file.path, Number(file.size) || 0)));
    return [...files.values()].reduce((sum, size) => sum + size, 0);
  }

  function spark(node, values) {
    const max = Math.max(...values);
    const range = max - Math.min(...values);
    const points = values.map((v, i) => `${(i * 80) / (values.length - 1)},${range ? 36 - ((v - Math.min(...values)) / range) * 30 : max ? 20 : 36}`);
    node.innerHTML = `<polyline points="${points.join(" ")}" vector-effect="non-scaling-stroke"/>`;
  }

  function renderStats() {
    const films = state.films;
    const fresh = films.filter(isFresh);
    const thisWeek = (film) => Date.now() - addedAt(film) < 7 * DAY;
    const up = (node, count) => {
      node.textContent = count ? `↑ +${count}` : "";
      node.title = count ? "So'nggi 7 kunda" : "";
    };
    $("#stat-total").textContent = films.length;
    up($("#stat-total-up"), films.filter(thisWeek).length);
    $("#stat-new").textContent = fresh.length;
    up($("#stat-new-up"), fresh.filter(thisWeek).length);

    const ends = Array.from({ length: 8 }, (_, i) => Date.now() - (7 - i) * 7 * DAY);
    spark($("#spark-total"), ends.map((end) => films.filter((f) => addedAt(f) <= end).length));
    spark($("#spark-new"), ends.map((end) => films.filter((f) => addedAt(f) <= end && addedAt(f) > end - 7 * DAY).length));

    const used = usedBytes();
    const percent = Math.min(100, (used / Store.STORAGE_LIMIT) * 100);
    const label = used && percent < 1 ? "<1%" : `${Math.round(percent)}%`;
    const width = used ? `${Math.max(2, percent)}%` : "0%";
    $("#stat-size").textContent = sizeText(used);
    $("#storage-used").textContent = sizeText(used);
    $("#stat-size-bar").style.width = width;
    $("#storage-bar").style.width = width;
    $("#donut-text").textContent = label;
    $("#donut").style.setProperty("--p", `${percent}%`);
  }

  async function checkServer() {
    const card = $("#server-card");
    const show = (kind, title, text) => {
      card.classList.toggle("test", kind === "test");
      card.classList.toggle("bad", kind === "bad");
      $("#server-state").textContent = title;
      $("#server-text").textContent = text;
    };
    if (Store.mode === "local") return show("test", "SINOV", "Faqat shu brauzerda");
    const ok = navigator.onLine && (await Store.ping());
    show(ok ? "ok" : "bad", ok ? "ONLINE" : "OFLAYN", ok ? "Barchasi yaxshi!" : "Serverga ulanmadi");
  }

  /* ---------- Ro'yxat ---------- */
  const filmById = (id) => state.films.find((film) => film.id === id);
  const sorted = (films) => [...films].sort((a, b) => addedAt(b) - addedAt(a));

  function visibleFilms() {
    const query = normalize(state.query.trim());
    const [kind, value] = [state.filter.slice(0, 2), state.filter.slice(2)];
    return state.films
      .filter((f) => (kind === "h:" ? f.holat === value : kind === "j:" ? f.janr === value : true))
      .filter((f) => !query || normalize(`${f.nom} ${f.janr} ${f.yil}`).includes(query));
  }

  function renderFilter() {
    const genres = [...new Set([...GENRES, ...state.films.map((f) => f.janr)])];
    const option = (value, label) => `<option value="${esc(value)}">${esc(label)}</option>`;
    $("#filter").innerHTML = option("all", "Barchasi")
      + `<optgroup label="Holati">${Object.entries(STATUS).map(([k, v]) => option(`h:${k}`, v)).join("")}</optgroup>`
      + `<optgroup label="Janr">${genres.map((g) => option(`j:${g}`, g)).join("")}</optgroup>`;
    $("#filter").value = state.filter;
  }

  function renderList() {
    const rows = $("#rows");
    const found = visibleFilms();
    const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
    state.page = Math.min(Math.max(1, state.page), pages);
    const slice = found.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);

    if (state.loadError) {
      rows.innerHTML = `<li class="empty">${esc(state.loadError)}<br><br><button type="button" class="btn ghost" data-action="retry">${ic("refresh")}Qayta urinish</button></li>`;
    } else if (!state.loaded) {
      rows.innerHTML = `<li class="empty">Yuklanmoqda...</li>`;
    } else if (!slice.length) {
      rows.innerHTML = `<li class="empty">${state.films.length ? "Hech narsa topilmadi" : "Hozircha kino yo'q. Birinchisini \"Kino qo'shish\" orqali joylang."}</li>`;
    } else {
      rows.innerHTML = slice.map((f) => `
        <li class="row" data-id="${esc(f.id)}">
          <img alt="">
          <div class="info"><b title="${esc(f.nom)}">${esc(f.nom)}</b><span><span class="tag">${esc(f.janr)}</span>${esc(f.yil)}</span></div>
          <span class="status ${esc(f.holat)}" title="${STATUS[f.holat] || ""}">${STATUS[f.holat] || ""}</span>
          <button type="button" class="btn edit" data-act="edit" aria-label="Tahrirlash: ${esc(f.nom)}">${ic("edit")}<span>Tahrirlash</span></button>
          <button type="button" class="btn del" data-act="delete" aria-label="O'chirish: ${esc(f.nom)}">${ic("trash")}<span>O'chirish</span></button>
          <button type="button" class="more" data-act="more" aria-label="Boshqa amallar: ${esc(f.nom)}" aria-haspopup="true">${ic("more")}</button>
        </li>`).join("");
      $$(".row", rows).forEach((row, i) => {
        const image = $("img", row);
        image.onerror = () => {
          image.onerror = null;
          image.src = PLACEHOLDER;
        };
        Store.thumb(slice[i]).then((src) => (image.src = src));
      });
    }

    const numbers = Array.from({ length: pages }, (_, i) => i + 1)
      .filter((n) => n === 1 || n === pages || Math.abs(n - state.page) <= 1);
    let last = 0;
    $("#pages").innerHTML = found.length
      ? `<button type="button" data-page="${state.page - 1}" aria-label="Oldingi sahifa" ${state.page === 1 ? "disabled" : ""}>‹</button>`
        + numbers.map((n) => {
          const gap = n - last > 1 ? "<span>…</span>" : "";
          last = n;
          return `${gap}<button type="button" data-page="${n}" ${n === state.page ? 'aria-current="page"' : ""}>${n}</button>`;
        }).join("")
        + `<button type="button" data-page="${state.page + 1}" aria-label="Keyingi sahifa" ${state.page === pages ? "disabled" : ""}>›</button>`
      : "";
    const filtered = state.filter !== "all" || state.query.trim();
    $("#list-total").textContent = !state.loaded ? "" : filtered ? `Topildi: ${found.length} / ${state.films.length}` : `Jami: ${state.films.length} ta kino`;
  }

  function renderAll() {
    renderStats();
    renderFilter();
    renderList();
    renderQueue();
    renderBell();
  }

  async function saveChanges(film, changes, message) {
    if (state.saving) return toast("Avval saqlash tugashini kuting", "err");
    try {
      const saved = await Store.save({ ...film, ...changes, yangilangan: new Date().toISOString() }, false);
      state.films = state.films.map((f) => (f.id === saved.id ? saved : f));
      // Ochiq turgan forma eski qiymatlarni qaytarib yubormasin
      if (state.editing === saved.id) {
        if ("holat" in changes) field("holat").value = saved.holat;
        if ("hero" in changes) field("hero").checked = saved.hero;
        paintStatus();
      }
      renderAll();
      toast(message);
    } catch (error) {
      fail(error);
    }
  }

  async function copyFilm(film) {
    if (state.saving) return toast("Avval saqlash tugashini kuting", "err");
    const nom = `${film.nom} (nusxa)`.slice(0, 200);
    const now = new Date().toISOString();
    const copy = {
      ...film, nom, holat: "qoralama", hero: false, hafta: false, yaratilgan: now, yangilangan: now,
      id: Store.slug(nom, [...state.films.map((f) => f.id), ...DEMO_IDS]),
    };
    // Namuna kinoning rasmi id bo'yicha topiladi, nusxaga aniq yo'lini yozamiz
    if (!copy.poster && DEMO_IDS.has(film.id)) copy.poster = `images/${film.id}.webp`;
    try {
      const saved = await Store.save(copy, true);
      state.films = sorted([saved, ...state.films]);
      state.page = 1;
      renderAll();
      toast("Nusxa qoralama sifatida saqlandi");
    } catch (error) {
      fail(error);
    }
  }

  async function copyLink(film) {
    const link = new URL(`film.html?id=${encodeURIComponent(film.id)}`, location.href).href;
    try {
      await navigator.clipboard.writeText(link);
      toast("Havola nusxalandi");
    } catch {
      modal({ title: "Kino havolasi", body: `<p>${esc(link)}</p>` });
    }
  }

  function moreMenu(anchor, film) {
    const hidden = film.holat === "qoralama";
    openPop(anchor, `
      ${hidden ? "" : `<a data-pop="view" href="film.html?id=${encodeURIComponent(film.id)}" target="_blank" rel="noopener">${ic("external")}Saytda ko'rish</a>`}
      <button type="button" data-pop="status">${ic(hidden ? "check" : "close")}${hidden ? "Aktiv qilish" : "Qoralamaga o'tkazish"}</button>
      <button type="button" data-pop="week">${ic("star")}${film.hafta ? "Hafta tanlovidan olish" : "Hafta tanloviga qo'shish"}</button>
      <button type="button" data-pop="hero">${ic("image")}${film.hero ? "Slayderdan olish" : "Slayderga qo'shish"}</button>
      <button type="button" data-pop="copy">${ic("plus")}Nusxa olish</button>
      ${hidden ? "" : `<button type="button" data-pop="link">${ic("link")}Havolani nusxalash</button>`}`, (action) => {
      if (action === "status") saveChanges(film, { holat: hidden ? "aktiv" : "qoralama" }, hidden ? "Kino endi saytda ko'rinadi" : "Kino saytdan yashirildi");
      if (action === "week") saveChanges(film, { hafta: !film.hafta }, film.hafta ? "Hafta tanlovidan olindi" : "Hafta tanloviga qo'shildi");
      if (action === "hero") saveChanges(film, { hero: !film.hero }, film.hero ? "Slayderdan olindi" : "Slayderga qo'shildi");
      if (action === "copy") copyFilm(film);
      if (action === "link") copyLink(film);
    });
  }

  async function removeFilm(film) {
    if (state.saving) return toast("Avval saqlash tugashini kuting", "err");
    const ok = await confirmBox("Kinoni o'chirish", `"${film.nom}" butunlay o'chiriladi. Buni qaytarib bo'lmaydi.`, "O'chirish", true);
    if (!ok) return;
    try {
      await Store.remove(film);
    } catch (error) {
      return fail(error);
    }
    state.films = state.films.filter((f) => f.id !== film.id);
    if (state.editing === film.id) resetForm();
    renderAll();
    toast("Kino o'chirildi");
    notify(`"${film.nom}" o'chirildi`);
    Store.removeFiles((film.fayllar || []).map((f) => f.path), state.films)
      .catch(() => toast("Kino o'chdi, lekin uning fayllari serverda qoldi", "err"));
  }

  /* ---------- Forma ---------- */
  function fillSelects(film) {
    const fill = (name, list, current, empty) => {
      const values = current && !list.includes(current) ? [...list, current] : list;
      field(name).innerHTML = (empty ? `<option value="">${empty}</option>` : "")
        + values.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join("");
    };
    fill("janr", GENRES, film?.janr, "Tanlang");
    fill("til", LANGS, film?.til, "Tanlang");
  }

  function paintStatus() {
    $("#status-dot").className = `dot ${field("holat").value}`;
  }
  function paintEditor() {
    const empty = !editor.textContent.trim() && !editor.querySelector("img, li");
    editor.dataset.empty = String(empty);
  }

  function setError(name, message = "") {
    const wrap = name === "tavsif" ? $("#desc-field") : field(name).closest(".field");
    wrap.classList.toggle("invalid", Boolean(message));
    $(".error", wrap).textContent = message;
    (name === "tavsif" ? editor : field(name)).setAttribute("aria-invalid", String(Boolean(message)));
  }
  const clearErrors = () => ["nom", "janr", "yil", "til", "davomiyligi", "holat", "tavsif", "havola", "youtube"].forEach((n) => setError(n));

  function renderDrops() {
    const poster = state.poster || state.demoPoster;
    const posterDrop = $("#poster-drop");
    $(".drop-empty", posterDrop).hidden = Boolean(poster);
    $(".drop-full", posterDrop).hidden = !poster;
    if (poster) {
      $(".drop-full img", posterDrop).src = poster.preview || PLACEHOLDER;
      $(".drop-full small", posterDrop).textContent = poster.label;
    }
    $('[data-action="clear-poster"]').hidden = !state.poster;

    const videoDrop = $("#video-drop");
    $(".drop-empty", videoDrop).hidden = Boolean(state.video);
    $(".drop-full", videoDrop).hidden = !state.video;
    if (state.video) {
      $(".drop-full b", videoDrop).textContent = state.video.file.name;
      $(".drop-full small", videoDrop).textContent = `${state.video.quality}p • ${sizeText(state.video.file.size)}`;
    }
    $('[data-action="clear-video"]').hidden = !state.video;

    const existing = QUALITIES.filter((q) => state.videos[q]);
    $("#videos").hidden = !existing.length;
    $("#videos").innerHTML = existing.length
      ? "Mavjud video: " + existing.map((q) => `<span>${q}p<button type="button" data-quality="${q}" aria-label="${q}p videoni olib tashlash">${ic("close")}</button></span>`).join("")
      : "";
  }

  function resetForm() {
    state.ticket++;
    state.editing = null;
    state.poster = state.demoPoster = state.video = null;
    state.videos = {};
    state.dirty = false;
    form.reset();
    fillSelects();
    field("yil").value = new Date().getFullYear();
    field("til").value = LANGS[0];
    field("holat").value = "aktiv";
    editor.innerHTML = "";
    $("#form-title").textContent = "Yangi kino qo'shish";
    $("#submit span").textContent = "Saytga joylash";
    $("#reset-label").textContent = "Tozalash";
    clearErrors();
    paintStatus();
    paintEditor();
    renderDrops();
  }

  const mayDiscard = async () =>
    !state.dirty || confirmBox("Saqlanmagan o'zgarishlar", "Formadagi o'zgarishlar yo'qoladi. Davom etasizmi?", "Ha, tozalash", true);

  function showForm() {
    if (location.hash === "#royxat" || location.hash === "#yuklamalar" || location.hash === "#sozlamalar" || location.hash === "#profil") {
      location.hash = "qoshish";
    } else {
      $("#form-card").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  async function editFilm(film) {
    if (state.saving) return toast("Avval saqlash tugashini kuting", "err");
    if (state.editing === film.id) return showForm();
    if (!(await mayDiscard())) return;
    resetForm();
    const ticket = state.ticket;
    state.editing = film.id;
    fillSelects(film);
    field("nom").value = film.nom;
    field("janr").value = film.janr;
    field("yil").value = film.yil;
    field("til").value = film.til || "";
    field("davomiyligi").value = film.davomiyligi || "";
    field("holat").value = film.holat;
    field("youtube").value = film.youtube ? `https://youtu.be/${film.youtube}` : "";
    field("hero").checked = Boolean(film.hero);
    editor.innerHTML = Store.cleanHtml(film.tavsif);
    state.videos = { ...(film.video || {}) };
    $("#form-title").textContent = "Kinoni tahrirlash";
    $("#submit span").textContent = "O'zgarishlarni saqlash";
    $("#reset-label").textContent = "Bekor qilish";
    // Poster manzili darhol yoziladi: rasm yuklanmasdan saqlansa ham yo'qolmaydi
    if (film.poster) state.poster = { ref: film.poster, preview: "", label: "Hozirgi poster" };
    else if (DEMO_IDS.has(film.id)) state.demoPoster = { preview: `images/${film.id}.webp`, label: "Saytdagi rasm" };
    paintStatus();
    paintEditor();
    renderDrops();
    showForm();

    if (!film.poster) return;
    const preview = await Store.thumb(film);
    if (ticket !== state.ticket || state.poster?.ref !== film.poster) return;
    state.poster.preview = preview;
    renderDrops();
  }

  async function fillSample() {
    if (state.saving) return;
    if ((state.editing || state.dirty) && !(await mayDiscard())) return;
    resetForm();
    field("nom").value = "Insonlar Orzusi";
    field("janr").value = "Drama";
    field("davomiyligi").value = 120;
    editor.innerHTML = "<p>Kichik shaharchadan chiqqan uch do'st katta orzusi sari yo'lga chiqadi. Yo'lda ular <b>haqiqiy do'stlik</b> nimaligini bilib oladi.</p>";
    state.dirty = true;
    paintEditor();
    toast("Namuna to'ldirildi");
  }

  /* ---------- Poster va video tanlash ---------- */
  async function pickPoster(file) {
    if (!file || state.saving) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return toast("Faqat JPG, PNG yoki WEBP rasm tanlang", "err");
    if (file.size > 25 * 1024 * 1024) return toast("Rasm juda katta (25 MB dan oshmasin)", "err");
    const ticket = state.ticket;
    let bitmap;
    try {
      bitmap = await createImageBitmap(file);
    } catch {
      return toast("Rasmni o'qib bo'lmadi. Boshqa fayl tanlang.", "err");
    }
    const scale = Math.min(1, 800 / bitmap.width, 1200 / bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    context.fillStyle = "#0b0620";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (ticket !== state.ticket) return;
    if (!blob) return toast("Rasmni tayyorlab bo'lmadi", "err");
    state.poster = { blob, preview: URL.createObjectURL(blob), label: `${canvas.width}×${canvas.height} • ${sizeText(blob.size)}` };
    state.dirty = true;
    renderDrops();
  }

  function probe(source) {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      let timer = 0;
      const finish = (ok, value) => {
        clearTimeout(timer);
        video.onloadedmetadata = video.onerror = null;
        video.removeAttribute("src");
        video.load();
        (ok ? resolve : reject)(value);
      };
      video.preload = "metadata";
      video.muted = true;
      video.onloadedmetadata = () =>
        video.videoWidth
          ? finish(true, { width: video.videoWidth, height: video.videoHeight, duration: video.duration })
          : finish(false, new Error("Video tasvir topilmadi"));
      video.onerror = () => finish(false, new Error("Video ochilmadi"));
      timer = setTimeout(() => finish(false, new Error("Video javob bermadi")), 12000);
      video.src = source;
    });
  }
  const qualityOf = ({ width, height }) => (width >= 1600 || height >= 900 ? "1080" : width >= 1100 || height >= 650 ? "720" : "480");
  const minutesOf = ({ duration }) => (Number.isFinite(duration) && duration > 0 ? Math.min(1000, Math.max(1, Math.round(duration / 60))) : 0);

  async function pickVideo(file) {
    if (!file || state.saving) return;
    const name = file.name.toLowerCase();
    if (name.endsWith(".mkv") || /matroska/.test(file.type)) {
      return toast("MKV brauzerda ishlamaydi. Videoni MP4 formatiga o'girib yuklang.", "err");
    }
    const type = file.type || (name.endsWith(".mp4") ? "video/mp4" : name.endsWith(".webm") ? "video/webm" : "");
    if (type !== "video/mp4" && type !== "video/webm") return toast("Faqat MP4 yoki WEBM video tanlang", "err");
    if (file.size > Store.FILE_LIMIT) {
      return toast(`Fayl ${sizeText(file.size)}. Tekin tarifda chegara 50 MB. Katta kino uchun havola yozing.`, "err");
    }
    const ready = file.type ? file : new File([file], file.name, { type });
    const ticket = state.ticket;
    const address = URL.createObjectURL(ready);
    try {
      const info = await probe(address);
      if (ticket !== state.ticket) return;
      state.video = { file: ready, quality: qualityOf(info) };
      if (!field("davomiyligi").value) field("davomiyligi").value = minutesOf(info) || "";
      state.dirty = true;
      renderDrops();
    } catch {
      toast("Bu videoni brauzer o'ynata olmadi. H.264 kodekli MP4 yuklang.", "err");
    } finally {
      URL.revokeObjectURL(address);
    }
  }

  const isYoutube = (value) => /^https?:\/\/([\w-]+\.)*(youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(value);

  function moveYoutubeLink() {
    const value = field("havola").value.trim();
    if (!isYoutube(value) || !Store.youtubeId(value) || field("youtube").value.trim()) return;
    field("youtube").value = value;
    field("havola").value = "";
    setError("havola");
    toast("YouTube havolasi treyler maydoniga ko'chirildi");
  }

  /* ---------- Saqlash ---------- */
  function validate(v) {
    const errors = {};
    const whole = (text, min, max) => /^\d+$/.test(text) && Number(text) >= min && Number(text) <= max;
    if (!v.nom) errors.nom = "Kino nomini yozing";
    if (!v.janr) errors.janr = "Janrni tanlang";
    if (!whole(v.yil, 1888, 2100)) errors.yil = "1888 dan 2100 gacha";
    if (!v.til && v.holat !== "tez-kunda") errors.til = "Tilni tanlang";
    if (field("davomiyligi").validity.badInput || (v.davomiyligi && !whole(v.davomiyligi, 1, 1000))) errors.davomiyligi = "1 dan 1000 gacha";
    if (!Store.plainText(v.tavsif)) errors.tavsif = "Kino haqida qisqacha yozing";
    else if (v.tavsif.length > 20000) errors.tavsif = "Tavsif juda uzun";
    if (v.youtube && !Store.youtubeId(v.youtube)) errors.youtube = "YouTube havolasi noto'g'ri";
    if (v.havola) {
      let link = null;
      try {
        link = new URL(v.havola);
      } catch {
        /* pastda xato beriladi */
      }
      if (!link || link.protocol !== "https:") errors.havola = "Havola https:// bilan boshlansin";
      else if (/\.mkv$/i.test(link.pathname)) errors.havola = "MKV brauzerda ishlamaydi";
      else if (isYoutube(v.havola)) errors.havola = "Bu YouTube havolasi, treyler maydoniga yozing";
    }
    return errors;
  }

  function setSaving(on, label) {
    state.saving = on;
    form.inert = on;
    $("#submit").disabled = on;
    $("#submit span").textContent = on ? label : state.editing ? "O'zgarishlarni saqlash" : "Saytga joylash";
  }

  async function runUpload(blob, details) {
    const item = { id: `${Date.now()}-${Math.random()}`, progress: 0, status: "yuklanmoqda", ...details };
    state.uploads = [item, ...state.uploads].slice(0, 10);
    const job = Store.upload(blob, (progress) => {
      item.progress = progress;
      paintProgress(item);
    });
    item.abort = job.abort;
    renderQueue();
    try {
      const result = await job.promise;
      item.status = "tayyor";
      item.progress = 1;
      return { ...result, item };
    } catch (error) {
      item.status = error.name === "AbortError" ? "bekor" : "xato";
      item.note = error.name === "AbortError" ? "Bekor qilindi" : error.message;
      throw error;
    } finally {
      renderQueue();
    }
  }

  async function saveFilm() {
    if (state.saving) return;
    if (!state.loaded) return toast("Ro'yxat hali yuklanmagan", "err");
    moveYoutubeLink();
    const values = {
      nom: field("nom").value.trim().replace(/\s+/g, " "),
      janr: field("janr").value,
      yil: field("yil").value.trim(),
      til: field("til").value,
      davomiyligi: field("davomiyligi").value.trim(),
      holat: field("holat").value,
      youtube: field("youtube").value.trim(),
      havola: field("havola").value.trim(),
      tavsif: Store.cleanHtml(editor.innerHTML),
    };
    const errors = validate(values);
    clearErrors();
    Object.entries(errors).forEach(([name, message]) => setError(name, message));
    const first = Object.keys(errors)[0];
    if (first) {
      (first === "tavsif" ? editor : field(first)).focus();
      return toast("Qizil bilan belgilangan joylarni to'ldiring", "err");
    }

    const film = state.editing ? filmById(state.editing) : null;
    if (state.editing && !film) {
      resetForm();
      return toast("Bu kino ro'yxatda yo'q, o'chirilgan bo'lishi mumkin", "err");
    }
    const twin = state.films.find((f) => f.id !== film?.id && normalize(f.nom) === normalize(values.nom) && String(f.yil) === values.yil);
    if (twin && !(await confirmBox("Shunday kino bor", `"${twin.nom}" (${twin.yil}) ro'yxatda turibdi. Baribir saqlansinmi?`, "Saqlash"))) return;

    const uploaded = [];
    setSaving(true, "Saqlanmoqda...");
    try {
      const videos = { ...state.videos };
      let minutes = Number(values.davomiyligi) || null;
      if (values.havola) {
        let info = null;
        try {
          info = await probe(values.havola);
        } catch {
          const ok = await confirmBox("Video ochilmadi", "Havoladagi videoni hozir ochib bo'lmadi. Havola to'g'ridan-to'g'ri .mp4 faylga olib borishi kerak. Baribir saqlansinmi?", "Baribir saqlash");
          if (!ok) return;
        }
        const quality = info ? qualityOf(info) : "720";
        if (state.video?.quality === quality) {
          setError("havola", `Fayl ham, havola ham ${quality}p. Bittasini qoldiring.`);
          return;
        }
        videos[quality] = values.havola;
        minutes ||= (info && minutesOf(info)) || null;
      }

      let poster = state.poster?.ref || "";
      if (state.poster?.blob) {
        const result = await runUpload(state.poster.blob, {
          name: `${values.nom} posteri`, meta: sizeText(state.poster.blob.size), thumb: state.poster.preview,
        });
        uploaded.push(result);
        poster = result.url;
      }
      if (state.video) {
        const { file, quality } = state.video;
        const result = await runUpload(file, {
          name: file.name, meta: `${quality}p • ${sizeText(file.size)}`, thumb: (state.poster || state.demoPoster)?.preview,
        });
        uploaded.push(result);
        videos[quality] = result.url;
      }

      const now = new Date().toISOString();
      const base = film || {
        id: Store.slug(values.nom, [...state.films.map((f) => f.id), ...DEMO_IDS]),
        hafta: false,
        yaratilgan: now,
      };
      const files = [...(base.fayllar || []), ...uploaded.map(({ path, url, size }) => ({ path, url, size }))];
      const referenced = new Set([poster, ...Object.values(videos)]);
      const record = {
        ...base,
        nom: values.nom,
        janr: values.janr,
        yil: Number(values.yil),
        til: values.til,
        davomiyligi: minutes,
        holat: values.holat,
        tavsif: values.tavsif,
        poster,
        video: Object.keys(videos).length ? videos : null,
        youtube: values.youtube ? Store.youtubeId(values.youtube) : "",
        hero: field("hero").checked,
        fayllar: files.filter((f) => referenced.has(f.url)),
        yangilangan: now,
      };

      $("#submit span").textContent = "Saqlanmoqda...";
      const saved = await Store.save(record, !film);
      state.films = sorted([saved, ...state.films.filter((f) => f.id !== saved.id)]);
      if (!film) state.page = 1;

      const dropped = files.filter((f) => !referenced.has(f.url)).map((f) => f.path);
      Store.removeFiles(dropped, state.films).catch(() => toast("Eski fayl serverda qoldi", "err"));

      const hidden = saved.holat === "qoralama";
      toast(hidden ? "Qoralama saqlandi (saytda ko'rinmaydi)" : film ? "O'zgarishlar saqlandi" : "Kino saytga joylandi 🚀");
      notify(`"${saved.nom}" ${film ? "yangilandi" : "qo'shildi"}`);
      resetForm();
      renderAll();
    } catch (error) {
      // Kino saqlanmadi: yuklab ulgurgan fayllarni tozalaymiz
      uploaded.forEach(({ item }) => {
        item.status = "bekor";
        item.note = "Kino saqlanmadi";
      });
      Store.removeFiles(uploaded.map((u) => u.path), state.films).catch(() => {});
      renderQueue();
      if (error.name === "AbortError") toast("Yuklash bekor qilindi. Forma saqlanib qoldi.", "err");
      else fail(error);
    } finally {
      setSaving(false);
    }
  }

  /* ---------- Yuklamalar ---------- */
  const NOTE = { tayyor: "Tayyor", bekor: "Bekor qilindi", xato: "Xato" };

  function renderQueue() {
    const active = state.uploads.filter((u) => u.status === "yuklanmoqda").length;
    $("#upload-badge").textContent = active;
    $("#upload-badge").hidden = !active;
    $("#queue").innerHTML = state.uploads.length
      ? state.uploads.map((u) => {
        const busy = u.status === "yuklanmoqda";
        const percent = Math.round(u.progress * 100);
        return `
          <li class="${u.status}" data-upload="${esc(u.id)}">
            <span class="thumb">${u.thumb ? `<img src="${esc(u.thumb)}" alt="">` : ic("film")}</span>
            <div class="info"><b>${esc(u.name)}</b><small>${esc(u.meta)}${busy ? "" : ` • ${esc(u.note || NOTE[u.status])}`}</small>
              <span class="meter"><span style="width:${percent}%"></span></span></div>
            <span class="pct">${percent}%</span>
            <button type="button" class="icon-btn" data-act="${busy ? "cancel" : "dismiss"}" aria-label="${busy ? "Yuklashni bekor qilish" : "Ro'yxatdan olib tashlash"}">${ic("close")}</button>
          </li>`;
      }).join("")
      : `<li class="empty">Hozircha yuklash yo'q. Poster yoki video tanlab, kinoni saqlang.</li>`;
  }

  function paintProgress(item) {
    if (state.saving && item.status === "yuklanmoqda") $("#submit span").textContent = `Yuklanmoqda ${Math.round(item.progress * 100)}%`;
    const row = $$("#queue li").find((li) => li.dataset.upload === item.id);
    if (!row) return;
    const percent = Math.round(item.progress * 100);
    $(".meter span", row).style.width = `${percent}%`;
    $(".pct", row).textContent = `${percent}%`;
  }

  /* ---------- Statistika va zaxira ---------- */
  function bars(title, entries) {
    const max = Math.max(1, ...entries.map((e) => e[1]));
    return `<div class="bars"><h3>${esc(title)}</h3>${entries.map(([label, count]) =>
      `<div class="bar-row"><span>${esc(label)}</span><span class="meter"><span style="width:${(count / max) * 100}%"></span></span><b>${count}</b></div>`).join("") || "<p>Ma'lumot yo'q</p>"}</div>`;
  }
  function showStatistics() {
    const count = (key) => {
      const map = new Map();
      state.films.forEach((f) => map.set(f[key], (map.get(f[key]) || 0) + 1));
      return [...map.entries()];
    };
    modal({
      title: "Statistika",
      body: `<p>Jami: <b>${state.films.length}</b> ta kino. Videosi bor: <b>${state.films.filter((f) => f.video).length}</b> ta. Treyleri bor: <b>${state.films.filter((f) => f.youtube).length}</b> ta.</p>`
        + bars("Holati bo'yicha", Object.entries(STATUS).map(([k, v]) => [v, state.films.filter((f) => f.holat === k).length]))
        + bars("Janr bo'yicha", count("janr").sort((a, b) => b[1] - a[1]))
        + bars("Yil bo'yicha", count("yil").sort((a, b) => b[0] - a[0])),
    });
  }

  function exportBackup() {
    const content = JSON.stringify({ ilova: "kinonur", versiya: 1, sana: new Date().toISOString(), filmlar: state.films }, null, 2);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([content], { type: "application/json" }));
    link.download = `kinonur-zaxira-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    toast("Zaxira nusxa yuklab olindi");
  }

  // Zaxiradagi har bir yozuv tekshiriladi; yaroqsizi o'tkazib yuboriladi
  function readFilm(raw) {
    if (!raw || typeof raw !== "object") return null;
    const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
    const local = Store.mode === "local";
    const source = (value) => (typeof value === "string" && /^(https:\/\/|idb:[a-z0-9]+$|videos\/[\w.-]+$|images\/[\w.-]+$)/.test(value)
      && (local || !value.startsWith("idb:")) ? value : "");
    const yil = Number(raw.yil);
    const minutes = Number(raw.davomiyligi);
    if (!/^[a-z0-9-]{1,80}$/.test(raw.id) || !text(raw.nom, 200) || !Number.isInteger(yil) || yil < 1888 || yil > 2100 || !Object.hasOwn(STATUS, raw.holat)) return null;
    const video = Object.fromEntries(QUALITIES.map((q) => [q, source(raw.video?.[q])]).filter(([, value]) => value));
    const date = (value) => (Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : new Date().toISOString());
    return {
      id: raw.id, nom: text(raw.nom, 200), janr: text(raw.janr, 60) || "Drama", yil, til: text(raw.til, 60),
      davomiyligi: Number.isInteger(minutes) && minutes >= 1 && minutes <= 1000 ? minutes : null,
      holat: raw.holat, tavsif: Store.cleanHtml(text(raw.tavsif, 20000)), poster: source(raw.poster),
      video: Object.keys(video).length ? video : null, youtube: Store.youtubeId(text(raw.youtube, 100)),
      hero: raw.hero === true, hafta: raw.hafta === true,
      fayllar: (Array.isArray(raw.fayllar) ? raw.fayllar : [])
        .filter((f) => /^(idb:[a-z0-9]+|(video|poster)\/[a-z0-9]+\.(jpg|png|webp|mp4|webm))$/.test(f?.path) && (local || !f.path.startsWith("idb:")))
        .map((f) => ({ path: f.path, url: source(f.url), size: Number(f.size) || 0 })),
      yaratilgan: date(raw.yaratilgan), yangilangan: date(raw.yangilangan),
      ...(text(raw.kelish, 40) && { kelish: text(raw.kelish, 40) }),
    };
  }

  async function importBackup(file) {
    if (state.saving || !state.loaded) return toast("Hozir tiklab bo'lmaydi, biroz kuting", "err");
    let list;
    try {
      const data = JSON.parse(await file.text());
      if (data?.ilova !== "kinonur" || !Array.isArray(data.filmlar)) throw new Error();
      list = data.filmlar;
    } catch {
      return toast("Bu KinoNur zaxira fayli emas", "err");
    }
    const films = list.map(readFilm).filter(Boolean);
    if (!films.length) return toast("Faylda yaroqli kino topilmadi", "err");
    const skipped = list.length - films.length;
    const ok = await confirmBox("Zaxiradan tiklash",
      `${films.length} ta kino tiklanadi${skipped ? `, ${skipped} ta yaroqsiz yozuv tashlab ketiladi` : ""}. Bir xil nomli kinolar zaxiradagi holatiga qaytadi, qolganlari o'zgarmaydi.`, "Tiklash");
    if (!ok) return;
    let done = 0;
    let problem = null;
    for (const film of films) {
      try {
        await Store.save(film, !filmById(film.id));
        done++;
      } catch (error) {
        problem = error;
        break;
      }
    }
    resetForm();
    await load();
    if (problem) return fail(problem);
    toast(`${done} ta kino tiklandi`);
    notify(`Zaxiradan ${done} ta kino tiklandi`);
  }

  function showBackup() {
    if (!state.loaded) return toast("Ro'yxat hali yuklanmagan", "err");
    modal({
      title: "Zaxira nusxa",
      body: `<p>Kinolar ro'yxati JSON faylga saqlanadi. Yuklangan poster va videolarning o'zi bu faylga kirmaydi.</p>
        <div class="buttons"><button type="button" class="btn primary" data-export>${ic("download")}Yuklab olish</button>
        <label class="btn ghost">${ic("refresh")}Fayldan tiklash<input type="file" accept=".json,application/json" hidden></label></div>`,
      onOpen: (dialog, close) => {
        $("[data-export]", dialog).addEventListener("click", () => {
          exportBackup();
          close();
        });
        $("input", dialog).addEventListener("change", (event) => {
          const file = event.target.files[0];
          close();
          if (file) importBackup(file);
        });
      },
    });
  }

  function showAbout() {
    modal({
      title: "KinoNur Media",
      body: `<p><b>Admin Panel v1.0</b></p><p>Kinolarni qo'shish, tahrirlash va saytga joylash uchun boshqaruv paneli.</p>
        <p>Rejim: <b>${Store.mode === "local" ? "sinov (shu brauzerda)" : "Supabase (server)"}</b>. Kinolar soni: <b>${state.films.length}</b>.</p>`,
    });
  }

  /* ---------- Sozlamalar va profil sahifalari ---------- */
  function renderSettings() {
    const local = Store.mode === "local";
    $("#settings").innerHTML = `
      <section class="card">
        <header class="card-head"><h2>${ic("info")}Holat</h2></header>
        <div class="panel-body">
          ${local
        ? `<p><b>Sinov rejimi.</b> Qo'shgan kinolaringiz faqat shu brauzerda ko'rinadi, boshqa odamlar ko'rmaydi.</p>`
        : `<p>Ulangan server: <code>${esc(Store.host)}</code></p><button type="button" class="btn ghost" data-action="test-server">${ic("refresh")}Ulanishni tekshirish</button>`}
        </div>
      </section>
      <section class="card">
        <header class="card-head"><h2>${ic("database")}Supabase'ni ulash</h2></header>
        <div class="panel-body">
          <ol>
            <li><b>supabase.com</b> saytida tekin loyiha oching.</li>
            <li>SQL Editor'da <code>supabase.sql</code> faylini ishga tushiring.</li>
            <li>Authentication bo'limida o'zingizga foydalanuvchi yarating va yangi ro'yxatdan o'tishni o'chiring.</li>
            <li>O'sha foydalanuvchini admin qiling (buyrug'i README'da).</li>
            <li><code>config.js</code> ga loyiha manzili va <b>publishable</b> kalitni yozing.</li>
          </ol>
          <p><b>Diqqat:</b> <code>secret</code> yoki <code>service_role</code> kalitni hech qachon saytga qo'ymang.</p>
        </div>
      </section>
      ${local ? `
      <section class="card">
        <header class="card-head"><h2>${ic("refresh")}Sinov ma'lumotlari</h2></header>
        <div class="panel-body">
          <p>Shu brauzerdagi barcha o'zgarish va yuklangan fayllarni o'chirib, boshlang'ich namunaga qaytaradi.</p>
          <button type="button" class="btn danger" data-action="reset-local">${ic("trash")}Boshiga qaytarish</button>
        </div>
      </section>` : ""}`;
  }

  function renderProfile() {
    const remote = Store.mode === "supabase";
    $("#profile").innerHTML = `
      <section class="card">
        <header class="card-head"><h2>${ic("user")}Profil</h2></header>
        <div class="panel-body">
          <div class="profile-top">
            <span class="avatar"></span>
            <div class="buttons">
              <label class="btn ghost">${ic("image")}Rasm tanlash<input type="file" id="avatar-file" accept="image/jpeg,image/png,image/webp" hidden></label>
              ${profile.avatar ? `<button type="button" class="btn ghost" data-action="clear-avatar">${ic("trash")}Rasmni o'chirish</button>` : ""}
            </div>
          </div>
          <label class="field"><span>Ism</span><input type="text" id="name-input" maxlength="30" value="${esc(profile.name)}"></label>
          <button type="button" class="btn primary" data-action="save-name">Saqlash</button>
          <p>Ism va rasm faqat shu brauzerda saqlanadi.</p>
        </div>
      </section>
      <section class="card">
        <header class="card-head"><h2>${ic("gear")}Kirish</h2></header>
        <div class="panel-body">
          ${remote ? `
            <p>Email: <b>${esc(Store.session()?.email)}</b></p>
            <label class="field"><span>Yangi parol</span><input type="password" id="pass-new" autocomplete="new-password"></label>
            <label class="field"><span>Parolni takrorlang</span><input type="password" id="pass-again" autocomplete="new-password"></label>
            <div class="buttons">
              <button type="button" class="btn primary" data-action="password">Parolni almashtirish</button>
              <button type="button" class="btn ghost" data-action="logout">${ic("logout")}Chiqish</button>
            </div>`
        : `<p>Sinov rejimida parol yo'q. Supabase ulangach, panelga faqat sizning email va parolingiz bilan kiriladi.</p>`}
        </div>
      </section>`;
    renderUser();
  }

  async function pickAvatar(file) {
    if (!file) return;
    let bitmap;
    try {
      bitmap = await createImageBitmap(file);
    } catch {
      return toast("Rasmni o'qib bo'lmadi", "err");
    }
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 160;
    canvas.getContext("2d").drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 160, 160);
    bitmap.close();
    saveProfile({ avatar: canvas.toDataURL("image/jpeg", 0.85) }, "Rasm saqlandi");
  }

  function saveProfile(changes, message) {
    Object.assign(profile, changes);
    if (!store("kinonur:profil", profile)) return toast("Brauzer xotirasiga yozib bo'lmadi", "err");
    renderProfile();
    toast(message);
  }

  async function changePassword(button) {
    const first = $("#pass-new").value;
    if (first.length < 8) return toast("Parol kamida 8 ta belgi bo'lsin", "err");
    if (first !== $("#pass-again").value) return toast("Ikkala parol bir xil emas", "err");
    button.disabled = true;
    try {
      await Store.updatePassword(first);
      renderProfile();
      toast("Parol almashtirildi");
    } catch (error) {
      button.disabled = false;
      fail(error);
    }
  }

  async function logout() {
    if (state.saving) return toast("Avval saqlash tugashini kuting", "err");
    if (!(await mayDiscard())) return;
    await Store.signOut();
    resetForm();
    state.films = [];
    state.loaded = false;
    location.hash = "";
    showLogin();
  }

  /* ---------- Amallar ---------- */
  const goToList = (reset) => {
    if (reset) {
      state.filter = "all";
      state.query = "";
      state.page = 1;
      $("#top-search").value = $("#list-search").value = "";
      renderFilter();
      renderList();
    }
    if (location.hash === "#royxat") scrollTo(0, 0);
    else location.hash = "royxat";
  };

  const actions = {
    about: showAbout,
    sample: fillSample,
    async reset() {
      if (state.saving || !(await mayDiscard())) return;
      resetForm();
    },
    "clear-poster"() {
      state.poster = null;
      state.dirty = true;
      renderDrops();
    },
    "clear-video"() {
      state.video = null;
      state.dirty = true;
      renderDrops();
    },
    "all-films": () => goToList(true),
    statistics: showStatistics,
    backup: showBackup,
    settings: () => (location.hash = "sozlamalar"),
    retry: () => load(),
    async "test-server"() {
      const ok = await Store.ping();
      toast(ok ? "Server javob berdi" : "Serverga ulanib bo'lmadi", ok ? "ok" : "err");
      checkServer();
    },
    async "reset-local"() {
      if (state.saving) return toast("Avval saqlash tugashini kuting", "err");
      if (!(await confirmBox("Boshiga qaytarish", "Shu brauzerda qo'shilgan barcha kinolar va fayllar o'chadi.", "O'chirish", true))) return;
      await Store.resetLocal();
      state.uploads = [];
      resetForm();
      await load();
      toast("Namuna holatiga qaytarildi");
    },
    "save-name"() {
      const name = $("#name-input").value.trim();
      if (!name) return toast("Ismni yozing", "err");
      saveProfile({ name }, "Ism saqlandi");
    },
    "clear-avatar": () => saveProfile({ avatar: "" }, "Rasm o'chirildi"),
    password: changePassword,
    logout,
  };

  /* ---------- Sahifa almashishi ---------- */
  const ROUTES = ["dashboard", "qoshish", "royxat", "yuklamalar", "sozlamalar", "profil"];

  function setDrawer(open) {
    $("#side").classList.toggle("open", open);
    $("#scrim").hidden = !open;
    $("#burger").setAttribute("aria-expanded", String(open));
  }

  function route() {
    const hash = location.hash.slice(1);
    const name = ROUTES.includes(hash) ? hash : "dashboard";
    $$("[data-views]").forEach((node) => (node.hidden = !node.dataset.views.split(" ").includes(name)));
    $(".row-main").classList.toggle("single", name !== "dashboard");
    $(".row-bottom").classList.toggle("single", name !== "dashboard");
    $$(".nav a[data-route]").forEach((a) => {
      if (a.dataset.route === name) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (name === "sozlamalar") renderSettings();
    if (name === "profil") renderProfile();
    closePop();
    setDrawer(false);
    scrollTo(0, 0);
  }

  /* ---------- Kirish ---------- */
  function showLogin(message = "") {
    closePop();
    setDrawer(false);
    $$("dialog").forEach((d) => d.close());
    $("#app").hidden = true;
    $("#login").hidden = false;
    $("#login-error").textContent = message;
    $("#login-error").hidden = !message;
    $("#login-form").reset();
  }

  async function load() {
    state.loadError = "";
    renderList();
    try {
      state.films = sorted(await Store.list());
      state.loaded = true;
    } catch (error) {
      if (error.code === "auth") return showLogin(error.message);
      state.loadError = error.message;
    }
    renderAll();
  }

  /* ---------- Hodisalar ---------- */
  function bind() {
    document.addEventListener("click", (event) => {
      const action = event.target.closest("[data-action]");
      if (action) actions[action.dataset.action]?.(action);
    });
    document.addEventListener("pointerdown", (event) => {
      if (pop && !pop.node.contains(event.target) && !pop.anchor.contains(event.target)) closePop();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      closePop();
      setDrawer(false);
    });
    addEventListener("scroll", closePop, { passive: true });
    addEventListener("resize", closePop);
    addEventListener("hashchange", route);

    $("#burger").addEventListener("click", () => setDrawer(!$("#side").classList.contains("open")));
    $("#scrim").addEventListener("click", () => setDrawer(false));
    $(".nav").addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;
      setDrawer(false);
      if (link.getAttribute("href") === location.hash) scrollTo(0, 0);
    });

    $("#bell").addEventListener("click", openBell);
    $("#user-btn").addEventListener("click", () => {
      openPop($("#user-btn"), `
        <span class="note"><b>${esc(profile.name)}</b><small>${esc(Store.session()?.email || "Sinov rejimi")}</small></span>
        <a href="#profil">${ic("user")}Profil</a>
        <a href="#sozlamalar">${ic("gear")}Sozlamalar</a>
        ${Store.mode === "supabase"
        ? `<button type="button" data-pop="logout">${ic("logout")}Chiqish</button>`
        : `<a href="index.html">${ic("logout")}Saytga qaytish</a>`}`, (choice) => choice === "logout" && logout());
    });

    /* Qidiruv va ro'yxat */
    const search = (value) => {
      state.query = value;
      state.page = 1;
      $("#top-search").value !== value && ($("#top-search").value = value);
      $("#list-search").value !== value && ($("#list-search").value = value);
      renderList();
    };
    $("#top-search").addEventListener("input", (event) => {
      search(event.target.value);
      const view = location.hash.slice(1);
      if (event.target.value && view && view !== "dashboard" && view !== "royxat") {
        location.hash = "royxat";
        requestAnimationFrame(() => setTimeout(() => event.target.focus({ preventScroll: true }), 0));
      }
    });
    $("#top-search").addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.target.blur();
      $("#list-card").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("#list-search").addEventListener("input", (event) => search(event.target.value));
    $("#filter").addEventListener("change", (event) => {
      state.filter = event.target.value;
      state.page = 1;
      renderList();
    });
    $("#pages").addEventListener("click", (event) => {
      const button = event.target.closest("[data-page]");
      if (!button) return;
      state.page = Number(button.dataset.page);
      renderList();
    });
    $("#rows").addEventListener("click", (event) => {
      const button = event.target.closest("[data-act]");
      if (!button) return;
      const film = filmById(button.closest("[data-id]").dataset.id);
      if (!film) return;
      if (button.dataset.act === "edit") editFilm(film);
      if (button.dataset.act === "delete") removeFilm(film);
      if (button.dataset.act === "more") moreMenu(button, film);
    });
    $("#queue").addEventListener("click", (event) => {
      const button = event.target.closest("[data-act]");
      if (!button) return;
      const item = state.uploads.find((u) => u.id === button.closest("[data-upload]").dataset.upload);
      if (!item) return;
      if (button.dataset.act === "cancel") item.abort?.();
      else {
        state.uploads = state.uploads.filter((u) => u !== item);
        renderQueue();
      }
    });

    /* Forma */
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      saveFilm();
    });
    const changed = (event) => {
      if (event.target.type === "file") return;
      state.dirty = true;
      const name = event.target === editor ? "tavsif" : event.target.name;
      if (name && name !== "hero") setError(name);
      paintStatus();
      paintEditor();
    };
    form.addEventListener("input", changed);
    form.addEventListener("change", changed);
    field("havola").addEventListener("change", moveYoutubeLink);
    $("#videos").addEventListener("click", (event) => {
      const button = event.target.closest("[data-quality]");
      if (!button) return;
      delete state.videos[button.dataset.quality];
      state.dirty = true;
      renderDrops();
    });

    [["#poster-drop", "#poster-file", pickPoster], ["#video-drop", "#video-file", pickVideo]].forEach(([zone, input, pick]) => {
      const drop = $(zone);
      $(input).addEventListener("change", (event) => {
        const file = event.target.files[0];
        event.target.value = "";
        pick(file);
      });
      drop.addEventListener("dragover", (event) => {
        event.preventDefault();
        drop.classList.add("over");
      });
      drop.addEventListener("dragleave", () => drop.classList.remove("over"));
      drop.addEventListener("drop", (event) => {
        event.preventDefault();
        drop.classList.remove("over");
        pick(event.dataTransfer.files[0]);
      });
    });
    // Fayl chetga tushsa, brauzer uni ochib, panelni yopib qo'ymasin
    ["dragover", "drop"].forEach((type) =>
      addEventListener(type, (event) => {
        if (event.dataTransfer?.types.includes("Files")) event.preventDefault();
      }));

    /* Matn muharriri */
    const inEditor = () => editor.contains(getSelection().anchorNode);
    $(".toolbar").addEventListener("mousedown", (event) => event.preventDefault());
    $(".toolbar").addEventListener("click", async (event) => {
      const button = event.target.closest("[data-cmd]");
      if (!button) return;
      const command = button.dataset.cmd;
      const range = inEditor() ? getSelection().getRangeAt(0).cloneRange() : null;
      const restore = () => {
        editor.focus();
        const selection = getSelection();
        const target = range || document.createRange();
        if (!range) {
          target.selectNodeContents(editor);
          target.collapse(false);
        }
        selection.removeAllRanges();
        selection.addRange(target);
      };
      if (command === "createLink" || command === "insertImage") {
        const image = command === "insertImage";
        const address = await promptBox(image ? "Rasm qo'shish" : "Havola qo'shish", image ? "Rasm manzili" : "Havola manzili", "https://...");
        if (!address) return;
        if (!/^https?:\/\/\S+$/i.test(address)) return toast("Manzil https:// bilan boshlansin", "err");
        restore();
        if (image) document.execCommand("insertImage", false, address);
        else if (getSelection().isCollapsed) document.execCommand("insertHTML", false, `<a href="${esc(address)}">${esc(address)}</a>`);
        else document.execCommand("createLink", false, address);
      } else {
        restore();
        document.execCommand(command);
      }
      state.dirty = true;
      setError("tavsif");
      paintEditor();
      paintToolbar();
    });
    const paintToolbar = () => {
      const active = inEditor();
      $$(".toolbar [data-cmd]").forEach((button) => {
        const command = button.dataset.cmd;
        if (command === "createLink" || command === "insertImage") return;
        button.classList.toggle("on", active && document.queryCommandState(command));
      });
    };
    document.addEventListener("selectionchange", paintToolbar);
    editor.addEventListener("paste", (event) => {
      event.preventDefault();
      document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
    });
    editor.addEventListener("drop", (event) => event.preventDefault());

    /* Sozlamalar, profil, kirish */
    $("#profile").addEventListener("change", (event) => {
      if (event.target.id === "avatar-file") pickAvatar(event.target.files[0]);
    });
    $("#login-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const { email, password } = event.target.elements;
      const button = $("button", event.target);
      const show = (message) => {
        $("#login-error").textContent = message;
        $("#login-error").hidden = !message;
      };
      if (!email.value.trim() || !password.value) return show("Email va parolni yozing");
      show("");
      button.disabled = true;
      button.textContent = "Tekshirilmoqda...";
      try {
        await Store.signIn(email.value.trim(), password.value);
        $("#login").hidden = true;
        $("#app").hidden = false;
        route();
        await load();
        checkServer();
      } catch (error) {
        show(error.message);
      } finally {
        button.disabled = false;
        button.textContent = "Kirish";
      }
    });

    addEventListener("online", () => { renderOnline(); checkServer(); });
    addEventListener("offline", () => { renderOnline(); checkServer(); });
    addEventListener("beforeunload", (event) => {
      if (!state.saving && !state.dirty) return;
      event.preventDefault();
      event.returnValue = "";
    });
    // Boshqa oynada o'zgarsa, bu oyna ham yangilansin
    addEventListener("storage", (event) => {
      if (event.key === "kinonur:filmlar" && Store.mode === "local" && !state.saving) load();
      if (event.key === "kinonur:sessiya" && Store.mode === "supabase" && !event.newValue) showLogin("Tizimdan chiqildi");
    });
  }

  /* ---------- Boshlash ---------- */
  $$("i[data-icon]").forEach((node) => (node.innerHTML = svg(node.dataset.icon)));
  if (Store.mode !== "local") $("#mode-note").remove();
  bind();
  resetForm();
  renderUser();
  renderOnline();
  renderBell();
  renderQueue();
  tick();
  setInterval(tick, 5000);
  route();
  if (Store.mode === "supabase" && !Store.session()) showLogin();
  else {
    $("#app").hidden = false;
    load();
    checkServer();
  }
  setInterval(() => !$("#app").hidden && checkServer(), 60000);
})();
