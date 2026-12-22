#!/usr/bin/env python3
"""OG(공유 미리보기) 이미지 생성 — 1200x630.
A24/MUBI풍 옵시디언 캔버스 + 아카이벌 페이퍼 슬리브 + 버밀리온 씰.
사용: python3 make_og.py  → og-image.png
"""
import math
import random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1200, 630
SS = 2
w, h = W * SS, H * SS

BG = (12, 12, 13)
BG_DEEP = (8, 8, 10)
OFF = (234, 229, 220)
STONE = (142, 136, 127)
PAPER = (242, 237, 228)
PAPER_2 = (231, 224, 211)
INK = (27, 26, 23)
INK_2 = (77, 72, 64)
INK_3 = (125, 118, 106)
VERMILION = (176, 58, 46)
VERMILION_DEEP = (128, 36, 28)

F_SERIF_IT = "/usr/share/fonts/truetype/freefont/FreeSerifItalic.ttf"
F_SERIF = "/usr/share/fonts/truetype/freefont/FreeSerif.ttf"
F_KR_SERIF = "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.ttf"
F_KR_MONO = "/usr/share/fonts/pickle-hwp/NotoSansMonoCJKkr-Regular.ttf"


def font(path, size):
    return ImageFont.truetype(path, int(size * SS))


def text_w(d, s, f):
    box = d.textbbox((0, 0), s, font=f)
    return box[2] - box[0]


def draw_tracked(d, x, y, s, f, fill, tracking=0):
    """글자 사이 자간을 수동으로 벌려 그리기 (mono 대문자 메타용)."""
    cx = x
    for ch in s:
        d.text((cx, y), ch, font=f, fill=fill)
        cx += text_w(d, ch, f) + tracking * SS
    return cx


# ── 배경 ─────────────────────────────────────────────────────
img = Image.new("RGB", (w, h), BG)
d = ImageDraw.Draw(img)
for yy in range(h):
    t = yy / h
    r = int(12 * (1 - t) + 8 * t)
    g = int(12 * (1 - t) + 8 * t)
    b = int(13 * (1 - t) + 10 * t)
    d.line([(0, yy), (w, yy)], fill=(r, g, b))

# 은은한 스포트라이트
glow = Image.new("L", (w, h), 0)
gd = ImageDraw.Draw(glow)
gd.ellipse([w * 0.12, -h * 0.6, w * 0.88, h * 0.75], fill=36)
glow = glow.filter(ImageFilter.GaussianBlur(160))
img = Image.composite(Image.new("RGB", (w, h), (46, 44, 42)), img, glow)
d = ImageDraw.Draw(img)

# 필름 그레인
random.seed(2026)
noise = Image.effect_noise((w, h), 34).convert("L")
noise_rgba = Image.merge("RGBA", (noise, noise, noise, Image.new("L", (w, h), 18)))
img = Image.alpha_composite(img.convert("RGBA"), noise_rgba).convert("RGB")
d = ImageDraw.Draw(img)

# ── 헤어라인 프레임 + 코너 틱 ────────────────────────────────
d.rectangle([28 * SS, 28 * SS, w - 28 * SS, h - 28 * SS], outline=(234, 229, 220, 40), width=SS)
for cx, cy, sx, sy in [(28, 28, 1, 1), (W - 28, 28, -1, 1), (28, H - 28, 1, -1), (W - 28, H - 28, -1, -1)]:
    d.line([(cx * SS, cy * SS), ((cx + sx * 16) * SS, cy * SS)], fill=OFF, width=SS)
    d.line([(cx * SS, cy * SS), (cx * SS, (cy + sy * 16) * SS)], fill=OFF, width=SS)

# ── 왼쪽: 타이포그래피 ───────────────────────────────────────
f_mono_s = font(F_KR_MONO, 15)
f_mono = font(F_KR_MONO, 14)
f_title = font(F_SERIF_IT, 142)
f_kr = font(F_KR_SERIF, 29)
f_kr_s = font(F_KR_SERIF, 22)
f_serif_s = font(F_SERIF, 22)

x0 = 78 * SS

# 상단 메타
draw_tracked(d, x0, 68 * SS, "2026 YEAR-END SCREENING", f_mono_s, OFF, 2.6)
reel = "REEL 26"
reel_w = text_w(d, reel, f_mono_s) + (len(reel) - 1) * 2.6 * SS
reel_x = 748 * SS - reel_w - text_w(d, "x", f_mono_s) // 3
draw_tracked(d, 748 * SS - reel_w, 68 * SS, reel, f_mono_s, STONE, 2.6)
d.line([(x0, 100 * SS), (748 * SS, 100 * SS)], fill=(234, 229, 220, 58), width=SS)

# 타이틀
d.text((x0 - 6 * SS, 138 * SS), "A Year-End", font=f_title, fill=OFF)
d.text((x0 - 6 * SS, 262 * SS), "Letter", font=f_title, fill=OFF)
lw = text_w(d, "Letter", f_title)
d.ellipse([x0 + lw - 10 * SS, 372 * SS, x0 + lw + 8 * SS, 390 * SS], fill=VERMILION)

# 한글 서브
d.text((x0, 438 * SS), "올해를 함께해 준 당신에게 건네는,", font=f_kr, fill=STONE)
d.text((x0, 480 * SS), "열다섯 편의 장면과 한 줄의 마음.", font=f_kr, fill=STONE)

# 하단 메타
d.line([(x0, 556 * SS), (748 * SS, 556 * SS)], fill=(234, 229, 220, 58), width=SS)
draw_tracked(d, x0, 572 * SS, "DRAMA · 2026 · 1.4 SEC OF SUSPENSE", f_mono, STONE, 2.2)

# ── 오른쪽: 아카이벌 페이퍼 슬리브 ───────────────────────────
SW, SH = 392, 258
sleeve = Image.new("RGBA", (SW * SS + 80, SH * SS + 80), (0, 0, 0, 0))
sd = ImageDraw.Draw(sleeve)
ox, oy = 40 * SS, 40 * SS
sw, sh = SW * SS, SH * SS

# 종이 그라데이션
for yy in range(sh):
    t = yy / sh
    r = int(PAPER[0] * (1 - t) + PAPER_2[0] * t)
    g = int(PAPER[1] * (1 - t) + PAPER_2[1] * t)
    b = int(PAPER[2] * (1 - t) + PAPER_2[2] * t)
    sd.line([(ox, oy + yy), (ox + sw, oy + yy)], fill=(r, g, b, 255))
# 내부 헤어라인
sd.rectangle([ox + 10 * SS, oy + 10 * SS, ox + sw - 10 * SS, oy + sh - 10 * SS], outline=(27, 26, 23, 100), width=SS)

f_s_top = font(F_KR_MONO, 9.5)
f_s_for = font(F_KR_MONO, 10.5)
f_s_name = font(F_SERIF_IT, 54)
f_s_cap = font(F_KR_MONO, 8.5)
f_s_bot = font(F_KR_MONO, 8.5)

# 상단 행
draw_tracked(sd, ox + 24 * SS, oy + 22 * SS, "2026 YEAR-END SCREENING", f_s_top, INK_2, 1.3)
no_txt = "NO. 001 / 015"
draw_tracked(sd, ox + sw - 24 * SS - text_w(sd, no_txt, f_s_top) - (len(no_txt) - 1) * 1.3 * SS, oy + 22 * SS, no_txt, f_s_top, INK_2, 1.3)

# 가운데
draw_tracked(sd, ox + 26 * SS, oy + 88 * SS, "FOR.", f_s_for, INK_3, 2.6)
sd.text((ox + 24 * SS, oy + 104 * SS), "YOU", font=f_s_name, fill=INK)
draw_tracked(sd, ox + 26 * SS, oy + 176 * SS, "A YEAR-END LETTER — BY 서영", f_s_cap, INK_3, 1.4)

# 바코드
bx, by = ox + 26 * SS, oy + sh - 54 * SS
bars = "1011001011100101101011010010110110100101101"
cx = bx
for ch in bars:
    bw = (1 if ch == "1" else 2) * SS
    if ch == "1":
        sd.rectangle([cx, by, cx + SS, by + 26 * SS], fill=(INK[0], INK[1], INK[2], 190))
    cx += bw if ch == "0" else 2 * SS
draw_tracked(sd, bx, by + 31 * SS, "2026 1225 1231", f_s_bot, INK_3, 1.2)

# 감독 크레딧
dir_txt = "DIRECTED BY 서영"
dw = text_w(sd, dir_txt, f_s_bot) + (len(dir_txt) - 1) * 1.2 * SS
draw_tracked(sd, ox + sw - 96 * SS - dw, oy + sh - 26 * SS, dir_txt, f_s_bot, INK_2, 1.2)

# 씰
scx, scy, sr = ox + sw - 56 * SS, oy + sh - 48 * SS, 30 * SS
sd.ellipse([scx - sr - 4 * SS, scy - sr - 2 * SS, scx + sr + 4 * SS, scy + sr + 2 * SS], fill=VERMILION_DEEP)
sd.ellipse([scx - sr, scy - sr, scx + sr, scy + sr], fill=VERMILION)
sd.ellipse([scx - sr + 5 * SS, scy - sr + 5 * SS, scx + sr - 5 * SS, scy + sr - 5 * SS], outline=(246, 233, 223, 150), width=SS)
f_seal = font(F_KR_MONO, 15)
tw = text_w(sd, "26", f_seal)
sd.text((scx - tw // 2, scy - 12 * SS), "26", font=f_seal, fill=(246, 233, 223))

# 그림자 + 회전 배치
sleeve_rot = sleeve.rotate(-4.5, resample=Image.BICUBIC, expand=True)
shadow = Image.new("RGBA", sleeve_rot.size, (0, 0, 0, 0))
alpha = sleeve_rot.split()[3]
shadow.putalpha(alpha.point(lambda v: int(v * 0.55)))
shadow = shadow.filter(ImageFilter.GaussianBlur(18 * SS))

px = 744 * SS
py = 150 * SS
img_rgba = img.convert("RGBA")
img_rgba.alpha_composite(shadow, (px + 6 * SS, py + 16 * SS))
img_rgba.alpha_composite(sleeve_rot, (px, py - 10 * SS))
img = img_rgba.convert("RGB")

# 상단 도트(은은한 하이라이트)
d = ImageDraw.Draw(img)
d.line([(x0, 100 * SS), (x0 + 40 * SS, 100 * SS)], fill=VERMILION, width=2 * SS)

img = img.resize((W, H), Image.LANCZOS)
img.save("og-image.png", optimize=True)
print("saved og-image.png", img.size)
