"""Three pocket companions and three sticker charms. Run Blender with this script."""
import sys, os
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from collection import *
import collection as art
velvet=mat('Milk velvet','fff3df',.01,.72,.045,bumps=224)
malt=mat('Maple','d4976f',0,.58,.06,bumps=274)
peach=mat('Peony','edabb3',0,.56,.16)
nose=mat('Espresso','513b43',.1,.22,.53)
blue=mat('Ocean pile','99b4cb',.02,.5,.12,bumps=235)
def bow_at(x,y,z,k,m,g=None):
    b=group(x,y,z,0,0,-.12,parent=g);b.scale=(k,k,k)
    for s in (-1,1):
        oval(.446*s,.08,0,.483,.34,.178,m,b).rotation_euler.z=s*.3
        oval(.302*s,-.397,-.064,.17,.497,.09,m,b).rotation_euler.z=s*.43
        oval(.421*s,.067,.145,.22,.036,.025,plum,b).rotation_euler.z=s*.33
    oval(0,0,.134,.26,.276,.169,m,b)
    star(0,.017,.285,.217,chrome,b,puff=.55)
    return b
def animal(kind):
    bunny=kind=='bunny';pup=kind=='pup';m=velvet if bunny else malt if pup else blue
    # Round haunches, two paws and feet, a tiny tail and bright lacquered eyes.
    oval(0,-.802,0,1.035,1.08,.886,m)
    oval(.835,-.93,-.64,.433,.44,.5,velvet)
    oval(0,-1.024,.675,.68,.676,.289,velvet)
    for s in (-1,1):
        oval(s*.696,-1.512,.505,.486,.433,.55,m).rotation_euler.y=s*.1
        oval(s*.73,-1.537,1.008,.197,.174,.062,peach)
        oval(s*.943,-.79,.368,.377,.547,.417,m).rotation_euler.z=s*.45
    face=group(0,.407,0,0,-.09,-.06)
    for s in (-1,1):
        if bunny:
            ear=group(s*.691,1.091,0,rz=-s*.22,parent=face)
            oval(0,.498,0,.452,1.096,.393,m,ear)
            oval(0,.612,.271,.253,.749,.159,peach,ear)
        elif pup:
            ear=group(s*1.214,.24,0,rz=s*.19,parent=face)
            oval(0,-.189,0,.593,1.054,.623,malt,ear)
        else:
            oval(s*1.12,.886,0,.527,.519,.373,m,face)
            oval(s*1.117,.896,.287,.321,.296,.131,velvet,face)
    oval(0,0,0,1.455,1.244,1.186,velvet if pup else m,face)
    for s in (-1,1):
        x=s*.554
        oval(x,.052,1.074,.146,.187,.107,nose,face)
        oval(x-.048,.104,1.168,.044,.049,.029,ivory,face)
        oval(.835*s,-.189,.96,.233,.132,.059,peach,face).rotation_euler.y=s*.64
    oval(0,-.27,1.133,.452,.338,.169,ivory,face)
    oval(0,-.166,1.299,.123,.083,.069,nose,face)
    for s in (-1,1):cord([(s*.179*i/12,-.303-.069*sin(i*pi/12),1.312) for i in range(13)],.019,nose,face)
    cord([(0,-.18,1.324),(0,-.306,1.312)],.016,nose,face)
    bow=bow_at(.0,-.624,.995,.51,ice if pup else pink)
    bow['ribbon']=True
    if bunny:
        for ob in art.model.children:ob.location.y-=.53
    star(.926,.94,.776,.392,cream,face,rot=.239,puff=.5)
def bow():bow_at(0,.354,0,2.24,gel)
def heart():
    rows=[]
    for j in range(-12,13):
        u=j*pi/24;r=max(.002,cos(u))
        rows.append([(-r*2.19*sin(t)**3,r*.153*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))+.315,1.0*sin(u)) for t in [i*2*pi/96 for i in range(96)]])
    skin('Heart',0,0,0,rows,chrome)
    star(-1.481,.97,.87,.512,ivory,n=4)
def orbit():
    ring(0,0,0,1.857,.094,chrome,group(0,0,0,1.263,0,.421))
    oval(0,0,0,1.116,1.116,1.116,lav)
    star(-1.777,-.094,0,.481,cream)
    star(1.707,.823,0,.489,alloy,n=4)
friends={name:(lambda n=name:animal(n),5.67 if name=='bunny' else 4.247,(7,-12,-4),432) for name in ['bunny','pup','bear']}
friends.update({'bow':(bow,5.291,(14,20,-6),324),'heart':(heart,5.121,(7,19,12),324),'orbit':(orbit,5.275,(5,-11,13),324)})
if __name__=='__main__':
    objects.clear();objects.update(friends);render()
