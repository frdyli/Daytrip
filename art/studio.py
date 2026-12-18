import sys,os
sys.path.insert(0,os.getcwd()+'/art')
from bay import *
sc.use_nodes=False
sc.render.resolution_y=size
ob.location=(0,-40*cos(ang),40*sin(ang)+.88)
cam.ortho_scale=6.4
black='253544';silver='cfdae7';lilac='a396ed';paper='fff4ed'
def arc(x,y,z,r,d,a,b,c,axis=0):
 def pt(t):return (x+r*cos(t),y,z+r*sin(t)) if not axis else (x,y+r*cos(t),z+r*sin(t))
 for i in range(36):tube(pt(a+(b-a)*i/36),pt(a+(b-a)*(i+1)/36),d,c,n=14)
def room(k):
 base(0,0,-.76,-34)
 cl=['ffab73','acacf9','8cccb1'][k]
 box(0,0,0,4.1,3.83,.31,wood,.08)
 for i in range(13):box(0,-1.73+i*.29,.168,4.01,.279,.044,'eed09e',.008)
 box(-1.97,0,1.62,.19,3.83,3.26,cl,.046);box(0,1.85,1.62,4.1,.19,3.26,white)
 box(.04,1.72,1.89,1.85,.14,1.91,wood,.065);box(.04,1.63,1.89,1.63,.08,1.71,'96dfea')
 box(.04,1.556,1.89,1.77,.08,.07,white);box(.04,1.55,1.89,.08,.08,1.87,white)
 for i in [-1,1]:
  for j in range(4):cyl(.04+i*(.87+j*.11),1.47+j%2*.1,1.81,.104,2.17,cl)
 tube((-1.4,1.5,2.96),(1.53,1.5,2.96),.043,dark)
 box(-1.01,-.22,.48,1.49,2.59,.48,wood,.1);box(-1.01,-.22,.81,1.51,2.62,.45,paper,.19);box(-1.01,-.59,1,1.56,1.94,.33,cl,.13)
 for i in range(4):box(-1.01,-1.26+.16*i,1.166,1.51,.065,.025,white)
 box(-1.01,.73,1.12,1.22,.64,.36,paper,.16)
 for i in range(4):box(-1.55+i*.35,-.64,1.17,.053,1.64,.026,white)
 box(-1.85,.27,2.4,.12,.9,.88,dark);box(-1.75,.27,2.4,.1,.79,.78,white);tube((-1.71,.27,2.4),(-1.64,.27,2.4),.25,cl)
 cyl(.7,-.52,.216,.92,.043,white,n=40);cyl(.7,-.52,.245,.76,.026,cl,n=40)
 for i in [-1,1]:
  for j in [1,-1]:box(.93+i*.72,.9+j*.33,.64,.09,.11,.88,wood)
 box(.93,.9,1.13,1.83,.9,.13,wood,.044);box(.84,.96,1.23,.87,.45,.08,silver)
 box(.84,1.16,1.51,.87,.089,.6,black,rx=-.14);box(.84,1.09,1.51,.78,.03,.51,lilac,rx=-.14)
 cyl(1.52,1,1.46,.055,.64,navy);cyl(1.52,1,1.84,.275,.37,cl,.15)
 cyl(.85,.07,.51,.21,.56,wood,.1);cyl(.85,.07,.81,.37,.17,teal,b=.06)
 pots(1.61,-1.31,.25)
 base()
def headphones():
 base(0,0,-.6,-28)
 arc(0,0,1.26,1.66,.14,0,pi,silver)
 arc(0,0,1.26,1.69,.245,.42,pi-.42,lilac)
 for i in [-1,1]:
  for j in range(3):tube((i*(1.02+.33*j),0,.94),(i*(1.41+.33*j),0,.94),.88-j*.052,[black,lilac,silver][j],n=48,b=.128)
  tube((i*1.94,0,.94),(i*2.11,0,.94),.53,lilac,n=48,b=.045)
  tube((i*2.12,0,.94),(i*2.16,0,.94),.29,paper,n=40)
def cup():
 base(0,0,0,-24)
 cyl(0,0,.13,1.69,.21,white,1.94,64,.08)
 cyl(0,0,.24,1.6,.08,teal,1.63,64,.02)
 cyl(0,0,.31,1.49,.06,white,n=64)
 cyl(0,0,.97,.75,1.28,clay,1.18,64,.16)
 cyl(0,0,1.59,1.18,.08,paper,n=64,b=.032)
 cyl(0,0,1.64,1.03,.03,'6c3c26',n=64)
 for i in [-1,1]:ball(.19*i,.12,1.66,.32,'f6d4a9',1,.084,24)
 put([(-.46,.01,1.67),(.46,.01,1.67),(0,-.57,1.67)],[(0,1,2)],'f6d4a9')
 arc(1.14,0,1.07,.5,.14,-1.96,1.97,clay)
def camera():
 base(0,0,0,-23)
 box(0,0,1,3.65,1,2.13,'b4c2df',.21)
 box(0,-.08,.84,3.7,1,1.32,'e77b5e',.09)
 box(-1.53,-.28,.87,.61,.91,1.89,red,.16)
 for j,(r,c) in enumerate([(1,black),(.89,silver),(.83,navy),(.7,black),(.53,glass),(.35,'202041')]):
  tube((.25,-.55-j*.153,.91),(.25,-.72-j*.153,.91),r,c,n=48,b=.026)
 ball(.41,-1.51,1.1,.106,lilac)
 box(1.24,-.55,1.73,.62,.12,.33,white);box(-.92,-.56,1.73,.32,.13,.26,black)
 cyl(-1.24,0,2.1,.27,.19,red);cyl(1.24,0,2.1,.27,.19,silver)
def buoy():
 base(0,0,.88,-15)
 for i in range(72):
  def q(t):return (1.39*cos(t*pi/36),1.39*sin(t*pi/36)*.73,1.39*sin(t*pi/36)*.68)
  tube(q(i-.27),q(i+1.27),.52,clay if i%18<8 else white,n=32)
  tube(tuple(v*1.44 for v in q(i)),tuple(v*1.44 for v in q(i+1)),.048,wood)
for k in range(7):
 groups.clear()
 for o in list(sc.objects):
  if o.type in ['MESH','FONT']:bpy.data.objects.remove(o,do_unlink=True)
 if k<3:room(k)
 else:[headphones,cup,camera,buoy][k-3]()
 finish()
 os.replace('bay.png','item%d.png'%k)
