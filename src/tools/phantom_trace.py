import math, json
import numpy as np
from PIL import Image
im=np.array(Image.open('/mnt/user-data/uploads/9ff3ddee-image.webp').convert('RGB')).astype(int)
H,W,_=im.shape
V=[(50,563),(50,140),(140,48),(1560,48),(1600,100),(1600,210),(1470,340),(1470,930),(1615,1075),(1760,1075),(1840,1155),(1840,1500),(1800,1600),(1723,1600),(880,760),(840,720),(840,600),(790,555),(610,555),(565,600),(560,1060),(690,1190),(705,1420),(600,1540),(510,1630),(160,1630),(50,1520)]
pts=[];L=[0]
for i in range(len(V)):
    a=V[i];b=V[(i+1)%len(V)];d=math.dist(a,b);n=max(1,int(d/4))
    for k in range(n): pts.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,(b[0]-a[0])/d,(b[1]-a[1])/d))
T=len(pts)*4
def px(x,y):
    x=int(round(x));y=int(round(y))
    if x<0 or y<0 or x>=W or y>=H: return (0,0,0)
    return tuple(im[y,x])
def beige(c): return c[0]>190 and c[1]>170 and c[2]>110 and c[0]-c[2]>40
def dark(c): return sum(c)<60
out=[]
for i,(x,y,tx,ty) in enumerate(pts):
    nx,ny=-ty,tx
    ext=[]
    for s in (-1,1):
        e=0
        for d in range(0,140):
            if dark(px(x+nx*s*d,y+ny*s*d)): break
            e=d
        rail=any(beige(px(x+nx*s*dd,y+ny*s*dd)) for dd in range(max(0,e-8),e+1))
        ext.append((e,rail))
    out.append((i*4/T,ext))
json.dump({'T':T,'out':out},open('trace.json','w'))
# summarise runs
def runs(sel):
    r=[];s=None
    for i,(f,ext) in enumerate(out):
        v=sel(ext)
        if v and s is None: s=f
        if not v and s is not None: r.append((round(s,3),round(f,3))); s=None
    if s is not None: r.append((round(s,3),1.0))
    return r
print('T',T)
print('rail -side',runs(lambda e:e[0][1]))
print('rail +side',runs(lambda e:e[1][1]))
print('narrow/notch - (<30)',runs(lambda e:e[0][0]<30))
print('narrow/notch + (<30)',runs(lambda e:e[1][0]<30))
print('wide - (>60)',runs(lambda e:e[0][0]>60))
print('wide + (>60)',runs(lambda e:e[1][0]>60))
