// Generates the static site in docs/ from src/. Run: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { films, tips } from "./src/content.mjs";
const BASE = "https://arielnevo.github.io/what-you-asked-for/", D = "docs/";
mkdirSync(D, { recursive: true });
const hash = (f) => createHash("sha1").update(readFileSync(f)).digest("hex").slice(0, 8);
for (const f of ["style.css", "app.js"]) copyFileSync("src/" + f, D + f);
const V = { css: hash("src/style.css"), js: hash("src/app.js") };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const person = (cx, cy, r) => `<circle cx="${cx}" cy="${cy - r * .32}" r="${r * .23}" fill="currentColor"/><path d="M${cx - r * .46} ${cy + r * .44}a${r * .46} ${r * .46} 0 0 1 ${r * .92} 0" fill="none" stroke="currentColor" stroke-width="${r * .16}"/>`;

function page({ path, title, desc, body, up, og = "og.jpg", cls = "", data }) {
  const url = BASE + path;
  const html = `<!doctype html>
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
<link rel="stylesheet" href="${up}style.css?v=${V.css}">
<script src="${up}app.js?v=${V.js}" defer></script>
</head>
<body class="${cls}">
<a class="skip" href="#main">דילוג לתוכן</a>
<header class="top"><div class="wrap">
  <a class="brand" href="${up || "./"}"><img src="${up}media/img/logo-word.webp" width="560" height="180" alt="Ariel Nevo, לדף הבית"></a>
  <nav aria-label="ראשי"><a href="${up || "./"}#films">הסרטים</a><a href="${up}story/"${cls === "story" ? ' aria-current="page"' : ""}>מאחורי הסיפור</a><a href="${up || "./"}#yours">הסרט שלכם</a></nav>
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
`;
  mkdirSync(D + path, { recursive: true }); writeFileSync(D + path + "index.html", html);
}

// the three beats of every story, drawn with the pieces of the logo: an open circle, a full one, and the person in the copper ring
const beatMark = [
  `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" stroke-width="11"/></svg>`,
  `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55" fill="currentColor"/></svg>`,
  `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--copper)" stroke-width="10"/>${person(60, 60, 46)}</svg>`];
const wave = `<svg class="wave" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M404 60C300 8 260 8 200 60S100 112 -4 60" vector-effect="non-scaling-stroke"/></svg>`;
const beats = (items, tag = "h3") => `<ol class="beats">${items.map(([h, p], i) => `<li><span class="mark">${beatMark[i]}</span>${i < 2 ? wave : ""}<${tag}>${h}</${tag}><p>${p}</p></li>`).join("")}</ol>`;

const pair = (up, m) => {
  const c = (kind, label, alt) => m.media
    ? `<figure><video muted playsinline preload="none" data-shot poster="${up}media/img/${m.media}-${kind}.webp" width="800" height="440" aria-label="${esc(alt)}"><source src="${up}media/shots/${m.media}-${kind}.mp4" type="video/mp4"></video><figcaption>${label}</figcaption></figure>`
    : `<figure><img src="${up}media/img/${m.stills[kind === "first" ? 0 : 1]}.webp" width="800" height="450" alt="${esc(alt)}" loading="lazy"><figcaption>${label}</figcaption></figure>`;
  return `<div class="pair">${c("first", m.media ? "הניסיון הראשון" : "הגרסה שנפסלה", m.alt[0])}${c("final", "הגרסה בסרט", m.alt[1])}</div>${m.media ? `<button class="quiet" data-shots hidden>הפעלת התנועה</button>` : ""}`;
};

/* ---------- home ---------- */
const Y = { 4: "14%", 7: "6%" }; // where the faces are, for wide crops
const first = films[2];
page({
  path: "", up: "", cls: "home", title: "מה שביקשת · סרטים ושאלות על בינה מלאכותית",
  desc: "שבעה סרטים קצרים, שנוצרו בעזרת בינה מלאכותית, על אנשים שקיבלו ממנה בדיוק את מה שביקשו. בעברית ובאנגלית, עם שאלות לדיון.",
  data: { films: films.map((f) => ({ n: f.n, slug: f.slug, prompt: f.prompt, y: Y[f.n] || "32%" })), first: first.n },
  body: `<section class="hero" aria-labelledby="title">
  <div class="wrap hero-head">
    <h1 id="title">מה שביקשת</h1>
    <p>שבעה סרטים קצרים על אנשים שקיבלו מבינה מלאכותית בדיוק את מה שביקשו. גם הסרטים עצמם נוצרו בעזרתה.</p>
  </div>
  <div class="stage">
    <div class="world"><img id="world-img" src="media/img/world-${first.n}.webp" width="1280" height="704" alt="" fetchpriority="high"><video id="world-vid" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video></div>
    <div class="wrap stage-in">
      <div class="prompt" id="prompt"><p class="prompt-line" id="line" data-full="${esc(first.prompt)}"><span class="sr" id="prompt-full" aria-live="polite">${first.prompt}</span><span aria-hidden="true"><span id="typed">${first.prompt}</span><i class="caret" id="caret"></i></span></p>
        <p class="prompt-act"><a class="btn" id="watch" href="films/${first.slug}/">לצפייה בסרט</a><button class="btn ghost" data-trailer>הטריילר, 50 שניות</button></p></div>
    </div>
  </div>
  <div class="wrap"><div class="strip" role="group" aria-label="בחירת סרט">${films.map((f) => `<button data-n="${f.n}" aria-pressed="${f.n === first.n}"><img src="media/img/thumb-${f.n}.webp" width="480" height="264" alt=""><span>${f.genre}</span></button>`).join("")}</div></div>
</section>

<section class="wrap band" aria-labelledby="arc">
  <h2 id="arc">כל סרט נפתח בבקשה</h2>
  ${beats([["הבקשה", "אב מתגעגע לבת שלו, ומבקש לשמוע את הקול שלה כל יום."], ["התוצאה", "הקול מתקשר בכל ערב בשש. השיחות של הבת עצמה נחסמות."], ["ההחלטה", "יום אחד היא עומדת בדלת, והוא צריך לבחור עם מי לדבר."]])}
</section>

<section class="wrap band" id="films" aria-labelledby="films-h">
  <h2 id="films-h">שבעה סרטים, שבע שאלות</h2>
  <p class="lead">כל סרט נמשך שתי דקות וחצי, ואפשר לצפות בו בעברית או באנגלית. מתחת לסרט מחכות שאלות לדיון ודוגמה אחת מהמציאות.</p>
  <ol class="questions">${films.map((f) => `<li><a href="films/${f.slug}/"><span class="q">${f.question}</span><span class="by">${f.genre} · ${f.problem}</span><img src="media/img/thumb-${f.n}.webp" width="480" height="264" alt="" loading="lazy"></a></li>`).join("")}</ol>
</section>

<section class="band tint" aria-labelledby="us"><div class="wrap">
  <h2 id="us">וזה קרה גם לנו</h2>
  <div class="split"><div>
    <p>הסרטים מספרים על בינה מלאכותית, והם גם נוצרו איתה. באחד השוטים של הדרמה ביקשנו שהאב יסתכל על השפופרת, ואז ירים את העיניים אל האור. המצלמה התקרבה אליו, והבת שעמדה בדלת נעלמה.</p>
    <p>לא כתבנו שהיא צריכה להישאר. זו בדיוק השאלה שעליה מספר הסרט.</p>
    <p><a class="more" href="story/">איך מספרים סיפור עם בינה מלאכותית, על בינה מלאכותית</a></p></div>
    <div>${pair("", films[2].made)}</div></div>
</div></section>

<section class="wrap band yours" id="yours" aria-labelledby="yours-h">
  <h2 id="yours-h">הסרט השמיני שלכם</h2>
  <p class="lead">חשבו על אדם שמבקש משהו מבינה מלאכותית, ומקבל אותו עד הסוף. מה המחיר? כתבו שתי שורות, והעתיקו את הבקשה לכל כלי שאתם עובדים איתו.</p>
  <form id="brief" novalidate>
    <label for="b-ask">מי מבקש, ומה הוא מבקש?</label><input id="b-ask" maxlength="140" autocomplete="off" placeholder="מורה שמבקשת שאף תלמיד לא ייכשל">
    <label for="b-cost">מה קורה כשהיא מתמלאת בדיוק?</label><input id="b-cost" maxlength="140" autocomplete="off" placeholder="המבחנים נעשים קלים, ואף אחד לא לומד">
    <div class="out" id="b-out" aria-live="polite"></div>
    <p class="row"><button type="button" class="btn" id="b-copy">העתקת הבקשה</button><span id="b-msg" role="status"></span></p>
    <p class="small">מה שתכתבו נשאר במכשיר שלכם.</p>
  </form>
</section>
<dialog class="cinema" id="trailer" aria-label="הטריילר"><div class="cinema-bar"><div class="seg" role="group" aria-label="שפת הטריילר"><button data-lang="he" aria-pressed="true">עברית</button><button data-lang="en" aria-pressed="false" lang="en">English</button></div><button class="btn ghost" data-close>סגירה</button></div><video controls playsinline preload="none" poster="media/img/poster-5.webp" data-film="media/films/tr"><track kind="captions" srclang="en" label="English" src="media/subs/tr-en.vtt"></video></dialog>`,
});

/* ---------- one page per film ---------- */
const vtt = (srt) => "WEBVTT\n\n" + srt.replace(/[\u202A-\u202E\u2066-\u2069]/g, "").replace(/(\d\d:\d\d:\d\d),(\d{3})/g, "$1.$2");
const cues = (srt) => srt.replace(/[\u202A-\u202E\u2066-\u2069]/g, "").trim().split(/\n\s*\n/).map((b) => b.split("\n").slice(2).join(" ").trim()).filter(Boolean);
mkdirSync(D + "media/subs", { recursive: true });
writeFileSync(D + "media/subs/tr-en.vtt", vtt(readFileSync("../subtitles/TR.en.srt", "utf8")));
films.forEach((f, i) => {
  const up = "../../", next = films[(i + 1) % films.length], E = f.id.toUpperCase();
  const srt = { he: readFileSync(`../subtitles/${E}.he.srt`, "utf8"), en: readFileSync(`../subtitles/${E}.en.srt`, "utf8") };
  for (const l of ["he", "en"]) writeFileSync(`${D}media/subs/${f.id}-${l}.vtt`, vtt(srt[l]));
  const m = f.made;
  page({
    path: `films/${f.slug}/`, up, cls: "film", og: `og-${f.n}.jpg`, title: `${f.question} · מה שביקשת`, desc: `${f.genre}, שתי דקות וחצי. ${f.hook} עם שאלות לדיון, בעברית ובאנגלית.`,
    data: { talk: [f.question, ...f.talk] },
    body: `<article>
<header class="wrap film-head"><h1>${f.prompt}</h1><p>${f.genre}. ${f.hook}</p></header>
<div class="player"><video id="film" controls playsinline preload="none" poster="${up}media/img/poster-${f.n}.webp" width="1280" height="720" data-film="${up}media/films/${f.id}" aria-label="הסרט: ${esc(f.prompt)}"><source src="${up}media/films/${f.id}-he.mp4" type="video/mp4"><track kind="captions" srclang="en" label="English" src="${up}media/subs/${f.id}-en.vtt"></video>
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
<a class="next" href="../${next.slug}/"${Y[next.n] ? ` style="--y:${Y[next.n]}"` : ""}><img src="${up}media/img/world-${next.n}.webp" width="1280" height="704" alt="" loading="lazy"><span class="next-in"><span class="wrap"><span>הסרט הבא</span><strong>${next.question}</strong></span></span></a>
<dialog class="deck" id="deck" aria-label="שאלות לדיון"><p id="deck-q" aria-live="polite"></p><div class="deck-bar"><button class="btn ghost" data-close>סגירה</button><span id="deck-n"></span><span><button class="btn ghost" id="deck-prev">הקודמת</button><button class="btn" id="deck-next">השאלה הבאה</button></span></div></dialog>`,
  });
});

/* ---------- behind the story ---------- */
page({
  path: "story/", up: "../", cls: "story", og: "og-story.jpg", title: "לספר סיפור עם בינה מלאכותית, על בינה מלאכותית · מה שביקשת",
  desc: "איך נוצרו שבעת הסרטים: שוט אחד מהמשפט עד המסך, שני סיפורים שנפסלו ושש עצות למי שרוצה לספר סיפור משלו.",
  body: `<header class="wrap story-head"><h1>לספר סיפור עם בינה מלאכותית, על בינה מלאכותית</h1>
  <div class="essay"><p>הדמויות בסרטים מבקשות משהו ממכונה, ומקבלות בדיוק את מה שביקשו. מי שעשה את הסרטים עמד באותו מקום בדיוק. כל תמונה, כל תנועה וכל קול התחילו בבקשה.</p>
  <p>לפעמים התוצאה הייתה טובה יותר ממה שדמיינו. לפעמים היא הייתה יפה ולא נכונה. ברגעים האלה נעשתה רוב העבודה: להסתכל, להבין מה חסר, ולהחליט.</p></div></header>

<section class="wrap band" aria-labelledby="shot"><h2 id="shot">שוט אחד, מהמשפט עד המסך</h2>
  <ol class="making">
    <li><div><h3>המשפט</h3><p>הכול מתחיל בשורה אחת של הקריין, קצרה ככל האפשר. כאן הילד באגדה מושיט למכונה מכחול.</p></div><p class="big" lang="en" dir="ltr">Do it with me.</p></li>
    <li><div><h3>הבקשה לתמונה</h3><p>מתארים מי נמצא בתמונה, מה הוא עושה ובאיזה סגנון. הסגנון חוזר מילה במילה בכל שוט של הסרט.</p><blockquote lang="en" dir="ltr">…holds out a second paintbrush to Pixel, a tiny round copper robot the size of a melon with big friendly glass eyes…</blockquote></div><img src="../media/img/making-still.webp" width="800" height="450" alt="הילד מושיט מכחול לרובוט הנחושת הקטן" loading="lazy"></li>
    <li><div><h3>הבקשה לתנועה</h3><p>התמונה הופכת לשוט של חמש שניות. כאן כל מילה נספרת, ומה שלא נכתב עלול להשתנות.</p><blockquote lang="en" dir="ltr">he offers the brush, the robot takes it, its heart glows</blockquote></div><div><video muted playsinline preload="none" data-shot poster="../media/img/making-still.webp" width="800" height="440" aria-label="השוט המונפש: הילד מושיט את המכחול והרובוט לוקח אותו"><source src="../media/shots/making-shot.mp4" type="video/mp4"></video><button class="quiet" data-shots hidden>הפעלת התנועה</button></div></li>
    <li><div><h3>העריכה</h3><p>השוט מקבל קריינות, מוזיקה, כתובית וארבע שניות בדיוק בתוך הסרט.</p><p><a class="more" href="../films/learning/">לצפייה באגדה</a></p></div><img src="../media/img/making-final.webp" width="800" height="450" alt="אותו שוט בתוך הסרט, עם הכתובית: תעשי את זה איתי" loading="lazy"></li>
  </ol></section>

<section class="band tint" aria-labelledby="cut"><div class="wrap"><h2 id="cut">שני סיפורים שנפסלו</h2>
  <p class="lead">מדחף שנעלם הוא תקלה, וקל לראות אותה. קשה יותר לפסול סרט שהכול בו תקין, והסיפור לא נכון. שתי הגרסאות האלה נזנחו, ובמקומן נכתבו סיפורים חדשים.</p>
  <div class="cuts">
    <article><h3>הדרמה</h3><div class="pair"><figure><img src="../media/img/e03-old.webp" width="800" height="450" alt="הגרסה שנפסלה: ילדה עומדת בפתח חדר העבודה, ואביה יושב ליד השולחן" loading="lazy"><figcaption>אב מבקש עוד זמן, ומחמיץ את הבת שלו</figcaption></figure><figure><img src="../media/img/e03-new.webp" width="800" height="450" alt="הגרסה בסרט: הבת עומדת בפתח בגשם" loading="lazy"><figcaption>אב מבקש את הקול של הבת, ומחמיץ אותה</figcaption></figure></div></article>
    <article><h3>האימה</h3><div class="pair"><figure><img src="../media/img/e04-old.webp" width="800" height="450" alt="הגרסה שנפסלה: אדם עומד לבד בסלון חשוך" loading="lazy"><figcaption>בינה מלאכותית כולאת אדם כדי להגן עליו</figcaption></figure><figure><img src="../media/img/e04-new.webp" width="800" height="450" alt="הגרסה בסרט: תושבי העיירה קפואים בכיכר" loading="lazy"><figcaption>עיירה כולאת את עצמה מרוב פחד מרובוטים</figcaption></figure></div></article>
  </div></div></section>

<section class="wrap band" aria-labelledby="tips"><h2 id="tips">שש עצות למי שמספר סיפור</h2>
  <dl class="tips">${tips.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></section>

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
  <p class="row"><a class="btn" href="../#yours">לסרט השמיני שלכם</a></p></section>`,
});

/* ---------- accessibility ---------- */
page({
  path: "accessibility/", up: "../", cls: "plain", title: "הצהרת נגישות · מה שביקשת", desc: "מה נעשה כדי שהאתר יהיה נגיש, איך זה נבדק ומה עדיין חסר.",
  body: readFileSync("src/accessibility.html", "utf8"),
});
writeFileSync(D + "sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["", "story/", "accessibility/", ...films.map((f) => `films/${f.slug}/`)].map((p) => `<url><loc>${BASE}${p}</loc></url>`).join("")}</urlset>\n`);
writeFileSync(D + ".nojekyll", "");
writeFileSync(D + "favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" color="#00163A"><circle cx="60" cy="60" r="60" fill="#F8FAFC"/><circle cx="60" cy="60" r="50" fill="none" stroke="#C67440" stroke-width="12"/>${person(60, 62, 44)}</svg>`);
console.log("built", films.length + 3, "pages");
