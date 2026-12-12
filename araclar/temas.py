# Önizleme karelerinden temas tabakası: python3 araclar/temas.py bolumN/render3d cikti_oneki
import glob, re, sys
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(d + '/oniz_*.jpg'), key=lambda f: float(re.search(r'oniz_([\d.]+)\.jpg', f).group(1)))
W, H = 270, 480
for part in range(0, len(fs), 16):
    grp = fs[part:part + 16]
    im = Image.new('RGB', (W * 8, H * 2))
    for i, f in enumerate(grp):
        t = Image.open(f).resize((W, H)); ImageDraw.Draw(t).text((5, 5), re.search(r'oniz_([\d.]+)\.jpg', f).group(1), fill='yellow')
        im.paste(t, ((i % 8) * W, (i // 8) * H))
    im.save(f'{out}_{part // 16}.jpg', quality=85); print(f'{out}_{part // 16}.jpg')
