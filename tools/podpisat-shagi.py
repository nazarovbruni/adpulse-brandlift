import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, out, font = sys.argv[1], sys.argv[2], sys.argv[3]
S = float(sys.argv[4]) if len(sys.argv) > 4 else 0.72
im = Image.open(src).convert('RGB')
W, H = 1920, 1081
k = W / im.width
full = im.resize((W, H), Image.LANCZOS)
# background: the same picture blurred and darkened, so the fill matches the scene
bg = full.filter(ImageFilter.GaussianBlur(40)).point(lambda v: int(v * 0.55))
sw, sh = round(W * S), round(H * S)
small = full.resize((sw, sh), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
ox, oy = W - sw, (H - sh) // 2 + 40
mask = Image.new('L', (sw, sh), 255); md = ImageDraw.Draw(mask)
fe = 220
for i in range(fe):
    a = int(255 * i / fe)
    md.line([(i, 0), (i, sh)], fill=a)
for i in range(fe):
    a = int(255 * i / fe)
    md.line([(0, i), (sw, i)], fill=a)
mask = Image.composite(mask, Image.new('L', (sw, sh), 0), mask)  # keep min of both ramps
m2 = Image.new('L', (sw, sh), 255); d2 = ImageDraw.Draw(m2)
for i in range(fe):
    d2.line([(i, 0), (i, sh)], fill=int(255 * i / fe))
m3 = Image.new('L', (sw, sh), 255); d3 = ImageDraw.Draw(m3)
for i in range(fe):
    d3.line([(0, i), (sw, i)], fill=int(255 * i / fe))
from PIL import ImageChops
m4 = Image.new('L', (sw, sh), 255); d4 = ImageDraw.Draw(m4)
for i in range(fe):
    d4.line([(0, sh-1-i), (sw, sh-1-i)], fill=int(255 * i / fe))
mask = ImageChops.multiply(ImageChops.multiply(m2, m3), m4)
bg.paste(small, (ox, oy), mask)
im = bg
def F(size, w):
    f = ImageFont.truetype(font, size); f.set_variation_by_axes([w]); return f
ft, fs = F(31, 700), F(20, 500)
tiles = [(671,562,'Бриф','цели и конкуренты'),
         (842,547,'Пиксель','ставим на ролики'),
         (1028,524,'Анкета','до 3 бренд-метрик'),
         (1240,499,'Сбор ответов','счётчик онлайн'),
         (1487,468,'Отчёт','через 10 секунд')]
shadow = Image.new('L', im.size, 0); sd = ImageDraw.Draw(shadow)
txt = Image.new('RGBA', im.size, (0,0,0,0)); td = ImageDraw.Draw(txt)
for x, y, t, s in tiles:
    cx, top = ox + x * k * S, oy + y * k * S + 16
    for text, f, col, dy in ((t, ft, (255,255,255,255), 0),):
        w = td.textlength(text, font=f); pos = (cx - w/2, top + dy)
        sd.text(pos, text, font=f, fill=200); td.text(pos, text, font=f, fill=col)
shadow = shadow.filter(ImageFilter.GaussianBlur(7))
im = Image.composite(Image.new('RGB', im.size, (8,8,8)), im, shadow)
im.paste(txt, (0,0), txt)
im.save(out, quality=86, optimize=True, progressive=True)
print(im.size, 'tile1 x', ox + 671*k*S)
