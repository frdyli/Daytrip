"""Tableware, gym bag and shopping basket. See art/README.md."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from collection import *
denim=mat('Porcelain blue','547ca6',.19,.24,.31)
jade=mat('Washed sage','8abaad',.08,.5,.19,bumps=130)
orchid=mat('Lilac tape','b5adce',.08,.49,.21,bumps=102)
def plate():
    body=group(-.05,0,0)
    lathe(0,0,0,[(.001,-.24),(1.55,-.24),(1.93,-.13),(2.17,.025),(2.21,.086),(2.201,.14),(2.17,.183),(2.09,.182),(1.89,.127),(1.72,.038),(1.62,-.063),(1.43,-.102),(.001,-.102)],porcelain,body,n=144)
    ring(0,0,.177,2.128,.038,denim,body,n=144)
    ring(0,0,.014,1.71,.019,ice,body,n=144)
    for i in range(26):
        a=2*pi*i/26
        star(1.94*cos(a),1.94*sin(a),.158,.079 if i%2 else .11,denim if i%2 else ice,body,n=4,rot=a)
    txt(0,-.16,-.097,'daytrip',.485,denim,body,'italic')
    star(0,.34,-.093,.232,denim,body,n=4)
    for i in (-1,1):star(i*.35,.24,-.09,.095,ice,body,n=4)
    for i in (-1,1):
        g=group(i*2.553,-.1,.006,rz=i*-.054)
        box(0,-.528,.01,.155,2.125,.125,.075,alloy,g)
        box(0,-.807,.067,.166,1.632,.091,.08,ice if i<0 else pink,g)
        if i==-1:
            box(0,.65,0,.43,.39,.11,.123,chrome,g)
            for k in [-1.5,-.5,.5,1.5]:box(k*.116,1.115,0,.071,.627,.087,.034,alloy,g)
        else:oval(0,.902,.02,.37,.604,.133,alloy,g)
def sport():
    bag=group(0,-.33,0,-.05)
    box(0,0,0,4.88,2.435,2.25,.788,jade,bag,b=.698)
    for i in [-1,1]:
        box(0,-.069,i*1.012,4.034,1.854,.226,.314,mint,bag)
        for j in [-1,1]:
            box(j*1.213,.045,i*1.135,.234,2.077,.101,.092,ivory,bag)
            for k in [-1,1]:box(j*1.213+k*.071,.045,i*1.19,.015,1.991,.011,.005,ice,bag)
        curve=[(1.213*cos(a*pi/24),.998+1.4*sin(a*pi/24),i*(1.11-.225*sin(a*pi/24))) for a in range(25)]
        cord(curve,.118,ivory,bag)
    box(0,1.216,0,3.5,.034,.122,.015,chrome,bag)
    box(.017,-.045,1.126,1.773,.948,.135,.24,jade,bag)
    box(.017,.348,1.207,1.534,.072,.019,.03,alloy,bag)
    txt(0,-.078,1.197,'daytrip',.332,navy,bag,'italic')
    ring(.61,.26,1.248,.119,.038,alloy,bag)
    star(.59,-.011,1.279,.215,candy,bag)
def basket():
    # A translucent handled basket with pierced sides.
    g=group(0,-.38,0)
    box(0,-.9,0,3.68,.2,2.09,.1,orchid,g)
    for z in [-1,1]:
        for i in range(-7,8):
            box(i*.262,.095,z*1.053,.106,1.939,.122,.049,lav,g)
        for y in [-.646,.69,1.001]:box(0,y,z*1.051,3.936,.181,.161,.068,orchid,g)
    for x in [-1,1]:
        for i in range(-4,5):box(x*1.889,.095,i*.235,.133,1.891,.127,.062,lav,g)
        for y in [-.646,.69,1.001]:box(x*1.881,y,0,.163,.181,2.22,.065,orchid,g)
    for z in [-1,1]:
        cord([(1.6*cos(i*pi/32),.855+1.88*sin(i*pi/32),z*(1.18-.86*sin(i*pi/32))) for i in range(33)],.119,pink,g)
        for x in [-1,1]:disc(x*1.59,.855,z*1.214,.17,.144,chrome,g)
    box(0,.02,1.133,1.706,.855,.16,.198,porcelain,g)
    txt(0,0,1.229,'market',.349,navy,g,'italic')
daily={'plate':(plate,6.01,(22,-7,-13),580),'sport':(sport,6.31,(15,-22,-7),492),'basket':(basket,6.09,(22,21,8),462)}
if __name__=='__main__':
    objects.clear();objects.update(daily);render()
