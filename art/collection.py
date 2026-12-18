"""Daytrip product models. Run from repository root in Blender 4.3, see art/README.md."""
import bpy, math, os, sys, random
live=bool(os.environ.get('DAYTRIP_MESH'))
from math import sin, cos, pi
from mathutils import Vector
from pathlib import Path
root=Path(os.environ.get("DAYTRIP_OUTPUT","renders"))
root.mkdir(parents=True,exist_ok=True)
S=bpy.context.scene
S.render.engine='CYCLES'
S.cycles.samples=int(os.getenv('SAMPLES','36'))
S.cycles.max_bounces=7
S.cycles.use_adaptive_sampling=True
S.cycles.adaptive_threshold=.028
S.cycles.use_denoising=False
S.render.image_settings.file_format='PNG'
S.render.image_settings.color_mode='RGBA'
S.render.film_transparent=True
S.render.resolution_percentage=100
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
S.view_settings.exposure=-.15
S.world.use_nodes=True
back=S.world.node_tree.nodes.get('Background')
back.inputs[0].default_value=(.67,.71,.8,1)
back.inputs[1].default_value=.6
def linear(code):
    return tuple((v/255)**2.2 for v in bytes.fromhex(code))+(1,)
def mat(name,color,metal=0,rough=.34,coat=.1,trans=0,bumps=0,emit=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    n=m.node_tree.nodes
    p=n['Principled BSDF']
    for k,v in [('Base Color',linear(color)),('Roughness',rough),('Metallic',metal),('Coat Weight',coat),('Coat Roughness',.16),('Transmission Weight',trans),('IOR',1.46),('Emission Color',linear(color)),('Emission Strength',emit)]:
        p.inputs[k].default_value=v
    if bumps:
        bump=n.new('ShaderNodeBump')
        t=n.new('ShaderNodeTexNoise')
        t.inputs['Scale'].default_value=bumps
        t.inputs['Detail'].default_value=3
        bump.inputs['Strength'].default_value=.18
        bump.inputs['Distance'].default_value=.012
        m.node_tree.links.new(t.outputs[0],bump.inputs['Height'])
        m.node_tree.links.new(bump.outputs[0],p.inputs['Normal'])
    return m
chrome=mat('Nickel mirror','e8e7f0',1,.119,.5)
alloy=mat('Pearl alloy','dadbea',.79,.24,.2,bumps=184)
satin=mat('Anodised aluminium','b3b4c1',.88,.3)
seam=mat('Shadow gap','645f65',.31,.45)
ivory=mat('Ivory ABS','fffbf0',.06,.24,.28,bumps=240)
pink=mat('Rose quartz ABS','f4c2cd',.2,.24,.41,bumps=180)
candy=mat('Pearlescent blush','e29baf',.23,.2,.57)
ice=mat('Soft glacier','b4c9e6',.35,.25,.3)
porcelain=mat('White glaze','f8f4ef',.07,.16,.5)
gel=mat('Translucent pink resin','f59fc6',.08,.128,.62,.37)
frost=mat('Frosted glass','cde4ff',.08,.18,.6,.35)
black=mat('Rubber','292933',.07,.46,bumps=185)
ink=mat('Indigo ink','323652',.1,.38)
plum=mat('Dark rose','78394c',.11,.4)
lcd=mat('LCD','eeece0',0,.29,.18,emit=.09)
oled=mat('Smoked acrylic','191b2a',.45,.14,.4)
paper=mat('Paper','f5eee0',0,.74,0,bumps=134)
lav=mat('Violet','b6acd7',.15,.32)
cream=mat('Vanilla','fad893',.03,.31)
red=mat('Raspberry','ab4667',.21,.2,.55)
mint=mat('Seafoam','a8cec2',.14,.28)
navy=mat('Midnight','364463',.22,.29)
def link(name=None,data=None,parent=None):
    obj=bpy.data.objects.new(name or 'Part',data)
    S.collection.objects.link(obj)
    obj.parent=parent
    return obj
def group(x=0,y=0,z=0,rx=0,ry=0,rz=0,parent=None):
    g=link('Assembly',parent=parent or model)
    g.location=(x,y,z)
    g.rotation_euler=(rx,ry,rz)
    return g
def surf(name,verts,faces,m,x,y,z,g=None,smooth=True):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    ob=link(name,mesh,g or model)
    ob.location=(x,y,z)
    ob.data.materials.append(m)
    if smooth:
        for f in mesh.polygons:f.use_smooth=True
    return ob
def skin(name,x,y,z,rings,m,g=None,loop=False):
    if live:
        n=len(rings[0]);k=len(rings)
        if name=='Form':rings=[rings[i] for i in [0,4,7,8,11,15]]
        if name=='Soft star':rings=rings[::3]+[rings[-1]]
        if k==25:rings=rings[::2]
        if name=='Form':ix=[j*12+i for j in range(4) for i in [0,5,11]]
        elif name=='Soft star':ix=[j*9+i for j in range(n//9) for i in [0,4,8]]
        elif name=='Oval shell':ix=range(0,n,3)
        elif name=='Moon':ix=range(0,n,3)
        else:ix=range(0,n,4 if n>=80 else 3 if n>=36 else 2 if n>=20 else 1)
        rings=[[r[i] for i in ix] for r in rings]
        if loop and k==20:rings=rings[::3]
    n=len(rings[0]);k=len(rings)
    verts=sum(rings,[])
    faces=[]
    for j in range(k if loop else k-1):
        a=j*n;b=(j+1)%k*n
        for i in range(n):
            ip=(i+1)%n
            faces.append((a+i,a+ip,b+ip,b+i))
    if not loop:
        faces+=[tuple(reversed(range(n))),tuple(range((k-1)*n,k*n))]
    return surf(name,verts,faces,m,x,y,z,g)
def edge(w,h,r,z):
    r=min(r,w*.499,h*.499)
    a=[]
    for j,(vx,vy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for i in range(12):
            t=(j+i/11)*pi/2
            a.append((vx*(w*.5-r)+r*cos(t),vy*(h*.5-r)+r*sin(t),z))
    return a
def box(x,y,z,w,h,d,r,m,g=None,b=None):
    b=min(.48*d,.9*r) if b is None else min(b,.495*d,.98*r)
    rings=[]
    for s in [-1,1]:
        for i in range(8):
            a=(i if s==1 else 7-i)*pi/14
            e=b*(1-cos(a))
            rings.append(edge(w-2*e,h-2*e,r-e,s*(d*.5-b+b*sin(a))))
    return skin('Form',x,y,z,rings,m,g)
def lathe(x,y,z,profile,m,g=None,n=96,loop=False):
    return skin('Turned part',x,y,z,[[(r*cos(2*pi*i/n),r*sin(2*pi*i/n),v) for i in range(n)] for r,v in profile],m,g,loop)
def ring(x,y,z,r,t,m,g=None,n=72):
    return lathe(x,y,z,[(r+t*cos(i*pi/10),t*sin(i*pi/10)) for i in range(20)],m,g,n,True)
def disc(x,y,z,r,d,m,g=None,b=.015,n=56):
    b=min(d*.49,b,r*.66)
    prof=[(r-b,-d/2),(r-b*.28,-d/2+b*.25),(r,-d/2+b),(r,d/2-b),(r-b*.28,d/2-b*.25),(r-b,d/2)]
    return lathe(x,y,z,prof,m,g,n)
def oval(x,y,z,w,h,d,m,g=None,n=48):
    ob=lathe(x,y,z,[(max(.0001,cos(i*pi/24)),sin(i*pi/24)) for i in range(-12,13)],m,g,n)
    ob.scale=(w,h,d)
    return ob
def cord(points,r,m,g=None,cycle=False):
    data=bpy.data.curves.new('Wire','CURVE')
    data.dimensions='3D'
    data.bevel_depth=r
    data.bevel_resolution=1 if live else 4
    data.use_fill_caps=True
    spl=data.splines.new('POLY')
    spl.points.add(len(points)-1)
    for p,v in zip(spl.points,points):p.co=(*v,1)
    spl.use_cyclic_u=cycle
    ob=link('Wire',data,g or model)
    data.materials.append(m)
    return ob
def txt(x,y,z,label,size,m,g=None,family='regular',rot=0,space=1):
    data=bpy.data.curves.new('Mark','FONT')
    data.body=label;data.align_x='CENTER';data.align_y='CENTER'
    data.space_character=space
    data.size=size
    data.extrude=0 if live else .0015
    data.resolution_u=2 if live else 10
    if family in fonts:data.font=fonts[family]
    ob=link('Printed legend',data,g or model)
    ob.location=(x,y,z)
    ob.rotation_euler[2]=rot
    data.materials.append(m)
    return ob
fonts={}
for key,file in [('bold','DejaVuSans-Bold'),('mono','DejaVuSansMono'),('regular','DejaVuSans'),('italic','DejaVuSerif-Italic')]:
    f=Path('/usr/share/fonts/truetype/dejavu/'+file+'.ttf')
    if f.exists():fonts[key]=bpy.data.fonts.load(str(f))
def star(x,y,z,r,m,g=None,n=5,rot=0,puff=1):
    # A rounded, inflated radial shape instead of a bevelled flat vector.
    pts=[]
    for i in range(n*2):
        a=rot+pi/2+i*pi/n
        size=r*(1 if i%2==0 else (.55 if n==5 else .29))
        pts.append((size*cos(a),size*sin(a)))
    vs=[]
    for i,(px,py) in enumerate(pts):
        a=pts[i-1];b=pts[(i+1)%len(pts)]
        t0=.22 if n==5 else .064
        for j in range(9):
            t=j/8
            vs.append(tuple(p+t0*((1-t)**2*(u-p)+t*t*(v-p)) for p,u,v in zip([px,py],a,b)))
    rings=[]
    for i in range(-14,15):
        a=pi*i/28;c=max(.001,cos(a))
        rings.append([(u*c,v*c,r*.265*puff*sin(a)) for u,v in vs])
    return skin('Soft star',x,y,z,rings,m,g)
def spot(x,y,z,power,w,h,c=(1,1,1)):
    data=bpy.data.lights.new('Softbox','AREA')
    data.shape='RECTANGLE';data.size=w;data.size_y=h;data.energy=power;data.color=c
    ob=link('Light',data);ob.location=(x,y,z)
    ob.rotation_euler=(-ob.location).to_track_quat('-Z','Y').to_euler()
def setup(name,span,rot):
    global model
    for o in list(S.objects):bpy.data.objects.remove(o,do_unlink=True)
    model=link(name)
    model.rotation_euler=tuple(math.radians(t) for t in rot)
    cam=bpy.data.cameras.new('Catalogue')
    cam.type='ORTHO';cam.ortho_scale=span
    ob=S.camera=link('Camera',cam)
    ob.location=(0,0,13)
    spot(-4.6,5.5,7.5,680,4.4,6.2,(1,.955,.922))
    spot(6,2,4,294,1.1,5.2,(.87,.9,1))
    spot(1,-6,2,130,6,.85,(1,.83,.84))
    spot(-5,-.5,-1,215,1.3,5,(.81,.89,1))
    spot(2,5,-3,410,4,4,(1,.94,.88))
    # Reflected black cards define the contour of the nickel rims.
    for i in (-1,1):
        for k in (-1,1):
            matblack=bpy.data.materials.get('Flag') or mat('Flag','070710',0,.9,0)
            o=surf('Flag',[(-1,-6,0),(1,-6,0),(1,6,0),(-1,6,0)],[(0,1,2,3)],matblack,i*9,k*2,1)
            o.rotation_euler=(0,1.5,.4*k);o.visible_shadow=False
def egg():
    def layer(profile,m):
        rings=[]
        for R,z in profile:
            pts=[]
            for i in range(160):
                a=pi*2*i/160
                y=sin(a)
                pts.append((R*2.31*cos(a)*(1-.15*y),R*2.79*y-.19,z))
            rings.append(pts)
        skin('Oval shell',0,0,0,rings,m)
    layer([(.55,-.62),(.78,-.55),(.9,-.46),(.96,-.31),(.99,-.17),(.998,-.07),(.994,-.04)],pink)
    layer([(.98,-.05),(.994,-.035),(.994,.04),(.98,.06)],chrome)
    layer([(.992,.033),(.999,.069),(1,.16),(.993,.26),(.976,.34),(.95,.424),(.912,.493),(.87,.536),(.81,.567),(.74,.581),(.65,.589),(.6,.59)],pink)
    ring(0,2.675,0,.32,.074,chrome)
    ring(.013,2.616,.018,.201,.033,pink)
    # Sculpted layered display and raised glass.
    box(0,.094,.57,3.82,3.08,.25,.47,candy)
    box(0,.094,.671,3.66,2.92,.19,.39,chrome)
    box(0,.094,.726,3.56,2.82,.16,.351,alloy)
    box(0,.094,.797,3.35,2.61,.08,.272,seam)
    box(0,.094,.829,3.26,2.52,.067,.231,lcd)
    txt(0,2.004,.593,'daytrip.',.39,plum,family='bold',space=.96)
    txt(0,1.776,.601,'P E R S O N A L    O R G A N I Z E R',.097,plum,family='mono')
    for i,x in enumerate([-1.03,0,1.03]):
        y=(-1.863 if i==1 else -1.755)
        z=.582 if i==1 else .552
        ring(x,y,z,.321,.038,plum)
        disc(x,y,z,.311,.07,candy)
        oval(x,y,z+.055,.302,.302,.151,porcelain if i==1 else candy)
        txt(x,y-.481,.61,['PLAN','RECORD','FOCUS'][i],.132,plum,family='bold',space=1.04)
    for i in range(5):
        box((i-2)*.099,-2.483,.547,.043,.174,.015,.019,seam)
    for i in [-1,1]:
        disc(i*2.09,-.178,.5,.066,.046,chrome)
        disc(i*2.09,-.178,.524,.046,.016,plum)
    star(-1.06,1.86,.545,.164,chrome,n=4)
    star(1.06,1.86,.545,.164,chrome,n=4)
    for i in [-1,1]:
        box(i*2.327,-.532,0,.108,.447,.26,.045,chrome)
objects={'organizer':(egg,6.62,(0,0,0),1050)}
def render():
    names=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    for name in names or objects:
        fn,span,rot,size=objects[name]
        setup(name,span,rot);fn()
        S.render.resolution_x=S.render.resolution_y=round(float(os.getenv('SCALE','1'))*size)
        S.render.filepath=str((root/(name+'.png')).resolve())
        if os.getenv('SAVE_SOURCE') or os.getenv('SOURCE_ONLY'):
            for area in bpy.context.screen.areas:
                if area.type=='VIEW_3D':
                    area.spaces.active.region_3d.view_perspective='CAMERA'
                    area.spaces.active.overlay.show_overlays=False
                    area.spaces.active.shading.color_type='MATERIAL'
            for font in fonts.values():
                if not font.packed_file:font.pack()
            S.render.filepath='//'+name+'.png'
            bpy.ops.wm.save_as_mainfile(filepath=str((root/(name+'.blend')).resolve()),compress=True)
            S.render.filepath=str((root/(name+'.png')).resolve())
        if not os.getenv('SOURCE_ONLY'):bpy.ops.render.render(write_still=True)
        print('DONE',name,flush=True)

def phone():
    body=group(0,-1.34,0,0 if live else .07)
    for w,h,d,z,m in [(2.53,2.98,.44,-.1,alloy),(2.55,2.96,.095,.075,chrome),(2.47,2.92,.23,.17,pink),(2.25,2.73,.064,.28,candy)]:
        box(0,-.04,z,w,h,d,.4,m,body)
    for i in range(4):
        for j in range(3):
            x=(j-1)*.66;y=.15-i*.409
            box(x,y,.32,.633,.38,.121,.122,chrome,body)
            box(x,y,.373,.593,.343,.089,.107,porcelain,body)
            k=i*3+j
            txt(x-.124,y,.425,'123456789*0#'[k],.209,plum,body,'bold')
            txt(x+.106,y,.425,['','abc','def','ghi','jkl','mno','pqrs','tuv','wxyz','  ','+',''][k],.105,plum,body,'bold')
    disc(0,.85,.34,.387,.119,chrome,body)
    ring(0,.85,.431,.29,.061,ivory,body)
    disc(0,.85,.4,.219,.15,gel,body,.046)
    for i in [-1,1]:
        for j in [-1,1]:
            box(i*.762,.85+j*.186,.352,.55,.32,.134,.151,ivory if j==1 else candy,body)
            txt(i*.762,.85+j*.186,.427,('+' if j==1 else ('call' if i==-1 else 'end')),.147,plum,body,'bold')
    lid=group(0,1.494,0,0 if live else -.33)
    lid['hinge']=True
    for w,h,d,z,m in [(2.48,2.98,.36,-.1,alloy),(2.49,2.98,.084,.018,chrome),(2.39,2.9,.22,.118,pink),(2.11,2.285,.043,.229,chrome),(1.97,2.133,.057,.253,oled),(1.8,1.94,.02,.29,ice)]:box(0,0,z,w,h,d,.304,m,lid)
    box(0,1.269,.23,.6,.08,.017,.039,seam,lid)
    txt(0,-1.251,.229,'daytrip',.162,plum,lid,'bold')
    disc(0,.047,.321,.58,.065,cream,lid,.031)
    for i in [-1,1]:oval(i*.186,.182,.359,.05,.091,.014,ink,lid)
    cord([(.303*cos(t),.018+.29*sin(t),.36) for t in [3.51+i*2.4/30 for i in range(31)]],.023,ink,lid)
    txt(0,-.746,.312,'H E L L O',.129,ink,lid,'mono')
    for s in [-1,1]:
        star(s*.598,.654,.324,.17,ivory,lid,n=4)
        pin=group(s*.88,.051,.073,0,pi/2)
        disc(0,0,0,.225,.62,chrome,pin)
        disc(0,0,0,.242,.44,pink,pin)
    disc(0,0,0,.199,1.51,ivory,group(0,.051,.073,0,pi/2))
    ring(-1.13,1.342,-.124,.178,.038,chrome,lid)
    if live:
        box(0,0,.409,1.838,1.981,.022,.15,lcd,lid)
        box(0,0,-.265,2.32,2.827,.102,.359,pink,lid)
        box(0,-.35,-.322,1.54,1.27,.056,.25,chrome,lid)
        box(0,-.35,-.357,1.411,1.137,.05,.21,navy,lid)
        star(0,-.35,-.4,.668,gel,lid,rot=pi,puff=.43)
        disc(-.684,.895,-.348,.221,.077,alloy,lid)
        disc(-.684,.895,-.39,.17,.089,oled,lid)
        disc(-.71,.91,-.45,.056,.021,ice,lid)
def book():
    fabric=mat('Woven check','8ea6c6',0,.65,0,bumps=338)
    nodes=fabric.node_tree.nodes;wire=fabric.node_tree.links
    uv=nodes.new('ShaderNodeTexCoord')
    sep=nodes.new('ShaderNodeSeparateXYZ');wire.new(uv.outputs['Object'],sep.inputs[0])
    def mathnode(op,a,b):
        n=nodes.new('ShaderNodeMath');n.operation=op
        for k,v in enumerate((a,b)):
            if isinstance(v,(int,float)):n.inputs[k].default_value=v
            else:wire.new(v,n.inputs[k])
        return n.outputs[0]
    def check(coord):return mathnode('GREATER_THAN',mathnode('PINGPONG',mathnode('MULTIPLY',coord,4.45),1),.5)
    mix=nodes.new('ShaderNodeMixRGB')
    mix.inputs[1].default_value=linear('f5f5ee');mix.inputs[2].default_value=linear('788fc0')
    wire.new(mathnode('MULTIPLY',mathnode('ADD',check(sep.outputs[0]),check(sep.outputs[1])),.5),mix.inputs[0])
    wire.new(mix.outputs[0],nodes['Principled BSDF'].inputs['Base Color'])
    cover=group()
    cover['hinge']=True
    cover.name='Front cover'
    for v in [-.405,.405]:
        box(0,0,v,3.69,4.83,.139,.223,fabric,cover if v>0 else None)
    box(-.085,0,0,3.379,4.61,.746,.133,paper)
    for z in range(0,30,4 if live else 1):box(-.085,0,-.349+z*.024,3.389,4.626,.009,.139,ivory)
    box(-1.712,0,0,.35,4.809,.92,.156,fabric)
    box(-.12,.34,.48,2.137,1.317,.035,.103,paper,cover)
    cord(edge(1.98,1.19,.069,.508),.009,navy,group(-.12,.34,0,parent=cover),True)
    txt(-.12,.411,.511,'Journal',.535,navy,cover,family='italic')
    txt(-.12,.047,.512,'V O L .   0 1',.122,navy,cover,family='mono')
    star(-.12,.803,.521,.115,chrome,cover,n=4)
    if not live:box(1.367,0,.005,.188,4.85,.983,.038,navy,b=.025)
    if not live:
        for j in range(22):disc(1.37,j*.2-2.1,.506,.012,.008,alloy,n=14)
    box(.9,-2.366,-.125,.18,.686,.028,.019,ice)
    ring(.914,-2.737,-.1,.094,.022,chrome)
    star(.92,-3.02,-.102,.327,chrome,rot=.18)
    pen=group(2.022,-.092,.378,-pi/2,0,.033)
    disc(0,0,0,.132,3.68,alloy,pen)
    for i in [-1,1]:disc(0,0,1.739*i,.136,.064,chrome,pen)
    lathe(0,0,0,[(.02,-2.236),(.132,-1.83)],chrome,pen)
    disc(0,0,1.902,.099,.218,candy,pen)
    box(0,-.156,1.238,.1,.046,1.115,.029,chrome,pen)
def band(g,r,w,h,start,end,m,z=0):
    a=[]
    for i in range(65):
        t=start+(end-start)*i/64
        a.append((r*cos(t),r*sin(t),z))
    ob=cord(a,h,m,g)
    ob.scale.z=w/h
def headphones():
    leather=mat('Padded leather','e9e4dc',.029,.47,.08,bumps=211)
    dark=mat('Fine mesh','696677',.18,.59,0,bumps=104)
    head=group(0,-.29,0)
    for r,w,h,a,m in [(2.32,.201,.099,.007,chrome),(2.32,.444,.135,.278,ivory),(2.19,.46,.164,.524,leather),(2.431,.443,.072,.344,alloy)]:
        band(head,r,w,h,a,pi-a,m)
    for i in [-1,1]:
        joint=group(i*2.308,-.24,0,0,0,-i*.18,parent=head)
        box(0,.05,0,.243,1.069,.359,.075,chrome,joint)
        box(0,.08,0,.31,.36,.49,.135,alloy,joint)
        pad=group(i*1.798,-1.008,0,0,i*pi/2,-i*.223,parent=head)
        pad.scale.y=1.11
        # Turn the ear cups outward to reveal both cushion and metal shell.
        for a,r,b,d,m in [(-.458,1.066,.162,.401,leather),(-.14,1.104,.131,.272,ivory),(.01,1.087,.027,.051,chrome),(.191,1.086,.139,.34,alloy)]:
            disc(0,0,a,r,d,m,pad,b,n=96)
        disc(0,0,-.646,.683,.065,dark,pad)
        ring(0,0,-.6,.852,.209,leather,pad)
        ring(0,0,.359,.903,.039,chrome,pad)
        oval(0,0,.32,.91,.91,.197,alloy,pad)
        ring(0,0,.5,.409,.013,satin,pad)
        star(0,0,.525,.259,chrome,pad,n=4,puff=.31)
        for j in range(23):
            a=(j-11)*.054+pi*1.5
            disc(.996*cos(a),.996*sin(a),.347,.018,.017,seam,pad,n=12)
        pin=group(i*2.336,-.515,.066,0,i*pi/2,parent=head)
        disc(0,0,0,.281,.203,chrome,pin)
        disc(0,0,.1,.181,.139,ivory,pin)
def cd():
    holo=mat('Prismatic coating','f9f2ef',.48,.205,.3)
    # Diffraction bands use the angle around the spindle, not an image map.
    ns=holo.node_tree.nodes;links=holo.node_tree.links
    uv=ns.new('ShaderNodeTexCoord');sep=ns.new('ShaderNodeSeparateXYZ')
    links.new(uv.outputs['Object'],sep.inputs[0])
    ar=ns.new('ShaderNodeMath');ar.operation='ARCTAN2'
    for j in [0,1]:links.new(sep.outputs[j],ar.inputs[j])
    remap=ns.new('ShaderNodeMapRange')
    links.new(ar.outputs[0],remap.inputs[0]);remap.inputs[1].default_value=-pi;remap.inputs[2].default_value=pi
    ramp=ns.new('ShaderNodeValToRGB')
    colors=['c2c6ee','fff7df','ffc6d9','dad9ff','d4fafa','fafafa','b7bed4','fffadd','ffbedd','c3f5fa','fafeff','cdc5fa','ececf7','ffffff','f8cdda','bdecf6','e5fdeb','fafafa','b2bad3','fff8e7','ffe3ee','c2c6ee']
    ramp.color_ramp.elements.remove(ramp.color_ramp.elements[1])
    for i,c in enumerate(colors):
        el=ramp.color_ramp.elements[0] if i==0 else ramp.color_ramp.elements.new(i/(len(colors)-1))
        el.color=linear(c)
    links.new(remap.outputs[0],ramp.inputs[0])
    links.new(ramp.outputs[0],ns['Principled BSDF'].inputs['Base Color'])
    lathe(0,0,0,[(.394,-.045),(2.91,-.045),(2.938,-.021),(2.938,.021),(2.91,.045),(.394,.045)],frost,n=144,loop=True)
    lathe(0,0,0,[(.839,.043),(2.858,.043),(2.858,.052),(.839,.052)],holo,n=144,loop=True)
    for r,t,m in [(.404,.015,chrome),(.707,.026,ivory),(.75,.013,satin),(.856,.019,satin),(2.835,.013,alloy),(2.909,.018,chrome)]:
        ring(0,0,.061,r,t,m,n=144)
    for a in range(8):
        ring(0,0,.055,2.652+a*.019,.0026,ivory,n=120)
    txt(-.49,-1.723,.084,'mixtape',.65,ink,family='italic',rot=-.134)
    txt(.14,-2.195,.084,'V O L .    0 1',.177,ink,family='mono')
    for x,y,r,m,a in [(-1.69,1.18,.639,lav,.35),(-1.51,.33,.262,red,-.23),(1.53,-.637,.664,ice,-.2),(1.151,1.719,.473,candy,-.13),(-1.905,-.995,.417,mint,.22)]:
        star(x,y,.078,r,ivory,rot=a,puff=.059)
        star(x,y,.096,r*.81,m,rot=a,puff=.044)
    for i in range(6):
        t=i*pi/3
        oval(.287*cos(t)-.144,1.84+.287*sin(t),.097,.184,.184,.02,pink)
    disc(-.144,1.84,.124,.155,.019,cream)
    disc(2,.583,.11,.433,.053,cream,b=.024)
    for i in [-1,1]:oval(2+i*.126,.67,.149,.034,.058,.01,ink)
    cord([(2+.223*cos(t),.555+.198*sin(t),.146) for t in [3.51+i*2.4/30 for i in range(31)]],.016,ink)
objects.update({'phone':(phone,6.98,(10,-19,15),650),'journal':(book,6.98,(16,-22,-14),650),
                'headphones':(headphones,6.65,(-12,-36,-17),690),'disc':(cd,6.38,(18,-12,13),660)})
def camera():
    box(0,0,0,5,3.08,1.02,.446,alloy,b=.238)
    box(0,0,.18,5.012,3.026,.086,.41,chrome)
    box(-1.875,0,.464,1.238,2.936,.435,.359,ivory)
    box(-1.874,.614,.704,.957,.364,.041,.1,chrome)
    box(-1.88,.614,.736,.806,.281,.038,.076,ivory)
    txt(-1.831,-.811,.697,'daytrip',.263,ink,family='bold')
    txt(-1.831,-1.052,.697,'digital',.139,ink,family='mono')
    for r,d,z,m in [(1.284,.23,.61,chrome),(1.203,.32,.756,satin),(1.156,.38,.87,alloy),(1.012,.19,1,black),(.94,.18,1.077,chrome),(.87,.16,1.135,ink),(.775,.146,1.162,black),(.64,.18,1.197,oled),(.55,.15,1.214,black)]:
        disc(.574,-.131,z,r,d,m,n=96)
    for i in range(8):ring(.574,-.131,1.145,.937+.01*i,.003,alloy)
    for i in range(5):ring(.574,-.131,1.312,.526-.019*i,.011,ink)
    oval(.574,-.131,1.292,.465,.465,.135,oled)
    oval(.435,-.049,1.422,.087,.038,.011,ice)
    box(1.801,1.136,.498,.82,.386,.12,.08,chrome)
    box(1.801,1.136,.565,.71,.267,.096,.06,ivory)
    for i in range(9):box(1.54+i*.067,1.136,.613,.014,.25,.017,.006,alloy)
    top=group(-1.572,1.52,.08,-pi/2)
    disc(0,0,0,.336,.212,chrome,top)
    disc(0,0,.113,.273,.11,pink,top)
    star(-.826,.897,.541,.211,candy,n=4)
def calendar():
    box(0,0,-.31,4.45,4.61,.621,.272,navy)
    box(0,-.1,.04,4.34,4.33,.362,.24,paper)
    box(0,-.11,.23,4.34,4.31,.022,.24,ivory)
    box(0,1.54,.26,4.31,1.188,.039,.14,ice)
    for i in range(9):
        x=(i-4)*.419
        disc(x,1.82,.293,.081,.012,navy)
        j=group(x,2.178,.219,0,pi/2)
        ring(0,0,0,.374,.051,chrome,j)
    txt(0,1.332,.308,'My week',.452,ink,family='italic')
    for i in range(7):
        txt((i-3)*.54,.585,.256,'MTWTFSS'[i],.243,navy,family='bold')
        for j in range(4):
            x=(i-3)*.54;y=.006-j*.564
            box(x,y,.257,.485,.468,.022,.085,lcd)
            if (i+j*7) in (0,11,23,25):
                star(x,y,.326,.23,[pink,lav,ice,red][j],rot=-.214,puff=.6)
            else:txt(x,y,.278,str(1+i+j*7),.244,navy,family='mono')
def letter():
    box(0,0,0,5.179,3.407,.119,.12,ice)
    box(0,0,.053,5.123,3.34,.046,.086,paper)
    for a,b,m in [(1,.128,ice),(-1,.189,ivory)]:
        o=surf('Fold',[(-2.483,-a*1.616,b),(2.483,-a*1.616,b),(0,a*.44,b)],[(0,1,2)],m,0,0,0,None,False)
        so=o.modifiers.new('Stock','SOLIDIFY');so.thickness=.036
    for i in range(16):
        for j in [-1,1]:
            box((i-7.5)*.305,j*1.535,.216,.126,.138,.012,.008,navy if i%2 else candy).rotation_euler.z=-.409
    disc(0,-.279,.261,.566,.13,candy,b=.061)
    ring(0,-.279,.32,.48,.037,red)
    star(0,-.269,.368,.414,chrome,n=4)
    txt(-1.789,-1.127,.18,'air mail',.21,navy,family='italic')
def console():
    box(0,0,0,3.78,5.56,.842,.501,ivory,b=.21)
    box(0,0,0,3.801,5.58,.049,.51,alloy)
    box(0,.985,.419,3.314,2.967,.122,.322,satin)
    box(0,.985,.483,2.747,2.35,.073,.16,black)
    grey=mat('Grey LCD','b7c5a8',.18,.338)
    box(0,.985,.526,2.615,2.207,.034,.085,grey)
    pattern=['100010001','010100010','001000100','011111110','111010111','111111111','110000011','011001110']
    for j,r in enumerate(pattern):
        for i,c in enumerate(r):
            if c=='1':box(.12*(i-4),1.251+.12*(3.5-j),.548,.121,.121,.012,.004,navy)
    txt(0,.477,.55,'P L A Y',.249,navy,family='mono')
    txt(-.913,-.771,.439,'daytrip',.29,navy,family='bold')
    for k in [0,pi/2]:
        box(-1,-1.49,.485,1.189,.399,.246,.043,black).rotation_euler.z=k
    disc(-1,-1.49,.612,.162,.046,seam)
    for i in [0,1]:
        disc(.653+i*.688,-1.651+i*.382,.43,.365,.048,satin)
        disc(.653+i*.688,-1.651+i*.382,.552,.291,.22,red,b=.05)
        txt(.653+i*.688,-1.651+i*.382,.666,'BA'[i],.279,pink,family='bold')
        box(-.43+.597*i,-2.206,.486,.49,.131,.118,.065,seam).rotation_euler.z=.326
    for j in range(5):box(.779+.159*j,-2.257,.425,.07,.504,.039,.034,seam).rotation_euler.z=.326
def stereo():
    box(0,0,0,5.49,2.86,2.248,1.26,alloy,b=.726)
    box(0,0,.306,5.486,2.845,.17,1.243,chrome,b=.064)
    box(0,-.154,1,2.04,2.147,.516,.319,pink)
    for i in [-1,1]:
        x=i*1.81
        for r,z,m in [(1,.86,chrome),(.916,.956,ivory),(.862,1.035,satin),(.806,1.11,black),(.413,1.236,satin),(.308,1.276,alloy)]:
            disc(x,0,z,r,.25,m,b=.073)
        for r in [.49,.55,.604,.667,.721]:
            ring(x,0,1.233,r,.021,seam)
        box(i*1.956,1.438,0,.479,.267,1.11,.107,chrome)
    handle=[(i*1.953/20,2.718-.082*(i/20)**2,.067) for i in range(-20,21)]
    for i in [-1,1]:
        cord([(i*1.959,1.518,.067),(i*1.957,2.687,.067)],.145,ivory)
        oval(i*1.957,2.68,.067,.166,.171,.156,ivory)
    cord(handle,.16,ivory)
    box(0,.272,1.311,1.737,.658,.105,.142,oled)
    txt(0,.268,1.394,'FM  92.0',.318,ice,family='mono')
    box(0,-.702,1.28,1.852,.69,.11,.09,candy)
    for i in range(6):box((i-2.5)*.264,-.737,1.386,.251,.365,.191,.027,chrome)
    disc(0,-.121,0,.957,.18,ivory,group(0,1.39,0,-pi/2))
def charm():
    star(.04,-.39,0,2.396,gel,rot=.036)
    star(.024,-.406,.286,1.41,pink,rot=.036,puff=.75)
    ring(0,1.561,0,.191,.064,chrome)
    ring(0,2.036,0,.486,.072,chrome)
    ring(.036,2.042,.08,.491,.053,chrome)
    for i in range(10):
        a=2.319+i*.207
        oval(.711*cos(a),1.901+.711*sin(a),.044,.097,.097,.097,chrome)
def shine():
    star(0,0,0,2.535,chrome,n=4,rot=.07,puff=.681)
def crayons():
    for i,m in enumerate([candy,cream,mint,ice,lav]):
        p=group((i-2)*.931,-.026*(i-2)**2,0,-pi/2,0,(2-i)*.08)
        lathe(0,0,0,[(.345,-1.971),(.345,1.284)],m,p,n=8)
        lathe(0,0,0,[(.345,1.284),(.081,2.111)],paper,p,n=8)
        lathe(0,0,0,[(.081,2.111),(.033,2.268)],m,p)
        disc(0,0,-1.975,.347,.416,alloy,p)
        disc(0,0,-2.22,.336,.266,pink,p,b=.095)
        for j in range(4):ring(0,0,-2.12+j*.092,.342,.019,chrome,p)
objects.update({'camera':(camera,6.46,(-19,-19,11),574),'calendar':(calendar,6.28,(4,-14,9),568),
                'letter':(letter,6.44,(-12,16,-10),514),'game':(console,6.989,(8,18,-14),602),
                'stereo':(stereo,6.91,(-22,11,6),608),'charm':(charm,5.73,(-10,-21,-12),474),
                'spark':(shine,5.38,(-8,-10,-5),320),
                'pencils':(crayons,6.96,(5,0,-15),486)})
def moon():
    # Sweep tapering oval sections along the outside of a crescent.
    rings=[]
    for i in range(125):
        t=i/124;a=1.117+(2*pi-2.234)*t
        d=.013+.894*(sin(pi*t)**1.03)
        R=2.399-d
        rings.append([(.407+cos(a)*(R+d*cos(j*pi/24)),sin(a)*(R+d*cos(j*pi/24)),.76*d*sin(j*pi/24)) for j in range(48)])
    o=skin('Moon',0,0,0,rings,alloy)
    o.data.flip_normals()
    star(1.285,.396,.25,1.114,cream,n=4)
    star(.685,-.962,.329,.455,chrome,n=4)
def laptop():
    unit=group(0,-1.756,0,-1.05)
    box(0,0,0,5.414,3.381,.349,.239,alloy,unit)
    box(0,0,.161,5.404,3.374,.11,.219,ivory,unit)
    box(0,-1.012,.221,1.71,.852,.035,.13,satin,unit)
    box(0,-1.012,.24,1.677,.82,.025,.12,alloy,unit)
    box(0,.563,.234,4.956,1.966,.024,.126,satin,unit)
    for i in range(13):
        for j in range(5):
            box((i-6)*.367,1.249-j*.351,.297,.334,.322,.103,.051,ivory if j else ice,unit)
    lid=group(0,1.055,-1.373,-.122)
    box(0,0,0,5.374,3.536,.276,.257,alloy,lid)
    box(0,0,.129,5.213,3.38,.129,.17,black,lid)
    box(0,0,.211,4.926,2.974,.038,.07,navy,lid)
    for i in [0,1]:
        box(.35-i*.663,.205-i*.4,.247+i*.042,2.86,1.609,.03,.05,ice if i==0 else ivory,lid)
        box(.35-i*.663,.886-i*.4,.273+i*.042,2.82,.21,.021,.05,lav,lid)
    txt(-.345,-.212,.32,'>_ lab',.481,ink,lid,'mono')
    for i in range(3):
        star(-1.984,1.091-i*.525,.265,.204,pink if i==1 else ivory,lid,n=4)
def cassette():
    box(0,0,0,5.236,3.361,.688,.215,frost)
    box(0,.155,.329,4.865,2.256,.072,.235,ivory)
    box(0,.967,.381,4.547,.476,.022,.138,pink)
    txt(0,.93,.41,'s o f t    s o u n d s',.316,ink,family='italic')
    box(0,-.209,.379,4.21,1.167,.11,.523,navy)
    box(0,-.209,.45,1.609,.59,.016,.184,lav)
    for i in [-1,1]:
        x=i*1.426
        disc(x,-.209,.462,.417,.049,paper)
        disc(x,-.209,.485,.279,.044,ink)
        for j in range(6):
            t=j*pi/3
            box(x+.274*cos(t),-.209+.274*sin(t),.511,.126,.086,.013,.014,ivory).rotation_euler.z=t
        for j in [-1,1]:
            disc(2.37*i,1.434*j,.369,.109,.035,satin)
            box(2.37*i,1.434*j,.39,.128,.026,.014,.012,black)
    for j in range(7):box((j-3)*.2,-1.388,.36,.046,.322,.041,.016,alloy)
objects.update({'moon':(moon,5.8,(2,-9,17),480),'laptop':(laptop,6.77,(9,-12,-9),638),'tape':(cassette,6.329,(10,16,-14),531)})
if __name__=='__main__':render()
