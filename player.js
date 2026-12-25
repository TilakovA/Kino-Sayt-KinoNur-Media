"use strict";

/* ==========================================================
   Tomosha sahifasi: sifat, tezlik, 10 soniya, davom ettirish.
   script.js dan keyin ulanadi.
   ========================================================== */
siteReady.then(() => {
  const root = $("#tomosha");
  const id = new URLSearchParams(location.search).get("id");
  const film = id ? byId(id) : null;
  const qualities = Object.keys(film?.video || {}).map(Number).sort((a, b) => b - a);

  if (!qualities.length) {
    root.innerHTML = `
      <div class="wrap empty">
        <h1>${film ? "Bu kino hali yuklanmagan" : "Kino topilmadi"}</h1>
        <a class="btn btn-primary" href="${film ? filmLink(film) : "index.html"}">${film ? "Kino sahifasi" : "Bosh sahifaga qaytish"}</a>
      </div>`;
    return;
  }

  const QUALITY_KEY = "kinonur:sifat";
  const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

  /* Ekran va internetga qarab boshlang'ich sifat */
  function autoQuality() {
    const net = navigator.connection;
    let limit = screen.width * window.devicePixelRatio > 1280 ? 1080 : 720;
    if (net?.saveData || /2g|3g/.test(net?.effectiveType) || net?.downlink < 2) limit = 480;
    else if (net?.downlink < 5) limit = Math.min(limit, 720);
    return qualities.find((q) => q <= limit) ?? qualities.at(-1);
  }

  let choice = "auto";
  try {
    const stored = Number(localStorage.getItem(QUALITY_KEY));
    if (qualities.includes(stored)) choice = stored;
  } catch {
    /* xotira yopiq bo'lsa, "Avto" qoladi */
  }

  const others = FILMS.filter((f) => f.video && f.id !== film.id);
  document.title = `${film.nom} — tomosha — KinoNur`;
  root.innerHTML = `
    <div class="wrap watch">
      <div class="screen">
        <video controls playsinline preload="metadata" poster="${art(film, "-wide")}"></video>
        <div class="screen-error" role="alert" hidden>
          <p>Videoni ochib bo'lmadi. Internetni tekshiring.</p>
          <button type="button" class="btn btn-primary">Qayta urinish</button>
        </div>
      </div>

      <div class="watch-title">
        <h1>${esc(film.nom)}</h1>
        <p class="muted">${esc(film.janr)} · ${film.yil}${film.til ? ` · ${esc(film.til)}` : ""}</p>
      </div>

      <div class="panel resumed" hidden>
        <p></p>
        <button type="button" class="btn btn-glass small">Boshidan</button>
      </div>

      <div class="skips">
        <button type="button" class="btn btn-glass" data-skip="-10" aria-label="10 soniya orqaga">−10 s</button>
        <button type="button" class="btn btn-glass" data-skip="10" aria-label="10 soniya oldinga">+10 s</button>
        <button type="button" class="btn btn-glass pip" hidden>Kichik oyna</button>
      </div>

      <div class="option">
        <h2 id="sifat-label">Sifat</h2>
        <div class="segment" role="group" aria-labelledby="sifat-label" data-group="quality">
          <button type="button" data-quality="auto">Avto</button>
          ${qualities.map((q) => `<button type="button" data-quality="${q}">${q}p</button>`).join("")}
        </div>
      </div>

      <div class="option">
        <h2 id="tezlik-label">Tezlik</h2>
        <div class="segment" role="group" aria-labelledby="tezlik-label" data-group="speed">
          ${SPEEDS.map((s) => `<button type="button" data-speed="${s}">${s}x</button>`).join("")}
        </div>
      </div>

      <div class="actions">
        <a class="btn btn-glass" href="${filmLink(film)}">Kino haqida</a>
        <button type="button" class="btn btn-glass" data-save="${film.id}"></button>
        <button type="button" class="btn btn-glass" data-share="${film.id}">${icon("share")}<span>Ulashish</span></button>
      </div>

      ${others.length ? `
      <section class="section">
        <div class="section-head"><h2>Yana tomosha qiling</h2></div>
        <div class="rail">${others.map(card).join("")}</div>
      </section>` : ""}
    </div>`;

  const video = $("video", root);
  const errorBox = $(".screen-error", root);
  const resumed = $(".resumed", root);
  const failed = new Set();
  let quality; // hozir qo'yilgan sifat
  let speed = 1;
  let pending = null; // yangi manba ochilgach qaytariladigan joy
  let lastSaved = 0;

  function paint() {
    $$("[data-quality]", root).forEach((button) => {
      const value = button.dataset.quality;
      button.setAttribute("aria-pressed", value === String(choice));
      if (value === "auto") button.textContent = choice === "auto" ? `Avto (${quality}p)` : "Avto";
    });
    $$("[data-speed]", root).forEach((button) => button.setAttribute("aria-pressed", Number(button.dataset.speed) === speed));
  }

  /* Manbani almashtirish: vaqt, tezlik va holat saqlanib qoladi */
  function load(next, spot) {
    pending = spot || pending || { at: video.currentTime, play: !video.paused && !video.ended };
    quality = next;
    errorBox.hidden = true;
    video.defaultPlaybackRate = speed;
    video.src = film.video[next];
    video.load();
    paint();
  }

  function remember() {
    if (pending || video.readyState < 1) return;
    saveProgress(film.id, video.currentTime, video.duration);
    lastSaved = Date.now();
  }

  function skip(seconds) {
    if (pending || video.readyState < 1) return;
    video.currentTime = Math.min(video.duration, Math.max(0, video.currentTime + seconds));
  }

  video.addEventListener("loadedmetadata", () => {
    if (!pending) return;
    const { at, play } = pending;
    pending = null;
    if (at > 0 && at < video.duration) video.currentTime = at;
    video.playbackRate = speed;
    if (play) video.play().catch(() => {});
  });

  // Bir sifat ochilmasa, keyingisiga o'tamiz
  video.addEventListener("error", () => {
    pending = pending || { at: video.currentTime, play: !video.paused };
    failed.add(quality);
    const next = qualities.find((q) => !failed.has(q));
    if (next) {
      toast(`${quality}p ochilmadi, ${next}p qo'yildi`);
      load(next);
    } else {
      errorBox.hidden = false;
    }
  });

  $("button", errorBox).addEventListener("click", () => {
    failed.clear();
    load(choice === "auto" ? autoQuality() : choice);
  });

  video.addEventListener("timeupdate", () => {
    if (Date.now() - lastSaved > 5000) remember();
  });
  video.addEventListener("pause", remember);
  video.addEventListener("seeked", remember);
  video.addEventListener("ended", () => forgetProgress(film.id));
  video.addEventListener("ratechange", () => {
    if (pending || video.readyState < 1) return;
    speed = video.playbackRate;
    paint();
  });
  window.addEventListener("pagehide", remember);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) remember();
  });

  root.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const { skip: seconds, quality: wanted, speed: rate } = button.dataset;
    if (seconds) skip(Number(seconds));
    if (rate) {
      speed = Number(rate);
      video.defaultPlaybackRate = speed;
      video.playbackRate = speed;
      paint();
    }
    if (wanted) {
      choice = wanted === "auto" ? "auto" : Number(wanted);
      try {
        localStorage.setItem(QUALITY_KEY, choice);
      } catch {
        /* xotira yopiq */
      }
      const next = choice === "auto" ? autoQuality() : choice;
      if (next !== quality || failed.has(next)) {
        failed.delete(next);
        load(next);
      } else paint();
    }
  });

  $("button", resumed).addEventListener("click", () => {
    resumed.hidden = true;
    forgetProgress(film.id);
    if (pending) pending.at = 0;
    else video.currentTime = 0;
    video.play().catch(() => {});
  });

  if (document.pictureInPictureEnabled) {
    const pip = $(".pip", root);
    pip.hidden = false;
    pip.addEventListener("click", async () => {
      try {
        if (document.pictureInPictureElement) await document.exitPictureInPicture();
        else await video.requestPictureInPicture();
      } catch {
        toast("Kichik oyna uchun avval videoni boshlang");
      }
    });
  }

  /* Kompyuter klaviaturasi: ← → probel, F va M */
  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Videoning o'zi va yozish maydonlari klavishlarni o'zi boshqaradi
    if (event.target.closest("input, textarea, select, video")) return;
    if (event.key === " " && event.target.closest("button, a")) return;
    const keys = {
      ArrowLeft: () => skip(-10),
      ArrowRight: () => skip(10),
      " ": () => (video.paused ? video.play().catch(() => {}) : video.pause()),
      f: () => video.requestFullscreen?.(),
      m: () => (video.muted = !video.muted),
    };
    const action = keys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (!action) return;
    event.preventDefault();
    action();
  });

  const spot = loadProgress()[film.id];
  const at = spot?.t > 0 ? spot.t : 0;
  if (at) {
    $("p", resumed).textContent = `${clock(at)} dan davom etadi`;
    resumed.hidden = false;
  }
  load(choice === "auto" ? autoQuality() : choice, { at, play: false });
  paintSaveButtons();
});
