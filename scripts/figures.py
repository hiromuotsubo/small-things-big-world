"""Open in Blender's Text Editor and run. Only temporary, isolated scenes
are rendered. All output goes to a staging directory outside dist."""
from pathlib import Path
import bpy, math, traceback
from mathutils import Vector as V
from math import sin,cos,sqrt,pi,atan2

ROOT=Path(bpy.context.space_data.text.filepath if getattr(bpy.context.space_data,"text",None) else __file__).resolve().parents[1]
OUT=ROOT.parent/'bake13'
OUT.mkdir(exist_ok=True)
T=2*pi
def smooth(a,b,p):
    t=max(0,min(1,(p-a)/(b-a)))
    return t*t*(3-2*t)
def mix(a,b,t):return V(a).lerp(V(b),t)
def unit(a):return V(a).normalized()
def bend(a,b,l,m,pole):
    """Two-bone IK. Project the preferred flex direction off the bone axis."""
    a,b=V(a),V(b)
    d=max(.001,(b-a).length)
    axis=unit(b-a)
    u=(d*d+l*l-m*m)/(2*d)
    v=sqrt(max(0,l*l-u*u))
    return a+axis*u+unit(V(pole)-axis*axis.dot(V(pole)))*v

# x right, y down the plate, z towards camera. In Blender, Z is up.
class Stage:
    def __init__(self,name,w,h,cols,rows,world,ax,ay):
        self.name,self.w,self.h,self.cols,self.rows=name,w,h,cols,rows
        self.scale=world/h
        self.ax,self.ay=ax,ay
        self.images={}
        self.textures={}
        self.scene=bpy.data.scenes.new('Miniatures '+name)
        self.mat=[]
        self.origin=V((0,0,0))
    def place(self,index):
        self.origin=V(((index%self.cols+self.ax-self.cols/2)*self.w*self.scale,
                       (index//self.cols+self.ay-self.rows/2)*self.h*self.scale,0))
        self.verts=[];self.faces=[];self.uv=[];self.ids=[]
    def material(self,paint):
        if paint in self.textures:return self.textures[paint]
        m=bpy.data.materials.new('Miniature '+str(paint));m.use_nodes=True
        nodes=m.node_tree.nodes
        bs=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
        bs.inputs['Roughness'].default_value=.54
        if isinstance(paint,str):
            rgb=[int(paint[k:k+2],16)/255 for k in (0,2,4)]
            bs.inputs['Base Color'].default_value=[x**2.2 for x in rgb]+[1]
            if self.name=='flight':
                bs.inputs['Roughness'].default_value=.39
                bs.inputs['IOR'].default_value=1.44
            if paint in ['bcb2a2','e18018','272730','383337']:
                bs.inputs['Metallic'].default_value=.4
                bs.inputs['Roughness'].default_value=.31
        else:
            key=paint[0]
            if key not in self.images:
                path=ROOT/'scripts'/'source'/(key+'.webp')
                self.images[key]=bpy.data.images.load(str(path),check_existing=False)
            img=self.images[key]
            node=nodes.new('ShaderNodeTexImage');node.image=img
            # Lift the dark side of the photographed cloth. Keep its weave.
            tint=nodes.new('ShaderNodeMixRGB')
            tint.inputs[0].default_value=.22
            jacket=(key,paint[1]) in [('climber',161),('climber',303),
                ('rider',180),('rider',295),('hiker',34),('hiker',65)]
            tint.inputs[2].default_value=(.94,.045,.012,1) if jacket else (.068,.108,.17,1)
            if key=='hiker' and len(paint)>5:
                # The middle hiker wears teal. Change pigment, not skin or hair.
                tint.inputs[0].default_value=.78
                tint.inputs[2].default_value=(.008,.39,.52,1)
            m.node_tree.links.new(node.outputs['Color'],tint.inputs[1])
            m.node_tree.links.new(tint.outputs[0],bs.inputs['Base Color'])
        idx=len(self.mat);self.textures[paint]=idx;self.mat.append(m)
        return idx
    def grid(self,n,m,fn,paint):
        i0=len(self.verts);idx=self.material(paint)
        if not isinstance(paint,str):
            key,x,y,w,h=paint[:5]
            W,H=self.images[key].size
        for j in range(m+1):
            for i in range(n+1):
                point,u,v=fn(i/n,j/m)
                a,b,c=self.origin+point
                self.verts.append((a*.005,-c*.005,-b*.005))
                self.uv.append((0,0) if isinstance(paint,str) else ((x+u*w)/W,1-(y+v*h)/H))
                if j and i:
                    k=i0+j*(n+1)+i
                    self.faces.append((k-1,k,k-n-1,k-n-2))
                    self.ids.append(idx)
    def put(self):
        mesh=bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.verts,[],self.faces)
        for mat in self.mat:mesh.materials.append(mat)
        mesh.polygons.foreach_set('material_index',self.ids)
        mesh.polygons.foreach_set('use_smooth',[True]*len(self.ids))
        layer=mesh.uv_layers.new()
        layer.data.foreach_set('uv',[n for f in self.faces for i in f for n in self.uv[i]])
        mesh.update()
        self.add(mesh)
    def add(self,data):
        obj=bpy.data.objects.new(data.name,data)
        self.scene.collection.objects.link(obj)
        return obj
    def draw(self,samples):
        s=self.scene
        cam=self.add(bpy.data.cameras.new('Print camera'));cam.data.type='ORTHO'
        cam.data.ortho_scale=max(self.cols*self.w,self.rows*self.h)*self.scale*.005
        cam.location=(0,-35,0);cam.rotation_euler=(pi/2,0,0);s.camera=cam
        world=bpy.data.worlds.new('Diffuse skylight');s.world=world;world.color=(.74,.78,.86) if self.name=="flight" else (1.12,1.16,1.22)
        for direction,energy in [((-.54,-.72,1),2.3),((.44,.7,.58),1.65),((.8,-1,.56),1.45)]:
            sun=self.add(bpy.data.lights.new('Daylight','SUN'))
            sun.rotation_euler=V(direction).to_track_quat('Z','Y').to_euler()
            sun.data.energy=energy*(1 if self.name=="flight" else 1.25);sun.data.angle=.34
        s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples
        s.cycles.use_denoising=False;s.cycles.max_bounces=1
        s.cycles.use_adaptive_sampling=False
        s.render.resolution_x=self.w*self.cols;s.render.resolution_y=self.h*self.rows
        s.render.resolution_percentage=100;s.render.film_transparent=True
        s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
        s.render.filepath=str(OUT/(self.name+'.png'))
        s.view_settings.view_transform='Standard'
        bpy.ops.render.render(scene=s.name,write_still=True)
    def clear(self):
        objs=list(self.scene.objects)
        data=[o.data for o in objs]
        ids=[self.scene]+objs+data+self.mat+list(self.images.values())
        if self.scene.world:ids.append(self.scene.world)
        bpy.data.batch_remove(ids=ids)

# A closed, textured volume around the joint line, with optional folds.
def tube(a,b,r,R,paint,depth=1,fold=0,axis=None,roundness=.25):
    a,b=V(a),V(b);delta=b-a;d=unit(delta)
    u=unit(axis or d.cross(V((0,0,1))))
    if u.length<.01:u=V((1,0,0))
    v=unit(u.cross(d));u=unit(d.cross(v))
    def ring(i,j):
        angle=i*T
        t=(1-cos(pi*j))*.5
        f=max(.00001,sin(pi*j))**roundness
        size=(r+t*(R-r))*f*(1+fold*sin(t*29+1.6*cos(angle))*sin(13*t+angle))
        return (a+delta*t+size*(u*cos(angle)+v*(depth*sin(angle))),.5+.47*cos(angle),t)
    stage.grid(16 if fold else 12,14 if fold else 9,ring,paint)

def ball(o,r,paint,angle=0):
    x,y,z=o;rx,ry,rz=r
    h=V((-sin(angle),cos(angle),0))*ry
    tube(V(o)-h,V(o)+h,rx,rx,paint,rz/rx,roundness=1)

def limb(a,b,r,R,mat,fold=.085):
    ext=unit(V(b)-V(a))*(R*.62)
    tube(V(a)-ext,V(b)+ext,r,R,mat,1,fold)

red=('climber',161,179,45,38)
trouser=('climber',260,280,55,57)
leather=('climber',265,408,42,39)
skin='eba167'
black='261f1d'
def boot(a,angle=0):
    def place(x,y):
        return V(a)+V((cos(angle)*x-sin(angle)*y,sin(angle)*x+cos(angle)*y,0))
    tube(place(0,-61),place(0,-14),24,26,leather,1,.07)
    tube(place(-22,-22),place(70,-22),24,18,leather,1.12,.06,roundness=.55)
    tube(place(-23,-7),place(69,-7),7,6,black,3.4,roundness=.18)
    for j in range(3):
        limb(place(15+6*j,-47+7*j)+V((0,0,12)),place(24+6*j,-43+7*j)+V((0,0,20)),3,3,'cc9762',0)
# Coordinates follow the gaze, with +x towards the nose. Rotate the whole
# head, including the ears and hairline. Project the nose only at the midline.
def head_model(origin,angle,yaw=0,gear=False):
    ex=V((cos(angle)*cos(yaw),sin(angle)*cos(yaw),sin(yaw)))
    ey=V((-sin(angle),cos(angle),0))
    ez=V((-cos(angle)*sin(yaw),-sin(angle)*sin(yaw),cos(yaw)))
    def pt(x,y,z):return origin+x*ex+y*ey+z*ez
    def form(rows,paint):
        def section(u,v):
            n=v*(len(rows)-1)
            i=min(len(rows)-2,int(n))
            y,x,r,d,nose=[a+(b-a)*(n-i) for a,b in zip(rows[i],rows[i+1])]
            c=cos(T*u)
            return (pt(x+r*c+nose*max(0,c)**25,y,d*sin(T*u)),u,v)
        stage.grid(40,len(rows)-1,section,paint)
    def mark(a,b,r,R,col):
        tube(pt(*a),pt(*b),r,R,col,roundness=.65)
    skin='f4ad79'
    hair='46281d'
    form([(-44,-5,1,1,0),(-40,-6,21,19,0),(-29,-4,34,30,0),
          (-16,-3,39,34,0),(-5,-2,39,35,1),(0,-2,37,34,2),
          (7,-1,37,33,6),(12,1,35,32,10),(15,2,33,31,3),
          (20,5,31,29,1),(23,6,30,28,2),(27,9,25,25,0),
          (33,12,23,22,0),(39,16,16,15,0),(41,18,9,8,0),(42,19,1,1,0)],skin)
    for side in [-1,1]:
        z=side*18
        mark((30,-6,z),(35,-8,side*10),2.5,1.8,'562c22')
        mark((31,1,z),(34,1,side*13),2.2,1.7,'261b19')
        mark((33,23,side*12),(38,23,0),1.3,1.3,'9b4631')
        mark((-4,0,side*33),(0,18,side*32),6,5,'f5a475')
        mark((-4,4,side*38),(-1,11,side*38),2,1,'b66044')
    if gear:
        form([(-53,-5,3,3,0),(-49,-5,23,22,0),(-40,-5,35,33,0),
              (-27,-5,44,40,0),(-12,-4,48,43,0),(-8,-4,50,45,0),(-5,-4,48,43,0)],'ffefcd')
        mark((-40,-8,0),(-30,13,0),15,12,'283546')
        for side in [-1,1]:
            mark((-39,-7,side*25),(24,-4,side*36),6,6,'223247')
            mark((-6,-4,side*38),(-5,18,side*35),11,9,'273649')
            mark((28,34,side*9),(-3,12,side*37),3,4,'3b3131')
        for offset,size,material in [(33,14,'31252a'),(39,11,'e18018')]:
            mark((offset,-1,-31),(offset,-1,31),size,size,material)
        return
    # Parted fringe, temples and short nape, leaving the lower ear visible.
    form([(-51,-4,1,1,0),(-46,-5,25,23,0),(-37,-6,37,32,0),
          (-26,-6,43,37,0),(-19,-7,44,39,0),(-13,-12,37,38,0),
          (-6,-19,28,36,0),(7,-22,23,32,0),(20,-24,16,26,0),
          (27,-26,8,16,0),(28,-26,1,1,0)],hair)
    for sign in [-1,1]:
        mark((8,-26,sign*29),(6,5,sign*34),10,3,hair)
        for i in range(4):
            mark((34-i*4,-24-i*5,sign*(5+i*5)),(-18,-25+i*3,sign*(28+i*3)),9,6,'603621' if i%2 else '4e2c20')
    mark((29,-38,4),(40,-18,13),9,3,hair)
    mark((19,-43,-21),(37,-24,-4),11,6,'593320')

def climber(p):
    e=smooth
    grip=e(.199,.369,p)*(1-e(.906,.987,p))
    near=e(.246,.389,p)*(1-e(.89,.968,p))
    look=e(.13,.28,p)*(1-e(.7,.839,p))
    hang=e(.415,.55,p)*(1-e(.79,.897,p))
    step=e(.29,.434,p)*(1-e(.837,.976,p))
    # Feet stay pinned. Knees compress after contact, then recover.
    fall=e(.887,.924,p)*(1-e(.924,.976,p))
    recover=sin(pi*e(.953,1,p))
    load=e(.3,.42,p)*(1-e(.42,.53,p))
    kick=sin(19*p-8)*hang
    hip=V((-159-38*hang,310+48*fall-8*recover+16*load-19*grip,0))
    shoulder=hip+V((29-14*hang+17*fall,-156-10*grip+6*fall,0))
    for side in [-1,1]:
        start=hip+V((side*13,0,side*35))
        if side<0:
            ankle=V((-224-36*hang-36*kick,524-49*hang,side*32))
        else:
            ankle=V((-116+99*step-35*hang,524-112*step+39*kick,side*41))
        knee=bend(start,ankle,136,134,(1,-.04,side*.17))
        limb(start,knee,45,33,trouser)
        limb(knee,ankle,34,25,('climber',159,403,43,57))
        boot(ankle+V((0,44,0)),(.44*hang if side<0 else -.34*step))
    ball(hip,(65,49,62),trouser)
    tube(shoulder+V((0,-40,0)),hip+V((0,21,0)),59,55,red,1.11,.075)
    ball(shoulder+V((-54,57,0)),(52,92,70),('climber',40,178,57,132),.17)
    ball(shoulder+V((-76,14,0)),(47,34,76),('climber',53,165,50,39),-.32)
    for k in [0,1]:
        limb(shoulder+V((-92,35+k*58,66)),hip+V((39,-106+k*72,42)),7,7,'352821',0)
    tube(hip+V((0,-32,0)),hip+V((0,-16,0)),60,62,'302721',1.21)
    neck=shoulder+V((21,-81,9))
    limb(shoulder+V((9,-20,6)),neck,24,21,'e89966',0)
    ball(shoulder+V((7,-31,0)),(45,15,48),'fbd48d',-.11)
    head_model(neck,.09-.49*look,.31)
    for side,w in [(-1,grip),(1,near)]:
        a=shoulder+V((-side*15,0,side*52))
        hand=mix((-17-side*24,287+side*22,side*70),(-3+side*7,42+side*37,side*20),w)
        hand.x+=44*sin(pi*w)
        elbow=bend(a,hand,110,109,(.68,1,side*.69))
        limb(a,elbow,32,27,red)
        limb(elbow,hand,27,19,('climber',303,144,25,35))
        d=unit(hand-elbow)
        limb(hand-d*22,hand-d*14,21,21,'812618',0)
        ball(hand,(20,22,19),'f1a267',-.41)
        for j in range(4):
            tip=hand+V((10,8*j-14,19))
            limb(tip-V((9,0,0)),tip+V((7,-4,0)),5,4,'ffbb82',0)
        ball(hand+V((-17,-9,16)),(8,14,7),skin,.42)

def sheet(name,shape,times,fn,samples):
    global stage
    stage=Stage(name,*shape)
    try:
        for j,p in enumerate(times):
            stage.place(j);fn(p);stage.put()
        stage.draw(samples)
    finally:stage.clear()

def walker(args):
    # Inputs are screen-plane foot pins sampled from the actual treads.
    feet,stride,twist,lean,teal,*recovery=args
    # After the trailing foot lands the legs stay in the same IK solution.
    # Bend into the pack, inhale briskly and let the second breath subside.
    t=recovery[0] if recovery else 0
    def pulse(a,b,c):
        return smooth(a,b,t)*(1-smooth(b,c,t))
    bow=smooth(0,.145,t)*(1-.17*smooth(.25,.51,t))*(1-smooth(.82,1,t))
    def breath(lag):
        return pulse(.12+lag,.255+lag,.47+lag)+.76*pulse(.46+lag,.60+lag,.804+lag)
    air=breath(0)
    fatigue=bow-.49*air
    droop=smooth(.01,.16,t)*(1-smooth(.78,1,t))-.56*breath(.04)
    dye=('teal',) if teal else ()
    coat=('hiker',65,293,124,38)+dye
    pants=('hiker',156,357,45,108)
    for i,(x,y,lift) in enumerate(feet):
        side=2*i-1
        start=V((side*39,0,twist*side*23))
        ankle=V((x,y-44,(y-232)*.38+32*lift))
        knee=bend(start,ankle,166,162,(side*.135,-.46,-1))
        limb(start,knee,42,34,pants)
        limb(knee,ankle,35,29,pants)
        shoe=V((x,y-30,ankle.z))
        ball(shoe,(32,30,57),('hiker',147,524,42,40),side*.05)
        ball(shoe+V((0,17-12*lift,29)),(28,13+12*lift,39),'38251c')
        for j in range(3):
            band=shoe+V((0,10+j*6,65))
            limb(band-V((17,0,0)),band+V((17,0,0)),2,2,'624636',0)
    shoulder=V((-stride*17+lean*7,-166+18*abs(stride),-33-21*abs(stride)))
    shoulder+=V((7*fatigue,32*bow-25*air,-64*fatigue))
    tube(shoulder+V((0,-40,0)),V((0,27,0)),75+6*air,86,coat,.81+.06*air,.047)
    limb(shoulder,shoulder+V((0,-75,0)),26,23,'ec9967',0)
    head_model(shoulder+V((6*lean+8*droop,-92+23*droop,-6-40*droop)),stride*.1+.16*droop,-pi/2+.24*stride+.38*lean+.23*droop)
    ball(shoulder+V((0,-34,19)),(58,17,55),'ffc454',.12*stride)
    for side in [-1,1]:
        swing=side*stride
        a=shoulder+V((76*side,6-11*swing,-side*twist*34))
        hand=shoulder+V((side*(101+10*abs(swing)),158-54*abs(swing)-26*swing,-129*swing-6))
        a+=V((side*(7*air+3*bow),6*bow-14*air,0))
        hand+=V((side*(5*bow+4*air),-24*bow+16*air,-45*bow+27*air))
        elbow=bend(a,hand,91,89,(side*(.69+1.2*bow+.6*air),.39,1))
        limb(a,elbow,31,27,('hiker',34,193,31,70)+dye)
        limb(elbow,hand,27,21,coat)
        ball(hand,(21,29,27),'d08a49',side*.1)
        limb(a+V((-17*side,-17,25)),V((side*37,-88,69)),11,9,leather)
    # The straps take up the weight a beat after the shoulders rise.
    pack=shoulder+V((8*stride,66-23*fatigue+12*(air-breath(.031)),86+20*fatigue))
    axis=V((0,cos(.39*fatigue),sin(.39*fatigue)))
    tube(pack-axis*69,pack+axis*69,55,64,('hiker',93,157,92,123),.62,.026,roundness=.34)
    for side in [-1,1]:
        anchor=pack+V((34*side,-14*fatigue,35))
        limb(anchor-axis*52,anchor+axis*55,6,6,'452918',0)
        ball(anchor+V((0,-15,5)),(8,7,4),'c99761')

def snowboard(p):
    e=smooth
    turn=sin(T*e(.294,.895,p))*sin(pi*e(.294,.895,p))
    carve=e(.315,.49,p)*(1-e(.56,.661,p))
    slip=e(.549,.712,p)
    slam=e(.64,.705,p)*(1-e(.706,.805,p))
    rebound=sin(pi*e(.69,.795,p))
    lift=e(.599,.742,p)-.17*e(.747,.85,p)
    angle=-.087+turn*.31+.59*lift
    tilt=.26+.34*carve+.31*lift
    yaw=.4+turn*.49-.17*slip
    axis=V((cos(angle)*cos(yaw),sin(angle)*cos(yaw),sin(yaw)))
    up=V((-sin(angle),cos(angle),0))
    normal=unit(axis.cross(up))
    flat=normal*cos(tilt)+up*sin(tilt)
    down=up*cos(tilt)-normal*sin(tilt)
    mid=V((94*slip,-15-224*lift-36*rebound,0))
    def point(x,y,z):
        return mid+axis*x+down*y+flat*z
    def board(i,j):
        x=2*j-1
        return (point(192*x,8*sin(i*T)-21*abs(x)**7,49*cos(i*T)*max(.0001,1-x**12)**.5),i,j)
    stage.grid(18,36,board,('rider',174,348,125,13))
    for side in [-1,1]:
        for j in range(12):
            def edge(a):
                t=2*a/12-1
                return point(t*191,-21*abs(t)**7,side*48*sqrt(1-t**12))
            limb(edge(j),edge(j+1),1.9,1.9,'bcb2a2',0)
    hip=mix((-33+turn*42,-178+carve*41,0),(3,-62+slam*8,24),slip)
    torso=-.26-.37*turn-.24*carve-1.25*slip
    spine=V((sin(torso),-cos(torso),-.12))
    across=V((cos(torso),sin(torso),.17))
    shoulder=hip+spine*118
    jacket=('rider',180,115,53,46)
    pants=('rider',198,224,39,60)
    tube(hip-spine*24,shoulder+spine*36,66,66,jacket,.95,.069)
    for sign in [-1,1]:
        foot=point(sign*72,-30,4)
        knee=bend(hip+across*sign*32,foot,107,110,(-.4+sign*.25,-.56*slip,1))
        limb(hip+across*sign*32,knee,41,32,pants)
        limb(knee,foot,34,26,pants)
        ball(foot,(30,25,43),'201d20',angle)
        for pad in [0,1]:
            a=foot+down*(-8+pad*13)+flat*34
            limb(a-23*axis,a+23*axis,5,5,'575154',0)
        strap=across*sign*39+V((0,0,48))
        limb(hip+strap+spine*8,shoulder+strap+spine*7,7,9,'251e20',0)
        start=shoulder+sign*across*57
        # Catch the edge with the trailing arm and open both palms at impact.
        pose=shoulder+V((sign*171,71-71*sign+turn*45*sign,45*sign))
        hand=mix(pose,(-141+sign*94,-42-18*rebound,sign*154),e(.536,.711,p))
        elbow=bend(start,hand,87,85,(sign*.5,.51,-1))
        limb(start,elbow,33,28,jacket)
        limb(elbow,hand,28,21,('rider',295,89,45,34))
        ball(hand,(22,26,28),'302b2e',-.4+sign*.5)
        ball(hand+V((-12,-8,13)),(11,18,12),'29262c')
    for height in [23,92]:
        y=hip+spine*height+V((0,0,61))
        limb(y-across*41,y+across*41,6,6,black,0)
        ball(y,(9,6,6),'827669')
    ball(shoulder+spine*23,(60,40,61),jacket,torso)
    head=shoulder+spine*84+V((-6,0,33))
    limb(shoulder+spine*12,head,34,29,'29212a')
    face=torso*.59+.07*turn+.03
    head_model(head,face,pi-.67-.25*turn,gear=True)

def bird(j):
    # The hand wing trails the arm wing at both stroke reversals.
    # A pair of rolled cocoa ribbons unwinds at the shoulder. The
    # outer primaries are the last to emerge. Last pose matches bird 50.
    opening=j>=125
    f=(j-125)/25 if opening else 1
    if opening:j=50
    bank=(j//25-2)*.33
    phase=(j%25)*T/24
    glide=j%25==24
    upper=.05 if glide else .19+.92*sin(phase)
    tip=.01 if glide else .12+1.09*sin(phase-.76)
    def rot(x,y,z):return V((x,y*cos(bank)-z*sin(bank),z*cos(bank)+y*sin(bank)))
    # Keep the same moulded chocolate throughout the curl, stroke and glide.
    # Warm cut faces catch the key light above dark cocoa in the grooves.
    def wing(side,d):
        u=min(1,d/.47)
        v=max(0,(d-.47)/.53)
        extended=rot(2+5*sin(u*2)-26*v**1.7,
          side*(31*cos(upper)*u+42*cos(tip)*v),
          31*sin(upper)*u+42*sin(tip)*v)
        if not opening:return extended
        lift=smooth(.02+.26*d,.81+.19*d,f)
        theta=d*4.3
        curl=V((10-31*d,side*(5+10*sin(theta)),8*(1-cos(theta))))
        return mix(curl,extended,lift)+V((0,0,27*sin(pi*lift)*d))
    for side in [-1,1]:
        for i in range(12):
            t=i/12
            a=wing(side,t*.63)
            b=wing(side,.41+.59*t)
            a.x-=10-5*t
            b.x-=17*(1-t)
            tube(a,b,5.3,1.6,'754632' if i%2 else '603928',.36,roundness=.55)
        def cover(x,t):
            a=wing(side,t)
            a.x+=cos(T*x)*(13-7*t)*(1-t**3)
            a.z+=sin(T*x)*(4-3.5*t)
            return a,t,x
        stage.grid(12,22,cover,'734330')
        fork=smooth(.32,.96,f)
        tube(rot(-11,side*2,0),rot(-23-24*fork,side*(10+5*cos(phase)*int(not glide))*fork,2),6,1,'583120',.46)
    tube(rot(-25,0,0),rot(21,0,0),6,9,'663c2a',1.16,roundness=.86)
    head=smooth(.27,.87,f)
    ball(rot(11+3*head,0,-3),(9,8,7),'7a4832')
    ball(rot(11+8*head,0,3),(9,7,8),'693d2a')
    if head>.001:
        tube(rot(22,0,3),rot(22+12*head,0,3),4,.4,'532b1b')
        ball(rot(11+8*head,3,9),(1.8*head,)*3,'c8ac8b')

def run():
    import json
    poses=json.loads((OUT/'poses.json').read_text())
    # The fall has finer spacing than the approach.
    jobs=[
        ('flight',(108,184,13,12,174,.54,.5),range(151),bird,9),
        ('climb',(172,224,8,8,750,.67,.104),[.125+.875*i/63 for i in range(64)],climber,10),
        ('ride',(224,178,8,8,503,.5,.864),[.29+.26*i/18 if i<18 else .55+.3*(i-18)/45 for i in range(64)],snowboard,10)]
    # Bake a few rows per render so the full walk never occupies the scene.
    for i in range(0,len(poses),60):
        jobs.append(('walk%d'%(i//60),(98,180,10,6,745,.5,.45),poses[i:i+60],walker,6))
    for name,shape,frames,actor,samples in jobs:
        (OUT/'progress.txt').write_text(name)
        if not (OUT/(name+'.png')).exists():
            sheet(name,shape,frames,actor,samples)
try:
    run()
    (OUT/'progress.txt').write_text('done')
except Exception:
    (OUT/'progress.txt').write_text(traceback.format_exc())
