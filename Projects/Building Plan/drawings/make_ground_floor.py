"""Ground floor plan -> DXF (AutoCAD) + PDF/PNG (A3, 1:50).
All sizes below are in FEET; the DXF is written in inches (architectural units).
Change a number here and re-run:  py -3.11 make_ground_floor.py
"""
import math
from pathlib import Path
import ezdxf
from ezdxf.enums import TextEntityAlignment
from ezdxf.addons.drawing import RenderContext, Frontend
from ezdxf.addons.drawing.matplotlib import MatplotlibBackend
from ezdxf.addons.drawing.config import Configuration, BackgroundPolicy, LineweightPolicy
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = Path(__file__).parent
IN = 12.0  # feet -> inches

# ---------------- key dimensions (feet) ----------------
W9, W4 = 0.75, 0.375                 # 9" and 4 1/2" walls
SHOP, PASS = 8.25, 4.5               # shop / office width, entrance passage width
SHOP_D = 13.25                       # shop depth (assumed)
STAIR_W, BATH_W, BATH_D, STAFF_D = 3.5, 4.5, 7.0 + 7 / 12, 10.0   # bath 4'-6" wide x 7'-7" deep, under the stair
MID_D = STAIR_W + W4 + BATH_D + W4 + STAFF_D   # middle zone depth = 21'-10"
REAR_D = 15.0                        # rear hall depth (owner: 15'-0")
HALL_W, CUT_W = 22.25, 8.5           # rear hall width (owner: 22'-3"), open-to-sky width

X_TOT = W9 + HALL_W + W4 + CUT_W + W9            # 32'-7 1/2"
y0 = 0.0
y_shop1 = y0 + 0.0                    # shops open to road (shutters at y=0)
y_shop2 = y_shop1 + SHOP_D + W9 * 0   # inner face of shop back wall
y_mid1 = y_shop2 + W9
y_mid2 = y_mid1 + MID_D
y_rear1 = y_mid2 + W4
y_rear2 = y_rear1 + REAR_D
Y_TOT = y_rear2 + W9

# front bays (x)
xs1a, xs1b = W9, W9 + SHOP                       # shop 1
xpa, xpb = xs1b + W4, xs1b + W4 + PASS            # passage
xoa, xob = xpb + W9, xpb + W9 + SHOP              # office
xs2a, xs2b = xob + W9, xob + W9 + SHOP            # shop 2
assert abs((xs2b + W9) - X_TOT) < 1e-6, (xs2b + W9, X_TOT)

# middle zone
STAFF_W = 12.0
x_staff2 = W9 + STAFF_W
y_stair2 = y_mid1 + STAIR_W
y_bath1, y_bath2 = y_stair2 + W4, y_stair2 + W4 + BATH_D
y_staff1 = y_bath2 + W4
assert abs((y_staff1 + STAFF_D) - y_mid2) < 1e-6
x_hallR = W9 + HALL_W
x_col1 = x_hallR + W4                             # right column inner face
ROOM_D = 10.5
y_room1 = y_mid2 - ROOM_D
y_store2 = y_room1 - W4

# ---------------- helpers ----------------
def ftin(v):
    total = round(v * 12 * 2) / 2  # nearest 1/2 inch
    ft = int(total // 12)
    inch = total - ft * 12
    whole = int(inch)
    half = "½" if inch - whole >= 0.5 else ""
    if ft == 0:
        return f'{whole}{half}"'
    return f"{ft}'-{whole}{half}\""

doc = ezdxf.new("R2018", setup=True)
doc.header["$INSUNITS"] = 1
doc.header["$LUNITS"] = 4
doc.units = ezdxf.units.IN
msp = doc.modelspace()
doc.styles.add("ARCH", font="arial.ttf")

LAYERS = {
    "A-WALL": (7, 60), "A-DOOR-SWNG": (7, 13), "A-PROP-LINE": (7, 25), "A-WALL-PATT": (8, 0), "A-DOOR": (7, 25), "A-GLAZ": (8, 25),
    "A-STRS": (7, 25), "A-FIXT": (7, 18), "A-AREA-IDEN": (7, 25), "A-ANNO-DIMS": (7, 13),
    "A-ANNO-SYMB": (7, 25), "A-SHEET": (7, 50), "A-SHEET-THIN": (7, 18), "A-HIDD": (8, 18),
}
for name, (color, lw) in LAYERS.items():
    doc.layers.add(name, color=color, lineweight=lw)
doc.linetypes.add("DASHED2", pattern=[12.0, 6.0, -6.0]) if "DASHED2" not in doc.linetypes else None

def P(x, y):
    return (x * IN, y * IN)

def wall(x1, y1, x2, y2):
    pts = [P(x1, y1), P(x2, y1), P(x2, y2), P(x1, y2)]
    h = msp.add_hatch(dxfattribs={"layer": "A-WALL-PATT"})
    h.set_solid_fill(color=8)
    h.rgb = (95, 95, 95)
    h.paths.add_polyline_path(pts, is_closed=True)
    msp.add_lwpolyline(pts, close=True, dxfattribs={"layer": "A-WALL"})

PLAN_K = 1.6                         # plan is printed at 1:100, so annotation is enlarged
def text(s, x, y, h=6.9, layer="A-AREA-IDEN", rot=0, align=TextEntityAlignment.MIDDLE_CENTER):
    if layer != "A-SHEET":
        h *= PLAN_K
    t = msp.add_text(s, height=h, rotation=rot, dxfattribs={"layer": layer, "style": "ARCH"})
    t.set_placement(P(x, y), align=align)
    return t

ROOMS = []
def room(name, size, cx, cy, h=7.5):
    ROOMS.append((name, size, cx, cy, h * PLAN_K))   # placed after the plan is turned to true north

def door(hx, hy, cdir, odir, w):
    """hinge point, unit vector along the opening (to the other jamb), unit vector of open leaf"""
    lx, ly = hx + odir[0] * w, hy + odir[1] * w
    msp.add_line(P(hx, hy), P(lx, ly), dxfattribs={"layer": "A-DOOR"})
    a1 = math.degrees(math.atan2(cdir[1], cdir[0]))
    a2 = math.degrees(math.atan2(odir[1], odir[0]))
    # choose the 90 degree sweep
    if (a2 - a1) % 360 > 180:
        a1, a2 = a2, a1
    msp.add_arc(P(hx, hy), w * IN, a1, a2, dxfattribs={"layer": "A-DOOR-SWNG"})

def dim(p1, p2, base, angle=0, txt=None):
    d = msp.add_linear_dim(base=P(*base), p1=P(*p1), p2=P(*p2), angle=angle,
                           text=txt if txt is not None else ftin(math.dist(p1, p2) if angle not in (0, 90) else (abs(p2[0]-p1[0]) if angle == 0 else abs(p2[1]-p1[1]))),
                           dimstyle="ARCHDIM", dxfattribs={"layer": "A-ANNO-DIMS"})
    d.render()

ds = doc.dimstyles.new("ARCHDIM")
ds.dxf.dimtxt = 4.9 * PLAN_K          # 2.5 mm @ 1:50
ds.dxf.dimasz = 3.5 * PLAN_K
ds.dxf.dimtsz = 3.0 * PLAN_K          # architectural ticks
ds.dxf.dimexe = 2.5
ds.dxf.dimexo = 2.0
ds.dxf.dimgap = 1.2 * PLAN_K
ds.dxf.dimtad = 1
ds.dxf.dimtih = 0
ds.dxf.dimtoh = 0
ds.dxf.dimclrd = 7
ds.dxf.dimclre = 7
ds.dxf.dimclrt = 7
ds.dxf.dimtxsty = "ARCH"

# ---------------- walls ----------------
wall(0, 0, W9, Y_TOT)                                   # left
xN = x_hallR + W9                                       # outer face of hall's right wall
yN = y_mid2 + W9                                        # outer face of the wall behind ROOM
wall(X_TOT - W9, 0, X_TOT, yN)                          # right (stops at the notch)
wall(0, y_rear2, xN, Y_TOT)                             # rear (hall only)
wall(x_hallR, y_mid2, X_TOT, yN)                        # wall behind ROOM (outer wall at the notch)
for xa, xb in [(xs1b, xpa), (xpb, xoa), (xob, xs2a)]:   # front partitions / piers
    wall(xa, 0, xb, y_shop2)
wall(W9, y_shop2, xpa, y_mid1)                          # shop back wall (left of passage)
wall(xpb, y_shop2, X_TOT - W9, y_mid1)                  # shop back wall (right of passage)
# stair / bath
wall(W9, y_stair2, W9 + BATH_W + W4, y_bath1)           # bath front wall (under landing)
BD1, BD2 = y_bath2 - 3.0, y_bath2 - 0.5                 # bath door: rear end of its side wall
wall(W9 + BATH_W, y_bath1, W9 + BATH_W + W4, BD1)
wall(W9 + BATH_W, BD2, W9 + BATH_W + W4, y_bath2)
SD1, SD2 = x_staff2 - 3.5, x_staff2 - 0.5               # staff door: straight, in its front wall
wall(W9, y_bath2, SD1, y_staff1)                        # staff front wall
wall(SD2, y_bath2, x_staff2 + W4, y_staff1)
wall(x_staff2, y_staff1, x_staff2 + W4, y_mid2)         # staff right wall (no door)
# middle / rear divider with hall door
HD1, HD2 = x_hallR - 4.0, x_hallR - 1.0
wall(W9, y_mid2, HD1, y_rear1)
wall(HD2, y_mid2, x_hallR, y_rear1)
wall(x_hallR, yN, xN, y_rear2)                          # hall right wall (outer wall at the notch)
# right column
STD1, STD2 = y_mid1 + 1.0, y_mid1 + 3.5                 # store door
RD1, RD2 = y_mid2 - 3.5, y_mid2 - 0.75                  # room door
wall(x_hallR, y_mid1, x_col1, STD1)
wall(x_hallR, STD2, x_col1, RD1)
wall(x_hallR, RD2, x_col1, y_mid2)
wall(x_col1, y_store2, X_TOT - W9, y_room1)

# ---------------- doors ----------------
door(W9 + BATH_W + W4, BD2, (0, -1), (1, 0), 2.5)       # bath (opens out to lobby)
door(SD2, y_staff1, (-1, 0), (0, 1), 3.0)               # staff room (straight in)
door(HD1, y_rear1, (1, 0), (0, 1), 3.0)                 # hall
door(x_col1, STD1, (0, 1), (1, 0), 2.5)                 # store
door(x_col1, RD2, (0, -1), (1, 0), 2.75)                # room

# rolling shutters on shop fronts + passage gate
for xa, xb in [(xs1a, xs1b), (xoa, xob), (xs2a, xs2b)]:
    for yy in (0.12, 0.42):
        msp.add_line(P(xa, yy), P(xb, yy), dxfattribs={"layer": "A-GLAZ"})
    text("R.S. SHUTTER", (xa + xb) / 2, -0.75, h=4.2, layer="A-ANNO-SYMB")
# passage: double-leaf gate
door(xpa, 0.0, (1, 0), (0, 1), PASS / 2)
door(xpb, 0.0, (-1, 0), (0, 1), PASS / 2)
text("MAIN GATE", (xpa + xpb) / 2, -0.75, h=4.2, layer="A-ANNO-SYMB")
msp.add_line(P(xpa, y_shop2), P(xpb, y_shop2), dxfattribs={"layer": "A-HIDD", "linetype": "DASHED"})
msp.add_line(P(xpa, y_mid1), P(xpb, y_mid1), dxfattribs={"layer": "A-HIDD", "linetype": "DASHED"})

# ---------------- stair ----------------
LAND = 3.5
x_land2 = W9 + LAND
x_st2 = xs1b                       # stair ends at the shop partition, clear of the gate
n_treads = 5
tread = (x_st2 - x_land2) / n_treads
msp.add_lwpolyline([P(W9, y_mid1), P(x_st2, y_mid1), P(x_st2, y_stair2), P(W9, y_stair2)],
                   close=True, dxfattribs={"layer": "A-STRS"})
for i in range(n_treads + 1):
    x = x_land2 + i * tread
    msp.add_line(P(x, y_mid1), P(x, y_stair2), dxfattribs={"layer": "A-STRS"})
ym = (y_mid1 + y_stair2) / 2
msp.add_line(P(x_st2 - 0.3, ym), P(W9 + 1.2, ym), dxfattribs={"layer": "A-STRS"})
msp.add_solid([P(W9 + 0.8, ym), P(W9 + 1.6, ym + 0.3), P(W9 + 1.6, ym - 0.3)], dxfattribs={"layer": "A-STRS"})
text("UP", x_st2 - 1.3, ym + 0.45, h=4.6)
# 2nd flight rises from the landing over the bath (shown dashed: above this floor's cut)
x2a, x2b = W9, W9 + STAIR_W
msp.add_lwpolyline([P(x2a, y_stair2), P(x2b, y_stair2)], dxfattribs={"layer": "A-STRS"})
n2 = 8
t2 = (y_bath2 - y_stair2) / n2
for i in range(1, n2 + 1):
    yy = y_stair2 + i * t2
    msp.add_line(P(x2a, yy), P(x2b, yy), dxfattribs={"layer": "A-HIDD", "linetype": "DASHED"})
msp.add_line(P(x2b, y_stair2), P(x2b, y_bath2), dxfattribs={"layer": "A-HIDD", "linetype": "DASHED"})
msp.add_line(P(x2a + 0.2, y_bath1 + 2.4), P(x2b - 0.2, y_bath1 + 4.4), dxfattribs={"layer": "A-HIDD"})
text("LANDING", W9 + LAND / 2, ym - 0.9, h=3.6)
text(f"STAIR {ftin(STAIR_W)} WIDE", (x_land2 + x_st2) / 2, y_mid1 - 0.0 + 0.4, h=3.6)

# ---------------- bath fixtures ----------------
wx, wy = W9 + BATH_W / 2, y_bath1 + 0.05
msp.add_lwpolyline([P(wx - 0.85, wy), P(wx + 0.85, wy), P(wx + 0.85, wy + 0.6), P(wx - 0.85, wy + 0.6)],
                   close=True, dxfattribs={"layer": "A-FIXT"})
msp.add_ellipse(P(wx, wy + 1.55), major_axis=(0, 0.95 * IN), ratio=0.68, dxfattribs={"layer": "A-FIXT"})
bx, by = W9 + 1.1, y_bath2 - 0.05
msp.add_lwpolyline([P(bx - 0.3, by), P(bx + 1.0, by), P(bx + 1.0, by - 1.5), P(bx - 0.3, by - 1.5)],
                   close=True, dxfattribs={"layer": "A-FIXT"})
msp.add_ellipse(P(bx + 0.35, by - 0.75), major_axis=(0, 0.55 * IN), ratio=0.7, dxfattribs={"layer": "A-FIXT"})
text("W.C. UNDER STAIR", W9 + BATH_W + W4 + 2.6, y_bath1 + 2.0, h=3.2)

# ---------------- open to sky ----------------
cx1, cx2 = xN, X_TOT
msp.add_line(P(cx1, yN), P(cx2, Y_TOT), dxfattribs={"layer": "A-HIDD"})
msp.add_line(P(cx1, Y_TOT), P(cx2, yN), dxfattribs={"layer": "A-HIDD"})
msp.add_lwpolyline([P(cx2, yN), P(cx2, Y_TOT), P(cx1, Y_TOT)], dxfattribs={"layer": "A-HIDD", "linetype": "DASHED"})

# ---------------- room labels ----------------
SH = ftin(SHOP_D)
room("SHOP", f"{ftin(SHOP)} x {SH}", (xs1a + xs1b) / 2, y_shop2 / 2)
room("OFFICE", f"{ftin(SHOP)} x {SH}", (xoa + xob) / 2, y_shop2 / 2)
room("SHOP", f"{ftin(SHOP)} x {SH}", (xs2a + xs2b) / 2, y_shop2 / 2)
text("ENTRANCE", (xpa + xpb) / 2, y_shop2 / 2 + 1.6, h=5.0, rot=90)
text("PASSAGE", (xpa + xpb) / 2 + 0.75, y_shop2 / 2 + 1.6, h=5.0, rot=90)
room("STAFF ROOM", f"{ftin(STAFF_W)} x {ftin(STAFF_D)}", W9 + STAFF_W / 2, y_staff1 + STAFF_D / 2)
room("BATH", f"{ftin(BATH_W)} x {ftin(BATH_D)}", W9 + BATH_W / 2 + 0.3, y_bath1 + 4.3, h=4.6)
room("LOBBY", f"{ftin(x_hallR - x_staff2 - W4)} WIDE", (x_staff2 + W4 + x_hallR) / 2, (y_mid1 + y_mid2) / 2 + 2)
room("STORE", f"{ftin(CUT_W)} x {ftin(y_store2 - y_mid1)}", (x_col1 + X_TOT - W9) / 2, (y_mid1 + y_store2) / 2)
room("ROOM", f"{ftin(CUT_W)} x {ftin(ROOM_D)}", (x_col1 + X_TOT - W9) / 2, (y_room1 + y_mid2) / 2)
room("HALL", f"{ftin(HALL_W)} x {ftin(REAR_D)}", W9 + HALL_W / 2, (y_rear1 + y_rear2) / 2)
room("NOT IN PLOT", "(NEIGHBOUR'S LAND)", (cx1 + cx2) / 2, (yN + Y_TOT) / 2 + 2.8, h=5.0)

# ---------------- dimensions ----------------
o1, o2 = 2.6, 5.4      # offsets of chain / overall lines from the building
# bottom chain (front)
xs = [0, xs1a, xs1b, xpa, xpb, xoa, xob, xs2a, xs2b, X_TOT]
for a, b in zip(xs, xs[1:]):
    dim((a, 0), (b, 0), (0, -o1 - 0.6))
dim((0, 0), (X_TOT, 0), (0, -o2 - 0.6))
# top chain (rear)
xt = [0, W9, x_hallR, xN]
for a, b in zip(xt, xt[1:]):
    dim((a, Y_TOT), (b, Y_TOT), (0, Y_TOT + o1))
dim((0, Y_TOT), (xN, Y_TOT), (0, Y_TOT + o2))
dim((xN, yN), (X_TOT, yN), (0, Y_TOT + o1))
# left chain
yl = [0, y_shop2, y_mid1, y_stair2, y_bath1, y_bath2, y_staff1, y_mid2, y_rear1, y_rear2, Y_TOT]
for a, b in zip(yl, yl[1:]):
    dim((0, a), (0, b), (-o1, 0), angle=90)
dim((0, 0), (0, Y_TOT), (-o2, 0), angle=90)
# right chain
yr = [0, y_shop2, y_mid1, y_store2, y_room1, y_mid2, yN]
for a, b in zip(yr, yr[1:]):
    dim((X_TOT, a), (X_TOT, b), (X_TOT + o1, 0), angle=90)
dim((X_TOT, 0), (X_TOT, yN), (X_TOT + o2, 0), angle=90)
for a, b in [(yN, y_rear2), (y_rear2, Y_TOT)]:
    dim((xN, a), (xN, b), (X_TOT + o1, 0), angle=90)

# ---------------- turn the plan to its real position (Google Maps, north up) ----------------
# The hand sketch is a mirror image of the site: the cut corner is on the masjid side.
# Mirror it, then rotate so the road side faces north-west exactly as on the satellite map.
from ezdxf.math import Matrix44, Vec3
from ezdxf import bbox
TRUE_ROT = -132.6                    # sheet +x (toward Fiber Fast side) measured on the north-up map, degrees
M = Matrix44.chain(Matrix44.scale(-1, 1, 1), Matrix44.translate(X_TOT * IN, 0, 0))
ROT = 0.0

def readable(a):
    a = (a + 180) % 360 - 180
    flipped = False
    if a > 90.001:
        a -= 180; flipped = True
    elif a <= -90.001:
        a += 180; flipped = True
    return a, flipped

for d in list(msp.query("DIMENSION")):
    d.explode()
for e in list(msp):
    t = e.dxftype()
    if t == "TEXT":
        align = e.get_placement()
        pt = M.transform(Vec3(align[1]))
        r, _ = readable(180 - e.dxf.rotation + ROT)
        e.dxf.rotation = r
        e.set_placement(pt, align=align[0])
    elif t == "MTEXT":
        pt = M.transform(Vec3(e.dxf.insert))
        r, flipped = readable(180 - e.get_rotation() + ROT)
        e.dxf.insert = pt
        e.set_rotation(r)
        ap = e.dxf.get("attachment_point", 1)
        if flipped:
            e.dxf.attachment_point = {1: 7, 2: 8, 3: 9, 7: 1, 8: 2, 9: 3}.get(ap, ap)
    else:
        e.transform(M)

def W(lx, ly):
    return M.transform(Vec3(lx * IN, ly * IN, 0))

def wtext(s_, pt, h, layer="A-AREA-IDEN", rot=0.0, align=TextEntityAlignment.MIDDLE_CENTER):
    t = msp.add_text(s_, height=h, rotation=rot, dxfattribs={"layer": layer, "style": "ARCH"})
    t.set_placement(pt, align=align)
    return t

for name, size, cx, cy, h in ROOMS:
    c = W(cx, cy)
    wtext(name, c + Vec3(0, 0.62 * h, 0), h)
    wtext(size, c - Vec3(0, 0.62 * h, 0), h * 0.72)

def side_text(s_, lx, ly, along="x", h=5.0 * PLAN_K):
    a = W(lx, ly); b = W(lx + (1 if along == "x" else 0), ly + (1 if along == "y" else 0))
    r, _ = readable(math.degrees(math.atan2(b.y - a.y, b.x - a.x)))
    wtext(s_, a, h, layer="A-ANNO-SYMB", rot=r)

side_text("NEIGHBOUR: FIBER FAST INTERNET (SOUTH-WEST)", -8.6, Y_TOT / 2, "y")
side_text("NEIGHBOUR: MASJID KANZUL IMAN (NORTH-EAST)", X_TOT + 8.6, yN / 2, "y")
side_text("BACK SIDE: RESIDENTIAL BUILDINGS (SOUTH-EAST)", xN / 2, Y_TOT + 8.0, "x")
side_text("RAHAMANIA ROAD (NORTH-WEST)", X_TOT / 2, -10.2, "x", h=8.0 * PLAN_K)
msp.add_line(W(-6, -8.0), W(X_TOT + 6, -8.0), dxfattribs={"layer": "A-HIDD", "linetype": "DASHED"})

ext = bbox.extents(msp)
cw, ch = (ext.extmax.x - ext.extmin.x) / IN, (ext.extmax.y - ext.extmin.y) / IN   # feet

# ---------------- sheet: A3, scale picked to fit ----------------
PAPER = "A4"
PAPERS = {"A3": ((420, 297), (297, 420)), "A4": ((297, 210), (210, 297))}
for SCALE in (50, 60, 75, 100, 125, 150):
    SC = SCALE / 25.4 / 12           # 1 mm on paper -> feet in model
    best = None
    for PW, PH in PAPERS[PAPER]:
        m = 8 * SC; tb_h = 30 * SC
        if cw + 4 * SC * 8 <= PW * SC - 3.5 * m and ch + tb_h + 6 * m <= PH * SC:
            best = (PW, PH); break
    if best:
        break
PW, PH = best
SW, SHh = PW * SC, PH * SC
m = 8 * SC; tb_h = 30 * SC
ccx = (ext.extmin.x + ext.extmax.x) / 2 / IN
ccy = (ext.extmin.y + ext.extmax.y) / 2 / IN
sx0 = ccx - SW / 2 - 0.75 * m
sy0 = ccy - (SHh - tb_h - m) / 2 - tb_h - m
def rect(x1, y1, x2, y2, layer="A-SHEET"):
    msp.add_lwpolyline([P(x1, y1), P(x2, y1), P(x2, y2), P(x1, y2)], close=True, dxfattribs={"layer": layer})
rect(sx0 + m * 2.5, sy0 + m, sx0 + SW - m, sy0 + SHh - m)
bx1, by1, bx2, by2 = sx0 + m * 2.5, sy0 + m, sx0 + SW - m, sy0 + m + tb_h
rect(bx1, by1, bx2, by2)
cA = bx1 + (bx2 - bx1) * 0.55
cB = bx1 + (bx2 - bx1) * 0.78
msp.add_line(P(cA, by1), P(cA, by2), dxfattribs={"layer": "A-SHEET"})
msp.add_line(P(cB, by1), P(cB, by2), dxfattribs={"layer": "A-SHEET"})
mid = (by1 + by2) / 2
msp.add_line(P(cA, mid), P(bx2, mid), dxfattribs={"layer": "A-SHEET-THIN"})
L = TextEntityAlignment.MIDDLE_LEFT
k = SC / (60 / 25.4 / 12) * (0.78 if PAPER == "A4" else 1.0)            # keep title-block text the same size on paper
TT = lambda s_, x, y, h: text(s_, x, y, h=h * k, layer="A-SHEET", align=L)
TT("GROUND FLOOR PLAN", bx1 + 1.2 * k, by2 - 1.2 * k, 11.5)
TT("SHOPS, OFFICE, STAFF ROOM & HALL  (AS-BUILT)", bx1 + 1.2 * k, by2 - 2.55 * k, 5.0)
AREA = X_TOT * Y_TOT - (X_TOT - xN) * (Y_TOT - yN)
TT(f"L-SHAPED PLOT: FRONT {ftin(X_TOT)}, DEPTH {ftin(Y_TOT)} / {ftin(yN)}  =  {AREA:,.0f} sq.ft", bx1 + 1.2 * k, by2 - 3.45 * k, 4.4)
TT("RAHAMANIA ROAD, NEAR STREET 10, PARTAB NAGAR, FAISALABAD.  GPS: 31.407950, 73.063557", bx1 + 1.2 * k, by2 - 4.35 * k, 3.6)
TT("NORTH AS PER GOOGLE MAPS (ROAD FACES NORTH-WEST). FEET-INCHES. EXT. WALLS 9\", PARTITIONS 4½\".", bx1 + 1.2 * k, by2 - 5.1 * k, 3.6)
TT("SCALE", cA + 0.8 * k, by2 - 0.7 * k, 3.6)
TT(f"1 : {SCALE}  ({PAPER})", cA + 0.8 * k, by2 - 1.8 * k, 6.5)
TT("DRAWING NO.", cA + 0.8 * k, mid - 0.7 * k, 3.6)
TT("A-101", cA + 0.8 * k, mid - 1.8 * k, 6.5)
TT("DATE", cB + 0.8 * k, by2 - 0.7 * k, 3.6)
TT("07-12-2026  REV-4", cB + 0.8 * k, by2 - 1.8 * k, 6.0)
TT("DRAWN BY", cB + 0.8 * k, mid - 0.7 * k, 3.6)
TT("MSK", cB + 0.8 * k, mid - 1.8 * k, 6.5)
# north arrow: true north on this sheet
NANG = math.radians(90 - TRUE_ROT)   # direction of north in sheet coordinates
nx, ny = sx0 + SW - m - 4.0 * k, sy0 + SHh - m - 4.5 * k
r_ = 1.8 * k
def nr(dx, dy):
    c, s_ = math.cos(NANG - math.pi / 2), math.sin(NANG - math.pi / 2)
    return P(nx + dx * c - dy * s_, ny + dx * s_ + dy * c)
msp.add_circle(P(nx, ny), r_ * IN, dxfattribs={"layer": "A-ANNO-SYMB"})
msp.add_solid([nr(0, r_), nr(-0.65 * k, -r_ * 0.62), nr(0, -0.25 * k)], dxfattribs={"layer": "A-ANNO-SYMB"})
msp.add_lwpolyline([nr(0, r_), nr(0.65 * k, -r_ * 0.62), nr(0, -0.25 * k)], close=True, dxfattribs={"layer": "A-ANNO-SYMB"})
tn = msp.add_text("N", height=6.0 * k, dxfattribs={"layer": "A-ANNO-SYMB", "style": "ARCH"})
tn.set_placement(nr(0, r_ + 1.0 * k), align=TextEntityAlignment.MIDDLE_CENTER)

# key plan: plot outline at its real angle (north up), small scale
KS = 0.10                             # key plan size factor
kx, ky = sx0 + m * 2.5 + 7.6 * k, sy0 + SHh - m - 7.4 * k
cr, sr = math.cos(math.radians(TRUE_ROT)), math.sin(math.radians(TRUE_ROT))
def KP(lx, ly):                       # local plan coords (mirrored) -> key plan point
    x, y = (X_TOT - lx) - X_TOT / 2, ly - Y_TOT / 2
    x, y = x * KS * k, y * KS * k
    return P(kx + x * cr - y * sr, ky + x * sr + y * cr)
outline = [(0, 0), (X_TOT, 0), (X_TOT, yN), (xN, yN), (xN, Y_TOT), (0, Y_TOT)]
hk = msp.add_hatch(dxfattribs={"layer": "A-WALL-PATT"}); hk.set_solid_fill(color=8); hk.rgb = (200, 200, 200)
hk.paths.add_polyline_path([KP(*q) for q in outline], is_closed=True)
msp.add_lwpolyline([KP(*q) for q in outline], close=True, dxfattribs={"layer": "A-WALL"})
msp.add_line(KP(-6, -5), KP(X_TOT + 6, -5), dxfattribs={"layer": "A-HIDD"})
msp.add_line(KP(-6, -27), KP(X_TOT + 6, -27), dxfattribs={"layer": "A-HIDD"})
def ktxt(s_, lx, ly, h=2.8):
    t_ = msp.add_text(s_, height=h * k, dxfattribs={"layer": "A-ANNO-SYMB", "style": "ARCH"})
    t_.set_placement(KP(lx, ly), align=TextEntityAlignment.MIDDLE_CENTER)
ktxt("ROAD", X_TOT / 2, -16, 2.8)
ktxt("MASJID", X_TOT + 30, yN / 2)
ktxt("FIBER FAST", -36, Y_TOT / 2)
ktxt("SITE", X_TOT / 2, Y_TOT / 2, 2.6)
text("KEY PLAN (NORTH UP)", kx, ky - 6.6 * k, h=3.6 * k, layer="A-SHEET")

dxf_path = OUT / "Ground-Floor-Plan.dxf"
doc.saveas(dxf_path)

# ---------------- render PDF + PNG at true A3 ----------------
fig = plt.figure(figsize=(PW / 25.4, PH / 25.4))
ax = fig.add_axes([0, 0, 1, 1])
cfg = Configuration(background_policy=BackgroundPolicy.WHITE, lineweight_policy=LineweightPolicy.ABSOLUTE,
                    lineweight_scaling=1.0, min_lineweight=0.12)
Frontend(RenderContext(doc), MatplotlibBackend(ax), config=cfg).draw_layout(msp, finalize=False)
ax.axis("off"); fig.patch.set_facecolor("white")
ax.set_xlim(sx0 * IN, (sx0 + SW) * IN)
ax.set_ylim(sy0 * IN, (sy0 + SHh) * IN)
ax.set_aspect("equal", adjustable="box"); ax.set_position([0, 0, 1, 1]); ax.set_xlim(sx0 * IN, (sx0 + SW) * IN); ax.set_ylim(sy0 * IN, (sy0 + SHh) * IN)
fig.savefig(OUT / "Ground-Floor-Plan.pdf")
fig.savefig(OUT / "Ground-Floor-Plan.png", dpi=300)

# ---------------- check against the satellite screenshot ----------------
try:
    from PIL import Image, ImageDraw
    img = Image.open(OUT / "site-google-maps.webp").convert("RGB")
    s_px = 99.0 / X_TOT                      # front edge of the red box = 99 px
    ox, oy = 393, 293                        # south-west front corner of the red box
    outline = [(0, 0), (X_TOT, 0), (X_TOT, yN), (xN, yN), (xN, Y_TOT), (0, Y_TOT)]
    poly = []
    for lx, ly in outline:
        v = W(lx, ly) - W(0, 0)
        c_, s2 = math.cos(math.radians(TRUE_ROT)), math.sin(math.radians(TRUE_ROT))
        vx, vy = (v.x * c_ - v.y * s2) / IN, (v.x * s2 + v.y * c_) / IN
        poly.append((ox + vx * s_px, oy - vy * s_px))
    dr = ImageDraw.Draw(img)
    dr.line(poly + [poly[0]], fill=(0, 255, 255), width=3)
    img.crop((250, 130, 700, 500)).resize((900, 740)).save(OUT / "Plan-vs-Google-Maps.png")
except Exception as ex:
    print("overlay skipped:", ex)
print("ok", SCALE, PW, PH, f"{AREA:.0f}")
