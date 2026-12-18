import bpy, math as M,random as R,sys,os
from math import pi,cos,sin,radians as rad,sqrt
from mathutils import Vector, Matrix
arg=sys.argv[sys.argv.index('--')+1:]
size=int(arg[0]); samples=int(arg[1])
R.seed(12); rand=R.uniform; choice=R.choice
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=samples;sc.cycles.max_bounces=4; sc.cycles.diffuse_bounces=2;sc.cycles.use_denoising=False
sc.render.resolution_x=size;sc.render.resolution_y=int(size*.625);sc.render.resolution_percentage=100;sc.render.film_transparent=True
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=0
def rgb(c):return tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
sc.world=bpy.data.worlds.new("Day");sc.world.use_nodes=True
sky=sc.world.node_tree.nodes['Background'];sky.inputs[0].default_value=rgb('e3f1ff');sky.inputs[1].default_value=.85
def sun(p,e,a,c='fff1dc'):
 d=bpy.data.lights.new('Sun','SUN');d.energy=e;d.angle=rad(a);d.color=rgb(c)[:3]
 o=bpy.data.objects.new('Sunny',d);sc.collection.objects.link(o);o.rotation_euler=Vector(p).to_track_quat('Z','Y').to_euler()
sun((-6,-5,10),5,14)
cam=bpy.data.cameras.new('Bay');ob=bpy.data.objects.new('camera',cam);sc.collection.objects.link(ob);sc.camera=ob
ang=rad(38);ob.location=(0,-40*cos(ang),40*sin(ang)+1.52);ob.rotation_euler=(pi/2-ang,0,0);cam.type='ORTHO';cam.ortho_scale=32
sc.world.mist_settings.start=24;sc.world.mist_settings.depth=32;sc.world.mist_settings.falloff='LINEAR'
sc.view_layers[0].use_pass_mist=True;sc.use_nodes=True; nt=sc.node_tree
out=nt.nodes.new('CompositorNodeOutputFile');out.base_path=os.getcwd();out.file_slots[0].path='depth';out.format.color_mode='BW'
nt.links.new(nt.nodes.get('Render Layers').outputs['Mist'],out.inputs[0])
groups={};mats={}
def base(x=0,y=0,z=0,a=0):
 global origin
 origin=Matrix.Translation((x,y,z)) @ Matrix.Rotation(rad(a),4,'Z')
base()
def mat(c):
 if c not in mats:
  m=bpy.data.materials.new(c);m.diffuse_color=rgb(c);m.roughness=.79;mats[c]=m
 return mats[c]
def put(vs,fs,c,b=0):
 v,f=groups.setdefault((c,b),([],[]));n=len(v)
 v.extend([tuple(origin@Vector(p)) for p in vs]);f.extend([[a+n for a in face] for face in fs])
def extr(a,c,b=0):
 n=len(a[0]);f=[list(reversed(range(n))),list(range(n*(len(a)-1),n*len(a)))]
 for k in range(len(a)-1):
  for i in range(n):
   j=(i+1)%n; f.append([k*n+i,k*n+j,k*n+n+j,k*n+n+i])
 put(sum(a,[]),f,c,b)
def box(x,y,z,w,d,h,c,b=.024,rx=0,ry=0,rz=0):
 m=Matrix.Rotation(rz,3,'Z') @ Matrix.Rotation(ry,3,'Y') @ Matrix.Rotation(rx,3,'X')
 extr([[m@Vector((i*w/2,j*d/2,k*h/2))+Vector((x,y,z)) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]for k in (-1,1)],c,b)
def tube(p,q,r,c,r2=None,n=12,b=.0):
 p,q=Vector(p),Vector(q);m=(q-p).to_track_quat('Z','Y').to_matrix()
 extr([[a+m@Vector((sz*cos(i*2*pi/n),sz*sin(i*2*pi/n),0)) for i in range(n)]for a,sz in [(p,r),(q,r2 if r2 is not None else r)]],c,b)
def cyl(x,y,z,r,h,c,r2=None,n=16,b=0):
 tube((x,y,z-h/2),(x,y,z+h/2),r,c,r2,n,b)
def ball(x,y,z,r,c,s=1,h=1,n=10):
 a=rand(0,3)
 extr([[(x+r*cos(l)*cos(i*2*pi/n+a+.22*k),y+r*s*cos(l)*sin(i*2*pi/n+a+.22*k),z+r*h*sin(l)) for i in range(n)]for k,l in enumerate([-1.47,-.89,-.34,.27,.82,1.36])],c)
def txt(x,y,z,t,sz,c):
 d=bpy.data.curves.new('sign','FONT');d.body=t;d.align_x='CENTER';d.align_y='CENTER';d.size=sz;d.extrude=.008;d.materials.append(mat(c));o=bpy.data.objects.new('Letters',d);sc.collection.objects.link(o);o.matrix_world=origin @ Matrix.Translation((x,y,z))@Matrix.Rotation(pi/2,4,'X')
def finish():
 for (c,b),(v,f) in groups.items():
  me=bpy.data.meshes.new(c);me.from_pydata(v,[],f);me.materials.append(mat(c));me.update()
  obj=bpy.data.objects.new(c,me);sc.collection.objects.link(obj)
  if b:
   be=obj.modifiers.new('round','BEVEL');be.width=b;be.segments=2;be.harden_normals=True
 sc.render.filepath=os.getcwd()+'/bay.png';bpy.ops.render.render(write_still=True)
white='fff6db';cream='f8deac';clay='d95732';red='bc3b24';pink='ff9390';sunny='ffb03d';sage='71a855';teal='23878a';mint='62bfb1';navy='30465b';wood='ac6636';dark='624536';road='f4d6a0';glass='305970';stone='b19475'
def blob(x,y,z,rx,ry,h,c,seed,rough=.045,b=.12):
 pts=[(rx*cos(i*pi/40)*(1+rough*(sin(.39*i+seed)+.5*sin(.71*i+seed))),ry*sin(i*pi/40)*(1+rough*(sin(.39*i+seed)+.5*sin(.71*i+seed)))) for i in range(80)]
 extr([[(x+i*w,y+j*w,a)for i,j in pts]for w,a in [(1.03,z-h),(1,z)]],c,b)
def tree(x,y,r=1,kind=0,z=.67):
 if kind==0: kind=choice([1,1,1,2,2,3])
 tube((x,y,z),(x,y,z+1.3*r),.115*r,dark,.078*r,8)
 if kind==2:
  color=choice(['257561','438564','317b69'])
  for j in range(3):cyl(x,y,z+r*(1.09+j*.48),r*(.66-j*.09),1.35*r,color,.035,10,.05)
 else:
  colors=choice([['8db83c','b3cc4f','87b738'],['60a249','87bd4a','5ba449'],['298859','43a45d','5cb660']]) if kind!=3 else ['ff9eb4','ffb2bb','f788a2']
  for j,(dx,dy,dz,sz) in enumerate([(0,0,1.68,.74),(-.39,-.15,1.38,.53),(.41,-.09,1.47,.56),(0,.37,1.6,.54),(.1,-.41,1.66,.48)]):
   ball(x+dx*r,y+dy*r,z+dz*r,sz*r,colors[j%3],1,1.08)
def shrub(x,y,r=.36,z=.67):
 ball(x,y,z+r*.46,r,choice(['6da944','9ebf35','5d9b48','3b995d']),.9,.93,8)
def pots(x,y,z=.7):
 cyl(x,y,z+.18,.18,.36,clay,.24,10);shrub(x,y,.28,z+.28)
 for i in range(3):ball(x+rand(-.2,.2),y+rand(-.15,.15),z+.66,.09,choice([white,sunny,red]),n=6)
def fence(x,y,d,n,z=.7):
 for i in range(n+1):box(x+i*d/n,y,z+.305,.11,.11,.61,white,.02)
 for h in (.2,.46):box(x+d/2,y,z+h,d,.065,.083,cream,.01)
def lamp(x,y):
 cyl(x,y,1.44,.05,1.5,navy);cyl(x,y,.84,.115,.29,navy,.082);cyl(x,y,2.3,.13,.35,'ffdf8d',.18,6);cyl(x,y,2.54,.25,.16,navy,.05,6)
def bench(x,y):
 for i in range(3):box(x,y-i*.16,1.03,1.38,.145,.09,wood,.014)
 for i in [-.46,.46]:box(x+i,y-.16,.89,.09,.39,.32,navy);box(x+i,y+.07,1.14,.065,.065,.62,navy)
 box(x,y+.04,1.34,1.38,.09,.2,wood)
def umbrella(x,y,z,r=1,c=red):
 cyl(x,y,z+.86,.04,1.72,dark)
 for j in range(12):
  a=j*pi/6;d=(j+1)*pi/6
  put([(x,y,z+1.94),(x+r*cos(a),y+r*sin(a),z+1.55),(x+r*cos(d),y+r*sin(d),z+1.55)],[(0,1,2)],white if j%2 else c)
 ball(x,y,z+1.97,.075,cream)
def flags(p,q,n=13):
 def point(i):
  t=i/n;return tuple(a*(1-t)+b*t-(.47*sin(t*pi) if j==2 else 0)for j,(a,b) in enumerate(zip(p,q)))
 for j in range(n):
  a=point(j);d=point(j+1);tube(a,d,.018,dark,n=6)
  put([a,d,((a[0]+d[0])/2,(a[1]+d[1])/2,(a[2]+d[2])/2-.29)],[(0,1,2)],choice([red,white,sunny,teal,pink]))
def awning(w,d,z,c):
 n=int(w/.32)|1
 for i in range(n):
  x=(i+.5-n/2)*w/n; b=c if i%2==0 else white
  box(x,-d/2-.31,z,w/n+.003,.83,.075,b,.012,rx=.39)
  box(x,-d/2-.69,z-.205,w/n,.075,.17,b,.03)
def window(x,y,z,w,h,shut=False):
 box(x,y,z,w+.16,.12,h+.14,white);box(x,y-.075,z,w,.05,h,glass)
 box(x,y-.108,z,.047,.04,h,white,0);box(x,y-.108,z+h*.12,w,.04,.05,white,0)
 box(x,y-.14,z-h/2-.085,w+.23,.28,.10,cream)
 if shut:
  for i in [-1,1]:
   box(x+i*(w*.5+.2),y,z,.24,.095,h+.05,teal)
   for j in range(4):box(x+i*(w*.5+.2),y-.06,z-.21+j*.14,.2,.04,.04,mint,0)
def roof(w,d,z,h,c):
 w+=.5;d+=.48;s=atan=M.atan2(h,d/2);L=M.hypot(d/2,h)
 for i in [-1,1]:
  box(0,i*d/4,z+h/2,w,L+.04,.18,c,.033,rx=-i*s)
  for j in range(int(w/.205)):
   x=-w/2+.1+j*.205
   tube((x,i*d/2,z+.08),(x,0,z+h+.08),.043,c,n=6)
  for j in range(1,7):
   box(0,i*d/2*j/7,z+h*(1-j/7)+.075,w,.045,.05,c,.01,rx=-i*s)
  for j in [-1,1]:box(j*w/2,i*d/4,z+h/2-.068,.13,L+.15,.21,white,.02,rx=-i*s)
 tube((-w/2-.08,0,z+h+.075),(w/2+.08,0,z+h+.075),.11,c)
def house(x,y,a,w,d,h,wall,color,name='',floor=.7,attic=0):
 base(x,y,floor,a)
 box(0,0,h/2,w,d,h,wall,.06)
 for i in [-1,1]:
  box(0,0,.16,w+.12,d+.1,.3,cream)
  for j in [-1,1]:box(i*(w/2-.046),j*d/2,h*.5,.15,.15,h,white)
  for j in [-1,1]:
   for z in ([1.04,h-.8] if h>3.15 else [1.1]):
    box(i*w/2,j*d*.235,z,.11,.75,.96,white)
    box(i*(w/2+.072),j*d*.235,z,.05,.6,.8,glass)
    box(i*(w/2+.11),j*d*.235,z,.05,.046,.8,cream,.0)
    box(i*(w/2+.11),j*d*.235,z,.05,.6,.05,cream,.0)
  extr([[ (u,-d/2,h),(u,d/2,h),(u,0,h+d*.36)] for u in (i*w/2-.025,i*w/2+.025)],wall)
 box(0,-d/2,.88,.99,.16,1.76,white);box(0,-d/2-.09,.815,.82,.11,1.63,teal if not name else dark)
 box(0,-d/2-.158,1.09,.59,.03,.78,glass);ball(.26,-d/2-.19,.72,.05,sunny)
 box(0,-d/2-.32,.11,1.29,.53,.21,cream)
 for i in [-1,1]:
  window(i*w*.31,-d/2,1.02,w*.26,1.04)
  pots(i*(w/2-.15),-d/2-.39,0)
 if h>3.15:
  box(0,0,2.06,w+.18,d+.19,.16,cream)
  for i in [-1,0,1]:
   window(i*w*.31,-d/2,h-.8,w*.16,.81,True)
   box(i*w*.31,-d/2-.23,h-1.32,.92,.26,.17,clay)
   for m in range(4):ball(i*w*.31-.3+m*.2,-d/2-.24,h-1.16,.135,choice([pink,red,sage]))
 if name:
  awning(w-.18,d,1.99,color)
  if h<3.15:
   box(0,-d/2-.24,h-.15,w*.82,.14,.54,navy if name!='POST' else red)
   txt(0,-d/2-.325,h-.15,name,.32,white)
 box(0,0,h,w+.31,d+.27,.16,white);roof(w,d,h+.05,d*.4,color)
 if attic:
  for i in [-.23,.23]:
   box(w*i,-d*.29,h+.55,.79,.85,.85,wall)
   window(w*i,-d*.29-.42,h+.59,.48,.53)
   box(w*i,-d*.29,h+1.05,1.01,1,.14,color,rx=.14)
 if name!='CAFE':box(w*.33,.52,h+d*.34,.46,.48,1.54,wall)
 if name!="CAFE":box(w*.33,.52,h+d*.34+.77,.58,.57,.16,color)
 base()
def tower(x,y):
 base(x,y,1.36,-15)
 cyl(0,0,.15,1.12,.3,stone)
 for i in range(4):cyl(0,0,.75+i*1.12,1-i*.095,1.12,white if i%2==0 else red,.905-i*.095,24)
 for i in range(3):box(0,-.94+.095*i,1.12+i*1.12,.25,.085,.42,navy,.04)
 cyl(0,0,4.82,.81,.32,white,1,24,.05);cyl(0,0,5,.995,.10,navy)
 cyl(0,0,5.59,.6,1.1,'ffcf76',None,12);cyl(0,0,5.2,.64,.3,navy)
 for i in range(12):
  a=i*pi/6;b=a+pi/6
  cyl(.62*cos(a),.62*sin(a),5.6,.03,1,navy)
  cyl(.91*cos(a),.91*sin(a),5.26,.02,.48,navy)
  tube((.91*cos(a),.91*sin(a),5.5),(.91*cos(b),.91*sin(b),5.5),.034,navy)
 cyl(0,0,6.15,.85,.23,red);cyl(0,0,6.5,.88,.6,clay,.08);cyl(0,0,7.1,.045,.85,navy)
 put([(0,0,7.56),(1.02,0,7.29),(0,0,7.08)],[(0,1,2)],red)
 base()
def boat(x,y,a,r=1,c=teal):
 base(x,y,.03,a)
 def shape(w,d,z):return [(w*r*cos(t*pi/16),d*r*sin(t*pi/16)*(1-.35*cos(t*pi/16)),z*r) for t in range(32)]
 extr([shape(.95,.32,-.05),shape(1.12,.41,.41)],c,.02)
 extr([shape(1.15,.44,.4),shape(1.13,.43,.49)],white)
 box(-.26,0,.57*r,.74*r,.51*r,.17*r,wood)
 cyl(0,0,r*1.62,.032*r,2.45*r,dark)
 put([(0,0,.76*r),(0,0,2.84*r),(-1.03*r,0,.76*r)],[(0,1,2)],white)
 put([(.08*r,0,.8*r),(.08*r,0,2.45*r),(.91*r,0,.8*r)],[(0,1,2)],cream)
 put([(0,0,2.9*r),(.6*r,0,r*2.8),(0,0,r*2.65)],[(0,1,2)],red)
 base()
def town():
 blob(0,0,.16,12.45,8.65,.6,'f8d59b',2,.032)
 blob(0,.18,.57,11.91,8.22,.62,'c5986a',2,.033)
 blob(0,.18,.67,11.82,8.16,.24,'a9cb56',2,.033)
 blob(0,-.24,.689,10.61,7.45,.12,road,2,.03,.036)
 # paving and path
 for j in range(560):
  x,y=rand(-10,10),rand(-7,7)
  if (x/10.3)**2+(y/7.12)**2<1:box(x,y,.69,.29,.14,.011,choice(['eac896','ffe7b7']),.0,rz=.14)
 for i in range(-4,5):
  for j in range(2):box(i*.87,-5.62-j*.56,.707,.83,.52,.036,'ffe6bd')
 for i in range(115):
  a=i*pi/57.5;x,y=11.95*cos(a),8.49*sin(a)+.18
  if y<-5.2 and abs(x)<6:continue
  r=rand(.21,.74);ball(x+rand(-.22,.22),y+rand(-.19,.19),.09,r,choice(['ac9981','93897b','ad9989','c0ab94']),rand(.77,1.16),rand(.7,1.35),7)
  if i%2:shrub(x*.926,y*.94,r*.77)
 for i in range(120):
  a=rand(-pi,pi);x,y=11*cos(a),7.42*sin(a)+.12
  if y<0 and abs(x)<6:continue
  shrub(x,y,rand(.16,.58))
 for i in range(33):
  t=rand(.05,3.11);tree(10.6*cos(t),7*sin(t)+.1,rand(.86,1.76))
 for i in range(14):
  tree(rand(-4.6,4.6),rand(5.36,6.9),rand(.94,1.93))
 for x,y,r,k in [(-10,-1,1.23,2),(-9.7,-2.26,.95,1),(-9.3,-2.8,1.24,3),(-8.84,.38,1.31,1),(-3.3,2.95,1.56,3),(-2.98,1.44,.88,1),(2.99,2.44,1.25,1),(3.41,3.86,.91,2),(9.9,-2.7,1.05,1),(10.5,-1.47,1.16,2),(8.37,-4.65,1.18,3),(4.14,-3.97,.92,1),(-4.95,-5.8,.74,1),(-4.19,-2.86,.74,2),(-5,-.12,1,1),(4.7,.08,1.08,3),(3.22,-.43,.83,2),(-3.54,-.35,.87,1)]: tree(x,y,r,k)
 blob(8.69,2.13,1.27,2.17,2.28,.91,stone,2,.07)
 blob(8.69,2.13,1.37,2.18,2.31,.2,'9ccc50',2,.07,.07)
 tower(8.82,2.51)
 fence(7.6,.67,2.7,5,1.37)
 # cottage
 house(.0,3.54,-12,4.24,3.06,3.58,'ffd19e',clay,attic=1)
 fence(-2.6,1.1,1.35,3);fence(1.2,.79,1.63,4)
 # library
 house(-6.41,2.52,21,4.06,2.85,3.53,'f5e4ba','397184','LIBRARY')
 base(-7.25,1.61,1.47,21)
 box(0,0,2.51,1.66,1.55,5.02,'f7d291')
 box(0,0,4.99,1.85,1.8,.22,white)
 tube((0,-.79,4.18),(0,-.89,4.18),.63,navy,n=28);tube((0,-.9,4.18),(0,-.93,4.18),.54,white,n=28)
 for u,v in [(.26,.18),(-.24,.27)]:tube((0,-.985,4.18),(u,-.985,4.18+v),.044,navy)
 extr([[ (i*r,j*r,h) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]for r,h in [(1.1,5.09),(.08,6.54)]],'265571')
 ball(0,0,6.66,.135,sunny);base()
 # post and record shop
 house(-6.69,-2.78,26,3.98,2.43,2.67,'ffb08b',red,'POST')
 house(6.88,-2.27,-25,3.97,2.58,2.7,'8bd0bc','167c75','RECORDS')
 base(6.88,-2.27,.7,-25)
 for radius,c,off in [(.72,navy,0),(.56,'4a5c65',.022),(.53,navy,.04),(.27,sunny,.055),(.09,white,.076)]:tube((0,-.91,3.76),(0,-1.04-off,3.76),radius,c,n=32)
 base()
 house(4.99,3.98,-26,2.51,2.09,2.21,'fff0d1',clay)
 # waterfront cafe
 house(-2.16,-4.6,9,2.89,1.91,2.36,'ffde90','e07836','CAFE')
 for x,y in [(.88,-4.86),(2.74,-4.52),(2.31,-6.27)]:
  cyl(x,y,1.06,.067,.72,wood);cyl(x,y,1.37,.53,.1,white)
  for i in [-1,1]:cyl(x+.62*i,y,.88,.15,.41,wood);cyl(x+.62*i,y,1.07,.21,.09,teal)
  umbrella(x,y,.72,.89,'fa7744' if x<2 else teal)
 # fountain
 cyl(0.31,-.72,.73,2,.085,'e4bd88',n=40)
 cyl(0.31,-.72,.795,1.81,.051,'ffe7b7',n=40)
 cyl(0.31,-.72,.967,1.12,.36,'eed0a5',1.21,32,.08)
 cyl(0.31,-.72,1.156,1.063,.08,'4bcbe0',n=32)
 cyl(0.31,-.72,1.53,.33,.78,white,.19)
 cyl(0.31,-.72,1.94,.28,.33,white,.69)
 cyl(0.31,-.72,2.08,.57,.06,mint)
 ball(0.31,-.72,2.33,.19,white,1,1.85)
 for j in range(8):
  a=j*pi/4
  for k in range(4):
   r=.58+.06*k;ball(0.31+r*cos(a),-.72+r*sin(a),2.05-k*k*.065,.05,'c8fcff',1,1.83,6)
 for x,y in [(-3.7,-5.1),(4.6,-4.9),(4,1),(-4,.3),(1.85,-2.5),(-1.3,-7.12),(1.3,-7.12)]:lamp(x,y)
 bench(3.3,-2.3);bench(-2.74,-1.59);bench(5.09,-5.0)
 for x,y in [(-6.59,-5.19),(-4.28,-1.74),(-3.83,-5.88),(3.08,1.2),(3.57,-5.79),(5.07,-4.47),(1.49,.7),(-1.53,1.15),(-2.36,-2.24)]:pots(x,y)
 cyl(-5.2,-4.84,1.29,.26,1.2,red);cyl(-5.2,-4.84,1.85,.32,.21,red,b=.055);box(-5.2,-5.09,1.6,.31,.04,.094,navy)
 # marina
 for j in range(20):box(0,-6.15-.282*j,.697,2.12,.266,.17,choice(['c78e5a','e4a970','da9a65']),.022)
 for i in [-1,1]:
  fence(.98 if i>0 else -4.48,-6.86,3.4,6)
  for j in range(5):
   cyl(i*1.05,-7.3-1.03*j,.4,.125,1.22,wood)
   cyl(i*1.05,-7.3-1.03*j,.83,.135,.13,white)
 for a in [-1,1]:
  x=2.43*a
  for k in range(9):box(x+k*.23*a,-10.54,.696,.21,1.27,.18,'dd9d67')
  for k in [-1,1]:cyl(x+1.9*a,-10.54+k*.56,.4,.14,1.16,wood)
  box(a*1.7,-10.53,.696,1.19,1.3,.19,'d49561')
 boat(3.21,-9.34,-9,.87);boat(-4.1,-11.98,15,.77,red)
 boat(13.79,-5.87,-18,1.02,clay);boat(-13.67,2.94,9,.8)
 for x,y in [(-12,-4.95),(12.4,4.12),(-7.1,-7.68),(7.2,-7.61),(-13.44,.32)]:
  for i in range(6):ball(x+rand(-1,1),y+rand(-.46,.46),.04,rand(.19,.65),choice(['ad9d8f','837e73','b0a798']),1,.85,7)
 flags((-4.96,-1.8,3.11),(-1.4,2,3.28),10);flags((1.88,2.3,3.55),(5.4,-1.8,3.45),12)
 # shoreline details
 for x,y in [(-7.6,-5.09),(-9.41,-3.46),(6.7,-5.61),(9.54,-2.96),(10.94,.62),(-10.13,2.68),(-4.92,-6.28)]:
  for i in range(12):
   u=x+rand(-.46,.46);v=y+rand(-.3,.3)
   ball(u,v,.85,.16,'62ae48',n=7);ball(u,v,1.03,.095,choice([white,white,sunny,red,pink]),n=6)
 # walkway bunting
 for i in [-1,1]:cyl(i*1.07,-8.9,1.61,.044,2.29,dark)
 flags((-1.07,-8.9,2.77),(1.07,-8.9,2.77),8)
if __name__=='__main__':town();finish()
