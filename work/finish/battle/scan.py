from pathlib import Path
from PIL import Image
d=Path(__file__).resolve().parent
for p in d.glob("*.png"):
 if p.stem not in ("archive","leviathan","briar","sentinel","diver","bailiff","conductor"): continue
 a=Image.open(p).getchannel("A").point(lambda x:255 if x>64 else 0)
 w,h=a.size
 print(p.stem,w,h)
 for axis,(n,z) in enumerate(zip((w,h),a.getprojection())):
   c=[i for i,b in enumerate(z) if not b and n*.38<i<n*.62]
   print('axis',axis,[c[0],c[-1]] if c else "overlap")
 for j in [0,1]:
   for i in [0,1]:
     l,t,r,b=a.crop((i*w//2,j*h//2,(i+1)*w//2,(j+1)*h//2)).getbbox()
     print([l+i*w//2,t+j*h//2,r-l,b-t],end=' ')
   print()
