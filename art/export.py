"""Build little-endian, indexed GPU geometry. See art/README.md."""
import sys,os,struct,json,gzip
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
os.environ['DAYTRIP_MESH']='1'
import collection as C
from friends import friends
from mathutils import Vector
import bpy
out=Path('public/shapes')
out.mkdir(exist_ok=True,parents=True)
C.objects.update({k:v for k,v in friends.items() if k in ['bunny','pup','bear']})
def part(o,name):
    p=o
    while p:
        if 'hinge' in p:return 1
        if 'ribbon' in p:return 2
        p=p.parent
    x,y,z=o.matrix_world.translation
    if name=='journal' and z>.397 and o.type!='EMPTY':return 1
    if name=='phone' and z>.29:
        if y<-.99:
            return 10+round((-1.19-y)/.409)*3+1+round(x/.66)
        return 25 if abs(x)<.48 else (22 if x<0 else 23) if y>-.49 else 24 if x<0 else 26
    return 0
def export(name):
    make,span,angles,size=C.objects[name]
    C.setup(name,span,[0,0,0]);make()
    dg=bpy.context.evaluated_depsgraph_get()
    vertices={};indices=[];colors=[]
    for obj in C.S.objects:
        if obj.name.startswith('Flag') or not obj.parent or obj.type not in ['MESH','CURVE','FONT']:continue
        o=obj.evaluated_get(dg)
        m=o.to_mesh()
        if not m.materials:o.to_mesh_clear();continue
        mat=m.materials[0]
        a=mat.node_tree.nodes['Principled BSDF'].inputs
        color=[round(i**(1/2.2)*255) for i in a['Base Color'].default_value[:3]]+[round(a['Metallic'].default_value*255),round(a['Roughness'].default_value*255)]
        flag={'Woven check':1,'Prismatic coating':2,'LCD':3 if name in ['phone','organizer'] else 0,'Rose quartz ABS':4,'Pearlescent blush':4}.get(mat.name,0)
        color.append(flag)
        if color not in colors:colors.append(color)
        idx=colors.index(color)
        joint=part(obj,name)
        wm=obj.matrix_world;nm=wm.to_3x3().inverted_safe().transposed()
        pos=[tuple(round(v*4000) for v in wm@p.co) for p in m.vertices]
        normal=lambda v:tuple(round(127*k) for k in (nm@v).normalized())
        ns=[normal(v.normal) for v in m.vertices]
        m.calc_loop_triangles()
        for tri in m.loop_triangles:
            p=m.polygons[tri.polygon_index]
            flat=normal(p.normal) if not p.use_smooth or len(p.vertices)>5 else None
            for vi in tri.vertices:
                key=(*pos[vi],*(flat or ns[vi]),idx,joint,0)
                if key not in vertices:vertices[key]=len(vertices)
                indices.append(vertices[key])
        o.to_mesh_clear()
    assert len(vertices)<65536,(name,len(vertices))
    header=json.dumps(dict(name=name,span=span,angles=angles,materials=colors,count=len(vertices)),separators=(',',':')).encode()
    header+=b' '*((-len(header)-4)%4)
    raw=struct.pack('<I',len(header))+header+b''.join(struct.pack('<3h3b3B',*v) for v in vertices)+struct.pack('<%dH'%len(indices),*indices)
    z=gzip.compress(raw,9,mtime=0)
    (out/(name+'.mesh')).write_bytes(z)
    print(name,len(vertices),len(indices)//3,len(z),flush=True)
for n in (sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []) or C.objects:
    if n!='spark':export(n)
