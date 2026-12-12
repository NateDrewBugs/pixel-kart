import math, json
Vr=[(50,563),(50,140),(140,48),(1560,48),(1600,100),(1600,210),(1470,340),(1470,930),(1615,1075),(1760,1075),(1840,1155),(1840,1500),(1800,1600),(1723,1600),(880,760),(840,720),(840,600),(790,555),(610,555),(565,600),(560,1060),(690,1190),(705,1420),(600,1540),(510,1630),(160,1630),(50,1520)]
S=0.62; OX=70; OY=70; K=35/44.0
JOG_AT=10   # insurance: an extra jog in the right-hand run (between Vr[10] and Vr[11])
def tr(p): return (round(OX+S*p[0]),round(OY+S*p[1]))
Vo=[tr(p) for p in Vr]
# insert jog: (1840,1155)->(1840,1280)->(1790,1330)->(1790,1450)->(1840,1500)  [ref coords]
jog=[tr((1840,1280)),tr((1790,1330)),tr((1790,1450))]
VoJ=Vo[:JOG_AT+1]+jog+Vo[JOG_AT+1:]
def segmap(i): return i if i<=JOG_AT else i+3
def cum(V):
    L=[0]
    for i in range(len(V)): L.append(L[-1]+math.dist(V[i],V[(i+1)%len(V)]))
    return L
Lr=cum(Vr); Lo=cum(VoJ); To=Lo[-1]
def proj(p):   # nearest point on the reference polyline: (segment, t, across in ref px)
    best=None
    for i in range(len(Vr)):
        a=Vr[i]; b=Vr[(i+1)%len(Vr)]; dx=b[0]-a[0]; dy=b[1]-a[1]; L2=dx*dx+dy*dy
        t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2)); q=(a[0]+dx*t,a[1]+dy*t); d=math.dist(p,q)
        if best is None or d<best[0]:
            L=math.sqrt(L2); tx,ty=dx/L,dy/L; ac=(p[0]-q[0])*-ty+(p[1]-q[1])*tx
            best=(d,i,t,ac)
    return best[1],best[2],best[3]
def fo(p):
    i,t,ac=proj(p); j=segmap(i)
    if i==JOG_AT:   # inside the split segment: put it on the first piece
        j=i
        L=math.dist(VoJ[j],VoJ[j+1]); full=math.dist(Vr[i],Vr[i+1])*S; return round((Lo[j]+min(L,t*full))/To,4), round(ac*K,1)
    L=math.dist(VoJ[j],VoJ[(j+1)%len(VoJ)]); return round((Lo[j]+t*L)/To,4), round(ac*K,1)
def fref(fr):  # reference f (trace) -> ours, via position
    d=fr*Lr[-1]
    for i in range(len(Vr)):
        if Lr[i+1]>=d:
            u=(d-Lr[i])/(Lr[i+1]-Lr[i]); a=Vr[i]; b=Vr[(i+1)%len(Vr)]; return fo((a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u))[0]
out={}
out['pts']=VoJ; out['T']=round(To)
# start line is Vr[0] = f 0 OK
out['humps']=[fo(p) for p in [(25,390),(72,470),(1611,1527),(1507,1352),(1307,1222),(1195,1040)]]
strips=[fo((x,48))[0] for x in (255,312,541,718,783,1047)]
out['strips']=strips
# flat jump pads: [f, across centre, half width, lift]
pads=[]
for x in (322,795):
    f,_=fo((x,48)); pads.append([round(f-0.0004,4),0,35,1.32])
out['gaps']=[[fo((330,48))[0],fo((503,48))[0]],[fo((802,48))[0],fo((1007,48))[0]]]
# platform
fP,_=fo((1475,635)); out['deck']={'f':fP,'from':round((500-635)*S),'to':round((770-635)*S),'half':round(107*K),'hole':[round((553-635)*S),round((700-635)*S),round(32*K)]}
fh,_=fo((1475,552)); pads.append([round(fh-0.0006,4),0,round(32*K),1.15])
# notches on the start straight + their pads (travel is up the screen: the pad is below each bite)
notch=[]
for (y0,y1,xside,padY) in [(790,820,25,825),(943,967,75,978),(1310,1350,25,1355)]:
    fa,aa=fo((xside,y1)); fb,_=fo((xside,y0)); s=1 if aa>0 else -1
    notch.append([min(fa,fb),max(fa,fb),s,26,1])
    fp,_=fo((xside,padY)); pads.append([fp,s*22,13,0.55])
out['notches']=notch; out['pads']=pads
# narrow neck on the diagonal (the trace: -side under 30 px from ~0.561 to 0.584 of the reference lap)
n0=fref(0.561); n1=fref(0.584); out['neck']=[n0,n1]
# bump bars: [f, across, half]
bars=[]
for (x,y0,y1) in [(220,1592,1622),(251,1617,1647),(236,1640,1670),(283,1625,1670),(308,1592,1630),(355,1617,1647),(379,1592,1622),(412,1640,1670)]:
    f,ac=fo((x,(y0+y1)/2)); bars.append([f,ac,round((y1-y0)/2*K)])
for (y,x0,x1) in [(1132,9,39),(1211,56,88)]:
    f,ac=fo(((x0+x1)/2,y)); bars.append([f,ac,round((x1-x0)/2*K)])
f,ac=fo((560,883)); bars.append([f,0,30])          # the bump after the U-turn: right across
out['bars']=bars
out['arrows']=[fo((672,30)),fo((1143,72))]
out['xs']=[fo(p) for p in [(40,345),(64,700),(40,1430),(1583,150),(1487,815),(552,945),(585,1000),(1832,1232),(1848,1415)]]
out['bricks']=[fo(p) for p in [(1360,40),(735,560),(390,1640),(1665,1075)]]
out['boxes']=[fo((650,48))[0],fo((1470,840))[0],fo((1700,1590))[0],fo((560,700))[0]]
# the bridge: from the diagonal's end straight across to the left leg
out['bridge']=[tr((880,760)),tr((560,760))]
# rails from the trace, per side, merged
tr_=json.load(open('trace.json'))
def railruns(side):
    rs=[];s=None;last=None
    for f,ext in tr_['out']:
        v=ext[side][1]
        if v:
            if s is None: s=f
            last=f
        elif s is not None and f-last>0.008:
            if last-s>0.004: rs.append([s,last])
            s=None
    if s is not None: rs.append([s,last])
    return rs
rails=[]
for side,sg in ((0,-1),(1,1)):
    for a,b in railruns(side):
        fa=fref(a); fb=fref(b)
        if fb>fa: rails.append([fa,fb,sg])
out['rails']=rails
json.dump(out,open('gen.json','w'))
print(json.dumps(out)[:3000])
