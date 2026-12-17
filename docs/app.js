"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const data = $("#data") ? JSON.parse($("#data").textContent) : {};
const saver = navigator.connection && navigator.connection.saveData;
const keep = {
  get: () => { try { return localStorage.getItem("wyaf-lang"); } catch { return null; } },
  set: (v) => { try { localStorage.setItem("wyaf-lang", v); } catch { /* private window */ } },
};

/* the map: pointing at a film puts its request in the middle; a film you opened turns its line blue */
const line = (m, n) => $$(`.l${n}`, m);
const seen = new Set((() => { try { return JSON.parse(localStorage.getItem("wyaf-seen") || "[]"); } catch { return []; } })());
if (data.seen) { seen.add(data.seen); try { localStorage.setItem("wyaf-seen", JSON.stringify([...seen])); } catch { /* private window */ } }
$$(".map").forEach((m) => {
  seen.forEach((n) => { line(m, n).forEach((l) => l.classList.add("seen")); const li = $(`li[data-n="${n}"]`, m); if (li) { li.classList.add("seen"); $(".sr", li).append(" (כבר פתחתם)"); } });
  const hub = $(".hub", m), typed = $("#typed", m);
  let timer = 0, back = 0;
  $$("li", m).forEach((li) => {
    const n = +li.dataset.n, a = $("a", li), disc = $(".disc", li);
    const on = () => {
      clearTimeout(back); clearInterval(timer); line(m, n).forEach((l) => l.classList.add("on"));
      if (!typed) return;
      const text = data.prompts[n - 1], t0 = performance.now(); hub.classList.add("asking"); typed.textContent = calm ? text : "";
      if (calm) return;
      timer = setInterval(() => { const k = Math.ceil((performance.now() - t0) / 16); typed.textContent = text.slice(0, k); if (k >= text.length) clearInterval(timer); }, 16);
      if (!saver && !$("video", disc)) { const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.loop = true; v.src = `media/shots/node-${n}.mp4`; v.addEventListener("playing", () => { v.style.opacity = 1; }, { once: true }); v.style.opacity = 0; disc.append(v); }
      const v = $("video", disc); if (v) v.play().catch(() => {});
    };
    const off = () => { line(m, n).forEach((l) => l.classList.remove("on")); const v = $("video", disc); if (v) v.pause(); if (hub) back = setTimeout(() => { clearInterval(timer); hub.classList.remove("asking"); }, 450); };
    a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") on(); }); a.addEventListener("pointerleave", off);
    a.addEventListener("focus", () => { if (a.matches(":focus-visible")) on(); }); a.addEventListener("blur", off);
  });
});
/* the circle that was chosen opens into its film */
addEventListener("pageswap", (e) => {
  if (!e.viewTransition || !e.activation || !e.activation.entry.url) return;
  const to = new URL(e.activation.entry.url).pathname, a = $$(".map li a, .questions a").find((x) => x.pathname === to && x.getBoundingClientRect().bottom > 0 && x.getBoundingClientRect().top < innerHeight);
  const el = a && (a.matches(".questions a") ? $("img", a) : $(".disc", a)); if (!el) return;
  const film = $("#film"); if (film) film.style.viewTransitionName = "none";
  el.style.viewTransitionName = `film-${a.dataset.n || a.parentElement.dataset.n}`; const tidy = () => { el.style.viewTransitionName = ""; }; e.viewTransition.ready.catch(() => {}); e.viewTransition.finished.then(tidy, tidy);
});
if (document.documentElement.classList.contains("intro")) setTimeout(() => document.documentElement.classList.remove("intro"), 3200);
const one = $("#one");
if (one) { let i = 0; $("#another").addEventListener("click", () => { i = (i + 1) % data.talk.length; one.textContent = data.talk[i]; }); one.setAttribute("aria-live", "polite"); }

/* films: one player, two versions, the same second */
function player(video, buttons, note) {
  const set = (lang) => {
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    if (note) note.textContent = lang === "he" ? "קריינות באנגלית, כתוביות וטקסטים בעברית" : "הכול באנגלית. אפשר להוסיף כתוביות מתוך הנגן";
    if (lang === "he") [...video.textTracks].forEach((t) => { t.mode = "disabled"; });
    const src = `${video.dataset.film}-${lang}.mp4`;
    if (video.getAttribute("src") === src) return;
    const at = video.currentTime, was = !video.paused && !video.ended;
    video.src = src;
    if (at > 0) {
      video.addEventListener("loadedmetadata", () => { video.currentTime = at; if (was) video.play().catch(() => {}); }, { once: true });
      video.load();
    }
  };
  buttons.forEach((b) => b.addEventListener("click", () => { keep.set(b.dataset.lang); set(b.dataset.lang); }));
  set(keep.get() === "en" ? "en" : "he");
}
const film = $("#film");
if (film) player(film, $$(".player-bar [data-lang]"), $("#lang-note"));

const trailer = $("#trailer");
if (trailer) {
  const v = $("video", trailer); player(v, $$("[data-lang]", trailer));
  $$("[data-trailer]").forEach((b) => b.addEventListener("click", () => { trailer.showModal(); v.play().catch(() => {}); }));
  trailer.addEventListener("close", () => v.pause());
}
$$("dialog [data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));

/* short silent shots: each pair plays together, holds its last frame, and starts again */
const groups = new Map();
$$("[data-shot]").forEach((v) => { const g = v.closest(".pair") || v; groups.set(g, [...(groups.get(g) || []), v]); });
groups.forEach((vs, g) => {
  const b = g.nextElementSibling;
  let on = !(calm || saver), seen = false, hold = 0;
  const stop = () => { clearTimeout(hold); vs.forEach((v) => v.pause()); };
  const start = () => { clearTimeout(hold); if (vs.every((v) => v.ended)) vs.forEach((v) => { v.currentTime = 0; }); vs.forEach((v) => { if (!v.ended) v.play().catch(() => {}); }); };
  vs.forEach((v) => v.addEventListener("ended", () => { if (vs.every((x) => x.ended)) hold = setTimeout(() => { if (on && seen) start(); }, 2600); }));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (on && seen) start(); else if (!seen) stop(); }, { threshold: 0.35 }).observe(g);
  const label = () => { b.textContent = on ? "עצירת התנועה" : "הפעלת התנועה"; };
  b.hidden = false; label();
  b.addEventListener("click", () => { on = !on; label(); if (on) start(); else stop(); });
});

/* discussion: one question at a time, big enough for a room */
const copy = async (text, out) => {
  try { await navigator.clipboard.writeText(text); out.textContent = "הועתק"; } catch { out.textContent = "ההעתקה לא הצליחה. אפשר לסמן את הטקסט ולהעתיק."; }
  setTimeout(() => { out.textContent = ""; }, 4000);
};
const deck = $("#deck");
if (deck) {
  let i = 0, q = data.talk;
  const show = () => {
    $("#deck-q").textContent = q[i]; $("#deck-n").textContent = `${i + 1} מתוך ${q.length}`;
    $("#deck-prev").disabled = i === 0; $("#deck-next").textContent = i === q.length - 1 ? "חזרה להתחלה" : "השאלה הבאה";
  };
  const go = (d) => { i = (i + d + q.length) % q.length; show(); };
  const open = (list, at) => { q = list; i = at; show(); deck.showModal(); $("#deck-next").focus(); };
  $$("[data-talk]").forEach((b) => b.addEventListener("click", () => { const from = +b.dataset.talk || 0, n = +b.dataset.count || data.talk.length; open(data.talk.slice(from, from + n), 0); }));
  $$("[data-random]").forEach((b) => b.addEventListener("click", () => open(data.talk, Math.floor(Math.random() * data.talk.length))));
  $("#deck-next").addEventListener("click", () => go(1));
  $("#deck-prev").addEventListener("click", () => { go(-1); if (i === 0) $("#deck-next").focus(); });
  deck.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") go(1); if (e.key === "ArrowRight" && i > 0) go(-1); });
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => copy(b.dataset.copy, $(".talk .msg"))));
}

/* the eighth film */
const ask = $("#b-ask");
if (ask) {
  const cost = $("#b-cost"), out = $("#b-out");
  const val = (el) => (el.value.trim() || (ask.value.trim() || cost.value.trim() ? "___" : el.placeholder)).replace(/[.!?]+$/, "");
  const em = (t) => Object.assign(document.createElement("em"), { textContent: t });
  const draw = () => out.replaceChildren("תעשה סרט על ", em(val(ask)), ". ", em(val(cost)), ".");
  const text = () => [
    `תעשה סרט קצר, של שתי דקות, על ${val(ask)}. בסוף מתברר המחיר: ${val(cost)}.`, "",
    "לפני שאתה כותב, שאל אותי שתי שאלות על הדמות ועל העולם שלה.", "אחר כך כתוב:",
    "1. השאלה על בינה מלאכותית שהסרט מעלה, במשפט אחד.",
    "2. הז׳אנר והסגנון הוויזואלי, ולמה הם מתאימים לשאלה.",
    "3. עד 25 שוטים. לכל שוט: משפט קריינות קצר, מה רואים, ומה חייב להישאר בתמונה עד הסוף.",
    "אל תסביר את המסר בתוך הסרט. סיים בהחלטה של הדמות.",
  ].join("\n");
  [ask, cost].forEach((el) => el.addEventListener("input", draw)); draw();
  $("#b-copy").addEventListener("click", () => copy(text(), $("#b-msg")));
  $("#brief").addEventListener("submit", (e) => e.preventDefault());
}
