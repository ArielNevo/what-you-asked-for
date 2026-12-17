"""Sharing images, 1200x630: a still from the film, with the question and the logo below it."""
import re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
S = Path(__file__).resolve().parent; I = S / "docs/media/img"
CAL = "/Applications/Microsoft PowerPoint.app/Contents/Resources/DFonts/Calibrib.ttf"
words = (S / "src/content.mjs").read_text()
qs = re.findall(r'question: "([^"]+)"', words)
logo = Image.open(I / "logo-word.webp").convert("RGBA")

def card(src, text, out, size=62):
    c = Image.new("RGB", (1200, 630), "#F8FAFC"); d = ImageDraw.Draw(c)
    s = Image.open(I / src).convert("RGB"); h = 400
    k = max(1200 / s.width, h / s.height); s = s.resize((round(s.width * k), round(s.height * k)), Image.LANCZOS)
    y = (s.height - h) // 2; c.paste(s.crop((0, y, 1200, y + h)), (0, 0))
    l = logo.resize((250, round(250 * logo.height / logo.width)), Image.LANCZOS); c.paste(l, (48, 515 - l.height // 2), l)
    f = ImageFont.truetype(CAL, size)
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) > 790 and cur: lines.append(cur); cur = w
        else: cur = t
    lines.append(cur); lh = round(size * 1.08); y0 = 515 - lh * len(lines) // 2
    for i, t in enumerate(lines): d.text((1152, y0 + i * lh), t[::-1], font=f, fill="#00163A", anchor="ra")  # plain Hebrew, no digits: reversing is enough
    c.save(I / out, quality=86)

card("poster-3.webp", "מה שביקשת", "og.jpg", 128)
card("making-still.webp", "לספר סיפור עם בינה מלאכותית, על בינה מלאכותית", "og-story.jpg")
card("poster-5.webp", "שאלות לדיון על בינה מלאכותית", "og-questions.jpg")
card("poster-6.webp", "הסרט שלכם: שמונה עקרונות", "og-create.jpg")
for n, q in enumerate(qs, 1): card(f"poster-{n}.webp", q, f"og-{n}.jpg")
print(len(qs), "cards")
