"""Cuts the logo out of its cream background: transparent PNG/WebP, plus the network mark alone."""
import sys; from pathlib import Path; from PIL import Image; import numpy as np
R=Path(__file__).resolve().parents[1]; im=np.asarray(Image.open(R/"film/public/brand/ariel-nevo-logo.png").convert("RGB")).astype(float)
bg=np.median(im[:60,:60].reshape(-1,3),axis=0); print("bg",bg,im.shape)
d=np.abs(im-bg).max(axis=2); a=np.clip((d-10)/60,0,1)
# letters inside the dark tiles are white by design and stay opaque
H,W=a.shape; k=W/1254
for x,y,w,h in ((655,781,265,214),(920,781,247,214)):
    a[int((y+14)*k):int((y+h-14)*k),int((x+14)*k):int((x+w-14)*k)]=1
A=a[...,None]; rgb=np.where(A>.02,(im-bg*(1-A))/np.maximum(A,.02),im); rgb=np.clip(rgb,0,255)
out=Image.fromarray(np.dstack([rgb,a*255]).astype("uint8"),"RGBA"); D=R/"site/docs/media/img"
c=lambda x0,y0,x1,y1: out.crop(tuple(int(v*k) for v in (x0,y0,x1,y1)))
full=c(84,190,1170,1092); full.resize((720,round(720*full.height/full.width)),Image.LANCZOS).save(D/"logo.webp",quality=92)
word=c(84,690,1170,1040); word.resize((560,round(560*word.height/word.width)),Image.LANCZOS).save(D/"logo-word.webp",quality=92)
t=Image.new("RGBA",(1500,950),(248,250,252,255)); t.alpha_composite(full,(40,20)); t.alpha_composite(word,(60,0)) if False else None; t.save(sys.argv[1])
