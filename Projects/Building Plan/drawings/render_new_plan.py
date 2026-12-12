"""Render New-Ground-Floor.dxf to A3 landscape PDF + PNG at true 1:75 (white sheet, black lines)."""
import ezdxf, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from ezdxf.addons.drawing import RenderContext, Frontend
from ezdxf.addons.drawing.matplotlib import MatplotlibBackend
from ezdxf.addons.drawing.config import Configuration, BackgroundPolicy, ColorPolicy
FT = 304.8 / 60 / 25.4            # inches on paper per foot (1:60)
doc = ezdxf.readfile("New-Ground-Floor.dxf")
W, H = 420 / 25.4, 297 / 25.4
fig = plt.figure(figsize=(W, H)); ax = fig.add_axes([0, 0, 1, 1]); ax.set_axis_off()
cfg = Configuration(background_policy=BackgroundPolicy.WHITE, color_policy=ColorPolicy.BLACK)
Frontend(RenderContext(doc), MatplotlibBackend(ax), config=cfg).draw_layout(doc.modelspace(), finalize=False)
ax.set_xlim(-7, -7 + W / FT); ax.set_ylim(-5.5, -5.5 + H / FT); ax.set_aspect("equal")
fig.savefig("New-Ground-Floor.pdf"); fig.savefig("New-Ground-Floor.png", dpi=110)
print("ok")
