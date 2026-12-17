import cv2, numpy as np
W, H = 2560, 1440
# background: near-black with warm glow on the right
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
bg = np.zeros((H, W, 3), np.float32)
bg[:] = (14, 14, 16)  # BGR
glow = np.exp(-(((xx - 1900) / 900) ** 2 + ((yy - 620) / 520) ** 2))
bg += glow[..., None] * np.array([0, 60, 160], np.float32) * 0.55
# floor gradient
floor = np.clip((yy - 1050) / 390, 0, 1)
bg = bg * (1 - floor[..., None] * 0.5)
# faint grid on the right
for x in range(1150, W, 80):
    cv2.line(bg, (x, 0), (x, 1040), (40, 40, 44), 1)
for y in range(40, 1040, 80):
    cv2.line(bg, (1150, y), (W, y), (34, 34, 38), 1)
img = np.clip(bg, 0, 255)

def load(path, crop):
    s = cv2.imread(path)
    x0, y0, x1, y1 = crop
    return s[y0:y1, x0:x1]

slides = [
    # path, crop, destination quad (tl, tr, br, bl)
    ("hi-13.jpg", (0, 0, 1261, 760), [(1830, 90), (2480, 130), (2480, 540), (1830, 560)]),
    ("hi-11.jpg", (0, 0, 1261, 760), [(1240, 130), (1930, 175), (1930, 600), (1240, 620)]),
    ("hi-08.jpg", (0, 0, 1261, 760), [(1170, 640), (1830, 680), (1830, 1080), (1170, 1100)]),
    ("hi-01.jpg", (0, 0, 1261, 900), [(1880, 560), (2440, 600), (2440, 1040), (1880, 1075)]),
]

def put(img, slide, quad, shadow=True):
    h, w = slide.shape[:2]
    src = np.float32([(0, 0), (w, 0), (w, h), (0, h)])
    dst = np.float32(quad)
    M = cv2.getPerspectiveTransform(src, dst)
    warped = cv2.warpPerspective(slide, M, (W, H), flags=cv2.INTER_AREA)
    mask = cv2.warpPerspective(np.full((h, w), 255, np.uint8), M, (W, H))
    if shadow:
        sh = cv2.GaussianBlur(mask, (0, 0), 28).astype(np.float32) / 255
        sh = np.roll(sh, (30, 20), (0, 1))
        img[:] = img * (1 - sh[..., None] * 0.75)
        # orange rim glow
        rim = cv2.GaussianBlur(cv2.Canny(mask, 50, 150), (0, 0), 6).astype(np.float32)
        rim = rim / (rim.max() + 1e-6)
        img[:] = np.clip(img + rim[..., None] * np.array([20, 110, 255]) * 0.9, 0, 255)
    m = mask.astype(np.float32)[..., None] / 255
    img[:] = img * (1 - m) + warped.astype(np.float32) * m
    # glass sheen
    sheen = np.clip(1 - (xx - dst[:, 0].min()) / 900, 0, 1) * (mask > 0)
    img[:] = np.clip(img + sheen[..., None] * 18, 0, 255)
    return mask

masks = []
for p, crop, quad in slides:
    masks.append(put(img, load(p, crop), quad))

# reflection of the lower slides on the floor
refl = cv2.GaussianBlur(img[700:1150].copy()[::-1],(0,0),6)
alpha = np.linspace(0.12, 0, refl.shape[0])[:, None, None]
y0 = 1150
h = min(refl.shape[0], H - y0)
img[y0:y0 + h] = img[y0:y0 + h] * (1 - alpha[:h]) + refl[:h] * alpha[:h]

# pulse line across the frame (logo motif)
pts = [(0, 620), (980, 620), (1030, 620), (1065, 520), (1110, 720), (1145, 580), (1175, 620), (2560, 620)]
line = np.zeros((H, W), np.uint8)
cv2.polylines(line, [np.int32(pts)], False, 255, 5, cv2.LINE_AA)
gl = cv2.GaussianBlur(line, (0, 0), 14).astype(np.float32) / 255
ln = line.astype(np.float32) / 255
# keep the line behind slides
behind = np.zeros((H, W), np.float32)
for m in masks: behind = np.maximum(behind, m.astype(np.float32) / 255)
vis = 1 - behind
img = np.clip(img + (gl * 1.6 + ln)[..., None] * vis[..., None] * np.array([0, 100, 255]) , 0, 255)

# darken the left 45% for headline
fade = np.clip((xx - 700) / 700, 0, 1)
img = img * (0.35 + 0.65 * fade[..., None])
# vignette
v = 1 - 0.35 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
img = np.clip(img * v[..., None], 0, 255).astype(np.uint8)
cv2.imwrite("primer-otcheta.jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 86, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
cv2.imwrite("preview.jpg", cv2.resize(img, (1280, 720), interpolation=cv2.INTER_AREA))
print("ok")
