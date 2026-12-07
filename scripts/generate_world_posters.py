"""Render the Worlds poster series from brand art and the six generated CGI plates."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
import math

ROOT = Path(__file__).resolve().parents[1]
GRAPHICS = ROOT / 'public' / 'graphics'
ATLAS = ROOT / 'assets' / 'source' / 'world-operations-atlas.png'
DISPLAY = '/System/Library/Fonts/Supplemental/Impact.ttf'
SANS = '/System/Library/Fonts/HelveticaNeue.ttc'
PAPER = (255, 244, 234)
ORANGE = (255, 90, 31)

PRODUCTS = [
    ('casino', 'HOUSE\nRULES', 'product-casino.png'),
    ('markets', 'THE NEXT\nMARKET', 'product-markets.png'),
    ('sportsbook', 'ALL IN\nPLAY', 'product-sportsbook.png'),
    ('lottery', 'OWN THE\nDRAW', 'product-lottery.png'),
    ('poker', 'RUN THE\nTABLE', 'product-poker.png'),
    ('packs', 'THE\nREVEAL', 'product-packs.png'),
]
INFRA = [
    ('payments', 'MONEY\nMOVES', 'icon-payments.webp'),
    ('aggregation', 'ONE\nPIPELINE', 'icon-aggregation.webp'),
    ('wallets', 'EVERY\nBALANCE', 'icon-wallet.webp'),
    ('compliance', 'TRUST\nBUILT IN', 'icon-compliance.webp'),
    ('multitenant', 'MANY\nBRANDS', 'mcp-core.webp'),
    ('deploys', 'EVERY\nWHERE', 'icon-aggregation.webp'),
]
OPERATIONS = [
    ('mcp', 'AGENTS\nON'),
    ('campaigns', 'MAKE IT\nMATTER'),
    ('fraud', 'SIGNAL\nFOUND'),
    ('segments', 'KNOW\nYOUR PEOPLE'),
    ('reporting', 'SEE THE\nWHOLE GAME'),
    ('responsible', 'PLAY\nWITH CARE'),
]


def cover(im, size):
    return ImageOps.fit(im.convert('RGB'), size, Image.Resampling.LANCZOS, centering=(.5, .5))


def gradient(im, top=.94, bottom=.95):
    w, h = im.size
    shade = Image.new('RGBA', (w, h))
    d = ImageDraw.Draw(shade)
    for y in range(h):
        t = y / h
        a = int(255 * (top * max(0, 1-t/.39)**1.5 + bottom * max(0, (t-.56)/.44)**1.3))
        d.line((0, y, w, y), fill=(7, 4, 4, min(245, a)))
    return Image.alpha_composite(im.convert('RGBA'), shade)


def headline(im, words, chapter, number):
    w, h = im.size
    d = ImageDraw.Draw(im)
    margin = round(w*.075)
    lines = words.split('\n')
    max_width = w-margin*2
    font_size = round(w*.165)
    while font_size > 34:
        font = ImageFont.truetype(DISPLAY, font_size)
        if max(d.textbbox((0, 0), line, font=font)[2] for line in lines) <= max_width:
            break
        font_size -= 2
    y = round(h*.155)
    for line in lines:
        # Warm white face and a restrained crimson extrusion, like the references.
        d.text((margin+3, y+6), line, font=font, fill=(83, 13, 9))
        d.text((margin, y), line, font=font, fill=PAPER)
        y += round(font_size*.96)
    d.line((margin, round(h*.42), margin+round(w*.22), round(h*.42)), fill=ORANGE, width=3)
    d.text((margin, round(h*.438)), 'ONE ENGINE. DIFFERENT WORLDS.',
           font=ImageFont.truetype(SANS, round(w*.018)), fill=(245, 239, 230, 180))
    return im


def base(w, h, number):
    im = Image.new('RGBA', (w, h), (7, 4, 4, 255))
    glow = Image.new('RGBA', (w, h))
    d = ImageDraw.Draw(glow)
    x = round(w*(.58 + (number%3-1)*.1))
    y = round(h*.57)
    r = round(w*.43)
    d.ellipse((x-r, y-r, x+r, y+r), fill=(179, 34, 15, 105))
    glow = glow.filter(ImageFilter.GaussianBlur(round(w*.24)))
    im = Image.alpha_composite(im, glow)
    d = ImageDraw.Draw(im)
    for k in range(8):
        r = round(w*(.32 + k*.035))
        d.arc((x-r,y-r,x+r,y+r), 200, 338, fill=(125,20,13, max(18, 70-k*7)), width=2)
    return im


def product(slug, title, source, number):
    w, h = 880, 1120
    im = base(w, h, number)
    src = Image.open(GRAPHICS/source)
    scene = cover(src, (w, round(h*.69))).convert('RGBA')
    # Feathered photographic window preserves the original 3D lighting.
    mask = Image.new('L', scene.size)
    md = ImageDraw.Draw(mask)
    for y in range(scene.height):
        v = min(255, round(255*min(1, y/100, (scene.height-y)/85)))
        md.line((0,y,w,y), fill=max(0,v))
    im.paste(scene, (0, round(h*.22)), mask)
    im = gradient(im, .94, .98)
    return headline(im, title, 'Products', number)


def infrastructure(slug, title, source, number):
    w, h = 720, 1120
    im = base(w, h, number+6)
    icon = Image.open(GRAPHICS/source).convert('RGBA')
    icon.thumbnail((round(w*.8), round(h*.42)), Image.Resampling.LANCZOS)
    x = (w-icon.width)//2
    y = round(h*.35)+(number%2)*16
    bloom = Image.new('RGBA', (w,h))
    bloom.paste(icon, (x,y), icon)
    bloom = bloom.filter(ImageFilter.GaussianBlur(42))
    im = Image.alpha_composite(im, bloom)
    im.alpha_composite(icon, (x,y))
    im = gradient(im, .57, .62)
    return headline(im, title, 'Infrastructure', number)


def operations(slug, title, number, atlas):
    w, h = 720, 1120
    im = base(w, h, number+12)
    cell_w, cell_h = atlas.width//3, atlas.height//2
    ix = (number-1)%3
    iy = (number-1)//3
    scene = atlas.crop((ix*cell_w, iy*cell_h, (ix+1)*cell_w, (iy+1)*cell_h))
    scene = cover(scene, (w, round(h*.63))).convert('RGBA')
    mask = Image.new('L', scene.size)
    d = ImageDraw.Draw(mask)
    for y in range(scene.height):
        v = min(255, round(255*min(1,y/100,(scene.height-y)/105)))
        d.line((0,y,w,y), fill=max(0,v))
    im.paste(scene, (0,round(h*.3)), mask)
    im = gradient(im, .72, .9)
    return headline(im, title, 'Operations', number)


def main():
    atlas = Image.open(ATLAS)
    for chapter, entries in [('products', PRODUCTS), ('infrastructure', INFRA), ('operations', OPERATIONS)]:
        for number, entry in enumerate(entries, 1):
            if chapter == 'products': im = product(*entry, number)
            elif chapter == 'infrastructure': im = infrastructure(*entry, number)
            else: im = operations(*entry, number, atlas)
            path = GRAPHICS / f'world-{chapter}-{entry[0]}.webp'
            im.convert('RGB').save(path, 'WEBP', quality=88, method=6)
            print(path.name, im.size)


if __name__ == '__main__':
    main()
