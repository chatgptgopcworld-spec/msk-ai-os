"""New ground floor, built step by step from the owner's dictation (feet)."""
import ezdxf
doc = ezdxf.new("R2018"); doc.header["$INSUNITS"] = 2  # feet
msp = doc.modelspace()
doc.layers.add("WALL", color=7); doc.layers.add("LINE", color=7)
def wall(x1, y1, x2, y2):
    pts = [(x1, y1), (x2, y1), (x2, y2), (x1, y2)]
    h = msp.add_hatch(color=7, dxfattribs={"layer": "WALL"}); h.paths.add_polyline_path(pts, is_closed=True)
    pass
def line(*pts):
    msp.add_lwpolyline(pts, dxfattribs={"layer": "LINE"})
W4, W9 = 0.375, 0.75
FRONT = 32.625
import math
SHOP_D0 = 11.25
SIDE = SHOP_D0 + (7 + 7/12) + 10.0 + math.sqrt(22.25**2 - 3.25**2)   # shop 1 + washroom + staff room + hall
SHOP_D = 11.25
# front row: 4½ | shop 8'3 | 4½ | corridor 5'3 | 9 | office 8'3 | 9 | shop 8'3 | 4½  = 32'-7½"
x = [0]
for v in (W4, 8.25, W4, 5.25, W9, 8.25, W9, 8.25, W4):
    x.append(x[-1] + v)
assert abs(x[-1] - FRONT) < 1e-9
# corridor | office 9" wall moved so its corridor face lines up with the kitchen / room 2 wall
x[5] = W4 + 15.0; x[4] = x[5] - W9          # office inner face = kitchen / room 2 inner face (one line)
line((0, 0), (FRONT, 0))                                   # front (road) line
wall(0, 0, W4, SIDE)                                       # masjid wall, full length
wall(x[2], 0, x[3], SHOP_D)                                # shop | corridor
OG = (SHOP_D - 0.4 - 2.5, SHOP_D - 0.4)
wall(x[4], 0, x[5], OG[0]); wall(x[4], OG[1], x[5], SHOP_D)   # corridor | office (door at back corner)
wall(x[6], 0, x[7], SHOP_D)                                # office | shop
wall(x[8], 0, x[9], SHOP_D)                                # fiber-side wall (front part)
for a, b in ((x[1], x[2]), (x[5], x[6]), (x[7], x[8])):    # backs of shop, office, shop
    line((a, SHOP_D), (b, SHOP_D))
# hall: back 11'-9", front 15'-0" (inside, from masjid wall), slanted side 22'-3"
yb = SIDE
yf = yb - (22.25 ** 2 - 3.25 ** 2) ** 0.5
# hall 1: the 3'-3" difference is shared by both sides (1'-7 1/2" each); masjid boundary stays straight,
# the hall's masjid-side inner face is thickened (wedge) so both side walls lean equally.
HD = 3.25 / 2
line((W4 + HD, yb), (W4 + 15.0 - HD, yb), (W4 + 15.0, yf), (W4, yf), (W4 + HD, yb))
_w = [(W4, yf), (W4 + HD, yb), (W4, yb)]
_h = msp.add_hatch(color=7, dxfattribs={"layer": "WALL"}); _h.paths.add_polyline_path(_w, is_closed=True)
# room 12'-0" (masjid -> fiber) x 10'-0", in front of the hall
line((W4 + 12.0, yf), (W4 + 12.0, yf - 10.0), (W4, yf - 10.0))
# AS-BUILT (best estimate until site measurements): boundaries are single straight lines.
#   masjid-side of kitchen+room = hall slanted wall carried forward; fiber side = shop's fiber wall carried straight back.
hx1, hy1 = W4 + 15.0 - HD, yb
hx2, hy2 = W4 + 15.0, yf
def mx(y): return hx2          # kitchen + room 2 masjid-side wall: straight, meets hall corner
FX = x[8]                                   # inner face of fiber wall (same line as the shop)
k1, k2 = SHOP_D, SHOP_D + 6.5               # kitchen 6'-6"
r1, r2 = k2, yf                             # room up to the hall/room-1 line
line((mx(k1), k1), (mx(r2), r2))            # masjid side (one straight line)
line((FX, k1), (FX, r2))                    # fiber side (one straight line)
line((mx(k1), k1), (FX, k1))                # kitchen front (shops' back line)
line((mx(k2), k2), (FX, k2))                # kitchen | room
line((mx(r2), r2), (FX, r2))                # room back
def fi(v):
    t = round(v * 24) / 24; f = int(t); i = (t - f) * 12
    return f"{f}'-{i:g}\""
def label(txt, xx, yy, h=0.5, rot=0):
    msp.add_text(txt, height=h, rotation=rot, dxfattribs={"layer": "LINE"}).set_placement((xx, yy), align=ezdxf.enums.TextEntityAlignment.MIDDLE_CENTER)
cxk = (mx(k1) + FX) / 2
label("KITCHEN", cxk, (k1 + k2) / 2 + 0.6)
label(f"{fi(FX - mx(k1))} x 6'-6\"  ({(FX-mx(k1))*6.5:.0f} sq ft)", cxk, (k1 + k2) / 2 - 0.4, 0.35)
cxr = (mx(r1) + FX) / 2
label("ROOM 2", cxr, (r1 + r2) / 2 + 0.6)
label(f"{fi(FX - mx(r1))} x {fi(r2 - r1)}  ({(FX-mx(r1))*(r2-r1):.0f} sq ft)", cxr, (r1 + r2) / 2 - 0.4, 0.35)
print("kitchen:", fi(FX - mx(k1)), fi(FX - mx(k2)), " room:", fi(FX - mx(r1)), fi(FX - mx(r2)), "x", fi(r2 - r1))
# names + sizes for the other spaces
def tag(name, size, xx, yy):
    label(name, xx, yy + 0.6); label(size, xx, yy - 0.4, 0.35)
my = SHOP_D / 2
tag("SHOP 1", "8'-3\" x 11'-3\"  (93 sq ft)", (x[1] + x[2]) / 2, my)
tag("CORRIDOR", f"{fi(x[4]-x[3])} x 11'-3\"  ({(x[4]-x[3])*11.25:.0f} sq ft)", (x[3] + x[4]) / 2, my)
tag("OFFICE", f"{fi(x[6]-x[5])} x 11'-3\"  ({(x[6]-x[5])*11.25:.0f} sq ft)", (x[5] + x[6]) / 2, my)
tag("SHOP 2", "8'-3\" x 11'-3\"  (93 sq ft)", (x[7] + x[8]) / 2, my)
tag("STAFF ROOM", "12'-0\" x 10'-0\"  (120 sq ft)", W4 + 6.0, yf - 5.0)
tag("HALL 1", f"front 15'-0\"  back 11'-9\"  x 22'-3\"  ({(15+11.75)/2*(yb-yf):.0f} sq ft)", W4 + 7.5, (yf + yb) / 2)
# WASHROOM: 4'-6" from masjid wall toward kitchen side, 7'-7" from Shop 1 toward Staff Room
wx1, wx2 = W4, W4 + 4.5
wy1, wy2 = SHOP_D, SHOP_D + 7 + 7/12
line((wx2, wy1), (wx2, wy2), (wx1, wy2))
label("WASHROOM", 1.6, 16.4, 0.22)
label("4'-6\" x 7'-7\"", 1.6, 15.95, 0.2)
# seat under the stair landing (masjid end), basin on masjid wall (staff-room side)
line((wx1 + 1.0, wy1 + 0.2), (wx1 + 2.5, wy1 + 0.2), (wx1 + 2.5, wy1 + 2.4), (wx1 + 1.0, wy1 + 2.4), (wx1 + 1.0, wy1 + 0.2))   # seat
label("WC", wx1 + 1.75, wy1 + 1.3, 0.3)
line((wx1, wy2 - 1.6), (wx1 + 1.4, wy2 - 1.6), (wx1 + 1.4, wy2), )   # basin in masjid / staff-room corner   # basin
label("WB", wx1 + 0.7, wy2 - 0.8, 0.3)
# STAIR (above washroom): 3'-6" wide, 8 steps up from corridor side to a 4'-6" landing at the masjid wall
SW, TR, N = 3.5, 0.75, 8
sy1, sy2 = wy1, wy1 + SW
lx2 = wx2                                   # landing 4'-6" = over the washroom
sx0 = x[2] - 0.25                           # first step: a little past the Shop 1 / corridor wall, toward Shop 1
TR = (sx0 - lx2) / N
if "STAIR" not in doc.layers: doc.layers.add("STAIR", color=7)
def st(*pts): msp.add_lwpolyline(pts, dxfattribs={"layer": "STAIR"})
st((sx0, sy1), (lx2, sy1), (lx2, sy2), (sx0, sy2), (sx0, sy1))   # flight outline
for i in range(1, N):                                           # treads (clean, solid)
    xx = sx0 - i * TR; st((xx, sy1), (xx, sy2))
st((W4, sy2), (lx2, sy2))                                       # landing edge (over washroom)
ym = (sy1 + sy2) / 2
msp.add_circle((sx0 - TR / 2, ym), 0.1, dxfattribs={"layer": "STAIR"})
st((sx0 - TR / 2, ym), (lx2 + 0.15, ym))                        # walk line
st((lx2 + 0.55, ym + 0.25), (lx2 + 0.15, ym), (lx2 + 0.55, ym - 0.25))   # arrow head
label("UP", sx0 - 0.35, ym + 0.45, 0.25)
label("8 steps, 3'-6\" wide", (lx2 + sx0) / 2, sy2 + 0.4, 0.28)
label("LANDING 4'-6\"", (W4 + lx2) / 2, sy2 - 0.4, 0.25)
print("washroom y:", round(wy1,3), round(wy2,3), " stair start x:", sx0, " shop1 back:", SHOP_D)
# ---------------- inner/back walls (owner: shared walls 4", outer walls 3½") ----------------
T4, T35 = 4/12, 3.5/12
def pwall(p1, p2, t, side, gaps=()):
    """wall along p1->p2, thickness t; side 'L' = to the left of the direction, 'R' = right, 'C' = centred.
    gaps = door openings as (start, end) distances from p1"""
    if gaps:
        (x1, y1), (x2, y2) = p1, p2; L = math.hypot(x2 - x1, y2 - y1); ux, uy = (x2 - x1) / L, (y2 - y1) / L
        cuts = [0] + [v for g in sorted(gaps) for v in g] + [L]
        for i in range(0, len(cuts), 2):
            if cuts[i + 1] - cuts[i] > 1e-6:
                pwall((x1 + ux*cuts[i], y1 + uy*cuts[i]), (x1 + ux*cuts[i+1], y1 + uy*cuts[i+1]), t, side)
        return
    (x1, y1), (x2, y2) = p1, p2
    L = math.hypot(x2 - x1, y2 - y1); nx, ny = -(y2 - y1) / L, (x2 - x1) / L
    a, b = {"L": (0, t), "R": (-t, 0), "C": (-t/2, t/2)}[side]
    pts = [(x1 + nx*a, y1 + ny*a), (x2 + nx*a, y2 + ny*a), (x2 + nx*b, y2 + ny*b), (x1 + nx*b, y1 + ny*b)]
    h = msp.add_hatch(color=7, dxfattribs={"layer": "WALL"}); h.paths.add_polyline_path(pts, is_closed=True)
    pass

# ---------------- doors ----------------
if "DOOR" not in doc.layers: doc.layers.add("DOOR", color=7)
def door(p1, p2, s0, w, sign, toward=1):
    """door leaf hinged at distance s0 along p1->p2, width w, swinging to the side sign*(left normal)"""
    (x1, y1), (x2, y2) = p1, p2; L = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / L, (y2 - y1) / L; nx, ny = -uy * sign, ux * sign
    hx, hy = x1 + ux * s0, y1 + uy * s0
    msp.add_lwpolyline([(hx, hy), (hx + nx * w, hy + ny * w)], dxfattribs={"layer": "DOOR"})
    a0 = math.degrees(math.atan2(ny, nx)); a1 = math.degrees(math.atan2(uy * toward, ux * toward))
    if (a1 - a0) % 360 > 180: a0, a1 = a1, a0
    msp.add_arc((hx, hy), w, a0, a1, dxfattribs={"layer": "DOOR"})
SX = W4 + 12.0                                   # staff room fiber-side line
# outer walls 3½"
pwall((W4, yb), (hx1, yb), T35, "L")               # hall 1 back
pwall((hx1, yb), (hx2, hy2), T35, "L")           # hall 1 slanted side (outside = fiber side)
pwall((hx2, yf), (FX, yf), T35, "L")             # room 2 back (cut corner side)
pwall((FX, r2), (FX, k1), T35, "L")              # room 2 + kitchen fiber side
# shared walls 4"
HG = (SX + T4 - W4 + 0.05, hx2 - T4 - W4 - 0.05)
pwall((W4, yf), (hx2, yf), T4, "C", gaps=[HG])
door((W4, yf), (hx2, yf), HG[0], HG[1] - HG[0], +1)   # hall 1 door from corridor 2
KG, RG = (3.7, 6.2), (6.8, 9.3)
pwall((mx(k1), k1), (mx(r2), r2), T4, "R", gaps=[KG, RG])
door((mx(k1), k1), (mx(r2), r2), KG[1], 2.5, -1, -1)      # kitchen door (next to kitchen|room 2 wall)
door((mx(k1), k1), (mx(r2), r2), RG[0], 2.5, -1)      # room 2 door
pwall((mx(k2), k2), (FX, k2), T4, "C")           # kitchen | room 2
pwall((SX, yf), (SX, yf - 10.0), T4, "L")        # staff room | corridor 2
SG = (SX - W4 - 0.3 - 2.5, SX - W4 - 0.3)
pwall((W4, wy2), (SX, wy2), T4, "C", gaps=[SG])   # staff room front wall, door at the kitchen-side corner
door((W4, wy2), (SX, wy2), SG[1], 2.5, +1, -1)    # opens inward, into the staff room
WG = (4.4, 6.65)
pwall((wx2, wy1), (wx2, wy2), T4, "C", gaps=[WG])
door((wx2, wy1), (wx2, wy2), WG[1], 2.25, +1, -1)        # washroom door, faces kitchen side
pwall((W4, SHOP_D), (x[2], SHOP_D), T4, "L")     # shop 1 | washroom
pwall((x[5], SHOP_D), (x[8], SHOP_D), T4, "L")   # office + shop 2 | kitchen / corridor 2
# corridor 2: area between staff room, washroom, kitchen/room 2 and hall 1
poly = [(wx2, SHOP_D), (mx(k1), k1), (hx2, yf), (SX, yf), (SX, wy2), (wx2, wy2)]
area = abs(sum(poly[i][0]*poly[i-1][1] - poly[i-1][0]*poly[i][1] for i in range(len(poly)))) / 2
cxx = (SX + T4 + mx(wy2 + 4) - T4) / 2
cxx = SX + T4 + (hx2 - T4 - SX - T4) / 2
label("CORRIDOR 2", cxx - 0.3, (wy2 + yf) / 2, 0.4, 90)
label(f"{fi(hx2 - T4 - SX - T4)} x {fi(yf - wy2)}  ({area:.0f} sq ft)", cxx + 0.35, (wy2 + yf) / 2, 0.25, 90)
print("corridor 2 width at staff room:", fi(mx(wy2) - SX), "-", fi(hx2 - SX), " area:", round(area, 1))
# ---------------- finishing: dimensions, site labels, title block ----------------
if "DIM" not in doc.layers: doc.layers.add("DIM", color=1)
def dl(*pts): msp.add_lwpolyline(pts, dxfattribs={"layer": "DIM"})
def hdim(xa, xb, y, yref, h=0.3):
    dl((xa, y), (xb, y)); dl((xa, yref), (xa, y - 0.2 if y < yref else y + 0.2)); dl((xb, yref), (xb, y - 0.2 if y < yref else y + 0.2))
    for xx in (xa, xb): dl((xx - 0.15, y - 0.15), (xx + 0.15, y + 0.15))
    msp.add_text(fi(xb - xa), height=h, dxfattribs={"layer": "DIM"}).set_placement(((xa + xb) / 2, y + 0.15), align=ezdxf.enums.TextEntityAlignment.BOTTOM_CENTER)
def vdim(ya, yb_, xx, xref, h=0.3):
    dl((xx, ya), (xx, yb_)); dl((xref, ya), (xx - 0.2, ya)); dl((xref, yb_), (xx - 0.2, yb_))
    for yy in (ya, yb_): dl((xx - 0.15, yy - 0.15), (xx + 0.15, yy + 0.15))
    msp.add_text(fi(yb_ - ya), height=h, rotation=90, dxfattribs={"layer": "DIM"}).set_placement((xx - 0.15, (ya + yb_) / 2), align=ezdxf.enums.TextEntityAlignment.BOTTOM_CENTER)
# front: chain + overall
for i in range(9): hdim(x[i], x[i + 1], -1.5, 0) if x[i+1]-x[i] > 1 else None
hdim(0, FRONT, -3.0, 0)
# masjid side: chain + overall
chain = [0, SHOP_D, wy2, yf, yb]
for a_, b_ in zip(chain, chain[1:]): vdim(a_, b_, -1.5, 0)
vdim(0, yb + T35, -3.0, 0)
# fiber side
vdim(0, yf + T35, FRONT + 2.0, FRONT)
# site labels
label("RAHAMANIA ROAD", FRONT / 2 + 8, -5.0, 0.6)
label("MASJID", -5.0, SIDE / 2, 0.6, 90)
label("FIBER NET", FRONT + 4.5, yf / 2, 0.6, 90)
label("NOT OWNER'S LAND", (hx2 + FX) / 2 + 1, (yf + yb) / 2, 0.4)
# title block
# ---------------- sheet: A3 landscape at 1:75  (1 ft = 4.064 mm) ----------------
SX0, SY0, SW_, SH_ = -8.0, -12.0, 420 / 4.064, 297 / 4.064
B = 1.5
dl((SX0, SY0), (SX0 + SW_, SY0), (SX0 + SW_, SY0 + SH_), (SX0, SY0 + SH_), (SX0, SY0))
dl((SX0 + B, SY0 + B), (SX0 + SW_ - B, SY0 + B), (SX0 + SW_ - B, SY0 + SH_ - B), (SX0 + B, SY0 + SH_ - B), (SX0 + B, SY0 + B))
RX = 42.0; RW = SX0 + SW_ - B - RX                    # right-hand panel
def txt(t, xx, yy, h=0.45, al="ML"):
    A = {"ML": ezdxf.enums.TextEntityAlignment.MIDDLE_LEFT, "MC": ezdxf.enums.TextEntityAlignment.MIDDLE_CENTER}[al]
    msp.add_text(t, height=h, dxfattribs={"layer": "DIM"}).set_placement((xx, yy), align=A)
def box(x1, y1, x2, y2): dl((x1, y1), (x2, y1), (x2, y2), (x1, y2), (x1, y1))
# title block (bottom right)
ty0 = SY0 + B; rows = list(reversed([("PROJECT", "Existing building, ground floor (as-built survey)"),
    ("ADDRESS", "Rahamania Road, near Street 10, Partab Nagar, Faisalabad"),
    ("DRAWING", "GROUND FLOOR LAYOUT PLAN"), ("SCALE", "1:75 on A3   |   Units: feet-inches"),
    ("DRG NO.", "BP-GF-01   REV 0"), ("DATE", "07-12-2026"), ("CLIENT", ""), ("DRAWN / CHECKED", "")]))
rh = 1.6
for i, (k_, v_) in enumerate(rows):
    yy = ty0 + i * rh; box(RX, yy, RX + RW, yy + rh); dl((RX + 9, yy), (RX + 9, yy + rh))
    txt(k_, RX + 0.4, yy + rh / 2, 0.42); txt(v_, RX + 9.4, yy + rh / 2, 0.42)
# door schedule
DS = [("D1", "Main gate (double leaf)", "5'-7 1/2\""), ("D2", "Office, front", "3'-0\""), ("D3", "Office, side (from corridor)", "2'-6\""),
      ("D4", "Staff room", "2'-6\""), ("D5", "Washroom", "2'-3\""), ("D6", "Kitchen", "2'-6\""), ("D7", "Room 2", "2'-6\""), ("D8", "Hall 1", "2'-3\"")]
sy = ty0 + len(rows) * rh + 1.5
txt("DOOR SCHEDULE", RX, sy + (len(DS) + 1) * 1.2 + 0.6, 0.55)
for i, (n_, d_, w_) in enumerate([("NO.", "LOCATION", "WIDTH")] + DS):
    yy = sy + (len(DS) - i) * 1.2; box(RX, yy, RX + RW, yy + 1.2)
    dl((RX + 4, yy), (RX + 4, yy + 1.2)); dl((RX + RW - 9, yy), (RX + RW - 9, yy + 1.2))
    txt(n_, RX + 0.4, yy + 0.6, 0.38); txt(d_, RX + 4.4, yy + 0.6, 0.38); txt(w_, RX + RW - 8.6, yy + 0.6, 0.38)
# legend + notes
ly = sy + (len(DS) + 2) * 1.2 + 2.0
txt("LEGEND", RX, ly + 6.2, 0.55)
_lh = msp.add_hatch(color=7, dxfattribs={"layer": "WALL"}); _lh.paths.add_polyline_path([(RX, ly + 4.6), (RX + 3, ly + 4.6), (RX + 3, ly + 5.1), (RX, ly + 5.1)], is_closed=True)
txt("Wall (cut, solid)", RX + 4, ly + 4.85, 0.38)
msp.add_arc((RX + 0.2, ly + 2.6), 1.3, 0, 90, dxfattribs={"layer": "DOOR"}); dl((RX + 0.2, ly + 2.6), (RX + 0.2, ly + 3.9))
txt("Door and swing", RX + 4, ly + 3.2, 0.38)
msp.add_circle((RX + 0.7, ly + 1.2), 0.6, dxfattribs={"layer": "DIM"}); txt("D1", RX + 0.7, ly + 1.2, 0.35, "MC"); txt("Door tag (see schedule)", RX + 4, ly + 1.2, 0.38)
ny_ = ly + 8.5
txt("NOTES", RX, ny_ + 5.6, 0.55)
for i, t_ in enumerate(["1. All sizes are inside clear sizes in feet-inches.",
                        "2. Walls: front 9\" and 4 1/2\"; inner 4\"; outer 3 1/2\".",
                        "3. Kitchen / Room 2 widths and fiber-net wall to be site-checked.",
                        "4. Stair: 8 steps up to 4'-6\" landing over washroom."]):
    txt(t_, RX, ny_ + 4.2 - i * 1.1, 0.38)
# scale bar (0-10 ft) under the plan
sbx, sby = 0, -9.6
for i in range(5):
    _sb = msp.add_hatch(color=7 if i % 2 == 0 else 8, dxfattribs={"layer": "DIM"}); _sb.paths.add_polyline_path([(sbx + 2*i, sby), (sbx + 2*i + 2, sby), (sbx + 2*i + 2, sby + 0.35), (sbx + 2*i, sby + 0.35)], is_closed=True)
box(sbx, sby, sbx + 10, sby + 0.35)
for v in (0, 5, 10): txt(f"{v}'", sbx + v, sby - 0.5, 0.35, "MC")
txt("SCALE 1:75", sbx + 11, sby + 0.15, 0.4)
txt("GROUND FLOOR PLAN", 16, -9.4, 0.8)
# door tags
for n_, (xx, yy) in zip(["D1","D2","D3","D4","D5","D6","D7","D8"],
        [((x[3]+x[4])/2 + 1.9, 3.6), ((x[5]+x[6])/2 + 2.6, 3.6), (x[5] + 3.6, SHOP_D - 1.9), (SX - 1.5, wy2 + 3.4),
         (wx2 + 0.9, wy1 + 5.5), (hx2 + 3.6, k1 + 4.9), (hx2 + 3.6, k1 + 8.1), (hx2 - 1.2, yf + 3.4)]):
    msp.add_circle((xx, yy), 0.5, dxfattribs={"layer": "DIM"}); txt(n_, xx, yy, 0.32, "MC")
door((x[5], 0), (x[5], SHOP_D), OG[1], 2.5, -1, -1)       # office side door (from corridor)
OF = ((x[5] + x[6]) / 2 - 1.5, (x[5] + x[6]) / 2 + 1.5)
door((x[5], 0), (x[6], 0), OF[1] - x[5], 3.0, +1, -1)             # office front door (road)
# MAIN GATE: corridor front (between Shop 1 and Office), double leaf, opens inward
gw = (x[4] - x[3]) / 2
door((x[3], 0), (x[4], 0), 0.0, gw, +1, +1)
door((x[3], 0), (x[4], 0), x[4] - x[3], gw, +1, -1)
label("MAIN GATE", (x[3] + x[4]) / 2 - 0.6, 3.6, 0.3)
doc.saveas("New-Ground-Floor.dxf")
print("front row x:", [round(v, 4) for v in x])
