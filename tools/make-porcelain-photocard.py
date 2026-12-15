"""Print the 山河入瓷 cover (build time only; nothing fetched by the site).

Source: Zhangzhugang, Wikimedia Commons, Nanchang Bayi Qiyi Jinianguan
20120712-03.jpg (CC BY-SA 4.0). See the credit alongside the output.
Needs Pillow + NumPy and a local CJK serif (or pass --font). The photographed
facade is not repainted; its edge fades into a separate field of printed stock.
"""
import argparse
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps


W, H, S = 362, 249, 3  # same die / hinge coordinates as the book


def smooth(lo, hi, value):
    t = np.clip((value - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def typeface(path):
    fonts = [path] if path else map(Path, (
        'C:/Windows/Fonts/STSONG.TTF', 'C:/Windows/Fonts/simsun.ttc',
        '/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc',
        '/System/Library/Fonts/Supplemental/Songti.ttc',
    ))
    for font in fonts:
        if font.is_file():
            return str(font)
    raise SystemExit('Supply a CJK serif font with --font (e.g. Noto Serif CJK SC).')


def mount(source, destination, font=None):
    font = typeface(font)
    y, x = np.mgrid[0:H*S, 0:W*S].astype(np.float32) / S
    rng = np.random.default_rng(1927)
    # Quiet ivory stock under both the type and the photographic emulsion.
    paper = np.array([246., 235., 212.]) - (x/W*.20 + y/H*.80)[..., None] * [9, 12, 15]
    paper += rng.normal(0, .74, x.shape)[..., None]
    with Image.open(source) as im:
        source = ImageOps.exif_transpose(im).convert('RGB')
        if source.width * 2 != source.height * 3:
            raise ValueError('Expected the original 3:2 photograph')
        # Reframe, do not mirror: keep the door and cornice on the left,
        # with the real facade reading in its original orientation.
        photograph = source.resize((372*S, 248*S), Image.Resampling.LANCZOS)
    field = Image.new('RGB', (W*S, H*S), (245, 236, 217))
    field.paste(photograph, (-83*S, 2*S))
    pixels = np.asarray(field, dtype=np.float32)
    light = pixels @ np.array([.2126, .7152, .0722], dtype=np.float32)
    edge = 126 + 45*np.exp(-.5*((y-115)/44)**2) + 3*np.sin(y/H*2*np.pi)
    alpha = smooth(edge, edge+87, W-x)
    # Feather sky and foreground into the SAME stock. Most masonry and the
    # doorway have alpha=1 and keep the actual photographer's colours.
    alpha *= (1-.93*smooth(198, 245, y)) * smooth(-5, 23, y)
    alpha *= 1-.90*smooth(219, 248, light)*(1-smooth(47, 115, y))
    alpha *= smooth(2, 7, y)
    stock = Image.fromarray(np.clip(np.rint(paper + alpha[..., None]*(pixels-paper)), 0, 255).astype('uint8'))
    pen = ImageDraw.Draw(stock)
    # Registration at the sewn heel; no rectangle around the photograph.
    pen.rectangle((0, 0, W*S-1, 2*S), fill='#81473e')

    def line(x0, y0, x1, y1, fill, width=1):
        pen.line(tuple(round(v*S) for v in (x0, y0, x1, y1)), fill=fill, width=round(width*S))

    def text_right(right, y0, string, points, colour, tracking=0., weight=0.):
        face = ImageFont.truetype(font, round(points*S))
        # One baseline for the whole line, not a different ink bounding box per glyph.
        x0 = right*S - sum(face.getlength(char) for char in string) - (len(string)-1)*tracking*S
        for char in string:
            pen.text((round(x0), round(y0*S)), char, font=face, fill=colour,
                     anchor='ls', stroke_width=round(weight*S), stroke_fill=colour)
            x0 += face.getlength(char) + tracking*S

    margin = W-21
    line(249, 77, 265, 77, '#9a4e41', 1.25)
    text_right(margin, 80.5, '建军百年特展', 10.5, '#864737', 1.45, .12)
    text_right(margin+1, 134, '山河入瓷', 39, '#672e30', .6, .68)
    line(margin-45, 150, margin, 150, '#a8785c', .67)
    text_right(margin, 179, '南昌 · 江西大旅社', 10.8, '#6c5648', .55, .17)

    # Bake the same irregular die into the alpha. A CSS clip on nested 3-D
    # hinges sometimes lets hidden figures bleed over the print on mobile.
    js = (Path(__file__).resolve().parents[1] / 'web/assets/js/porcelain-gallery-print.js').read_text('utf-8')
    cut = json.loads(re.search(r'const cut=(\[\[.*?\]\]);', js).group(1))
    mask = Image.new('L', (stock.width * 2, stock.height * 2))
    die = [(0, 0), (W, 0), *((cx, H-d) for cx, d in reversed(cut))]
    ImageDraw.Draw(mask).polygon([(cx*S*2, cy*S*2) for cx, cy in die], fill=255)
    stock.putalpha(mask.resize(stock.size, Image.Resampling.LANCZOS))
    stock.save(destination, 'WEBP', quality=89, method=6, exact=True)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('source', type=Path)
    ap.add_argument('destination', type=Path)
    ap.add_argument('--font', type=Path)
    args = ap.parse_args()
    mount(args.source, args.destination, args.font)
