"""Offscreen OpenGL renderer. Read one shot list and stream its RGBA frames."""
from pathlib import Path
import json
import sys
import moderngl

ctx = moderngl.create_standalone_context(require=330)
program = ctx.program(
    vertex_shader="""#version 330 core
    void main() {
        gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
    }""",
    fragment_shader=Path(__file__).with_suffix(".frag").read_text(encoding="utf-8-sig"),
)
surface = ctx.simple_framebuffer((820,620),components=4)
surface.use()
vao = ctx.vertex_array(program, [])
for row in json.load(sys.stdin):
    for i, key in enumerate(("camera","shape","detail","gaze","skin")):
        program[key].value = row[i*4:i*4+4]
    vao.render(vertices=3)
    sys.stdout.buffer.write(surface.read(components=4))
