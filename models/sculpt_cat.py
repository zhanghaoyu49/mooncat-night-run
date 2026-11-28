"""Build the original short-haired cat surface and skin weights in Blender background mode.
Run from the game directory with blender -b -P models/sculpt_cat.py.
Coordinates use the game's X-forward, Y-down, Z-near convention.
"""
import bpy, math, struct, base64, json
from mathutils import Vector, Matrix, kdtree
from pathlib import Path
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
samples=[]
bones=[]
def joint(a,b):
    bones.append([list(a),list(b)])
    return len(bones)-1
def skin_part(b):
    ob=bpy.context.object
    samples.extend((ob.matrix_world@v.co,b) for v in ob.data.vertices)
def oval(b,c,r,tilt=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=18)
    o=bpy.context.object
    o.matrix_world=Matrix.Translation(c)@Matrix.Rotation(tilt,4,'Z')@Matrix.Diagonal((*r,1))
    skin_part(b)
def tube(b,a,c,ra,rc,side=1):
    a,c=Vector(a),Vector(c);axis=(c-a).normalized()
    across=axis.cross(Vector((0,0,1))).normalized();lat=axis.cross(across)
    vs=[];faces=[];n=18
    for j in range(6):
        t=j/5;r=ra*(1-t)+rc*t
        for i in range(n):
            angle=math.tau*i/n
            vs.append(a.lerp(c,t)+r*(across*math.cos(angle)+lat*math.sin(angle)*side))
            if j:faces.append(((j-1)*n+i,(j-1)*n+(i+1)%n,j*n+(i+1)%n,j*n+i))
    faces.extend([tuple(range(n-1,-1,-1)),tuple(range(5*n,6*n))])
    mesh=bpy.data.meshes.new('anatomy');mesh.from_pydata(vs,[],faces);mesh.update()
    o=bpy.data.objects.new('anatomy',mesh);bpy.context.collection.objects.link(o)
    samples.extend((Vector(v),b) for v in vs)

def sculpt_leg(ids, joints, profile):
    # A continuous contour from the shoulder or hip down to the digits.
    # Each row locates a cross section along a bone and sets its two radii.
    centers = []
    for bone, fraction, depth, width in profile:
        center = Vector(joints[bone]).lerp(Vector(joints[bone + 1]), fraction)
        centers.append(center)
    vertices, faces = [], []
    sides = 18
    for row, (bone, _, depth, width) in enumerate(profile):
        tangent = centers[min(row+1, len(centers)-1)] - centers[max(0, row-1)]
        edge = tangent.cross(Vector((0, 0, 1))).normalized()
        for k in range(sides):
            angle = math.tau * k / sides
            point = centers[row] + edge * (depth * math.cos(angle))
            point.z -= width * math.sin(angle)
            vertices.append(point)
            samples.append((point, ids[bone]))
            if row:
                prev = (row-1)*sides
                nxt = (k+1) % sides
                faces.append((prev+k, prev+nxt, prev+sides+nxt, prev+sides+k))
    last = (len(centers)-1)*sides
    faces.extend([tuple(range(sides-1, -1, -1)), tuple(range(last, last+sides))])
    mesh = bpy.data.meshes.new('Tapered leg')
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new('Tapered leg', mesh)
    bpy.context.collection.objects.link(obj)
joint((-6,-10,0),(-1,-10.7,0));joint((-1,-10.7,0),(4.4,-11,0))
joint((4.4,-11,0),(7.5,-14.2,0));joint((7.5,-14.2,0),(11,-14.2,0))
# Rounded flanks, a full chest and broad whisker pads give this cat its cobby silhouette.
oval(0,(-6,-9.65,0),(4.62,4.28,3.97),-.09)
oval(0,(-2.5,-10.25,0),(5.15,4.14,3.88))
oval(1,(1.55,-10.15,0),(5.44,4.40,3.88),.06)
oval(1,(4.1,-9.9,0),(3.19,4.22,3.57),-.15)
oval(2,(5.7,-12.05,0),(4.05,3.25,3.39),-.59)
oval(3,(8.42,-14.46,0),(3.52,3.69,4.00),-.02)
oval(3,(9.4,-13.18,0),(2.55,2.22,3.12))
oval(3,(10.39,-14.32,0),(1.8,1.32,1.68),.12)
oval(3,(10.61,-12.72,0),(1.58,.90,1.48))
for s in [-1,1]:
    oval(3,(8.76,-13.57,s*2.14),(2.46,2.24,1.78),-.04)
    oval(3,(11.00,-13.65,s*.91),(1.36,1.04,1.11))
    # Fold the pinna forward and outward over the temple. Each section
    # narrows from the embedded root to the soft overhanging rim.
    sections=[(7.16,-16.53,2.45,1.03,.57),(7.44,-17.32,2.56,1.18,.62),
              (8.04,-17.62,2.79,1.14,.55),(8.65,-17.38,3.01,.94,.44),
              (9.12,-16.96,3.23,.68,.32),(9.46,-16.61,3.34,.23,.16)]
    vertices=[];faces=[];sides=18
    for j,(x,y,z,width,thickness) in enumerate(sections):
        for k in range(sides):
            a=math.tau*k/sides
            vertices.append((x,y+thickness*math.sin(a),s*(z+width*math.cos(a))))
            if j:
                n=(k+1)%sides
                faces.append(((j-1)*sides+k,(j-1)*sides+n,j*sides+n,j*sides+k))
    last=(len(sections)-1)*sides
    faces.extend([tuple(reversed(range(sides))),tuple(range(last,last+sides))])
    mesh=bpy.data.meshes.new('Folded ear');mesh.from_pydata(vertices,[],faces);mesh.update()
    ear=bpy.data.objects.new('Folded ear',mesh);bpy.context.collection.objects.link(ear)
    samples.extend((Vector(v),3) for v in vertices)
for z in [-2.05,2.05]:
    for hind in [True,False]:
        x=-6.1 if hind else 4.15
        hip=(x,-9.35,z);knee=(x+(2.35 if hind else -.71),-6.05,z)
        hock=(x+(-1.52 if hind else -.30),-2.78,z)
        foot=(x+(-.77 if hind else -.13),-.96,z);toe=(foot[0]+1.72,-.68,z)
        ids=[joint(a,b) for a,b in zip([hip,knee,hock,foot],[knee,hock,foot,toe])]
        if hind:
            # Full high haunch, slim lower thigh and a visible hock break.
            oval(ids[0],(x-.18,-9.04,z),(2.36,3.12,1.36),-.24)
            profile=[(0,0,1.60,1.14),(0,.41,1.51,1.07),(0,.78,1.10,.85),
                     (1,0,.90,.71),(1,.35,.98,.68),(1,.76,.64,.51),
                     (2,0,.61,.50),(2,.36,.48,.41),(2,.78,.43,.39),(2,1,.49,.46)]
        else:
            # The forearm tapers into a fine carpus just above the paw.
            oval(ids[0],(x-.07,-9.15,z),(1.64,2.86,1.21),.09)
            profile=[(0,0,1.29,1.02),(0,.47,1.12,.86),(0,.81,.92,.72),
                     (1,0,.80,.65),(1,.29,.83,.63),(1,.72,.62,.49),
                     (2,0,.51,.44),(2,.48,.45,.40),(2,.84,.42,.39),(2,1,.49,.46)]
        # Plush lower legs keep a continuous taper into the white paws.
        profile=[(bone,t,depth*(1.09 if bone else 1),width*(1.13 if bone else 1))
                 for bone,t,depth,width in profile]
        sculpt_leg(ids, [hip,knee,hock,foot], profile)
        oval(ids[3],(foot[0]+.47,-.69,z),(1.18,.66,.87))
        for n in [-1,0,1]:
            oval(ids[3],(toe[0]-.23-.17*abs(n),-.40,z+n*.36),(.58,.38,.36))
a=(-9.25,-10.25,0)
for j in range(8):
    c=(a[0]-1.76,a[1]-.38-j*.062,.17*math.sin(j*.4))
    b=joint(a,c);r=1.48-j*.055
    tube(b,a,c,r,r-.065);oval(b,c,(r-.055,)*3);a=c
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=bpy.context.selected_objects[0]
bpy.ops.object.join();cat=bpy.context.object
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
cat.data.remesh_voxel_size=.19
bpy.ops.object.voxel_remesh()
sm=cat.modifiers.new('Soft coat silhouette','SMOOTH');sm.factor=.66;sm.iterations=5
bpy.ops.object.modifier_apply(modifier=sm.name)
dec=cat.modifiers.new('Mobile topology','DECIMATE');dec.ratio=.34
bpy.ops.object.modifier_apply(modifier=dec.name)
m=cat.data;m.calc_loop_triangles()
tree=kdtree.KDTree(len(samples))
for i,(p,b) in enumerate(samples):tree.insert(p,i)
tree.balance(); weights=[]
for v in m.vertices:
    ws={}
    for co,i,d in tree.find_n(v.co,12):
        b=samples[i][1];ws[b]=ws.get(b,0)+1/(.1+d*d)**1.65
    total=sum(ws.values());weights.append({b:w/total for b,w in ws.items()})
adj=[[] for v in m.vertices]
for e in m.edges:
    a,b=e.vertices;adj[a].append(b);adj[b].append(a)
for it in range(6):
    out=[]
    for i,w in enumerate(weights):
        d={b:v*.38 for b,v in w.items()}
        for j in adj[i]:
            for b,v in weights[j].items():d[b]=d.get(b,0)+.62*v/len(adj[i])
        out.append(d)
    weights=out
packed=bytearray()
for v,ws in zip(m.vertices,weights):
    sel=sorted(ws,key=ws.get,reverse=True)[:4];total=sum(ws[j] for j in sel)
    mass=[round(255*ws[j]/total) for j in sel];mass[0]+=255-sum(mass)
    packed+=struct.pack('<3h3b4B4B',*(round(q*256) for q in v.co),*(round(q*127) for q in v.normal),*(sel+[0]*4)[:4],*(mass+[0]*4)[:4])
indices=struct.pack('<'+'H'*(3*len(m.loop_triangles)),*[n for tri in m.loop_triangles for n in tri.vertices])
enc=lambda data:base64.b64encode(data).decode()
# A lower-detail surface shares the same skeleton for the software renderer.
tree=kdtree.KDTree(len(m.vertices))
for v in m.vertices:tree.insert(v.co,v.index)
tree.balance()
dec=cat.modifiers.new('Software topology','DECIMATE');dec.ratio=.047
bpy.ops.object.modifier_apply(modifier=dec.name)
low=cat.data;low.calc_loop_triangles();lod=bytearray()
for v in low.vertices:
    _,idx,_=tree.find(v.co)
    lod+=struct.pack('<3h3b',*(round(q*256) for q in v.co),*(round(q*127) for q in v.normal))+packed[idx*17+9:idx*17+17]
lowidx=struct.pack('<'+'H'*(3*len(low.loop_triangles)),*[n for tri in low.loop_triangles for n in tri.vertices])
asset=dict(bones=bones,vertices=enc(packed),indices=enc(indices),lowVertices=enc(lod),lowIndices=enc(lowidx))
Path('tabby-mesh.js').write_text('const tabbyAsset='+json.dumps(asset,separators=(',',':'))+';\n')
print('Cat mesh:',len(packed)//17,'vertices,',len(indices)//6,'triangles; software:',len(lowidx)//6)
