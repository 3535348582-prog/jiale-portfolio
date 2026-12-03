"""Two-second, silent owner ident. One intact engraving stays in camera from
the first eyelid reveal to the final close pass. All light is baked offline.
"""
from pathlib import Path
from functools import lru_cache
import subprocess
import sys
import cv2
import numpy as np
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
ART=ROOT/'assets/listening-orbit/entry-art'
FPS,CUT,END=144,277,288
cv2.setNumThreads(3)
art=cv2.cvtColor(np.array(Image.open(ROOT/'tools/artwork/leo-charge-air.png').convert('RGB')),cv2.COLOR_RGB2BGR)
pyramid=[art]
for _ in range(3):pyramid.append(cv2.pyrDown(pyramid[-1]))

def ease(t,a,b):
    u=np.clip((t-a)/(b-a),0,1)
    return u*u*(3-2*u)

# Upper and lower eyelids traced on the native engraving. The eyelid travels
# over the original iris and pupil rather than introducing separate eye sprites.
lid_x=np.array([474,482,492,504,517,529,539,548],np.float32)
upper=np.array([498,499,502,506,513,520,525,529],np.float32)
lower=np.array([498,507,521,532,536,535,532,529],np.float32)
eye_axis=585.5

@lru_cache(maxsize=8)
def screen_grid(w,h):
    xs,ys=np.meshgrid(np.linspace(0,w-1,1+w//6),np.linspace(0,h-1,1+h//6))
    return xs.astype('float32'),ys.astype('float32')

NOSE=(585.5,643.)
def camera_scale(w,h,t):
    base=min(w*.80/1060,h*.70/1280)
    # End just past the first paw crossing, independently in each aspect ratio.
    contact=min(w*.5/413,h*.5/653)
    approach=ease(t,1.29,1.82)
    sprint=np.clip((t-1.42)/(CUT/FPS-1.42),0,1)
    return base*(1+.23*approach)+(contact*2.15-base*1.23)*sprint**2.4

def displacement(x,y,t):
    def weight(cx,cy,rx,ry):
        return np.exp(-((x-cx)/rx)**2-((y-cy)/ry)**2)
    tuck=ease(t,.66,1.14)*(1-ease(t,1.20,1.57))
    load=ease(t,.97,1.23)*(1-ease(t,1.23,1.60))
    strike=ease(t,1.19,1.72)
    follow=ease(t,1.32,1.82)
    trail=ease(t,1.43,1.87)
    near=weight(799,1030,207,240)
    wrist=weight(883,882,140,225)
    shoulder=weight(915,678,167,175)
    far=weight(263,832,194,232)
    hind=weight(479,1092,165,244)
    mane=weight(598,313,308,204)
    dx=near*(-70*tuck+strike*(25+.31*(x-799)))+wrist*(-25*tuck+11*strike)
    dy=near*(-113*tuck+strike*(127+.32*(y-1020)))+wrist*(-32*tuck+58*strike)
    dy+=shoulder*(53*load-24*follow)+far*(39*follow-17*load)-36*hind*follow-19*mane*trail
    dx+=shoulder*9*follow-far*16*follow
    face=ease(np.hypot((x-NOSE[0])/209,(y-575)/241),.92,1.34)
    return dx*face,dy*face

def render(w,h,t):
    if t>=CUT/FPS:return np.zeros((h,w,3),np.uint8)
    x,y=screen_grid(w,h)
    scale=camera_scale(w,h,t)
    target_x=(x-w*.5)/scale+NOSE[0]
    target_y=(y-h*.5)/scale+NOSE[1]
    sx,sy=target_x,target_y
    for _ in range(7):
        dx,dy=displacement(sx,sy,t)
        sx,sy=target_x-dx,target_y-dy
    # Resize a displacement field only: native screen coordinates stay exactly
    # registered at the centre and the pupil highlight doesn't shift with LOD.
    m=cv2.resize(np.stack((sx-target_x,sy-target_y),-1).astype(np.float32),(w,h))
    m[:,:,0]+=(np.arange(w,dtype='float32')-w*.5)/scale+NOSE[0]
    m[:,:,1]+=((np.arange(h,dtype='float32')-h*.5)/scale+NOSE[1])[:,None]
    lod=np.clip(np.log2(1/scale),0,3);level=int(lod)
    frame=cv2.remap(pyramid[level],m/2**level,None,cv2.INTER_CUBIC)
    if lod-level>.001:
        nxt=cv2.remap(pyramid[level+1],m/2**(level+1),None,cv2.INTER_LINEAR)
        frame=cv2.addWeighted(frame,1-lod+level,nxt,lod-level,0)
    gray=cv2.cvtColor(frame,cv2.COLOR_BGR2GRAY).astype('float32')/255
    def spot(px,py,rx,ry):
        return np.exp(-.5*((sx-px)/rx)**2-.5*((sy-py)/ry)**2)
    def full(v):
        return cv2.resize(np.float32(v),(w,h),interpolation=cv2.INTER_LINEAR)
    body=ease(t,.67,1.10)
    brow=spot(661,465,66,39)*ease(t,.63,.82)
    mane=spot(714,244,156,170)*ease(t,.73,1.02)
    shoulder=spot(897,685,132,164)*ease(t,.88,1.25)
    paw=spot(798,1044,119,105)*ease(t,1.18,1.66)
    key=brow*.47+mane*1.44+shoulder*.73+paw*.96
    shadow=1-.60*spot(358,600,190,364)
    diffuse=full(.87*body*shadow+.26*key)
    gold=full(key)
    face_fill=full(body*spot(585,587,132,156))
    cuts=np.maximum(0,gray-.14)
    ridge=np.maximum(0,gray-cv2.GaussianBlur(gray,(0,0),max(.8,2.3*scale)))
    # Spill belongs to the air surrounding the sculpture; deep engraved
    # lines on the face keep their dark values even at the peak.
    ray=np.exp(-.5*((sx-807+.30*(sy-185))/117)**2)
    ambient=full(body*(.13*ray+.075*mane))
    tissue=np.clip(gray*12,0,1)
    out=np.empty_like(frame,dtype=np.float32)
    for c,tint in enumerate((.48,.80,1.)):
        out[:,:,c]=frame[:,:,c]*diffuse+tint*(gold*(255*cuts+345*ridge)+face_fill*(33*cuts+92*ridge)+ambient*259*(1-.93*tissue))
    if t<1.60:
        ex=eye_axis-np.abs(m[:,:,0]-eye_axis)
        top=np.interp(ex,lid_x,upper).astype('float32')
        bottom=np.interp(ex,lid_x,lower).astype('float32')
        height=bottom-top
        opened=ease(t,.15,.54)
        lip=bottom-height*opened
        yy=m[:,:,1]
        feather=max(.55,.70/scale)
        extent=np.clip(height/(feather*1.8),0,1)
        # A stationary lower rim and a rising upper lid, both tied to the art.
        lid=np.exp(-.5*((yy-lip)/feather)**2)*extent
        aperture=np.clip(.5+(yy-lip)/feather,0,1)*np.clip(.5+(bottom-yy)/feather,0,1)*extent*opened
        gloss=np.clip((gray-.085)/.55,0,1)
        reflected=np.exp(-.5*((ex-508)/1.6)**2-.5*((yy-513)/1.5)**2)
        fall=1-ease(t,.90,1.60)
        eye=aperture*(gloss+.46*reflected)*fall
        glow=cv2.GaussianBlur(eye,(0,0),max(.85,2.4*scale))
        for c in range(3):
            out[:,:,c]+=(8,20,32)[c]*lid*(1-body)+(87,168,218)[c]*eye+(38,65,89)[c]*glow
    hot=np.maximum(out-185,0)
    return np.uint8(np.minimum(out,185)+70*(1-np.exp(-hot/70)))


def encode(w,h,name,fps):
    dst=ART/(name+'.mp4')
    cmd=['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r',str(fps),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','18','-tune','fastdecode','-g',str(fps//4),'-pix_fmt','yuv420p','-movflags','+faststart',str(dst)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as p:
        for f in range(round(END*fps/FPS)):
            frame=render(w,h,f/fps)
            if f==0 and fps==FPS:Image.fromarray(cv2.cvtColor(frame,cv2.COLOR_BGR2RGB)).save(dst.with_suffix('.webp'),quality=95)
            p.stdin.write(frame.tobytes())
        p.stdin.close()
        if p.wait():raise RuntimeError(name)
if __name__=='__main__':
    if 'proof' in sys.argv:
        moments=[.07,.28,.49,.63,.78,.94,1.12,1.36,1.60,1.78,1.86,1.914]
        board=np.vstack([np.hstack([render(300,210,t) for t in moments[j:j+4]]) for j in (0,4,8)])
        Image.fromarray(cv2.cvtColor(board,cv2.COLOR_BGR2RGB)).save(ROOT.parent/'engraving/charge-proof.jpg',quality=94)
    else:
        for w,h,stem in [(1280,800,'leo-launch'),(540,1168,'leo-launch-portrait')]:
            for fps in (FPS,60):
                encode(w,h,stem+('-60' if fps==60 else ''),fps)










