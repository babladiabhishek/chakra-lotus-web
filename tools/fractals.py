"""Generate the seven fractal lotus prints and their screen previews.

Run with Python, NumPy, SciPy and Pillow. Each surface is sampled in a
fundamental sector, then reflected across the folds of the full rosette.
"""
from argparse import ArgumentParser
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import math

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter

OUTPUT = Path(__file__).resolve().parents[1] / "docs/mandala-studio/fractals"
PI = np.pi
# Main symmetry, primary color, cool secondary, hot rim, orbit parameters
PATTERNS = {
    "muladhara": (4, "fa2147", "9200a8", "ff9947", 0.66, 0.83),
    "svadhisthana": (6, "ff5b18", "d3164b", "ffd05e", 0.71, 0.99),
    "manipura": (10, "fbae16", "e03823", "ffed8a", 0.82, 0.76),
    "anahata": (12, "00e991", "006dbc", "d8ed5e", 0.73, 0.96),
    "vishuddha": (16, "05ceff", "3322e6", "a6ffec", 0.91, 0.71),
    "ajna": (2, "5658ff", "970ecc", "40eaff", 0.64, 0.99),
    "sahasrara": (50, "9412fc", "1248ed", "ff649f", 0.84, 0.87)
}


def rgb(code):
    return (np.array(list(bytes.fromhex(code)), np.float32) / 255)**1.48


def curve(x):
    return np.exp(-(x*x))


def glow(d, scale):
    return 1 / (1+(d/scale)**2)


def fold_orbit(u, v, twist, shift, levels=9):
    """Orbit traps on a folded, inverted plane. Use both edge and point
    distances to illuminate the receding curls inside each folded sector."""
    ca, sa = math.cos(twist), math.sin(twist)
    curl = np.zeros_like(u)
    thread = np.zeros_like(u)
    jewels = np.zeros_like(u)
    for i in range(levels):
        scale = 1.32 / np.maximum(u*u+v*v, .027)
        x, y = np.abs(u)*scale-1.06, np.abs(v)*scale-shift
        u, v = ca*x-sa*y, sa*x+ca*y
        power = .86**i
        d = np.sqrt((u-.29)**2+(v+.21)**2)
        curl += power * (glow(d-.58,.074)+glow(u,.083)*.7)
        thread += power * (glow(d-.58,.012)+glow(v-.08,.008))
        jewels += power * glow(d,.044)
    return curl, thread, jewels


def fronds(u, v, angle):
    # A pair of opposite fixed points gives a double logarithmic spiral.
    # Successive folds add smaller spiral scales to the luminous thread.
    q = ((u-.36)+1j*v) / (u+.41+1j*v+1e-6)
    log_radius = np.log(np.abs(q)+1e-5)
    phase = np.angle(q)
    path = phase + angle*log_radius
    line = np.zeros_like(phase)
    band = np.zeros_like(phase)
    for k in range(4):
        ripple = np.abs(np.sin(path))
        line += (.74**k)*glow(ripple, .066)
        band += (.61**k)*curve(ripple/.42)
        path = 2. + path*2 + .32*np.cos(log_radius*8)
    return line,band


def crown_sector(size):
    """A half-sector of a 50-fold lotus. Alternate the petal axes by half
    a turn of the sector on each successive ring, as in the sculpted print.
    """
    count = PATTERNS["sahasrara"][0]
    height = int(size * 1.18)
    width = int(height * PI / count) + 1
    r = np.linspace(0, 1.03, height, dtype=np.float32)[:, None]
    a = np.linspace(0, 1, width, dtype=np.float32)[None, :]
    violet, indigo = rgb("a132ff"), rgb("4924f2")
    rose, ivory, gold = rgb("ff54ba"), rgb("ffdeff"), rgb("ffc47f")
    field = np.zeros((height, width, 3), np.float32)
    field += (curve((r-.6)/.34)*.27)[:, :, None]*indigo
    field += (.16*curve((r-.88)/.073)*glow(a,.25))[:, :, None]*violet
    # A pearl and a fine aureole behind the outer tips.
    field += (glow(np.hypot(r-.947, a*.052),.003)*2.3)[:, :, None]*gold
    field += (.45*glow(r-.962,.001))[:, :, None]*rose
    for ring in reversed(range(20)):
        # Paint from the outside in, retaining the tip and both shoulders
        # of every petal. Vary the depth and hue with distance from the core.
        f = ring / 19
        tip = .154 + .77*f**1.34
        length = .047 + .071*f
        band = slice(*np.searchsorted(r[:,0], [tip-length,tip]))
        t = (r[band]-tip)/length+1
        p = a if ring % 2 else 1-a
        w = 1.14*np.sin(PI*t)**.68*(1.23-.52*t)
        q = p / np.maximum(w,.003)
        mask = np.clip((1-q)*32,0,1)
        wall, fire, star = fold_orbit((t-.6)*4.3+.48*q*q, q*1.34, .76+f*.17, .86, 6)
        shade = .6+.4*np.cos(f*PI*5)
        color = violet*(.60+.4*shade)+rose*(.09+.35*shade)
        face = (.035+.09*wall**1.7+.13*fire+.29*glow(q-.69,.12))[:,:,None]*color
        face += (.16+glow(q-.46,.12)*.32+.32*fire)[:,:,None]*indigo
        face += (.15*glow(p,.065)+.9*star+1.2*glow(q-.79,.02))[:,:,None]*rose
        face += (1.7*glow(np.hypot(p*.45,t-.81),.038)+2.2*star**2)[:,:,None]*gold
        d = p-w
        part = field[band]
        part *= 1-mask[:,:,None]
        part += face*mask[:,:,None]
        part += (.7*glow(d,.12))[:,:,None]*violet
        part += (glow(d,.034)*(.72+.74*shade))[:,:,None]*ivory
        part += (glow(d,.015)*.56)[:,:,None]*gold
    field += (.66*curve(r/.125))[:,:,None]*violet
    field += (glow(r,.056)*2.8+glow(r-.106,.0016))[:,:,None]*rose
    field += (glow(r,.035)*4.8+glow(r-.094,.0025))[:,:,None]*ivory
    return field


def sector(size, name):
    design = PATTERNS[name]
    count, base, cool, warm, twist, shift = design
    base, cool, warm = map(rgb, (base, cool, warm))
    gold = rgb("ffbf67")
    # Sample at >= 1.5 times display density in both axes.
    height = int(size*(.64 if count<=4 else .83))
    width = int(height*PI/count)+1
    r = np.linspace(0, 1.03, height, dtype=np.float32)[:,None]
    a = np.linspace(0, 1, width, dtype=np.float32)[None,:]
    field = np.zeros((height,width,3), dtype=np.float32)

    def add(intensity, color):
        field[:] += intensity[:,:,None]*color

    # Filigree outside the bloom.
    x = r*np.cos(a*PI/count)
    y = r*np.sin(a*PI/count)
    smoke, lace, sparks = fold_orbit((x-.54)*5, y*6, twist, shift)
    haze = curve((r-.59)/.24)
    add(haze * (.14*smoke**1.7+.7*lace+sparks*2.4), cool)
    add(haze * (.2*lace+.035*smoke), base)
    for j in range(3):
        wave = .825-j*.041+.072*np.cos(a*PI+j*.92)
        add(glow(r-wave,.0007)*(.035+.2*smoke),warm)
    # A dimmer coronet in the gaps between the main petal tips.
    cusp = .96 - .16*(1-a)**.75
    rim = r - cusp
    for j in range(8):
        wave = rim + .007*j + (a-.7)**2*.011*j
        add(glow(wave,.0008)*(.4+.5*lace)*(.9-.09*j),base if j%2 else warm)
    add(glow(rim,.022)*.25,cool)
    add(glow(np.hypot((1-a)*.22,r-.925),.004)*3,gold)
    # Overlapping shells of transparent petals. Each contains a miniature
    # folded fractal, stretched in petal coordinates along its own spine.
    for layer,(inner, outer, offset, extent) in enumerate([
        (.30,.90,0,.90),(.22,.723,1,.94),(.17,.562,0,.726),
        (.13,.415,1,.985),(.07,.294,0,1.10),(.035,.15,1,1.02)]):
        t = np.clip((r-inner)/(outer-inner),.0001,.9999)
        p = np.abs(a-offset)
        if name in ('muladhara','ajna'):
            branches = 3 if count==2 else 2
            if layer==0:
                p=a*(1.48 if count==2 else 1.12)
            elif layer==1:
                p=(1-a)*(2.55 if count==2 else 1.35)
            else:
                p=np.abs((a*branches+1-offset)%2-1)
        if name == "svadhisthana" and layer in (1,3):
            p = np.abs(2*a-1)
        if name == "anahata" and layer==2:
            p = np.abs(2*a-1)
        profile = .58+.12*np.cos(shift*21)
        w = extent * np.sin(t*PI)**profile * (1.14-.42*t)
        w *= 1+.11*np.cos(t*PI*3+twist*4)
        q = p / np.maximum(w,.006)
        inside = (r>inner)&(r<outer)
        mask = np.clip((1-q)*80,0,1)*inside
        middle = np.sin(t*PI)
        radial = middle**.35
        v = q*(1.04+.24*np.sin(t*PI))
        u = (t-.57)*4.9+.4*v*v
        wall, fire, star = fold_orbit(u, v, twist+layer*.065, shift, 8)
        surface = curve((q-.74)/.34)
        shell = (.98+.018*(1-t))*mask
        field[:] *= 1-shell[:,:,None]
        silk = (1+np.cos(23*q+9*t+2*wall))**5/32
        add(mask*radial*(.015+.06*wall+.036*wall**2+.25*silk)*(.17+surface),base)
        add(mask*radial*(.12*wall**1.7+.15*fire+.34*silk+.03)*(.08+t),cool)
        add(mask*radial*(.24*fire**1.5+1.7*star+.1*surface**3),warm)
        add(mask*radial*(.23*fire**2.3+5*star**2),gold)
        # Continuous ridges trace the mouths of the nested petals.
        d = (p-w)
        add(inside * (glow(d,.019)*1.2+glow(d,.093)*.55), base)
        add(inside * (glow(d,.006)*1.44+glow(d+.077,.004)*.52),warm)
        add(inside * glow(d,.0046)*2.3, gold)
        spool = (t-.57)*3.75
        line, band = fronds(spool, q-.41, twist*2.35)
        scroll = radial**1.9 * curve((q-.30)/.58)*mask
        highlight = rgb("52ecff") if count>=10 else rgb("ffb972")
        add(scroll*(line*.43+band*.084),highlight if layer%2==0 else warm)
        add(scroll*band*.46,base)
        add(scroll*(line**2*.42+line*fire)*.68,gold)
        add(mask*radial*(glow(q-.55-.13*np.cos(4.5*t),.039)+.45*glow(q-.57,.11))*.47,cool)
        add(mask * glow(q,.027)*middle**2 * .33, warm)
        eye = np.hypot(p,.0+(t-.782)*2.6)
        add(glow(eye,.036)*inside*4.4,gold)
        add(glow(eye-.068,.008)*inside*.96,warm)
        # The leading rim is scalloped with ribbons of near-specular light.
        for j in range(4):
            distance = q-.875+.09*np.sin(6*t)-.018*j
            add(mask*radial*glow(distance,.005)*(.62+.3*np.sin(12*t)), gold if j<2 else warm)
        add(inside*glow(d,.017)*(.63+np.cos(t*14)*.52),gold)
    add(curve(r/.086)*1.1, warm)
    add(curve(r/.034)*5.4, gold)
    add(glow(r,.009)*8, np.array([1.,.87,.68]))
    return field


def render(name, size):
    design = PATTERNS[name]
    wedge = crown_sector(size) if name == "sahasrara" else sector(size, name)
    n = design[0]
    half = (size-1)/2
    field = np.zeros((size, size, 3), np.float32)
    x = (np.arange(size,dtype=np.float32)-half)/half
    for sy in range(0,size,256):
        y = x[sy:sy+256,None]
        r = np.hypot(x,y)
        a = np.abs((np.arctan2(x,y)*n/PI+(0 if n==2 else 1))%2-1)
        coords = (r*((wedge.shape[0]-1)/1.03), a*(wedge.shape[1]-1))
        for i in range(3):
            field[sy:sy+len(y),:,i] = map_coordinates(wedge[:,:,i], coords, order=1)
    # Low-frequency bloom computed on a pyramid, not a full-frame kernel.
    for factor, radius, amount in [(4, .004, .155),(16,.030,.135),(32,.073,.08)]:
        small = field.reshape(size//factor,factor,size//factor,factor,3).mean(axis=(1,3))
        small = gaussian_filter(small, (radius*size/factor,radius*size/factor,0))
        for i in range(3):
            blur = Image.fromarray(small[:,:,i]).resize((size,size), Image.Resampling.BILINEAR)
            field[:,:,i] += amount*np.asarray(blur)
    exposure = .87
    out = np.empty(field.shape, np.uint8)
    for sy in range(0,size,256):
        y = x[sy:sy+256,None]
        r = np.hypot(x,y)
        light = field[sy:sy+len(y)]*np.clip((1-r)*12,0,1)[:,:,None]
        out[sy:sy+len(y)] = np.uint8(255*(1-np.exp(-light*exposure))**1.41)
    return Image.fromarray(out)


def write_print(name, size, destination):
    image = render(name, size)
    image.save(destination/f"{name}.webp", quality=95, method=4)
    image.thumbnail((1536,1536),Image.Resampling.LANCZOS)
    image.save(destination/f"{name}-preview.webp",quality=93)
    image.thumbnail((144,144),Image.Resampling.LANCZOS)
    image.save(destination/f"{name}-icon.webp",quality=92)
    print(name, flush=True)


if __name__ == "__main__":
    parser=ArgumentParser()
    parser.add_argument('names',nargs='*',default=list(PATTERNS))
    parser.add_argument('--size',type=int,default=4096)
    parser.add_argument('--output',type=Path,default=OUTPUT)
    args=parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    if args.size % 32:
        parser.error('The image size must be a multiple of 32.')
    with ProcessPoolExecutor(max_workers=3) as workers:
        outputs=[workers.submit(write_print,name,args.size,args.output) for name in args.names]
        for task in outputs:
            task.result()
