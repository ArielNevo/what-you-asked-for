"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const data = $("#data") ? JSON.parse($("#data").textContent) : {};
const saver = navigator.connection && navigator.connection.saveData;
const keep = {
  get: () => { try { return localStorage.getItem("wyaf-lang"); } catch { return null; } },
  set: (v) => { try { localStorage.setItem("wyaf-lang", v); } catch { /* private window */ } },
};

/* home: a request is typed, then its world opens from the cursor */
const world = $(".world");
if (world) {
  const img = $("#world-img"), vid = $("#world-vid"), typed = $("#typed"), caret = $("#caret"), full = $("#prompt-full"), stage = $(".stage");
  let run = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const play = (n, id) => {
    if (calm || saver) return;
    vid.src = `media/shots/world-${n}.mp4`;
    vid.play().then(() => { if (id === run) vid.classList.add("on"); }).catch(() => {});
  };
  const open = async (n, anim) => {
    const id = ++run, f = data.films[n - 1];
    $$(".strip button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.n === n)));
    $("#watch").href = `films/${f.slug}/`;
    if (full.textContent !== f.prompt) full.textContent = f.prompt;
    $("#line").dataset.full = f.prompt;
    $$(".portal").forEach((p) => p.remove());
    const next = new Image(); next.src = `media/img/world-${n}.webp`;
    const ready = next.decode().catch(() => {});
    const swap = () => { vid.classList.remove("on"); vid.pause(); img.src = next.src; world.style.setProperty("--y", f.y); world.classList.add("born"); play(n, id); };
    if (!anim || calm) { typed.textContent = f.prompt; await ready; if (id === run) swap(); return; }
    const step = Math.min(26, 1100 / f.prompt.length), t0 = performance.now();
    for (let k = 0; k < f.prompt.length;) {
      k = Math.min(f.prompt.length, Math.ceil((performance.now() - t0) / step));
      typed.textContent = f.prompt.slice(0, k);
      await wait(16); if (id !== run) return;
    }
    await Promise.all([ready, wait(160)]); if (id !== run) return;
    const st = stage.getBoundingClientRect(), p = document.createElement("div");
    const box = (r) => ({ left: `${r.left - st.left}px`, top: `${r.top - st.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    p.className = "portal"; stage.append(p);
    await p.animate([box(caret.getBoundingClientRect()), box(world.getBoundingClientRect())], { duration: 620, easing: "cubic-bezier(.7,0,.15,1)", fill: "forwards" }).finished.catch(() => {});
    if (id !== run) { p.remove(); return; }
    swap();
    p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, fill: "forwards", easing: "ease-out" }).finished.then(() => p.remove(), () => p.remove());
  };
  $$(".strip button").forEach((b) => b.addEventListener("click", () => open(+b.dataset.n, true)));
  open(data.first, document.visibilityState === "visible" && scrollY < 100);
}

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
  let i = 0; const q = data.talk;
  const show = () => {
    $("#deck-q").textContent = q[i]; $("#deck-n").textContent = `${i + 1} מתוך ${q.length}`;
    $("#deck-prev").disabled = i === 0; $("#deck-next").textContent = i === q.length - 1 ? "חזרה להתחלה" : "השאלה הבאה";
  };
  const go = (d) => { i = (i + d + q.length) % q.length; show(); };
  $("[data-talk]").addEventListener("click", () => { i = 0; show(); deck.showModal(); $("#deck-next").focus(); });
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
