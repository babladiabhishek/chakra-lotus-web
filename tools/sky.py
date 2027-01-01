"""The background is a continuous field of stardust in warped fractal noise."""
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates
from PIL import Image

width, height = 2560, 1600
rng = np.random.default_rng(7084)
y, x = np.mgrid[:height,:width].astype('f') / height

def noise(u,v,scale):
    grid = rng.standard_normal((int(scale*2)+5,int(scale*2)+5), dtype='f')
    return map_coordinates(grid, (v*scale+2,u*scale+2), order=1,mode='reflect')

u = x+.08*noise(x,y,3)+.025*noise(x,y,12)
v = y+.10*noise(x,y,2)+.028*noise(x,y,10)
nebula = np.zeros_like(x)
for octave in range(9):
    nebula += noise(u,v,3*2**octave)*(.66**octave)
cloud = (.6+.38*nebula)**2
band = np.exp(-((v+.51*u-1.14)/.33)**2)
intensity = (cloud+1.4)*(.23+band)*(.14+.86*np.minimum(1,x**2))
field = np.array([6,7,16])+intensity[:,:,None]*np.array([4,2.4,9])
field += (noise(x,y,700)*1.4)[:,:,None]
for _ in range(4700):
    cx = rng.integers(20,width-20)
    cy = rng.integers(20,height-20)
    k = rng.random()**6
    size = rng.uniform(.38,.81) + k*.55
    amount = (42+155*k)*(.39+.61*min(cx/height,1))
    dy,dx = np.ogrid[-15:16,-15:16]
    radius = (dx*dx+dy*dy)/size**2
    star = np.exp(-radius)+.1*k*np.exp(-radius/22)
    if rng.random()<.016:
        star += .39*(np.exp(-(dx**2+dy**2/29))+np.exp(-(dy**2+dx**2/29)))
    color = np.array([1,.85,.66] if rng.random()>.54 else [.76,.81,1])
    field[cy-15:cy+16,cx-15:cx+16] += amount*star[:,:,None]*color
out = Path(__file__).resolve().parents[1]/'docs/mandala-studio/sky.webp'
Image.fromarray(np.clip(field,0,255).astype('uint8')).save(out,quality=90)
