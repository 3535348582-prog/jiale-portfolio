"""Bake the Earth wake as light integrated through folded sheets of exhaust.

The coordinates below are globe units (radius 200). Each atlas cell contains a
black sampling gutter. The rendered light also decays before the content edge.
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

DEST = Path(__file__).resolve().parents[1] / 'assets/listening-orbit'
W, H, N, PAD = 544, 520, 48, 8
WIDTH, HEIGHT, R = 520, 520, 200
TAU = 2 * np.pi
xx, yy = np.meshgrid(np.arange(W, dtype=np.float32)*WIDTH/W,
                     np.arange(H, dtype=np.float32)-H/2)
material_x = np.arange(W, dtype=np.float32)[None, :]
row, col = np.indices((H, W), dtype=np.float32)
material_y = row-H/2


def smooth(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1)
    return t*t*(3-2*t)


def bell(x):
    return np.exp(-.5*x*x)


def turbulence(seed, blur_x, blur_y):
    rng = np.random.default_rng(seed)
    tile = rng.normal(size=(128,256)).astype('float32')
    pad = 24
    extended = np.pad(tile,pad,mode='wrap')
    blurred = cv2.GaussianBlur(extended,(0,0),blur_x,blur_y)[pad:-pad,pad:-pad]
    return blurred/blurred.std()


ROLLS = turbulence(508,5.4,2.6)
RIPPLES = turbulence(619,1.8,1.0)


def sheet(t, origin_y, breadth, length, slant, weight, seed):
    # v labels a strip of material at the emitter. Near the limb the strips
    # turn together. Downstream their projected positions fold over each other.
    # Light accumulates where multiple strips cover the same pixel.
    v = np.linspace(-1, 1, 148, dtype=np.float32)[:,None]
    y0 = origin_y + breadth*v
    cos_lat = np.sqrt(1-(y0/R)**2)
    root = R*cos_lat + 6*cos_lat**2 + 1.8*np.cos(v*3.1+seed)
    travel = material_x-root
    d = np.maximum(0, travel)
    release = -np.expm1(-d/30)
    # Accelerating shear stretches a given moving fold as it travels.
    advected = TAU*(np.log1p(d/245)*245/320-t)
    phi = advected+seed
    surface = (y0 + slant*d - origin_y*.23*release
               + release*(11*np.sin(4.0*v+phi) +
                          5.8*np.sin(7.1*v+1.9+2*phi) +
                          2.2*np.sin(13.2*v+3*phi+2.2*np.sin(4*v+phi))) +
               release*5.5*np.sin(phi+.6*np.sin(v*2+phi)))
    # Disturb the folds in material coordinates. Both the fold and its smaller
    # ripples are carried downstream; fine detail thins as the sheet stretches.
    tx = np.float32(256*(np.log1p(d/245)*245/320-t) + 11*seed)
    ty = np.broadcast_to(np.float32(31*v+seed*12),d.shape).copy()
    roll = cv2.remap(ROLLS,tx,ty,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    ripple = cv2.remap(RIPPLES,tx+np.float32(3*roll),ty+np.float32(2*roll),
                       cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    surface += (.14+.86*release)*(3.7*roll+1.5*ripple)
    scallop = .78+.22*np.sin(3.4*v+phi)
    vapor = (.08+.92*(1-v*v)**1.45)*scallop
    opening = smooth(-.52,.45,np.sin(5.2*v+phi)+.58*np.cos(7.7*v+2*phi))
    vapor = vapor*(1-.88*release*(1-opening))
    vapor *= np.clip(.96+.27*roll+.17*ripple,.28,1.65)
    vapor *= (.87+.13*np.cos(31*v+phi+2*np.sin(7*v-phi)))
    vapor *= .55+.45*(.5+.5*np.cos(phi-2.1*v))**2
    width = length*(.85+.14*np.sin(3.6*v+seed))
    density = (vapor*weight*(2*breadth/len(v))*smooth(-4,5,travel)
               *np.exp(-d/(length*.71))*(1-smooth(.63*width,width,d)))
    axis = surface+H/2
    low = np.floor(axis).astype(np.int32)
    frac = axis-low
    cols = np.arange(W)[None,:]
    def deposit(rows, val):
        ids = (np.clip(rows,0,H-1)*W+cols).ravel()
        return np.bincount(ids,weights=val.ravel(),minlength=H*W).reshape(H,W)
    return (deposit(low,density*(1-frac))+deposit(low+1,density*frac)).astype('float32')


def particle_groups():
    rng = np.random.default_rng(3507)
    dots = np.zeros((H,W),np.float32)
    for center, spread, count in [(19,20,110),(-98,10,34),(97,12,21)]:
        for _ in range(count):
            y = rng.normal(center,spread)
            x = np.sqrt(R*R-y*y)+rng.uniform(1.1,10)
            radius = rng.uniform(.36,1.25)
            cx, cy = int(x), int(y+H/2)
            patch = np.s_[cy-4:cy+5,cx-4:cx+5]
            dots[patch] += (rng.uniform(.12,.78)*bell((col[patch]-x)/radius)
                            *bell((material_y[patch]-y)/radius))
    return dots


DOTS = particle_groups()


def compression_front(seconds, distance, lane, release_time, lean):
    # Follow a single fold of material. It stays pressed against the limb
    # before release, then accelerates and grows lengthwise. The outer lip
    # splits while the back of the fold is still one sheet.
    age = (seconds-release_time+.085) % .8 - .085
    flight = max(age,0)
    head = 3 + 111*flight + 48*flight**2
    length = 4.3 + 17*flight + 17*flight**2
    q = (distance-head)/length
    inside = np.maximum(distance,0)
    centre = (lane + lean*inside + 2.4*np.sin(inside/19+lane*.07)
              + (2.5+3*flight)*np.tanh(q) + 1.7*np.cos(1.8*q+lane*.21))
    v = material_y-centre
    life = smooth(-.085,.015,age)*(1-smooth(.46,.70,flight))
    body = bell(q)*bell(v/(4.3+1.8*flight))
    # The fan opens from its tip over 0.3–0.5 s; its gap reveals the sky.
    split = smooth(.25,.53,flight)*smooth(-1.3,.75,q)
    lip = bell((q+.06)/1.08)*bell((v+3.4+split*9)/(2.4+.6*flight))
    tongue = bell((q-.44)/.91)*bell((v-1.7-split*6.4)/(2.5-.65*split))
    back = bell((q+.84)/.98)*bell((v+4)/(6.0+flight*3))
    return (life*smooth(-.7,2.3,distance)
            *(.83*body*(1-.86*split)+.93*lip+.82*tongue+.27*back))


def gaseous_frame(i, portrait=False):
    t = i/N
    mass = (sheet(t,19,49,287,-.035,1.32,.45)
            + sheet(t,-1,27,216,.073,.92,2.5)
            + sheet(t,-92,24,224,.095,.68,3.6)
            + sheet(t,94,15,176,-.126,.42,5.0))
    vapor = cv2.GaussianBlur(mass,(0,0),2.35,1.62)
    dense = cv2.GaussianBlur(mass,(0,0),.73,.46)
    # Fine silver comes from density peaks in the folds. Leave tenuous
    # material translucent and colour it cool grey-blue.
    folds = np.maximum(0,dense-.53)**.94
    cos_lat = np.sqrt(np.maximum(0,1-(material_y/R)**2))
    dist = col - R*cos_lat
    # The waist occupies about 40 CSS pixels on the 390 px cover (R=111 px).
    # The rooted vein is broken above and below the outlet, with much softer
    # background wisps at other latitudes.
    dt = np.maximum(dist,0)
    waist = bell((material_y-7)/30.5)**1.05
    emission = (1.20*waist + .28*bell((material_y+98)/12)
                + .23*bell((material_y-103)/8))
    ridge = 2.8+1.2*np.sin(material_y/9+1.3)+.55*np.sin(TAU*t+material_y/12)
    turning = emission*bell((dist-ridge)/4.8)
    # Two broad overlapping faces carry cool translucent matter across the
    # first 10–18 screen pixels. Their edges separate further downstream.
    spread = 1-np.exp(-dt/21)
    upper_face = bell((material_y+10-3.8*spread-2.5*np.sin(dt/11+1.2))/15)
    lower_face = bell((material_y-23+5*spread-3.5*np.sin(dt/18+.3))/17)
    body_depth = np.exp(-(dt/30)**1.7)
    throat = (body_depth*smooth(-1.1,2.5,dist)*waist
              *(.70+.58*upper_face+.65*lower_face+.29*upper_face*lower_face))
    seconds = 2.4*t
    fronts = (compression_front(seconds, dist, 2, .19, -.080)
              + .76*compression_front(seconds, dist, 21, .46, .085)
              + .66*compression_front(seconds, dist,-17, .72,-.105))
    downstream = 1-.37*smooth(28,118,dt)
    folds *= downstream
    particles = DOTS*(.55+.45*np.cos(material_y*.11-TAU*t)**2)*np.exp(-.8*vapor-.6*throat)
    light = (vapor[:,:,None]*downstream[:,:,None]*[.35,.44,.55]
             +folds[:,:,None]*[.76,.80,.87]
             +turning[:,:,None]*[.90,1.06,1.20]
             +throat[:,:,None]*[.57,.84,1.12]
             +fronts[:,:,None]*[1.00,1.12,1.17]
             +particles[:,:,None]*[.87,.99,1.05])
    rgb = (1-np.exp(-light)).astype(np.float32)
    # Express the art in the atlas axes used by the rotating scene. Screen-
    # space emission stays at the waist on both crops, below the satellite pass.
    angle = -.84 if portrait else -.065
    mx = xx*np.cos(angle)-yy*np.sin(angle)
    my = xx*np.sin(angle)+yy*np.cos(angle)+H/2
    rgb = cv2.remap(rgb,mx.astype('float32'),my.astype('float32'),cv2.INTER_LINEAR)
    boundary = np.minimum.reduce([xx,WIDTH-xx,HEIGHT/2-abs(yy)])
    aperture = smooth(8,49,boundary)*smooth(-.6,1.4,np.hypot(xx,yy)-R)
    return Image.fromarray(np.uint8(255*rgb*aperture[:,:,None]))


def atlas(portrait):
    ratio = 2 if portrait else 1
    w,h,pad = W//ratio,H//ratio,PAD//ratio
    tile_w,tile_h = w+2*pad,h+2*pad
    result = Image.new('RGB',(8*tile_w,6*tile_h))
    for i in range(N):
        cell = gaseous_frame(i,portrait)
        if portrait:
            cell = cell.resize((w,h), Image.Resampling.LANCZOS)
        result.paste(cell,((i%8)*tile_w+pad,(i//8)*tile_h+pad))
    return result


if __name__=='__main__':
    for portrait,suffix in [(False,''),(True,'-small')]:
        atlas(portrait).save(DEST/f'earth-plasma-dense{suffix}.webp',quality=96,method=5)

