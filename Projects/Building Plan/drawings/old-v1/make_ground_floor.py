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
MID_D = 18.75                        # middle zone depth (3'-6" stair + 4'-6" bath + 10'-0" staff + walls)
REAR_D = 11.75                       # rear zone depth
HALL_W, CUT_W = 21.25, 9.5           # rear hall width, open-to-sky width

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
STAIR_W, BATH_D, STAFF_D = 3.5, 4.5, 10.0
STAFF_W, BATH_W = 12.0, 7.0 + 7 / 12
x_staff2 = W9 + STAFF_W
y_stair2 = y_mid1 + STAIR_W
y_bath1, y_bath2 = y_stair2 + W4, y_stair2 + W4 + BATH_D
y_staff1 = y_bath2 + W4
assert abs((y_staff1 + STAFF_D) - y_mid2) < 1e-6
x_hallR = W9 + HALL_W                             # 22'-0"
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
    "A-WALL": (7, 50), "A-WALL-PATT": (8, 0), "A-DOOR": (7, 25), "A-GLAZ": (8, 25),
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

def text(s, x, y, h=6.9, layer="A-AREA-IDEN", rot=0, align=TextEntityAlignment.MIDDLE_CENTER):
    t = msp.add_text(s, height=h, rotation=rot, dxfattribs={"layer": layer, "style": "ARCH"})
    t.set_placement(P(x, y), align=align)
    return t

def room(name, size, cx, cy, h=7.5):
    text(name, cx, cy + 0.55, h=h)
    text(size, cx, cy - 0.55, h=h * 0.72)

def door(hx, hy, cdir, odir, w):
    """hinge point, unit vector along the opening (to the other jamb), unit vector of open leaf"""
    lx, ly = hx + odir[0] * w, hy + odir[1] * w
    msp.add_line(P(hx, hy), P(lx, ly), dxfattribs={"layer": "A-DOOR"})
    a1 = math.degrees(math.atan2(cdir[1], cdir[0]))
    a2 = math.degrees(math.atan2(odir[1], odir[0]))
    # choose the 90 degree sweep
    if (a2 - a1) % 360 > 180:
        a1, a2 = a2, a1
    msp.add_arc(P(hx, hy), w * IN, a1, a2, dxfattribs={"layer": "A-DOOR"})

def dim(p1, p2, base, angle=0, txt=None):
    d = msp.add_linear_dim(base=P(*base), p1=P(*p1), p2=P(*p2), angle=angle,
                           text=txt if txt is not None else ftin(math.dist(p1, p2) if angle not in (0, 90) else (abs(p2[0]-p1[0]) if angle == 0 else abs(p2[1]-p1[1]))),
                           dimstyle="ARCHDIM", dxfattribs={"layer": "A-ANNO-DIMS"})
    d.render()

ds = doc.dimstyles.new("ARCHDIM")
ds.dxf.dimtxt = 4.9          # 2.5 mm @ 1:50
ds.dxf.dimasz = 3.5
ds.dxf.dimtsz = 3.0          # architectural ticks
ds.dxf.dimexe = 2.5
ds.dxf.dimexo = 2.0
ds.dxf.dimgap = 1.2
ds.dxf.dimtad = 1
ds.dxf.dimtih = 0
ds.dxf.dimtoh = 0
ds.dxf.dimclrd = 7
ds.dxf.dimclre = 7
ds.dxf.dimclrt = 7
ds.dxf.dimtxsty = "ARCH"

# ---------------- walls ----------------
wall(0, 0, W9, Y_TOT)                                   # left
wall(X_TOT - W9, 0, X_TOT, Y_TOT)                       # right
wall(0, y_rear2, X_TOT, Y_TOT)                          # rear
for xa, xb in [(xs1b, xpa), (xpb, xoa), (xob, xs2a)]:   # front partitions / piers
    wall(xa, 0, xb, y_shop2)
wall(W9, y_shop2, xpa, y_mid1)                          # shop back wall (left of passage)
wall(xpb, y_shop2, X_TOT - W9, y_mid1)                  # shop back wall (right of passage)
# stair / bath
wall(W9, y_stair2, W9 + BATH_W + W4, y_bath1)           # bath front wall
BD1, BD2 = y_bath1 + 0.75, y_bath1 + 0.75 + 2.5         # bath door opening
wall(W9 + BATH_W, y_bath1, W9 + BATH_W + W4, BD1)
wall(W9 + BATH_W, BD2, W9 + BATH_W + W4, y_bath2)
wall(W9, y_bath2, x_staff2 + W4, y_staff1)              # staff front wall
SD1, SD2 = y_staff1 + 0.75, y_staff1 + 0.75 + 3.0       # staff door
wall(x_staff2, y_staff1, x_staff2 + W4, SD1)
wall(x_staff2, SD2, x_staff2 + W4, y_mid2)
# middle / rear divider with hall door
HD1, HD2 = x_hallR - 4.0, x_hallR - 1.0
wall(W9, y_mid2, HD1, y_rear1)
wall(HD2, y_mid2, X_TOT - W9, y_rear1)
wall(x_hallR, y_rear1, x_col1, y_rear2)                 # hall | open-to-sky
# right column
STD1, STD2 = y_mid1 + 1.0, y_mid1 + 3.5                 # store door
RD1, RD2 = y_mid2 - 3.5, y_mid2 - 0.75                  # room door
wall(x_hallR, y_mid1, x_col1, STD1)
wall(x_hallR, STD2, x_col1, RD1)
wall(x_hallR, RD2, x_col1, y_mid2)
wall(x_col1, y_store2, X_TOT - W9, y_room1)

# ---------------- doors ----------------
door(W9 + BATH_W + W4, BD1, (0, 1), (1, 0), 2.5)        # bath (opens out to lobby)
door(x_staff2, SD2, (0, -1), (-1, 0), 3.0)              # staff room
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
n_treads = 8
tread = (x_staff2 - x_land2) / n_treads
msp.add_lwpolyline([P(W9, y_mid1), P(x_staff2, y_mid1), P(x_staff2, y_stair2), P(W9, y_stair2)],
                   close=True, dxfattribs={"layer": "A-STRS"})
for i in range(n_treads + 1):
    x = x_land2 + i * tread
    msp.add_line(P(x, y_mid1), P(x, y_stair2), dxfattribs={"layer": "A-STRS"})
ym = (y_mid1 + y_stair2) / 2
msp.add_line(P(x_staff2 - 0.3, ym), P(W9 + 1.2, ym), dxfattribs={"layer": "A-STRS"})
msp.add_solid([P(W9 + 0.8, ym), P(W9 + 1.6, ym + 0.3), P(W9 + 1.6, ym - 0.3)], dxfattribs={"layer": "A-STRS"})
text("UP", x_staff2 - 1.3, ym + 0.45, h=4.6)
text("LANDING", W9 + LAND / 2, ym - 0.9, h=3.6)
text(f"STAIR {ftin(STAIR_W)} WIDE", (x_land2 + x_staff2) / 2, y_mid1 - 0.0 + 0.4, h=3.6)

# ---------------- bath fixtures ----------------
wx, wy = W9 + 1.7, y_bath2 - 0.05
msp.add_lwpolyline([P(wx - 0.85, wy), P(wx + 0.85, wy), P(wx + 0.85, wy - 0.6), P(wx - 0.85, wy - 0.6)],
                   close=True, dxfattribs={"layer": "A-FIXT"})
msp.add_ellipse(P(wx, wy - 1.55), major_axis=(0, 0.95 * IN), ratio=0.68, dxfattribs={"layer": "A-FIXT"})
bx, by = W9 + 4.6, y_bath2 - 0.05
msp.add_lwpolyline([P(bx - 0.9, by), P(bx + 0.9, by), P(bx + 0.9, by - 1.3), P(bx - 0.9, by - 1.3)],
                   close=True, dxfattribs={"layer": "A-FIXT"})
msp.add_ellipse(P(bx, by - 0.65), major_axis=(0.65 * IN, 0), ratio=0.65, dxfattribs={"layer": "A-FIXT"})
text("W.C.", wx, y_bath1 + 0.7, h=3.6)

# ---------------- open to sky ----------------
cx1, cx2 = x_col1, X_TOT - W9
msp.add_line(P(cx1, y_rear1), P(cx2, y_rear2), dxfattribs={"layer": "A-HIDD"})
msp.add_line(P(cx1, y_rear2), P(cx2, y_rear1), dxfattribs={"layer": "A-HIDD"})

# ---------------- room labels ----------------
SH = ftin(SHOP_D)
room("SHOP", f"{ftin(SHOP)} x {SH}", (xs1a + xs1b) / 2, y_shop2 / 2)
room("OFFICE", f"{ftin(SHOP)} x {SH}", (xoa + xob) / 2, y_shop2 / 2)
room("SHOP", f"{ftin(SHOP)} x {SH}", (xs2a + xs2b) / 2, y_shop2 / 2)
text("ENTRANCE", (xpa + xpb) / 2, y_shop2 / 2 + 1.6, h=5.0, rot=90)
text("PASSAGE", (xpa + xpb) / 2 + 0.75, y_shop2 / 2 + 1.6, h=5.0, rot=90)
room("STAFF ROOM", f"{ftin(STAFF_W)} x {ftin(STAFF_D)}", W9 + STAFF_W / 2, y_staff1 + STAFF_D / 2)
room("BATH", f"{ftin(BATH_W)} x {ftin(BATH_D)}", W9 + 5.0, y_bath1 + 1.25, h=5.0)
room("LOBBY", f"{ftin(x_hallR - x_staff2 - W4)} WIDE", (x_staff2 + W4 + x_hallR) / 2, (y_mid1 + y_mid2) / 2 + 2)
room("STORE", f"{ftin(CUT_W)} x {ftin(y_store2 - y_mid1)}", (x_col1 + X_TOT - W9) / 2, (y_mid1 + y_store2) / 2)
room("ROOM", f"{ftin(CUT_W)} x {ftin(ROOM_D)}", (x_col1 + X_TOT - W9) / 2, (y_room1 + y_mid2) / 2)
room("HALL", f"{ftin(HALL_W)} x {ftin(REAR_D)}", W9 + HALL_W / 2, (y_rear1 + y_rear2) / 2)
room("OPEN TO SKY", f"{ftin(CUT_W)} x {ftin(REAR_D)}", (cx1 + cx2) / 2, (y_rear1 + y_rear2) / 2 + 2.6, h=5.5)

# ---------------- dimensions ----------------
o1, o2 = 2.4, 4.6      # offsets of chain / overall lines from the building
# bottom chain (front)
xs = [0, xs1a, xs1b, xpa, xpb, xoa, xob, xs2a, xs2b, X_TOT]
for a, b in zip(xs, xs[1:]):
    dim((a, 0), (b, 0), (0, -o1 - 0.6))
dim((0, 0), (X_TOT, 0), (0, -o2 - 0.6))
# top chain (rear)
xt = [0, W9, x_hallR, x_col1, X_TOT - W9, X_TOT]
for a, b in zip(xt, xt[1:]):
    dim((a, Y_TOT), (b, Y_TOT), (0, Y_TOT + o1))
dim((0, Y_TOT), (X_TOT, Y_TOT), (0, Y_TOT + o2))
# left chain
yl = [0, y_shop2, y_mid1, y_stair2, y_bath1, y_bath2, y_staff1, y_mid2, y_rear1, y_rear2, Y_TOT]
for a, b in zip(yl, yl[1:]):
    dim((0, a), (0, b), (-o1, 0), angle=90)
dim((0, 0), (0, Y_TOT), (-o2, 0), angle=90)
# right chain
yr = [0, y_shop2, y_mid1, y_store2, y_room1, y_mid2, y_rear1, y_rear2, Y_TOT]
for a, b in zip(yr, yr[1:]):
    dim((X_TOT, a), (X_TOT, b), (X_TOT + o1, 0), angle=90)

# ---------------- sheet: A3 portrait at 1:50 (in model units) ----------------
SC = 50 / 25.4 / 12          # 1 mm on paper -> feet in model
SW, SHh = 297 * SC, 420 * SC
sx0 = X_TOT / 2 - SW / 2
sy0 = -15.9      # leave room for title block below plan
def rect(x1, y1, x2, y2, layer="A-SHEET"):
    msp.add_lwpolyline([P(x1, y1), P(x2, y1), P(x2, y2), P(x1, y2)], close=True, dxfattribs={"layer": layer})
m = 8 * SC
rect(sx0 + m * 2.5, sy0 + m, sx0 + SW - m, sy0 + SHh - m)                  # border (binding margin left)
tb_h = 30 * SC
bx1, by1, bx2, by2 = sx0 + m * 2.5, sy0 + m, sx0 + SW - m, sy0 + m + tb_h
rect(bx1, by1, bx2, by2)
cA = bx1 + (bx2 - bx1) * 0.52
cB = bx1 + (bx2 - bx1) * 0.78
msp.add_line(P(cA, by1), P(cA, by2), dxfattribs={"layer": "A-SHEET"})
msp.add_line(P(cB, by1), P(cB, by2), dxfattribs={"layer": "A-SHEET"})
mid = (by1 + by2) / 2
msp.add_line(P(cA, mid), P(bx2, mid), dxfattribs={"layer": "A-SHEET-THIN"})
L = TextEntityAlignment.MIDDLE_LEFT
text("GROUND FLOOR PLAN", bx1 + 1.2, by2 - 1.2, h=11.5, layer="A-SHEET", align=L)
text("SHOPS, OFFICE, STAFF ROOM & HALL  (AS-BUILT)", bx1 + 1.2, by2 - 2.55, h=5.0, layer="A-SHEET", align=L)
text(f"PLOT / COVERED AREA: {ftin(X_TOT)} x {ftin(Y_TOT)}  =  {X_TOT * Y_TOT:,.0f} sq.ft", bx1 + 1.2, by2 - 3.45, h=4.4, layer="A-SHEET", align=L)
text("ALL DIMENSIONS IN FEET-INCHES. EXTERNAL WALLS 9\", PARTITIONS 4½\".", bx1 + 1.2, by2 - 4.3, h=3.6, layer="A-SHEET", align=L)
text("SCALE", cA + 0.8, by2 - 0.7, h=3.6, layer="A-SHEET", align=L)
text("1 : 50  (A3)", cA + 0.8, by2 - 1.8, h=6.5, layer="A-SHEET", align=L)
text("DRAWING NO.", cA + 0.8, mid - 0.7, h=3.6, layer="A-SHEET", align=L)
text("A-101", cA + 0.8, mid - 1.8, h=6.5, layer="A-SHEET", align=L)
text("DATE", cB + 0.8, by2 - 0.7, h=3.6, layer="A-SHEET", align=L)
text("06-12-2026", cB + 0.8, by2 - 1.8, h=6.0, layer="A-SHEET", align=L)
text("DRAWN BY", cB + 0.8, mid - 0.7, h=3.6, layer="A-SHEET", align=L)
text("MSK", cB + 0.8, mid - 1.8, h=6.5, layer="A-SHEET", align=L)

# north arrow (assumed: road at bottom)
nx, ny = X_TOT + 5.5, y_rear2 - 6
msp.add_circle(P(nx, ny), 1.6 * IN, dxfattribs={"layer": "A-ANNO-SYMB"})
msp.add_solid([P(nx, ny + 1.6), P(nx - 0.6, ny - 1.0), P(nx, ny - 0.4)], dxfattribs={"layer": "A-ANNO-SYMB"})
msp.add_lwpolyline([P(nx, ny + 1.6), P(nx + 0.6, ny - 1.0), P(nx, ny - 0.4)], close=True, dxfattribs={"layer": "A-ANNO-SYMB"})
text("N", nx, ny + 2.4, h=6.0, layer="A-ANNO-SYMB")
# road
text("R O A D", X_TOT / 2, -8.4, h=8.0, layer="A-ANNO-SYMB")
msp.add_line(P(-4, -7.3), P(X_TOT + 4, -7.3), dxfattribs={"layer": "A-HIDD", "linetype": "DASHED"})

dxf_path = OUT / "Ground-Floor-Plan.dxf"
doc.saveas(dxf_path)

# ---------------- render PDF + PNG at true A3 / 1:50 ----------------
fig = plt.figure(figsize=(297 / 25.4, 420 / 25.4))
ax = fig.add_axes([0, 0, 1, 1])
cfg = Configuration(background_policy=BackgroundPolicy.WHITE, lineweight_policy=LineweightPolicy.ABSOLUTE,
                    lineweight_scaling=1.0, min_lineweight=0.12)
Frontend(RenderContext(doc), MatplotlibBackend(ax), config=cfg).draw_layout(msp, finalize=True)
ax.set_xlim(sx0 * IN, (sx0 + SW) * IN)
ax.set_ylim(sy0 * IN, (sy0 + SHh) * IN)
ax.set_aspect("equal")
fig.savefig(OUT / "Ground-Floor-Plan.pdf")
fig.savefig(OUT / "Ground-Floor-Plan.png", dpi=200)
print("ok", ftin(X_TOT), ftin(Y_TOT), dxf_path)
