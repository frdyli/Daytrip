# Geometry for the interactive ortho camera, in scene units. 8 bytes / vertex.
import bpy,sys,os,struct,gzip
sys.path.insert(0,os.getcwd()+'/art')
import bay
bay.town();bay.finish()
def export():
 v=bytearray();t=bytearray()
 dep=bpy.context.evaluated_depsgraph_get()
 for o in bay.sc.objects:
  if o.type not in ('MESH','FONT'):continue
  m=o if o.type=='MESH' else o.evaluated_get(dep)
  data=m.data if o.type=='MESH' else m.to_mesh()
  offset=len(v)//8
  col=data.materials[0].name
  r,g,b=[int(col[j:j+2],16) for j in [0,2,4]]
  c=(r>>3)<<11|(g>>2)<<5|b>>3
  for a in data.vertices:
   p=m.matrix_world@a.co
   v.extend(struct.pack('<hhhH',*[round(x*1800) for x in p],c))
  data.calc_loop_triangles()
  for tr in data.loop_triangles:
   t.extend(struct.pack('<III',*[i+offset for i in tr.vertices]))
 with open('assets/town.bin','wb') as f:
  f.write(gzip.compress(struct.pack('<I',len(v)//8)+v+t,compresslevel=8,mtime=0))
 print(len(v)//8,'vertices',len(t)//12,'triangles')
export()
