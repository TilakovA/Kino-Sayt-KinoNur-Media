"use strict";

/* ==========================================================
   KinoNur ma'lumot qatlami: sayt ham, admin panel ham shu orqali ishlaydi.
   Ikki rejim:
     supabase: config.js to'ldirilgan bo'lsa, ma'lumot serverda
     local:    sinov rejimi, hammasi faqat shu brauzerda
   data.js va config.js dan keyin ulanadi.
   ========================================================== */
const Store = (() => {
  const config = window.KINONUR_CONFIG || {};
  const url = String(config.supabaseUrl || "").trim().replace(/\/+$/, "");
  const key = String(config.supabaseKey || "").trim();
  const remote = Boolean(url && key);

  const FILMS_KEY = "kinonur:filmlar";
  const CACHE_KEY = "kinonur:kesh";
  const SESSION_KEY = "kinonur:sessiya";
  const FILE_LIMIT = 50 * 1024 * 1024; // Supabase tekin tarifi: bitta fayl
  const STORAGE_LIMIT = 1024 * 1024 * 1024; // Supabase tekin tarifi: jami
  const PLACEHOLDER = "images/poster-yoq.svg";
  const COLUMNS = ["id", "nom", "janr", "yil", "til", "davomiyligi", "holat", "tavsif", "poster", "video",
    "youtube", "hero", "hafta", "fayllar", "yaratilgan", "yangilangan"];

  /* ---------- Saytdagi namuna kinolar (data.js) ---------- */
  const demo = FILMS.map((film) => ({ ...film }));
  const demoIds = new Set(demo.map((film) => film.id));
  const demoWeek = [...HAFTA];
  const seed = () =>
    demo.map((f, i) => ({
      id: f.id, nom: f.nom, janr: f.janr, yil: f.yil, til: f.til || "", davomiyligi: null,
      holat: f.kelish ? "tez-kunda" : "aktiv", kelish: f.kelish || "", tavsif: f.tavsif,
      poster: "", video: f.video ? { ...f.video } : null, youtube: f.youtube || "",
      hero: Boolean(f.hero), hafta: demoWeek.includes(f.id), fayllar: [],
      yaratilgan: new Date(Date.now() - (f.yangi ? i + 1 : 40 + i * 4) * 864e5).toISOString(),
    }));

  /* ---------- Brauzer xotirasi ---------- */
  function readJson(name) {
    try {
      return JSON.parse(localStorage.getItem(name));
    } catch {
      return null;
    }
  }
  const readLocal = () => {
    const list = readJson(FILMS_KEY);
    return Array.isArray(list) ? list : null;
  };
  function writeLocal(list) {
    try {
      localStorage.setItem(FILMS_KEY, JSON.stringify(list));
    } catch {
      throw new Error("Brauzer xotirasi to'lgan yoki yopiq. Maxfiy oynadan chiqib ko'ring.");
    }
  }

  /* Sinov rejimida yuklangan fayllar IndexedDB'da turadi */
  async function idb(mode, run) {
    const base = await new Promise((resolve, reject) => {
      const open = indexedDB.open("kinonur", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("fayllar");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    return new Promise((resolve, reject) => {
      const tx = base.transaction("fayllar", mode);
      const request = run(tx.objectStore("fayllar"));
      tx.oncomplete = () => {
        base.close();
        resolve(request.result);
      };
      tx.onerror = tx.onabort = () => {
        base.close();
        reject(new Error("Faylni brauzer xotirasiga yozib bo'lmadi (joy yetmasligi mumkin)."));
      };
    });
  }

  const objectUrls = new Map();
  async function resolve(ref) {
    if (!ref || !ref.startsWith("idb:")) return ref || "";
    if (!objectUrls.has(ref)) {
      const blob = await idb("readonly", (s) => s.get(ref)).catch(() => null);
      if (!blob) return "";
      objectUrls.set(ref, URL.createObjectURL(blob));
    }
    return objectUrls.get(ref);
  }

  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  /* ---------- Matn yordamchilari ---------- */
  const ALLOWED = { B: [], STRONG: [], I: [], EM: [], U: [], UL: [], OL: [], LI: [], P: [], DIV: [], BR: [],
    A: ["href"], IMG: ["src", "alt"] };

  // Tavsifdagi HTML'dan faqat xavfsiz teglar qoldiriladi
  function cleanHtml(html) {
    const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) return;
        if (child.nodeType !== 1 || /^(script|style|iframe|object|embed|template|svg|math)$/i.test(child.tagName)) {
          child.remove();
          return;
        }
        walk(child);
        const allowed = ALLOWED[child.tagName];
        if (!allowed) {
          child.replaceWith(...child.childNodes);
          return;
        }
        [...child.attributes].forEach((a) => {
          if (!allowed.includes(a.name)) child.removeAttribute(a.name);
        });
        if (child.tagName === "A") {
          if (/^(https?:|mailto:)/i.test(child.getAttribute("href") || "")) {
            child.setAttribute("target", "_blank");
            child.setAttribute("rel", "noopener");
          } else child.removeAttribute("href");
        }
        if (child.tagName === "IMG" && !/^https?:/i.test(child.getAttribute("src") || "")) child.remove();
      });
    };
    walk(doc.body);
    return doc.body.innerHTML.trim();
  }

  function plainText(html) {
    const spaced = String(html || "").replace(/<(br|\/p|\/div|\/li)\b[^>]*>/gi, "$& ");
    return new DOMParser().parseFromString(spaced, "text/html").body.textContent.replace(/\s+/g, " ").trim();
  }

  function youtubeId(text) {
    const value = String(text || "").trim();
    if (/^[\w-]{11}$/.test(value)) return value;
    try {
      const link = new URL(value);
      const host = link.hostname.replace(/^(www|m)\./, "");
      let id = "";
      if (host === "youtu.be") id = link.pathname.split("/")[1] || "";
      else if (host === "youtube.com" || host === "youtube-nocookie.com") {
        id = link.searchParams.get("v") || link.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})/)?.[1] || "";
      }
      return /^[\w-]{11}$/.test(id) ? id : "";
    } catch {
      return "";
    }
  }

  // Kino nomidan takrorlanmaydigan id yasaydi
  function slug(name, taken) {
    const base = name.toLowerCase().replace(/[ʻʼ‘’`']/g, "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || `kino-${newId()}`;
    let id = base;
    for (let n = 2; taken.includes(id); n++) id = `${base}-${n}`;
    return id;
  }

  /* ---------- Supabase so'rovlari ---------- */
  function explain(status, data) {
    const message = data?.message || data?.error_description || data?.msg || data?.error || "";
    if (/invalid login credentials/i.test(message)) return "Email yoki parol noto'g'ri";
    if (/email not confirmed/i.test(message)) return "Email tasdiqlanmagan. Supabase'da foydalanuvchini tasdiqlang.";
    if (status === 413 || /exceeded the maximum/i.test(message)) return "Fayl juda katta (chegara 50 MB)";
    if (status === 401 || status === 403 || /row-level security/i.test(message)) {
      return "Ruxsat yo'q. Bu akkaunt admin ekanini tekshiring.";
    }
    if (status === 409 || /duplicate key/i.test(message)) return "Bunday nomli yozuv allaqachon bor";
    if (/relation .* does not exist|could not find the table/i.test(message)) {
      return "Jadval topilmadi. supabase.sql faylini SQL Editor'da ishga tushiring.";
    }
    return message ? `Server xatosi: ${message}` : `Server xatosi (${status})`;
  }

  function authError(message) {
    const error = new Error(message);
    error.code = "auth";
    return error;
  }

  async function request(path, { method = "GET", body, auth = false, headers = {}, signal } = {}) {
    const all = { apikey: key, ...headers };
    if (auth) all.Authorization = `Bearer ${await token()}`;
    if (body !== undefined) all["Content-Type"] = "application/json";
    let response;
    try {
      response = await fetch(url + path, { method, headers: all, signal, body: body === undefined ? undefined : JSON.stringify(body) });
    } catch {
      throw new Error("Serverga ulanib bo'lmadi. Internet va Supabase manzilini tekshiring.");
    }
    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      /* javob JSON emas */
    }
    if (!response.ok) throw new Error(explain(response.status, data));
    return data;
  }

  /* ---------- Kirish ---------- */
  const session = () => readJson(SESSION_KEY);
  function keepSession(data) {
    const value = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at || Math.floor(Date.now() / 1000) + data.expires_in,
      email: data.user?.email || session()?.email || "",
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(value));
    return value;
  }
  const dropSession = () => localStorage.removeItem(SESSION_KEY);

  let refreshing = null;
  async function token() {
    const current = session();
    if (!current) throw authError("Avval tizimga kiring");
    if (current.expires_at - Date.now() / 1000 > 60) return current.access_token;
    refreshing ||= request("/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      body: { refresh_token: current.refresh_token },
    })
      .then(keepSession)
      .catch(() => {
        dropSession();
        throw authError("Sessiya tugadi. Qaytadan kiring.");
      })
      .finally(() => (refreshing = null));
    return (await refreshing).access_token;
  }

  async function signIn(email, password) {
    keepSession(await request("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } }));
    try {
      const rows = await request("/rest/v1/admins?select=user_id", { auth: true });
      if (!rows?.length) throw new Error("Bu akkaunt admin emas. README'dagi 4-qadamni bajaring.");
    } catch (error) {
      dropSession();
      throw error;
    }
  }

  async function signOut() {
    try {
      await request("/auth/v1/logout", { method: "POST", auth: true });
    } catch {
      /* server javob bermasa ham brauzerdan chiqamiz */
    }
    dropSession();
  }

  const updatePassword = (password) => request("/auth/v1/user", { method: "PUT", auth: true, body: { password } });

  /* ---------- Kinolar ---------- */
  const toRow = (film) => Object.fromEntries(COLUMNS.filter((c) => c in film).map((c) => [c, film[c]]));
  const RETURN = { Prefer: "return=representation" };
  const byId = (id) => `/rest/v1/films?id=eq.${encodeURIComponent(id)}`;

  async function list() {
    if (remote) return request("/rest/v1/films?select=*&order=yaratilgan.desc", { auth: true });
    return readLocal() || seed();
  }

  async function save(film, isNew) {
    if (remote) {
      const rows = await request(isNew ? "/rest/v1/films" : byId(film.id), {
        method: isNew ? "POST" : "PATCH",
        auth: true,
        headers: RETURN,
        body: toRow(film),
      });
      if (!rows?.length) throw new Error("Saqlanmadi: ruxsat yo'q yoki kino topilmadi.");
      return rows[0];
    }
    const films = readLocal() || seed();
    const index = films.findIndex((f) => f.id === film.id);
    if (index < 0) films.unshift(film);
    else films[index] = film;
    writeLocal(films);
    return film;
  }

  async function remove(film) {
    if (remote) {
      const rows = await request(byId(film.id), { method: "DELETE", auth: true, headers: RETURN });
      if (!rows?.length) throw new Error("O'chirilmadi: ruxsat yo'q yoki kino topilmadi.");
      return;
    }
    writeLocal((readLocal() || seed()).filter((f) => f.id !== film.id));
  }

  // Boshqa kino ishlatmayotgan fayllarnigina o'chiradi
  async function removeFiles(paths, films) {
    const used = new Set(films.flatMap((f) => (f.fayllar || []).map((file) => file.path)));
    const free = paths.filter((p) => p && !used.has(p));
    if (!free.length) return;
    if (remote) await request("/storage/v1/object/media", { method: "DELETE", auth: true, body: { prefixes: free } });
    else for (const path of free) await idb("readwrite", (s) => s.delete(path));
  }

  /* ---------- Fayl yuklash ---------- */
  const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm" };
  const aborted = () => new DOMException("Bekor qilindi", "AbortError");

  function upload(blob, onProgress = () => {}) {
    const extension = EXTENSIONS[blob.type];
    let cancelled = false;
    let xhr = null;
    const abort = () => {
      cancelled = true;
      xhr?.abort();
    };
    const run = async () => {
      if (!extension) throw new Error("Bu fayl turi qabul qilinmaydi");
      if (blob.size > FILE_LIMIT) throw new Error("Fayl juda katta (chegara 50 MB). Katta video uchun havola yozing.");
      if (!remote) {
        const path = `idb:${newId()}`;
        await idb("readwrite", (s) => s.put(blob, path));
        if (cancelled) {
          await idb("readwrite", (s) => s.delete(path));
          throw aborted();
        }
        onProgress(1);
        return { url: path, path, size: blob.size };
      }
      const bearer = await token();
      if (cancelled) throw aborted();
      const path = `${blob.type.startsWith("video") ? "video" : "poster"}/${newId()}.${extension}`;
      const discard = () =>
        request("/storage/v1/object/media", { method: "DELETE", auth: true, body: { prefixes: [path] } }).catch(() => {});
      await new Promise((done, fail) => {
        xhr = new XMLHttpRequest();
        xhr.open("POST", `${url}/storage/v1/object/media/${path}`);
        xhr.setRequestHeader("apikey", key);
        xhr.setRequestHeader("Authorization", `Bearer ${bearer}`);
        xhr.setRequestHeader("Content-Type", blob.type);
        xhr.setRequestHeader("cache-control", "max-age=31536000");
        xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) return done();
          let data = null;
          try {
            data = JSON.parse(xhr.responseText);
          } catch {
            /* javob JSON emas */
          }
          fail(new Error(explain(Number(data?.statusCode) || xhr.status, data)));
        };
        xhr.onerror = () => fail(new Error("Yuklash uzildi. Internetni tekshiring."));
        xhr.onabort = () => fail(aborted());
        xhr.send(blob);
      }).catch((error) => {
        // Server faylni biroz kechikib yozishi mumkin, shuning uchun ikki marta
        discard();
        setTimeout(discard, 8000);
        throw error;
      });
      onProgress(1);
      return { url: `${url}/storage/v1/object/public/media/${path}`, path, size: blob.size };
    };
    return { promise: run(), abort };
  }

  async function ping() {
    if (!remote) return true;
    try {
      await request("/rest/v1/films?select=id&limit=1");
      return true;
    } catch {
      return false;
    }
  }

  /* ---------- Sayt uchun ko'rinish ---------- */
  async function toSite(film) {
    const soon = film.holat === "tez-kunda";
    const video = {};
    for (const [quality, source] of Object.entries(film.video || {})) {
      const ready = await resolve(source);
      if (ready) video[quality] = ready;
    }
    const poster = film.poster ? await resolve(film.poster) : "";
    return {
      id: film.id, nom: film.nom, janr: film.janr, yil: film.yil, til: film.til || "",
      davomiyligi: film.davomiyligi, tavsif: film.tavsif || "", youtube: film.youtube || "",
      hero: Boolean(film.hero), hafta: Boolean(film.hafta),
      poster: poster || (demoIds.has(film.id) ? "" : PLACEHOLDER),
      video: !soon && Object.keys(video).length ? video : undefined,
      kelish: soon ? film.kelish || "Tez kunda" : undefined,
      yangi: !soon && Date.now() - Date.parse(film.yaratilgan) < 30 * 864e5,
      tarjima: !soon && film.til === "O'zbek tilida",
    };
  }

  // null qaytsa, sayt data.js dagi namunalarni ko'rsatadi
  async function publicFilms() {
    let films;
    if (remote) {
      const stop = new AbortController();
      const timer = setTimeout(() => stop.abort(), 8000);
      try {
        films = await request("/rest/v1/films?select=*&holat=neq.qoralama&order=yaratilgan.desc", { signal: stop.signal });
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(films));
        } catch {
          /* kesh shart emas */
        }
      } catch {
        films = readJson(CACHE_KEY);
      } finally {
        clearTimeout(timer);
      }
      if (!films?.length) return null;
    } else {
      films = readLocal();
      if (!films) return null;
      films = films.filter((f) => f.holat !== "qoralama");
    }
    return Promise.all(films.map(toSite));
  }

  const thumb = async (film) =>
    (film.poster && (await resolve(film.poster))) || (demoIds.has(film.id) ? `images/${film.id}-wide.webp` : PLACEHOLDER);

  return {
    mode: remote ? "supabase" : "local",
    host: remote ? url : "",
    FILE_LIMIT, STORAGE_LIMIT,
    session, signIn, signOut, updatePassword,
    list, save, remove, removeFiles, upload, ping,
    publicFilms, resolve, thumb,
    hasLocalChanges: () => !remote && Boolean(readLocal()),
    resetLocal: async () => {
      localStorage.removeItem(FILMS_KEY);
      await idb("readwrite", (s) => s.clear()).catch(() => {});
    },
    cleanHtml, plainText, youtubeId, slug,
  };
})();
