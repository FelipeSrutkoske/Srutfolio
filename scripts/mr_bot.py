"""Run with Python 3.11 + bpy 4.5.3 to rebuild the web model."""
from math import cos, sin, tau, sqrt
from pathlib import Path
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)


def turn(name, profiles, segments=64):
    """Revolve one or more radial cross sections about the local Z axis."""
    vertices, faces = [], []
    for x, y, profile in profiles:
        start = len(vertices)
        for radius, height in profile:
            for i in range(segments):
                a = tau * i / segments
                vertices.append((x + radius * cos(a), y + radius * sin(a), height))
        for row in range(len(profile) - 1):
            for i in range(segments):
                a = start + segments * row
                b, c = a + i, a + (i + 1) % segments
                faces.append((b, c, c + segments, b + segments))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    if name == "Shell":
        uv = mesh.uv_layers.new()
        for i, loop in enumerate(mesh.loops):
            row, col = divmod(loop.vertex_index, segments)
            if col == 0 and i // 4 % segments == segments - 1:
                col = segments
            uv.data[i].uv = (col / segments, row / 48)
    for face in mesh.polygons:
        face.use_smooth = True
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, mesh))


turn("Shell", [(0, 0, [(.9*sin(i*tau/96), -.9*cos(i*tau/96))
                        for i in range(49)])], 80)
# Fixed shoulder and a recessed graphite actuator. The chin pivots independently.
turn("Socket", [(0, 0, [(.36,.815),(.343,.847),(.31,.889),(.291,.905),
                        (.279,.914),(.255,.914),(.245,.899)])])
turn("Actuator", [(0, 0, [(.264,.87),(.259,.922),(.252,.936),(.252,.966),
                          (.226,.991),(.001,1.008)])])
turn("Chin", [(0, 0, [(.001,1.03),(.205,1.03),(.253,1.039),(.323,1.062),
                      (.39,1.1),(.453,1.151),(.474,1.174),(.474,1.184),
                      (.448,1.184),(.001,1.167)])])
turn("Trim", [(0, 0, [(.235,.866),(.241,.872),(.238,.878),(.228,.88),(.22,.871)])])
holes = []
for row in range(-3, 4):
    count = 7 - abs(row)
    for col in range(count):
        x, y = (col - (count-1)/2)*.052, row*.045
        z = sqrt(.9**2 - x*x - y*y)
        holes.append((x, y, [(.016,z-.003),(.015,z+.004),(.012,z+.005),(.0001,z+.004)]))
turn("Grille", holes, 12)
bpy.ops.export_scene.gltf(
    filepath=str(Path(__file__).resolve().parents[1] / "public/mr-bot.glb"),
    export_format="GLB", export_materials="NONE", export_animations=False,
)
