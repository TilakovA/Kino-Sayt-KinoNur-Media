"use strict";

document.documentElement.classList.add("js");

/* ---------- Yordamchi funksiyalar ---------- */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const byId = (id) => FILMS.find((film) => film.id === id);
// Admin paneldan yuklangan poster bo'lsa o'sha, bo'lmasa images/ dagi rasm
const art = (film, kind = "") => (film.poster ? esc(film.poster) : `images/${film.id}${kind}.webp`);
const filmLink = (film) => `film.html?id=${encodeURIComponent(film.id)}`;
const watchLink = (film) => `tomosha.html?id=${encodeURIComponent(film.id)}`;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const canHover = window.matchMedia("(hover: hover)");

/* ---------- Admin paneldagi kinolar (store.js) ---------- */
// Panelda o'z kinolaringiz bo'lsa, data.js dagi namunalar o'rniga shular chiqadi
const siteReady = Store.publicFilms()
  .then((films) => {
    if (!films) return;
    const order = [...HAFTA];
    const week = films.filter((f) => f.hafta).map((f) => f.id);
    FILMS.splice(0, FILMS.length, ...films);
    HAFTA.splice(0, HAFTA.length, ...week.sort((a, b) => order.indexOf(a) - order.indexOf(b)));
  })
  .catch(() => {});

/* ---------- Ikonkalar ---------- */
const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',
  play: '<path class="solid" d="M7 4.5v15l12.5-7.5z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  share: '<path d="M12 15V4M8 7l4-4 4 4M5 12v8h14v-8"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  send: '<path d="M21 4L3 11l6 2.5L18 7l-7 8v5l3-3.5 4 3z"/>',
  mail: '<path d="M3 6h18v12H3zM3 7l9 6 9-6"/>',
};
const icon = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

/* ---------- Saqlanganlar (brauzer xotirasida) ---------- */
const SAVE_KEY = "kinonur:saqlangan";

function loadSaved() {
  try {
    const list = JSON.parse(localStorage.getItem(SAVE_KEY));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

let saved = loadSaved();

function toggleSave(id) {
  const film = byId(id);
  if (!film) return;
  const wasSaved = saved.includes(id);
  saved = wasSaved ? saved.filter((x) => x !== id) : [id, ...saved];
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
  } catch {
    /* xotira yopiq bo'lsa, sahifa yopilguncha saqlanadi */
  }
  paintSaveButtons();
  renderSaved();
  toast(wasSaved ? "Ro'yxatdan olib tashlandi" : `"${film.nom}" saqlandi`);
}

function paintSaveButtons() {
  $$("[data-save]").forEach((button) => {
    const on = saved.includes(button.dataset.save);
    button.classList.toggle("is-saved", on);
    button.setAttribute("aria-pressed", on);
    button.innerHTML = `${icon(on ? "check" : "plus")}<span>${on ? "Saqlandi" : "Saqlash"}</span>`;
  });
}

/* ---------- Davom ettirish: qayerda to'xtagani ---------- */
const PROGRESS_KEY = "kinonur:davom";

function loadProgress() {
  try {
    const data = JSON.parse(localStorage.getItem(PROGRESS_KEY));
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

function writeProgress(data) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
  } catch {
    /* xotira yopiq bo'lsa, davom ettirish ishlamaydi */
  }
}

// Boshida va oxirida to'xtalgan bo'lsa, eslab qolinmaydi
function saveProgress(id, time, duration) {
  if (!Number.isFinite(duration) || duration <= 0) return;
  const data = loadProgress();
  if (time < 5 || time > duration * 0.95) delete data[id];
  else data[id] = { t: Math.floor(time), d: Math.floor(duration), at: Date.now() };
  writeProgress(data);
}

function forgetProgress(id) {
  const data = loadProgress();
  delete data[id];
  writeProgress(data);
}

function clock(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${m}:${s}` : `${m}:${s}`;
}

/* ---------- Qisqa xabar (toast) ---------- */
let toastTimer;
const toastBox = document.createElement("div");
toastBox.className = "toast";
toastBox.setAttribute("role", "status");
document.body.append(toastBox);

function toast(message) {
  toastBox.textContent = message;
  toastBox.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBox.classList.remove("show"), 2600);
}

/* ---------- Treyler pleyeri ---------- */
function openPlayer(film) {
  if (!film || !film.youtube) {
    toast("Bu kinoning treyleri hali qo'shilmagan");
    return;
  }
  const dialog = document.createElement("dialog");
  dialog.className = "player";
  dialog.setAttribute("aria-label", `${film.nom} treyleri`);
  dialog.innerHTML = `
    <div class="player-head">
      <strong>${esc(film.nom)}</strong>
      <button type="button" class="round" aria-label="Yopish">${icon("close")}</button>
    </div>
    <div class="player-frame">
      <iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(film.youtube)}?autoplay=1&rel=0&playsinline=1"
        title="${esc(film.nom)} treyleri" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
    </div>
    ${film.youtube === DEMO_VIDEO ? '<p class="note">Namuna video: Sintel © Blender Foundation (CC BY 3.0).</p>' : ""}`;
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target.closest(".round")) dialog.close();
  });
  dialog.addEventListener("close", () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}

/* ---------- Ulashish ---------- */
async function share(film) {
  const url = new URL(filmLink(film), location.href).href;
  try {
    if (navigator.share) {
      await navigator.share({ title: film.nom, url });
    } else {
      await navigator.clipboard.writeText(url);
      toast("Havola nusxalandi");
    }
  } catch (error) {
    if (error.name !== "AbortError") toast("Havolani nusxalab bo'lmadi");
  }
}

/* ---------- Header va pastki menyu ---------- */
function renderChrome() {
  const page = document.body.dataset.page;
  const links = [
    { key: "bosh", href: "index.html", label: "Bosh sahifa", icon: "home" },
    { key: "qidiruv", href: "qidiruv.html", label: "Qidiruv", icon: "search" },
    { key: "saqlangan", href: "profil.html#saqlangan", label: "Saqlangan", icon: "bookmark" },
    { key: "profil", href: "profil.html", label: "Profil", icon: "user" },
  ];

  const header = document.createElement("header");
  header.className = "topbar";
  header.innerHTML = `
    ${["film", "tomosha"].includes(page) ? `<a class="round" href="index.html" data-back aria-label="Orqaga">${icon("left")}</a>` : ""}
    <a class="logo" href="index.html">Kino<span>Nur</span></a>
    <nav class="topnav" aria-label="Asosiy menyu">
      ${links.map((l) => `<a href="${l.href}" data-nav="${l.key}">${l.label}</a>`).join("")}
    </nav>
    <div class="top-actions">
      <a class="round" href="qidiruv.html" aria-label="Qidiruv">${icon("search")}</a>
      <a class="round" href="profil.html" aria-label="Profil">${icon("user")}</a>
    </div>`;

  const tabbar = document.createElement("nav");
  tabbar.className = "tabbar";
  tabbar.setAttribute("aria-label", "Pastki menyu");
  tabbar.innerHTML = links
    .map((l) => `<a href="${l.href}" data-nav="${l.key}">${icon(l.icon)}<span>${l.label.replace(" sahifa", "")}</span></a>`)
    .join("");

  document.body.prepend(header);
  document.body.append(tabbar);

  const markActive = () => {
    const current = page === "profil" && location.hash === "#saqlangan" ? "saqlangan" : page;
    $$("[data-nav]").forEach((a) => {
      if (a.dataset.nav === current) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  };
  markActive();
  window.addEventListener("hashchange", markActive);

  const onScroll = () => header.classList.toggle("solid", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- Kartalar ---------- */
function card(film) {
  const badge = film.kelish ? esc(film.kelish) : film.yangi ? "Yangi" : "";
  return `
    <a class="card" href="${filmLink(film)}">
      <span class="card-art">
        <img src="${art(film)}" alt="" width="480" height="720" loading="lazy">
        ${badge ? `<span class="badge">${badge}</span>` : ""}
      </span>
      <span class="card-title">${esc(film.nom)}</span>
      <span class="card-meta">${esc(film.janr)} · ${film.yil}</span>
    </a>`;
}

function rankCard(film, index) {
  return `<div class="rank"><span class="rank-num" aria-hidden="true">${index + 1}</span>${card(film)}</div>`;
}

function trailerCard(film) {
  return `
    <button type="button" class="trailer" data-play="${film.id}" aria-label="${esc(film.nom)} treylerini ko'rish">
      <span class="trailer-art">
        <img src="${art(film, "-wide")}" alt="" width="1600" height="900" loading="lazy">
        <span class="play-dot">${icon("play")}</span>
      </span>
      <span class="card-title">${esc(film.nom)}</span>
    </button>`;
}

function picture(film, eager) {
  const load = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  // Yuklangan poster tik bo'ladi: keng ekranda kesilmasdan, o'ng tomonda ko'rsatiladi
  if (film.poster) {
    return `
    <div class="own-art">
      <img class="own-blur" src="${art(film)}" alt="">
      <img class="own-img" src="${art(film)}" alt="" ${load}>
    </div>`;
  }
  return `
    <picture>
      <source media="(min-width: 760px)" srcset="${art(film, "-wide")}">
      <img src="${art(film, "-tall")}" alt="" ${load}>
    </picture>`;
}

function resumeCard([id, spot]) {
  const film = byId(id);
  const percent = Math.min(100, Math.round((spot.t / spot.d) * 100));
  return `
    <div class="resume-card">
      <a href="${watchLink(film)}">
        <span class="trailer-art">
          <img src="${art(film, "-wide")}" alt="" width="1600" height="900" loading="lazy">
          <span class="play-dot">${icon("play")}</span>
          <span class="bar"><i style="width:${percent}%"></i></span>
        </span>
        <span class="card-title">${esc(film.nom)}</span>
        <span class="card-meta">${clock(spot.d - spot.t)} qoldi</span>
      </a>
      <button type="button" class="round forget" data-forget="${film.id}" aria-label="${esc(film.nom)}: ro'yxatdan olib tashlash">${icon("close")}</button>
    </div>`;
}

function renderContinue() {
  const section = $("#davom");
  if (!section) return;
  const items = Object.entries(loadProgress())
    .filter(([id, spot]) => byId(id)?.video && spot?.d > 0 && spot.t >= 0)
    .sort((a, b) => b[1].at - a[1].at);
  section.hidden = items.length === 0;
  $('[data-rail="davom"]').innerHTML = items.map(resumeCard).join("");
}

/* ---------- Aloqa ---------- */
function renderContact() {
  const box = $("#aloqa");
  if (!box) return;
  // "@nom", "t.me/nom" yoki shunchaki "nom" yozilsa ham ishlaydi
  const telegram = ALOQA.telegram.trim().replace(/^(https?:\/\/)?(t\.me\/|@)/, "");
  const email = ALOQA.email.trim();
  box.hidden = !telegram && !email;
  box.innerHTML = `
    <h2>Aloqa</h2>
    <div class="actions">
      ${telegram ? `<a class="btn btn-primary" href="https://t.me/${encodeURIComponent(telegram)}" target="_blank" rel="noopener">${icon("send")}<span>@${esc(telegram)}</span></a>` : ""}
      ${email ? `<a class="btn btn-glass" href="mailto:${esc(email)}">${icon("mail")}<span>${esc(email)}</span></a>` : ""}
    </div>`;
}

/* ---------- Bosh sahifa ---------- */
function initHero(root) {
  const films = FILMS.filter((f) => f.hero);
  root.hidden = !films.length;
  if (!films.length) return;
  root.innerHTML = `
    ${films
      .map(
        (f, i) => `
      <article class="slide">
        ${picture(f, i === 0)}
        <div class="slide-body">
          <span class="tag">${f.kelish ? "Tez kunda" : f.til ? esc(f.til) : "Yangi treyler"}</span>
          <h2>${esc(f.nom)}</h2>
          <p class="slide-meta">${esc(f.janr)} · ${f.yil}</p>
          <p class="slide-text">${esc(Store.plainText(f.tavsif))}</p>
          <div class="actions">
            ${f.youtube
              ? `<button type="button" class="btn btn-primary" data-play="${f.id}">${icon("play")}<span>Treyler</span></button>`
              : f.video ? `<a class="btn btn-primary" href="${watchLink(f)}">${icon("play")}<span>Ko'rish</span></a>` : ""}
            <button type="button" class="btn btn-glass" data-save="${f.id}"></button>
            <a class="btn btn-glass" href="${filmLink(f)}">Batafsil</a>
          </div>
        </div>
      </article>`
      )
      .join("")}
    <div class="dots">
      ${films.map((f, i) => `<button type="button" aria-label="${i + 1}-slayd: ${esc(f.nom)}"><i></i></button>`).join("")}
    </div>`;

  const slides = $$(".slide", root);
  const dots = $$(".dots button", root);
  let current = 0;
  let timer;

  function schedule() {
    clearTimeout(timer);
    root.classList.toggle("auto", !reduceMotion.matches);
    if (reduceMotion.matches) return;
    timer = setTimeout(() => {
      const busy = document.hidden || $("dialog[open]") || (canHover.matches && root.matches(":hover"));
      if (busy) schedule();
      else show(current + 1);
    }, 6000);
  }

  function show(index) {
    current = (index + films.length) % films.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle("on", i === current);
      slide.inert = i !== current;
    });
    dots.forEach((dot, i) => dot.setAttribute("aria-current", i === current));
    schedule();
  }

  dots.forEach((dot, i) => dot.addEventListener("click", () => show(i)));

  let startX = 0;
  let startY = 0;
  root.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  root.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  reduceMotion.addEventListener("change", schedule);
  show(0);
}

function renderHome() {
  initHero($("#hero"));
  renderContinue();
  renderContact();

  const rails = {
    yangi: FILMS.filter((f) => f.yangi).map(card),
    hafta: HAFTA.map(byId).filter(Boolean).map(rankCard),
    tarjima: FILMS.filter((f) => f.tarjima).map(card),
    treyler: FILMS.filter((f) => f.youtube).map(trailerCard),
    tezkunda: FILMS.filter((f) => f.kelish).map(card),
  };
  Object.entries(rails).forEach(([name, items]) => {
    const rail = $(`[data-rail="${name}"]`);
    rail.innerHTML = items.join("");
    rail.closest(".section").hidden = !items.length;
  });

  const genres = [...new Set(FILMS.map((f) => f.janr))];
  $("#janrlar").hidden = !genres.length;
  $("#janr-grid").innerHTML = genres
    .map((genre) => {
      const film = FILMS.find((f) => f.janr === genre);
      return `
        <a class="genre" href="qidiruv.html?janr=${encodeURIComponent(genre)}">
          <img src="${art(film, "-wide")}" alt="" loading="lazy">
          <span>${esc(genre)}</span>
        </a>`;
    })
    .join("");

  $("#news").innerHTML = YANGILIKLAR.map(
    (n) => `<article class="news"><time>${esc(n.sana)}</time><h3>${esc(n.sarlavha)}</h3><p>${esc(n.matn)}</p></article>`
  ).join("");

  // Kompyuterda qatorlarni surish tugmalari
  $$(".section").forEach((section) => {
    const rail = $(".rail", section);
    const head = $(".section-head", section);
    if (!rail || !head) return;
    const arrows = document.createElement("div");
    arrows.className = "arrows";
    arrows.innerHTML = `
      <button type="button" class="round" data-dir="-1" aria-label="Chapga surish">${icon("left")}</button>
      <button type="button" class="round" data-dir="1" aria-label="O'ngga surish">${icon("right")}</button>`;
    arrows.addEventListener("click", (e) => {
      const button = e.target.closest("button");
      if (!button) return;
      rail.scrollBy({ left: Number(button.dataset.dir) * rail.clientWidth * 0.8, behavior: reduceMotion.matches ? "auto" : "smooth" });
    });
    head.append(arrows);
  });
}

/* ---------- Kino sahifasi ---------- */
function renderFilm() {
  const root = $("#film");
  const id = new URLSearchParams(location.search).get("id");
  const film = id ? byId(id) : FILMS[0];

  if (!film) {
    root.innerHTML = `<div class="wrap empty"><h1>Kino topilmadi</h1><a class="btn btn-primary" href="index.html">Bosh sahifaga qaytish</a></div>`;
    return;
  }

  document.title = `${film.nom} — KinoNur`;
  const similar = [
    ...FILMS.filter((f) => f.id !== film.id && f.janr === film.janr),
    ...FILMS.filter((f) => f.id !== film.id && f.janr !== film.janr),
  ].slice(0, 6);

  const spot = film.video ? loadProgress()[film.id] : null;
  const watch = film.video
    ? `<a class="btn btn-primary" href="${watchLink(film)}">${icon("play")}<span>${spot ? `Davom ettirish ${clock(spot.t)}` : "Ko'rish"}</span></a>`
    : "";

  root.innerHTML = `
    <section class="backdrop">${picture(film, true)}</section>
    <div class="wrap film-body">
      <span class="tag">${film.kelish ? (film.kelish === "Tez kunda" ? "Tez kunda" : `Tez kunda: ${esc(film.kelish)}`) : film.til ? esc(film.til) : "Treyler"}</span>
      <h1>${esc(film.nom)}</h1>
      <ul class="pills">
        <li>${esc(film.janr)}</li>
        <li>${film.yil}</li>
        ${film.davomiyligi ? `<li>${Number(film.davomiyligi)} daqiqa</li>` : ""}
        ${film.til ? `<li>${esc(film.til)}</li>` : ""}
      </ul>
      <div class="actions">
        ${watch}
        ${film.youtube ? `<button type="button" class="btn ${film.video ? "btn-glass" : "btn-primary"}" data-play="${film.id}">${icon("play")}<span>${film.video ? "Treyler" : "Treylerni ko'rish"}</span></button>` : ""}
        <button type="button" class="btn btn-glass" data-save="${film.id}"></button>
        <button type="button" class="btn btn-glass" data-share="${film.id}">${icon("share")}<span>Ulashish</span></button>
      </div>
      <div class="lead">${Store.cleanHtml(film.tavsif)}</div>

      ${film.video ? "" : `
      <section class="section">
        <h2>Qayerda ko'rish mumkin</h2>
        <p class="panel muted">Rasmiy platforma havolasi tez orada qo'shiladi.</p>
      </section>`}

      ${similar.length ? `
      <section class="section">
        <div class="section-head"><h2>O'xshash kinolar</h2></div>
        <div class="rail">${similar.map(card).join("")}</div>
      </section>` : ""}

      <section class="section">
        <h2>Izohlar</h2>
        <form class="form panel" method="post" data-msg="Izohlar keyingi bosqichda ishlaydi">
          <textarea name="izoh" rows="3" placeholder="Fikringizni yozing" aria-label="Izoh" required></textarea>
          <button type="submit" class="btn btn-primary">Yuborish</button>
        </form>
      </section>
    </div>`;
}

/* ---------- Qidiruv ---------- */
const normalize = (text) => text.toLowerCase().replace(/[ʻʼ‘’`']/g, "'").trim();

function renderSearch() {
  const input = $("#qidiruv");
  const chips = $("#janrlar");
  const grid = $("#natijalar");
  const params = new URLSearchParams(location.search);
  const genres = ["Hammasi", ...new Set(FILMS.map((f) => f.janr))];
  let genre = genres.includes(params.get("janr")) ? params.get("janr") : "Hammasi";
  input.value = params.get("q") || "";

  chips.innerHTML = genres.map((g) => `<button type="button" class="chip" data-genre="${esc(g)}">${esc(g)}</button>`).join("");

  function update() {
    const query = normalize(input.value);
    const found = FILMS.filter((f) => (genre === "Hammasi" || f.janr === genre) && normalize(f.nom).includes(query));
    grid.innerHTML = found.map(card).join("");
    $("#soni").textContent = found.length ? `${found.length} ta kino` : "Hech narsa topilmadi. Boshqa nom yozib ko'ring.";
    $$("[data-genre]", chips).forEach((chip) => chip.setAttribute("aria-pressed", chip.dataset.genre === genre));
  }

  chips.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-genre]");
    if (!chip) return;
    genre = chip.dataset.genre;
    update();
  });
  input.addEventListener("input", update);
  update();
}

/* ---------- Profil ---------- */
function renderSaved() {
  const grid = $("#saved-grid");
  if (!grid) return;
  const films = saved.map(byId).filter(Boolean);
  grid.innerHTML = films
    .map((f) => `<div class="saved-item">${card(f)}<button type="button" class="btn btn-glass small" data-save="${f.id}"></button></div>`)
    .join("");
  $("#saved-empty").hidden = films.length > 0;
  paintSaveButtons();
}

/* ---------- Pastdan silliq paydo bo'lish ---------- */
function initReveal() {
  const items = $$(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      observer.unobserve(entry.target);
    });
  });
  items.forEach((el) => observer.observe(el));
}

/* ---------- Telefonga o'rnatish ---------- */
let installEvent;

window.addEventListener("beforeinstallprompt", (event) => {
  const button = $("#install");
  if (!button) return;
  event.preventDefault();
  installEvent = event;
  button.hidden = false;
});

$("#install")?.addEventListener("click", async (event) => {
  event.currentTarget.hidden = true;
  await installEvent?.prompt();
});

// "Orqaga" bilan qaytilganda ro'yxatlar yangilansin
window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return;
  saved = loadSaved();
  paintSaveButtons();
  renderSaved();
  renderContinue();
  if (document.body.dataset.page === "film") {
    renderFilm();
    paintSaveButtons();
  }
});

/* ---------- Umumiy bosishlar va formalar ---------- */
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-play], [data-save], [data-share], [data-soon], [data-back], [data-forget]");
  if (!target) return;
  const { play, save, share: shareId, soon, forget } = target.dataset;

  if (play) openPlayer(byId(play));
  else if (save) toggleSave(save);
  else if (forget) {
    forgetProgress(forget);
    renderContinue();
  }
  else if (shareId) share(byId(shareId));
  else if (soon !== undefined) toast(soon || "Bu funksiya keyingi bosqichda ishlaydi");
  else if (target.hasAttribute("data-back") && document.referrer.startsWith(location.origin) && history.length > 1) {
    event.preventDefault();
    history.back();
  }
});

document.addEventListener("submit", (event) => {
  event.preventDefault();
  toast(event.target.dataset.msg || "Bu funksiya keyingi bosqichda ishlaydi");
});

/* ---------- Ishga tushirish ---------- */
renderChrome();

const pages = { bosh: renderHome, film: renderFilm, qidiruv: renderSearch, profil: renderSaved };
siteReady.then(() => {
  pages[document.body.dataset.page]?.();
  paintSaveButtons();
  initReveal();

  // Sinov rejimida o'zgarishlar boshqalarga ko'rinmasligini bir marta eslatamiz
  if (!Store.hasLocalChanges()) return;
  try {
    if (sessionStorage.getItem("kinonur:sinov-eslatma")) return;
    sessionStorage.setItem("kinonur:sinov-eslatma", "1");
  } catch {
    return;
  }
  toast("Sinov rejimi: o'zgarishlar faqat shu brauzerda ko'rinadi");
});
