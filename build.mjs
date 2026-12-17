// Generates the static site in docs/ from src/. Run: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { films } from "./src/content.mjs";
import { roles, principles, sites } from "./src/guide.mjs";
const BASE = "https://arielnevo.github.io/what-you-asked-for/", D = "docs/";
mkdirSync(D + "media/subs", { recursive: true });
const V = {};
for (const f of ["style.css", "app.js", "first.js"]) { copyFileSync("src/" + f, D + f); V[f] = createHash("sha1").update(readFileSync("src/" + f)).digest("hex").slice(0, 8); }
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const person = (cx, cy, r) => `<circle cx="${cx}" cy="${cy - r * .32}" r="${r * .23}" fill="currentColor"/><path d="M${cx - r * .46} ${cy + r * .44}a${r * .46} ${r * .46} 0 0 1 ${r * .92} 0" fill="none" stroke="currentColor" stroke-width="${r * .16}"/>`;

/* The four tiles of the logo are the four parts of the site. */
const TILES = [
  { k: "films", letters: "Ar", tag: "DATA", name: "הסרטים", href: "#films" },
  { k: "questions", letters: "Iel", tag: "INSIGHT", name: "השאלות", href: "questions/" },
  { k: "story", letters: "Ne", tag: "DECISION", name: "ההחלטות", href: "story/" },
  { k: "yours", letters: "vo", tag: "IMPACT", name: "הסרט שלכם", href: "create/" },
];
const W = { films: [214, 160], questions: [196, 160], story: [197, 160], yours: [184, 160] };
const letters = (up, i) => `<img class="letters" src="${up}media/img/tile-${i + 1}.webp" width="${Math.round(W[TILES[i].k][0] * .75)}" height="120" alt="">`;

function page({ path, title, desc, body, up, og = "og.jpg", cls = "", part = "", data }) {
  const url = BASE + path, home = up || "./";
  writeHtml(path, `<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="he_IL">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${BASE}media/img/${og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F8FAFC">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; media-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${up}fonts/Assistant-hebrew.woff2" as="font" type="font/woff2" crossorigin>
<style>@view-transition{navigation:auto}</style>
<link rel="stylesheet" href="${up}style.css?v=${V["style.css"]}">
${cls === "home" ? `<script src="first.js?v=${V["first.js"]}"></script>\n` : ""}<script src="${up}app.js?v=${V["app.js"]}" defer></script>
</head>
<body class="${cls}">
<a class="skip" href="#main">דילוג לתוכן</a>
<header class="top"><div class="wrap">
  <a class="brand" href="${home}"><img src="${up}media/img/logo-word.webp" width="560" height="180" alt="Ariel Nevo, לדף הבית"></a>
  ${cls === "home" ? `<button class="btn ghost" data-trailer>הטריילר, 50 שניות</button>` : `<nav aria-label="ראשי">${TILES.map((t) => `<a class="t-${t.k}" href="${t.href[0] === "#" ? home : up}${t.href}"${t.k === part ? ' aria-current="page"' : ""}>${t.name}</a>`).join("")}</nav>`}
</div></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap">
  <img class="foot-logo" src="${up}media/img/logo.webp" width="720" height="598" alt="הלוגו של אריאל נבו: אנשים שמחוברים ביניהם, ומתחתיהם המילים Data, Insight, Decision, Impact" loading="lazy">
  <div><p class="foot-name">מה שביקשת</p>
  <p>סדרה מאת ד״ר אריאל נבו. בבימוי אנושי, בעזרת בינה מלאכותית. הדמויות, הקולות והעולמות בסרטים נוצרו בבינה מלאכותית, והסיפורים בדיוניים.</p>
  <p class="foot-links"><a href="${up}story/#who">מי עשה מה</a><a href="${up}accessibility/">הצהרת נגישות</a><a href="https://github.com/ArielNevo/what-you-asked-for">הקוד בגיטהאב</a></p>
  <p>האתר לא אוסף מידע על המבקרים. © 2026</p></div>
</div></footer>
${data ? `<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>` : ""}
</body>
</html>
`);
}
function writeHtml(path, html) { mkdirSync(D + path, { recursive: true }); writeFileSync(D + path + "index.html", html); }

/* ---------- the map: the network of the logo, one centre and seven nodes ---------- */
// x, y, r in a 1400x600 field; the same on a phone in 390x470. Order reads from right to left.
const N = [
  { d: [1185, 108, 104], m: [336, 54, 48], c: "who" }, { d: [1185, 312, 72], m: [338, 212, 44], c: "open" }, { d: [1185, 500, 72], m: [338, 366, 44], c: "full" },
  { d: [700, 504, 72], m: [195, 374, 46], c: "full" },
  { d: [215, 108, 104], m: [54, 54, 48], c: "who" }, { d: [215, 312, 72], m: [52, 212, 44], c: "open" }, { d: [215, 500, 72], m: [52, 366, 44], c: "full" },
];
const flip = (d, w) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${w - Number(x)},${y}`);
const LD = ["M 851,170 C 985,160 970,102 1090,102", "M 862,252 C 950,252 950,338 1022,338 C 1082,338 1078,312 1118,312", "M 832,322 C 960,360 940,500 1118,500"];
const LM = ["M 262,134 C 292,120 280,64 296,60", "M 274,196 C 284,196 286,212 298,212", "M 250,250 C 292,290 268,366 298,366"];
const lines = (L, w, stem, vb, cls) => `<svg class="net ${cls}" viewBox="${vb}" aria-hidden="true">${[L[0], L[1], L[2], stem, flip(L[0], w), flip(L[1], w), flip(L[2], w)].map((d, i) => `<path class="l l${i + 1}${i % 4 === 0 ? " thick" : ""}" d="${d}" pathLength="1"/>`).join("")}${cls === "wide" ? `<path class="l stem" d="M 1185,210 V 242" pathLength="1"/><path class="l stem" d="M 215,210 V 242" pathLength="1"/>` : ""}</svg>`;
const map = (up, centre, here = 0) => `<div class="map${here ? " small" : ""}">
  ${lines(LD, 1400, "M 700,398 V 434", "0 0 1400 600", "wide")}${lines(LM, 390, "M 195,274 V 330", "0 0 390 470", "tall")}
  <div class="hub">${centre}</div>
  <ol>${films.map((f, i) => { const { d, m, c } = N[i]; return `<li class="${c}" data-n="${f.n}" style="--x:${d[0]};--y:${d[1]};--r:${d[2]};--mx:${m[0]};--my:${m[1]};--mr:${m[2]}"><a href="${up}films/${f.slug}/"${f.n === here ? ' aria-current="page"' : ""}><span class="disc"><img src="${up}media/img/node-${f.n}.webp" width="420" height="420" alt=""${here ? ' loading="lazy"' : ""}></span><span class="genre">${f.genre}</span><span class="sr">: ${f.prompt}</span></a></li>`; }).join("")}</ol>
</div>`;

/* ---------- shared pieces ---------- */
const beatMark = [
  `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" stroke-width="11"/></svg>`,
  `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55" fill="currentColor"/></svg>`,
  `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--copper)" stroke-width="10"/>${person(60, 60, 46)}</svg>`];
const wave = `<svg class="wave" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M404 60C300 8 260 8 200 60S100 112 -4 60" vector-effect="non-scaling-stroke"/></svg>`;
const beats = (items) => `<ol class="beats">${items.map(([h, p], i) => `<li><span class="mark">${beatMark[i]}</span>${i < 2 ? wave : ""}<h3>${h}</h3><p>${p}</p></li>`).join("")}</ol>`;
const video = (up, name, alt, poster = name) => `<video muted playsinline preload="none" data-shot poster="${up}media/img/${poster}.webp" width="800" height="440" aria-label="${esc(alt)}"><source src="${up}media/shots/${name}.mp4" type="video/mp4"></video>`;
const pair = (up, m) => {
  const c = (kind, label, alt) => `<figure>${m.media ? video(up, `${m.media}-${kind}`, alt) : `<img src="${up}media/img/${m.stills[kind === "first" ? 0 : 1]}.webp" width="800" height="450" alt="${esc(alt)}" loading="lazy">`}<figcaption>${label}</figcaption></figure>`;
  return `<div class="pair">${c("first", m.media ? "הניסיון הראשון" : "הגרסה שנפסלה", m.alt[0])}${c("final", "הגרסה בסרט", m.alt[1])}</div>${m.media ? `<button class="quiet" data-shots hidden>הפעלת התנועה</button>` : ""}`;
};
/* the curve of the logo, leading from one part of the site to the next */
const thread = (rtl) => `<svg class="thread" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="${rtl ? "M 945,0 C 945,130 345,70 345,200" : "M 345,0 C 345,130 945,70 945,200"}" vector-effect="non-scaling-stroke"/></svg>`;
const sign = (up, i) => `<span class="sign t-${TILES[i].k}" aria-hidden="true">${letters(up, i)}</span>`;
const head = (i, title, lead) => `<header class="wrap part-head">${sign("../", i)}<div><h1>${title}</h1>${lead}</div></header>`;
const deck = `<dialog class="deck" id="deck" aria-label="שאלות לדיון"><p id="deck-q" aria-live="polite"></p><div class="deck-bar"><button class="btn ghost" data-close>סגירה</button><span id="deck-n"></span><span><button class="btn ghost" id="deck-prev">הקודמת</button><button class="btn" id="deck-next">השאלה הבאה</button></span></div></dialog>`;

/* ---------- home ---------- */
page({
  path: "", up: "", cls: "home", part: "films", title: "מה שביקשת · סרטים ושאלות על בינה מלאכותית",
  desc: "שבעה סרטים קצרים, שנוצרו בעזרת בינה מלאכותית, על אנשים שקיבלו ממנה בדיוק את מה שביקשו. בעברית ובאנגלית, עם שאלות לדיון.",
  data: { prompts: films.map((f) => f.prompt), talk: films.flatMap((f) => f.question) },
  body: `<section class="wrap hero" aria-labelledby="title">
  ${map("", `<svg class="me" viewBox="0 0 100 64" aria-hidden="true">${person(50, 38, 44)}</svg><h1 id="title">מה שביקשת</h1><p id="line" aria-hidden="true"><span id="typed"></span><i class="caret"></i></p>`)}
  <p class="say">שבעה סרטים קצרים על אנשים שקיבלו מבינה מלאכותית בדיוק את מה שביקשו. גם הסרטים עצמם נוצרו בעזרתה.</p>
  <nav class="tiles" aria-label="ראשי" dir="ltr">${TILES.map((t, i) => `<a class="t-${t.k}" href="${t.href}"><span class="tile">${letters("", i)}<span class="tname" dir="rtl">${t.name}</span></span><span class="tag" aria-hidden="true">${t.tag}</span></a>`).join("")}</nav>
</section>

<section class="wrap part" id="films" aria-labelledby="films-h">
  <div class="part-top">${sign("", 0)}<div><h2 id="films-h">שבעה סרטים, שבע שאלות</h2>
  <p class="lead">כל סרט נמשך שתי דקות וחצי, בעברית או באנגלית. אפשר להתחיל מכל מקום. סרט שכבר פתחתם יסומן במפה בעיגול כחול.</p></div></div>
  <ol class="questions">${films.map((f) => `<li><a href="films/${f.slug}/" data-n="${f.n}"><span class="q">${f.question}</span><span class="by">${f.genre} · ${f.problem}</span><img src="media/img/node-${f.n}.webp" width="420" height="420" alt="" loading="lazy"></a></li>`).join("")}</ol>
</section>
${thread(true)}
<section class="wrap part flip" aria-labelledby="us"><div class="part-media"><blockquote class="ask-big" id="one">${films[0].question}</blockquote><p class="row"><button class="btn ghost" id="another">שאלה אחרת</button></p></div>
  <div class="part-text">${sign("", 1)}<h2 id="us">השאלה שנשארת אחרי הסרט</h2>
  <p>לכל סרט יש שאלה אחת גדולה, ועוד שלוש לדיון. אין להן תשובה נכונה. אפשר להציג אותן במסך מלא בכיתה, בצוות או בסלון, ולחלק ביניכם את הדמויות.</p>
  <p><a class="more" href="questions/">לכל השאלות</a></p></div></section>
${thread(false)}
<section class="wrap part" aria-labelledby="dec"><div class="part-text">${sign("", 2)}<h2 id="dec">וזה קרה גם לנו</h2>
  <p>הסרטים מספרים על בינה מלאכותית, והם גם נוצרו איתה. באחד השוטים ביקשנו שהאב יסתכל על השפופרת, ואז ירים את העיניים אל האור. המצלמה התקרבה אליו, והבת שעמדה בדלת נעלמה.</p>
  <p>לא כתבנו שהיא צריכה להישאר. זו בדיוק השאלה שעליה מספר הסרט.</p>
  <p><a class="more" href="story/">איך החלטנו, שוט אחרי שוט</a></p></div>
  <div class="part-media">${pair("", films[2].made)}</div></section>
${thread(true)}
<section class="wrap part flip last" aria-labelledby="you"><div class="part-media"><ol class="peek">${principles.slice(0, 5).map((p) => `<li>${p.h}</li>`).join("")}</ol></div>
  <div class="part-text">${sign("", 3)}<h2 id="you">עכשיו תורכם לבקש</h2>
  <p>שמונה עקרונות לסיפור שנוצר עם בינה מלאכותית: מה ממליצים המדריכים, ומה קרה כשניסינו. בסוף כותבים שתי שורות, ויוצאים עם בקשה מוכנה לסרט משלכם.</p>
  <p><a class="more" href="create/">לסרט שלכם</a></p></div></section>
<dialog class="cinema" id="trailer" aria-label="הטריילר"><div class="cinema-bar"><div class="seg" role="group" aria-label="שפת הטריילר"><button data-lang="he" aria-pressed="true">עברית</button><button data-lang="en" aria-pressed="false" lang="en">English</button></div><button class="btn ghost" data-close>סגירה</button></div><video controls playsinline preload="none" poster="media/img/poster-5.webp" data-film="media/films/tr"><track kind="captions" srclang="en" label="English" src="media/subs/tr-en.vtt"></video></dialog>`,
});

/* ---------- one page per film ---------- */
const bare = (s) => s.replace(/[\u202A-\u202E\u2066-\u2069]/g, "");
const vtt = (srt) => "WEBVTT\n\n" + bare(srt).replace(/(\d\d:\d\d:\d\d),(\d{3})/g, "$1.$2");
const cues = (srt) => bare(srt).trim().split(/\n\s*\n/).map((b) => b.split("\n").slice(2).join(" ").trim()).filter(Boolean);
writeFileSync(D + "media/subs/tr-en.vtt", vtt(readFileSync("../subtitles/TR.en.srt", "utf8")));
films.forEach((f, i) => {
  const up = "../../", next = films[(i + 1) % films.length], E = f.id.toUpperCase(), m = f.made;
  const srt = { he: readFileSync(`../subtitles/${E}.he.srt`, "utf8"), en: readFileSync(`../subtitles/${E}.en.srt`, "utf8") };
  writeFileSync(`${D}media/subs/${f.id}-en.vtt`, vtt(srt.en));
  page({
    path: `films/${f.slug}/`, up, cls: "film", part: "films", og: `og-${f.n}.jpg`, title: `${f.question} · מה שביקשת`, desc: `${f.genre}, שתי דקות וחצי. ${f.hook} עם שאלות לדיון, בעברית ובאנגלית.`,
    data: { talk: [f.question, ...f.talk], seen: f.n },
    body: `<article>
<header class="wrap film-head"><h1>${f.prompt}</h1><p>${f.genre}. ${f.hook}</p></header>
<div class="player"><video id="film" style="view-transition-name:film-${f.n}" controls playsinline preload="none" poster="${up}media/img/poster-${f.n}.webp" width="1280" height="720" data-film="${up}media/films/${f.id}" aria-label="הסרט: ${esc(f.prompt)}"><source src="${up}media/films/${f.id}-he.mp4" type="video/mp4"><track kind="captions" srclang="en" label="English" src="${up}media/subs/${f.id}-en.vtt"></video>
  <div class="bar"><div class="wrap player-bar"><div class="seg" role="group" aria-label="גרסת הסרט"><button data-lang="he" aria-pressed="true">עברית</button><button data-lang="en" aria-pressed="false" lang="en">English</button></div><p id="lang-note">קריינות באנגלית, כתוביות וטקסטים בעברית</p></div></div></div>

<section class="wrap ask" aria-labelledby="q"><h2 id="q">${f.question}</h2>
  <div class="essay">${f.essay.map((p) => `<p>${p}</p>`).join("")}</div>
  <aside class="fact" aria-label="דוגמה מהמציאות"><h3>ובמציאות</h3><p>${f.fact}</p><p class="src"><a href="${f.source[1]}" lang="en" dir="ltr">${f.source[0]}</a></p></aside></section>

<section class="band tint" aria-labelledby="made"><div class="wrap"><h2 id="made">כשעשינו את הסרט, זה קרה לנו</h2>
  <div class="${m.media || m.stills ? "split" : "solo"}">${beats([["ביקשנו", m.asked], ["קיבלנו", m.got], ["החלטנו", m.decided]])}${m.media || m.stills ? `<div>${pair(up, m)}</div>` : ""}</div>
</div></section>

<section class="wrap band talk" aria-labelledby="talk"><h2 id="talk">לדבר על זה</h2>
  <ol>${f.talk.map((q) => `<li>${q}</li>`).join("")}</ol>
  <p class="row"><button class="btn" data-talk>הצגת השאלות במסך מלא</button><button class="btn ghost" data-copy="${esc([f.question, ...f.talk].join("\n"))}">העתקת השאלות</button><span role="status" class="msg"></span></p></section>

<section class="wrap band script"><details><summary>הטקסט המלא של הסרט</summary><div class="two"><ol>${cues(srt.he).map((c) => `<li>${c}</li>`).join("")}</ol><ol lang="en" dir="ltr">${cues(srt.en).map((c) => `<li>${c}</li>`).join("")}</ol></div></details></section>
</article>
<section class="wrap onward" aria-labelledby="on"><h2 id="on" class="sr">לאן עכשיו</h2>${map(up, `<a class="hub-next" href="../${next.slug}/"><span>הסרט הבא</span><strong>${next.question}</strong></a>`, f.n)}</section>
${deck}`,
  });
});

/* ---------- the questions ---------- */
page({
  path: "questions/", up: "../", cls: "part-page", part: "questions", og: "og-questions.jpg", title: "שאלות לדיון על בינה מלאכותית · מה שביקשת",
  desc: "עשרים ושמונה שאלות על בינה מלאכותית, ארבע לכל סרט, עם דמויות לחלק ביניכם. להצגה במסך מלא בכיתה או בצוות.",
  data: { talk: films.flatMap((f) => [f.question, ...f.talk]) },
  body: `${head(1, "לדבר על בינה מלאכותית", `<p class="lead">קל יותר לדבר על בינה מלאכותית כשמדברים על אדם אחד ועל מה שהוא ביקש. לכן כל דיון כאן מתחיל בסרט.</p>`)}
<section class="wrap band" aria-labelledby="how"><h2 id="how">דיון אחד, בערך חצי שעה</h2>
  ${beats([["צופים", "סרט אחד, שתי דקות וחצי. אפשר לבחור כל סרט, אין סדר."], ["כותבים", "כל אחד לעצמו: מה הדמות ביקשה, ומה היא באמת רצתה?"], ["מדברים", "מתחילים בשאלה הגדולה. אם הדיון נתקע, מחלקים דמויות, וכל אחד מדבר בשם מישהו אחר."]])}
  <p class="row"><button class="btn" data-talk>כל השאלות במסך מלא</button><button class="btn ghost" data-random>שאלה אקראית</button></p></section>
<section class="band tint2"><div class="wrap qs">${films.map((f, i) => `<article aria-labelledby="t${f.n}"><a class="qs-img" href="../films/${f.slug}/" tabindex="-1" aria-hidden="true"><img src="../media/img/node-${f.n}.webp" width="420" height="420" alt="" loading="lazy"></a>
  <div><h2 id="t${f.n}">${f.question}</h2><ul>${f.talk.map((q) => `<li>${q}</li>`).join("")}</ul>
  <p class="who"><strong>דברו בשם:</strong> ${roles[f.id].join(" · ")}</p>
  <p class="row"><a class="btn ghost" href="../films/${f.slug}/">לצפייה ב${{ קומדיה: "קומדיה", אירוניה: "סרט האירוני", דרמה: "דרמה", אימה: "סרט האימה", אפוס: "אפוס", אגדה: "אגדה", רומנטיקה: "סיפור האהבה" }[f.genre]}</a><button class="btn" data-talk="${i * 4}" data-count="4">הצגה במסך מלא</button></p></div></article>`).join("")}</div></section>
${deck}`,
});

/* ---------- the decisions ---------- */
page({
  path: "story/", up: "../", cls: "part-page story", part: "story", og: "og-story.jpg", title: "לספר סיפור עם בינה מלאכותית, על בינה מלאכותית · מה שביקשת",
  desc: "איך נוצרו שבעת הסרטים: שוט אחד מהמשפט עד המסך, טעויות שתפסנו ושני סיפורים שנפסלו.",
  body: `${head(2, "לספר סיפור עם בינה מלאכותית, על בינה מלאכותית", `<div class="essay"><p>הדמויות בסרטים מבקשות משהו ממכונה, ומקבלות בדיוק את מה שביקשו. מי שעשה את הסרטים עמד באותו מקום. כל תמונה, כל תנועה וכל קול התחילו בבקשה.</p>
  <p>לפעמים התוצאה הייתה טובה יותר ממה שדמיינו. לפעמים היא הייתה יפה ולא נכונה. אז היה צריך להסתכל, להבין מה חסר, ולהחליט.</p></div>`)}
<section class="wrap band" aria-labelledby="arc"><h2 id="arc">כל סיפור כאן בנוי משלושה רגעים</h2>
  ${beats([["הבקשה", "אב מתגעגע לבת שלו, ומבקש לשמוע את הקול שלה כל יום."], ["התוצאה", "הקול מתקשר בכל ערב בשש. השיחות של הבת עצמה נחסמות."], ["ההחלטה", "יום אחד היא עומדת בדלת, והוא צריך לבחור עם מי לדבר."]])}</section>

<section class="wrap band" aria-labelledby="shot"><h2 id="shot">שוט אחד, מהמשפט עד המסך</h2>
  <ol class="making">
    <li><div><h3>המשפט</h3><p>הכול מתחיל בשורה אחת של הקריין, קצרה ככל האפשר. כאן הילד באגדה מושיט למכונה מכחול.</p></div><p class="big" lang="en" dir="ltr">Do it with me.</p></li>
    <li><div><h3>הבקשה לתמונה</h3><p>מתארים מי נמצא בתמונה, מה הוא עושה ובאיזה סגנון. הסגנון חוזר מילה במילה בכל שוט של הסרט.</p><blockquote lang="en" dir="ltr">…holds out a second paintbrush to Pixel, a tiny round copper robot the size of a melon with big friendly glass eyes…</blockquote></div><img src="../media/img/making-still.webp" width="800" height="450" alt="הילד מושיט מכחול לרובוט הנחושת הקטן" loading="lazy"></li>
    <li><div><h3>הבקשה לתנועה</h3><p>התמונה הופכת לשוט של חמש שניות. כאן כל מילה נספרת, ומה שלא נכתב עלול להשתנות.</p><blockquote lang="en" dir="ltr">he offers the brush, the robot takes it, its heart glows</blockquote></div><div>${video("../", "making-shot", "השוט המונפש: הילד מושיט את המכחול והרובוט לוקח אותו", "making-still")}<button class="quiet" data-shots hidden>הפעלת התנועה</button></div></li>
    <li><div><h3>העריכה</h3><p>השוט מקבל קריינות, מוזיקה, כתובית וארבע שניות בדיוק בתוך הסרט.</p><p><a class="more" href="../films/learning/">לצפייה באגדה</a></p></div><img src="../media/img/making-final.webp" width="800" height="450" alt="אותו שוט בתוך הסרט, עם הכתובית: תעשי את זה איתי" loading="lazy"></li>
  </ol></section>

<section class="band tint" aria-labelledby="cut"><div class="wrap"><h2 id="cut">שני סיפורים שנפסלו</h2>
  <p class="lead">מדחף שנעלם הוא תקלה, וקל לראות אותה. קשה יותר לפסול סרט שהכול בו תקין, והסיפור לא נכון. שתי הגרסאות האלה נזנחו, ובמקומן נכתבו סיפורים חדשים.</p>
  <div class="cuts">
    <article><h3>הדרמה</h3><div class="pair"><figure><img src="../media/img/e03-old.webp" width="800" height="450" alt="הגרסה שנפסלה: ילדה עומדת בפתח חדר העבודה, ואביה יושב ליד השולחן" loading="lazy"><figcaption>אב מבקש עוד זמן, ומחמיץ את הבת שלו</figcaption></figure><figure><img src="../media/img/e03-new.webp" width="800" height="450" alt="הגרסה בסרט: הבת עומדת בפתח בגשם" loading="lazy"><figcaption>אב מבקש את הקול של הבת, ומחמיץ אותה</figcaption></figure></div></article>
    <article><h3>האימה</h3><div class="pair"><figure><img src="../media/img/e04-old.webp" width="800" height="450" alt="הגרסה שנפסלה: אדם עומד לבד בסלון חשוך" loading="lazy"><figcaption>בינה מלאכותית כולאת אדם כדי להגן עליו</figcaption></figure><figure><img src="../media/img/e04-new.webp" width="800" height="450" alt="הגרסה בסרט: תושבי העיירה קפואים בכיכר" loading="lazy"><figcaption>עיירה כולאת את עצמה מרוב פחד מרובוטים</figcaption></figure></div></article>
  </div></div></section>

<section class="wrap band" id="who" aria-labelledby="who-h"><h2 id="who-h">מי עשה מה</h2>
  <table><tbody>
    <tr><th scope="row">רעיון ובימוי</th><td>ד״ר אריאל נבו</td></tr>
    <tr><th scope="row">סיפור ותסריט</th><td>ד״ר אריאל נבו עם <bdi>ChatGPT</bdi>. בדרמה ובאימה, עם <bdi>Claude</bdi></td></tr>
    <tr><th scope="row">ביקורת תסריט</th><td><bdi>ChatGPT</bdi> ו־<bdi>Gemini</bdi></td></tr>
    <tr><th scope="row">תמונות</th><td>מחולל התמונות של <bdi>ChatGPT</bdi></td></tr>
    <tr><th scope="row">הנפשה</th><td><bdi>LTX-2.5</bdi>, על מחשב אישי</td></tr>
    <tr><th scope="row">קולות</th><td>קולות סינתטיים של <bdi>Kokoro-82M</bdi></td></tr>
    <tr><th scope="row">עריכה, מוזיקה ובניית האתר</th><td><bdi>Claude</bdi>, עם <bdi>Remotion</bdi> ו־<bdi>FFmpeg</bdi></td></tr>
  </tbody></table>
  <p class="row"><a class="btn" href="../create/">לסרט שלכם</a></p></section>`,
});

/* ---------- your film ---------- */
page({
  path: "create/", up: "../", cls: "part-page create", part: "yours", og: "og-create.jpg", title: "הסרט שלכם: שמונה עקרונות לסיפור עם בינה מלאכותית · מה שביקשת",
  desc: "מה ממליצים המדריכים ליצירת סרטים עם בינה מלאכותית, מה קרה כשניסינו, ובקשה מוכנה לסרט משלכם.",
  body: `${head(3, "הסרט שלכם", `<p class="lead">קראנו מדריכים ואתרים על יצירת סרטים עם בינה מלאכותית, והשווינו אותם למה שקרה לנו בשבעת הסרטים. לרוב הם צדקו. לפעמים גילינו דבר אחר.</p>`)}
<section class="wrap band" aria-labelledby="pr"><h2 id="pr">שמונה עקרונות</h2>
  <ol class="rules">${principles.map((p) => { const m = p.shot && films.find((f) => f.made.media === p.shot).made; return `<li><h3>${p.h}</h3><div class="says"><p>${p.says}</p><p class="src"><a href="${p.src[1]}" lang="en" dir="ltr">${p.src[0]}</a></p></div><div class="ours"><p><strong>אצלנו.</strong> ${p.ours}</p></div>${m ? `<div class="proof">${pair("../", m)}</div>` : ""}</li>`; }).join("")}</ol>
  <p class="lead">המדריכים גם חולקים זה על זה. <a href="https://github.com/Lightricks/LTX-Video">המדריך של <bdi>LTX</bdi></a> מבקש תיאור מפורט, עד 200 מילים. <a href="https://developers.openai.com/cookbook/examples/sora/sora2_prompting_guide"><bdi>OpenAI</bdi></a> כותבת שבקשה קצרה משאירה למודל יותר חופש. כדאי לנסות את שתי הדרכים על אותו שוט, ולהשוות.</p></section>
<section class="band tint3" aria-labelledby="yours-h"><div class="wrap yours">
  <h2 id="yours-h">הבקשה שלכם</h2>
  <p class="lead">חשבו על אדם שמבקש משהו מבינה מלאכותית, ומקבל אותו עד הסוף. מה המחיר? כתבו שתי שורות, והעתיקו את הבקשה לכל כלי שאתם עובדים איתו.</p>
  <form id="brief" novalidate>
    <label for="b-ask">מי מבקש, ומה הוא מבקש?</label><input id="b-ask" maxlength="140" autocomplete="off" placeholder="מורה שמבקשת שאף תלמיד לא ייכשל">
    <label for="b-cost">מה קורה כשהיא מתמלאת בדיוק?</label><input id="b-cost" maxlength="140" autocomplete="off" placeholder="המבחנים נעשים קלים, ואף אחד לא לומד">
    <div class="out" id="b-out" aria-live="polite"></div>
    <p class="row"><button type="button" class="btn" id="b-copy">העתקת הבקשה</button><span id="b-msg" role="status"></span></p>
    <p class="small">מה שתכתבו נשאר במכשיר שלכם.</p>
  </form></div></section>
<section class="wrap band" aria-labelledby="more"><h2 id="more">עוד מקומות ללמוד מהם</h2>
  <ul class="sites">${sites.map(([n, u, d]) => `<li><a href="${u}" lang="en" dir="ltr">${n}</a><p>${d}</p></li>`).join("")}</ul></section>`,
});

/* ---------- accessibility ---------- */
page({ path: "accessibility/", up: "../", cls: "plain", title: "הצהרת נגישות · מה שביקשת", desc: "מה נעשה כדי שהאתר יהיה נגיש, איך זה נבדק ומה עדיין חסר.", body: readFileSync("src/accessibility.html", "utf8") });
const paths = ["", "questions/", "story/", "create/", "accessibility/", ...films.map((f) => `films/${f.slug}/`)];
writeFileSync(D + "sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${BASE}${p}</loc></url>`).join("")}</urlset>\n`);
writeFileSync(D + ".nojekyll", "");
writeFileSync(D + "favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" color="#00163A"><circle cx="60" cy="60" r="60" fill="#F8FAFC"/><circle cx="60" cy="60" r="50" fill="none" stroke="#C67440" stroke-width="12"/>${person(60, 62, 44)}</svg>`);
console.log("built", paths.length, "pages");
