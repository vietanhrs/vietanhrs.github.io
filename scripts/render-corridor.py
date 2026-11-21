"""Original offline ray/plane material study. No browser, reference image or remote assets."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from pathlib import Path
OUT=Path(__file__).resolve().parents[1]/'public'
def render(w,h,portrait):
 rng=np.random.default_rng(901 if portrait else 902)
 yy,xx=np.mgrid[0:h,0:w]; u=xx/w; v=yy/h
 # Off-axis pinhole camera: a narrow utility passage, not nested rectangles.
 vx=.61 if portrait else .63; vy=.42
 dx=(u-vx)*(1.65 if portrait else 2.8); dy=(v-vy)*1.8
 tx=2.1/np.maximum(abs(dx),.0001); ty=np.where(dy>0,1.8,2.2)/np.maximum(abs(dy),.0001)
 t=np.minimum(np.minimum(tx,ty),19.); wall=(tx<ty)&(tx<19); floor=(ty<=tx)&(dy>0)&(ty<19); ceiling=(ty<=tx)&(dy<=0)&(ty<19)
 X=dx*t; Y=dy*t; Z=t
 noise=np.zeros((h,w))
 for sz,amp in [(12,9),(45,7),(160,4),(700,2)]:
  n=Image.fromarray(rng.integers(0,255,(sz,max(4,int(sz*w/h))),dtype=np.uint8)).resize((w,h),Image.Resampling.BILINEAR)
  noise+=(np.asarray(n).astype(float)/255-.5)*amp
 light=13+43*np.exp(-((Z-11)/7)**2)+24*np.exp(-((Z-4)/2)**2)*(X<0)
 light+=noise
 seams=(np.mod(Z+.15*np.sin(Y*3),3.7)<.045)&wall
 joints=(abs(np.mod(Y+2.2,1.15)-.58)<.014)&wall
 streak=(np.sin(Z*22+np.sin(Z*9)*2)> .94)&wall
 light-=seams*15+joints*7+streak*(3+np.maximum(Y,0)*2)
 light=np.where(floor,light*.55+12*np.exp(-((X-.45)/.5)**2)*(np.sin(Z*11)**2),light)
 light=np.where(ceiling,light*.4,light)
 rgb=np.stack([light*.80,light*.94,light],axis=2)
 rgb+=np.exp(-((u-vx)/.19)**2-((v-.44)/.31)**2)[:,:,None]*np.array([10,14,12])
 im=Image.fromarray(np.uint8(np.clip(rgb,0,255))); d=ImageDraw.Draw(im)
 def p(x,y,z): return (int((vx+x/z/(1.65 if portrait else 2.8))*w),int((vy+y/z/1.8)*h))
 # Uneven conduits, recessed door jambs and a far service doorway provide scale.
 for z in [3.8,7.9,12.6]:
  for x in [-2.06,2.06]:
   d.line([p(x,-1.7,z),p(x,1.8,z)],fill=(11,16,18),width=max(2,int(w/z/25)))
   d.line([p(x,-1.7,z+.08),p(x,1.8,z+.08)],fill=(69,76,71),width=max(1,int(w/z/90)))
 d.polygon([p(-.68,-.55,18),p(.72,-.55,18),p(.72,1.8,18),p(-.68,1.8,18)],fill=(94,110,98))
 d.polygon([p(-.58,-.47,17.9),p(.60,-.47,17.9),p(.60,1.8,17.9),p(-.58,1.8,17.9)],fill=(17,26,27))
 # Single practical warm tube and localized bloom, never flickering.
 lamp=[p(-1.96,-1.5,5),p(-1.96,-1.5,7.4)]
 glow=Image.new('RGB',(w,h)); gd=ImageDraw.Draw(glow); gd.line(lamp,fill=(210,180,107),width=max(4,w//90))
 glow=glow.filter(ImageFilter.GaussianBlur(w/35)); im=Image.fromarray(np.uint8(np.clip(np.asarray(im).astype(float)+np.asarray(glow)*1.8,0,255))); d=ImageDraw.Draw(im)
 d.line(lamp,fill=(196,186,142),width=max(2,w//300))
 # The mass interrupts the far light, asymmetrical and partly hidden by right jamb.
 pts=[(.65,.29),(.69,.27),(.71,.30),(.705,.35),(.75,.39),(.77,.49),(.79,.63),(.73,.71),(.60,.69),(.615,.57),(.60,.47),(.625,.40),(.63,.34)]
 if portrait: pts=[(x-.035,y+.035) for x,y in pts]
 # Smooth an irregular closed contour; soft edge and folds avoid a polygon icon.
 curve=[]
 for i in range(len(pts)):
  a,b,c,e=[np.array(pts[j%len(pts)]) for j in [i-1,i,i+1,i+2]]
  for t0 in np.linspace(0,1,18):
   q=.5*((2*b)+(-a+c)*t0+(2*a-5*b+4*c-e)*t0*t0+(-a+3*b-3*c+e)*t0**3)
   curve.append((int(q[0]*w),int(q[1]*h)))
 mask=Image.new('L',(w,h)); ImageDraw.Draw(mask).polygon(curve,fill=255)
 mask=mask.filter(ImageFilter.GaussianBlur(w/850))
 alpha=np.asarray(mask)/255
 base=np.asarray(im).astype(float)
 folds=(np.sin(u*210+v*17)+np.sin(u*83-v*11))*1.2
 mass=np.stack([7+folds,12+folds,14+folds],axis=2)
 base=base*(1-alpha[:,:,None])+mass*alpha[:,:,None]
 shadow=np.exp(-((u-.70)/.12)**2-((v-.75)/.06)**2)*.65
 base*=1-shadow[:,:,None]
 im=Image.fromarray(np.uint8(np.clip(base,0,255))); d=ImageDraw.Draw(im)
 # Foreground occlusion stays visible in portrait as a worn door edge.
 edge=.91 if portrait else .90
 d.polygon([(int(edge*w),0),(w,0),(w,h),(int((edge-.035)*w),h)],fill=(7,13,15))
 d.line([(int(edge*w),0),(int((edge-.035)*w),h)],fill=(46,52,48),width=max(2,w//230))
 arr=np.asarray(im).astype(float)
 vignette=np.clip(1-.65*((u-.54)**2+(v-.45)**2),.3,1)
 arr*=vignette[:,:,None]; arr+=rng.normal(0,1.05,(h,w,1))
 im=Image.fromarray(np.uint8(np.clip(arr,0,255)))
 name='corridor-portrait.webp' if portrait else 'corridor-landscape.webp'
 im.save(OUT/name,quality=91)
 print(name,w,h,(OUT/name).stat().st_size)
render(1600,1000,False)
render(780,1500,True)
