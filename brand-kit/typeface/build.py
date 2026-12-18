"""Turbo Display: an all-caps face built from the geometry of the TURBO logo.
Same stroke weight, square-round O, half-round bowls, 45-degree cut on the U and the stencil slit in the R.
Run: pip install fonttools shapely brotli && python build.py <out.woff2>"""
import math, sys
from shapely.geometry import Polygon, box, LineString, Point, MultiPolygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union as U
from shapely.affinity import scale, translate, rotate
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString

H, V, B = 700, 168, 154          # cap height, stem, bar
RO, RI = 122, 84                 # corner radii of the O, outside and inside
SEG = 26

def rr(x0, y0, x1, y1, tl=0, tr=0, br=0, bl=0):
    """box with one radius per corner"""
    m = min(x1 - x0, y1 - y0) / 2
    pts = []
    for cx, cy, r, a in ((x1, y1, tr, 0), (x0, y1, tl, 90), (x0, y0, bl, 180), (x1, y0, br, 270)):
        r = min(r, m * 1.0001)
        ox = cx - r if a in (0, 270) else cx + r
        oy = cy - r if a in (0, 90) else cy + r
        if r < 1: pts.append((cx, cy)); continue
        for i in range(SEG + 1):
            t = math.radians(a + 90 * i / SEG)
            pts.append((ox + r * math.cos(t), oy + r * math.sin(t)))
    return Polygon(pts).buffer(0)

R4 = lambda x0, y0, x1, y1, r: rr(x0, y0, x1, y1, r, r, r, r)
P = lambda *p: Polygon(p)
cut = lambda x, w: P((x - 1, H + 1), (x - 1, H - w), (x + w, H + 1))   # the U's 45-degree shoulder
ring = lambda w, y0=0, y1=H, v=V: R4(0, y0, w, y1, RO) - R4(v, y0 + B, w - v, y1 - B, RI)
bar = lambda x0, y0, x1, y1: box(x0, y0, x1, y1)
def bowl(x0, y0, x1, y1, v=V, b=B):
    h = (y1 - y0) / 2
    ih = (y1 - y0) / 2 - b
    return rr(x0, y0, x1, y1, 0, h, h, 0) - rr(x0, y0 + b, x1 - v, y1 - b, 0, ih, ih, 0)
def diag(x0, y0, x1, y1, w):
    """slanted stroke with horizontal ends, w measured along x"""
    return P((x0, y0), (x0 + w, y0), (x1 + w, y1), (x1, y1))

M0, M1 = (H - B) / 2, (H + B) / 2       # middle bar
G = {}
def A():
    w, s = 640, 196
    o = U([diag(0, 0, 222, H, s), diag(w - s, 0, 222, H, s)])
    return o.union(P((150, 132), (490, 132), (450, 262), (190, 262))), w
G['A'] = A()
def Bb():
    top = bowl(0, M0 + 18, 478, H, 160); bot = bowl(0, 0, 528, M1 + 18, 164)
    return U([bar(0, 0, V, H), top, bot]), 528
G['B'] = Bb()
def C(w=556):
    g = R4(0, 0, w, H, RO) - rr(V, B, w + 70, H - B, RI, 0, 0, RI)
    return U([g, box(w - V, 440, w, H - B + 1), box(w - V, B - 1, w, 260)]), w
G['C'] = C()
G['D'] = (U([bar(0, 0, V, H), rr(0, 0, 568, H, 0, 290, 290, 0) - rr(0, B, 568 - V, H - B, 0, 160, 160, 0)]), 568)
G['E'] = (U([bar(0, 0, V, H), bar(0, 0, 476, B), bar(0, H - B, 476, H), bar(0, M0, 430, M1)]), 476)
G['F'] = (U([bar(0, 0, V, H), bar(0, H - B, 468, H), bar(0, M0 - 24, 418, M1 - 24)]), 460)
def Gg(w=580):
    g = R4(0, 0, w, H, RO) - rr(V, B, w + 70, H - B, RI, 0, 0, RI)
    return U([g, box(w - V, 466, w, H - B + 1), bar(w - V, B - 1, w, 396), bar(300, 262, w, 396)]), w
G['G'] = Gg()
G['H'] = (U([bar(0, 0, V, H), bar(560 - V, 0, 560, H), bar(0, M0, 560, M1)]), 560)
G['I'] = (bar(0, 0, V, H), V)
def J(w=470):
    o = rr(0, 0, w, 500, 0, 0, 225, 225) - rr(V, B, w - V, 501, 0, 0, 67, 67)
    return U([o - box(-1, 250, V + 1, 501), bar(w - V, 240, w, H)]), w
G['J'] = J()
G['K'] = (U([bar(0, 0, V, H), P((V - 2, 252), (376, H), (584, H), (V - 2, 60)) , P((228, 330), (348, 452), (606, 0), (398, 0))]).intersection(box(0, 0, 606, H)), 600)
G['L'] = (U([bar(0, 0, V, H), bar(0, 0, 456, B)]), 448)
def Mm(w=730):
    return U([bar(0, 0, V, H), bar(w - V, 0, w, H), P((0, H), (190, H), (w / 2, 372), (w - 190, H), (w, H), (w, H - 40), (w / 2 + 50, 150), (w / 2 - 50, 150), (0, H - 40))]), w
G['M'] = Mm()
def N(w=590):
    return U([bar(0, 0, V, H), bar(w - V, 0, w, H), P((0, H), (182, H), (w, 0), (w - 182, 0))]), w
G['N'] = N()
G['O'] = (ring(640), 640)
G['P'] = (U([bar(0, 0, V, H), bowl(0, 214, 526, H)]), 520)
G['Q'] = (U([ring(640), P((356, 250), (520, 250), (690, 0), (500, 0))]), 668)
def Rr():
    b = bowl(0, 250, 530, H)
    leg = P((196, 250), (392, 270), (574, 0), (366, 0))
    g = U([bar(0, 0, V, H), b, leg])
    return g - P((V + 1, -1), (V + 1, 250), (V + 26, 250), (V + 26 + 4, 250), (V + 6, 250)), 566
G['R'] = Rr()
def nib(x, y, dx, dy, r=64):
    """the sliver outside a rounded corner at (x, y); dx, dy point into the shape"""
    return box(min(x, x + dx * r), min(y, y + dy * r), max(x, x + dx * r), max(y, y + dy * r)) - Point(x + dx * r, y + dy * r).buffer(r, SEG)
TOP, BOT = H - 216, 216          # how far the open terminals hook back
def openR(w, up, r=52): return rr(V, M1, w + 70, H - B, r, 0, 0, r) if up else rr(V, B, w + 70, M0, r, 0, 0, r)
def openL(w, up, r=52): return rr(-70, M1, w - V, H - B, 0, r, r, 0) if up else rr(-70, B, w - V, M0, 0, r, r, 0)
hook = lambda x0, x1, up: box(x0, TOP, x1, H - B + 1) if up else box(x0, B - 1, x1, BOT)
shell = lambda w: R4(0, 0, w, H, RO)
def S(w=536):
    g = shell(w) - openR(w, 1) - openL(w, 0) - nib(w, M1, -1, -1) - nib(0, M0, 1, 1)
    return U([g, hook(w - V, w, 1), hook(0, V, 0)]), w
G['S'] = S()
G['T'] = (U([bar(0, H - 170, 520, H), bar(176, 0, 344, H)]), 520)
G['U'] = (U([rr(0, 0, 568, H, 0, 0, 284, 284) - rr(V, 162, 568 - V, H + 1, 0, 0, 116, 116)]) - cut(0, V), 568)
G['V'] = (U([diag(222, 0, 0, H, 196), diag(222, 0, 640 - 196, H, 196)]), 640)
def W(w=900, s=180):
    a, b = 164, w - 164 - s
    m = (w - s) / 2
    return U([diag(a, 0, 0, H, s), diag(a, 0, m, H, s), diag(b, 0, m, H, s), diag(b, 0, w - s, H, s)]), w
G['W'] = W()
G['X'] = (U([diag(0, 0, 400, H, 206), diag(400, 0, 0, H, 206)]), 606)
G['Y'] = (P((0, H), (196, H), (316, 474), (436, H), (632, H), (400, 284), (400, 0), (232, 0), (232, 284)), 632)
G['Z'] = (P((0, H), (540, H), (540, H - 150), (226, B), (540, B), (540, 0), (0, 0), (0, 150), (314, H - B), (0, H - B)), 540)
# figures share one width so prices and odds line up
F = 530
fig = lambda g, w: (translate(g, (F - w) / 2, 0), F)
G['zero'] = (ring(F), F)
G['one'] = fig(U([bar(130, 0, 130 + V, H), P((0, 470), (0, 620), (130, H), (200, H), (200, 555))]), 298)
def two(w=F):
    g = rr(0, 0, w, H, RO, RO, 0, 0) - openL(w, 1) - openR(w, 0) - nib(0, M1, 1, -1) - nib(w, M0, -1, 1)
    return U([g, hook(0, V, 1)]), w
G['two'] = two()
waist = lambda x, d: P((x + d, M0 + 14), (x + d, M1 - 14), (x - d * 34, H / 2))
def three(w=F):
    g = shell(w) - openL(w, 1) - openL(w, 0) - box(-1, M0 - 1, 120, M1 + 1) - waist(w, 1)
    return U([g, hook(0, V, 1), hook(0, V, 0)]), w
G['three'] = three()
G['four'] = (U([bar(296, 0, 296 + V, H), bar(0, 128, F, 128 + 146), P((0, 200), (0, 274), (236, H), (430, H), (190, 240))]), F)
def five(w=F):
    g = rr(0, 0, w, H, 0, 0, RO, RO) - openR(w, 1, 0) - openL(w, 0) - nib(w, M1, -1, -1)
    return U([g, hook(0, V, 0)]), w
G['five'] = five()
def six(w=F):
    g = shell(w) - openR(w, 1) - R4(V, B, w - V, M0, 52) - nib(w, M1, -1, -1)
    return U([g, hook(w - V, w, 1)]), w
G['six'] = six()
G['nine'] = (rotate(G['six'][0], 180, origin=(F / 2, H / 2)), F)
G['eight'] = (shell(F) - R4(V, M1, F - V, H - B, 52) - R4(V, B, F - V, M0, 52) - waist(F, 1) - waist(0, -1), F)
G['seven'] = (U([bar(0, H - B, F, H), P((92, 0), (286, 0), (F, H - B + 1), (F, H - 30), (330, H - 30), (322, H - B))]), F)
# punctuation
dot = lambda x=0, y=0, s=168: R4(x, y, x + s, y + s, 44)
G['period'] = (dot(), 168); G['comma'] = (U([dot(), P((50, 40), (168, 60), (96, -118), (6, -118))]), 168)
G['colon'] = (U([dot(), dot(0, 330)]), 168)
G['hyphen'] = (bar(0, 272, 290, 420), 290); G['endash'] = (bar(0, 272, 430, 420), 430)
G['exclam'] = (U([dot(), P((0, H), (168, H), (148, 230), (20, 230))]), 168)
def question(w=490):
    g = rr(0, M0, w, H, RO, RO, RO, 0) - openL(w, 1) - box(-1, M0 - 1, 156, M1 + 1)
    return U([g, hook(0, V, 1), bar(156, 226, 156 + V, M1), dot(156, 0)]), w
G['question'] = question()
q = P((0, H), (140, H), (106, 440), (34, 440))
G['quotesingle'] = (q, 140); G['quoteright'] = (q, 140); G['quotedblleft'] = (U([q, translate(q, 178)]), 318); G['quotedblright'] = G['quotedblleft']
G['slash'] = (diag(0, -60, 250, 760, 150), 400)
G['plus'] = (U([bar(0, 276, 440, 416), bar(150, 126, 290, 566)]), 440)
G['percent'] = (U([translate(scale(ring(F), .52, .52, origin=(0, 0)), 0, 336), translate(scale(ring(F), .52, .52, origin=(0, 0)), 440, 0), diag(130, 0, 470, H, 120)]), 716)
c = Point(0, 0).buffer(1, 64)
par = scale(c, 420, 560, origin=(0, 0)) - scale(c, 262, 450, origin=(0, 0))
G['parenleft'] = (translate(par.intersection(box(-420, -400, -150, 400)), 420, 350), 270)
G['parenright'] = (scale(G['parenleft'][0], -1, 1, origin=(135, 0)), 270)
G['dollar'] = (U([G['S'][0], bar(194, -80, 342, 60), bar(194, H - 60, 342, H + 80)]), 536)
def amp():
    up = scale(ring(400, 330, H, 140), 1, 1); lo = ring(520, 0, 440)
    return U([translate(up, 50), lo - box(400, 200, 521, 441), P((150, 420), (340, 420), (640, 0), (440, 0))]), 640
G['ampersand'] = amp()

CMAP = {ord(c): c for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'}
CMAP.update({ord(c.lower()): c for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'})
CMAP.update({ord(str(i)): n for i, n in enumerate('zero one two three four five six seven eight nine'.split())})
CMAP.update({ord(k): v for k, v in {'.': 'period', ',': 'comma', ':': 'colon', '-': 'hyphen', '–': 'endash', '!': 'exclam', '?': 'question', "'": 'quotesingle', '’': 'quoteright', '“': 'quotedblleft', '”': 'quotedblright', '/': 'slash', '+': 'plus', '%': 'percent', '(': 'parenleft', ')': 'parenright', '$': 'dollar', '&': 'ampersand', ' ': 'space', '\u00a0': 'space', '\u2011': 'hyphen'}.items()})

# side bearings: straight sides get more air than round ones, slants get almost none
LSB = dict.fromkeys('BDEFHIKLMNPR', 34); LSB.update(dict.fromkeys('CGOQUSJ', 24)); LSB.update(dict.fromkeys('AVWXYTZ', 8))
RSB = dict.fromkeys('HIMNJ', 34); RSB.update(dict.fromkeys('BCDGOQUSPR', 22)); RSB.update(dict.fromkeys('AVWXYTZEFKL', 8))
def draw(g):
    pen = TTGlyphPen(None)
    g = g.buffer(0).simplify(0.4)
    for p in (g.geoms if isinstance(g, MultiPolygon) else [g]):
        if p.area < 60: continue
        p = orient(p, -1)
        for r in [p.exterior, *p.interiors]:
            c = [(round(x), round(y)) for x, y in r.coords[:-1]]
            c = [a for i, a in enumerate(c) if a != c[i - 1]]
            if len(c) < 3: continue
            pen.moveTo(c[0]); [pen.lineTo(a) for a in c[1:]]; pen.closePath()
    return pen.glyph()

glyphs, metrics = {'.notdef': draw(box(0, 0, 400, 700) - box(60, 60, 340, 640)), 'space': TTGlyphPen(None).glyph()}, {'.notdef': (460, 30), 'space': (236, 0)}
for n, (g, w) in G.items():
    l, r = LSB.get(n, 28), RSB.get(n, 28)
    glyphs[n] = draw(translate(g, l, 0)); metrics[n] = (round(w + l + r), l)
fb = FontBuilder(1000, isTTF=True)
order = list(glyphs)
fb.setupGlyphOrder(order); fb.setupCharacterMap(CMAP); fb.setupGlyf(glyphs)
metrics = {n: (w, getattr(fb.font['glyf'][n], 'xMin', 0) or 0) for n, (w, _) in metrics.items()}
fb.setupHorizontalMetrics(metrics); fb.setupHorizontalHeader(ascent=820, descent=-180)
fb.setupNameTable({'familyName': 'Turbo Display', 'styleName': 'Heavy'})
fb.setupOS2(sTypoAscender=820, sTypoDescender=-180, usWinAscent=860, usWinDescent=200, sCapHeight=700, sxHeight=700, usWeightClass=800); fb.setupPost()
addOpenTypeFeaturesFromString(fb.font, """
feature kern {
 pos [A] [V W Y T] -70; pos [V W Y T] [A] -70; pos [L] [T V W Y] -78; pos [L] [O C G Q U] -18;
 pos [P F] [A] -60; pos [P F T V W Y] [period comma] -90; pos [T] [O C G S] -14; pos [O D] [A V W Y X T] -18;
 pos [R K] [O C T V Y W] -14; pos [A] [O C G Q U] -16; pos [O C G Q] [A] -14; pos [T] [R U N M] 0; pos [Y V] [O C G S] -26;
 pos [R] [A] 6; pos [X K] [O C] -22; pos [quoteright] [S R T] -10; pos [L] [quoteright] -70; pos [hyphen] [T V Y] -40; pos [T V Y L] [hyphen] -40;
} kern;""")
out = sys.argv[1]; fb.font.flavor = 'woff2'; fb.save(out)
print(len(glyphs), 'glyphs ->', out)
