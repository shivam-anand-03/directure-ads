"""Generate 65^3 .cube LUTs: Apple Log -> Rec.709 and iPhone HLG -> Rec.709 (ACES-style filmic tone map)."""
import numpy as np
from paths import LUTS
N=65
g=np.linspace(0,1,N)
# cube order: r fastest
B,G,R=np.meshgrid(g,g,g,indexing='ij')
rgb=np.stack([R,G,B],-1).reshape(-1,3)
def applelog(P):
    R0=-0.05641088;Rt=0.01;c=47.28711236;b=0.00964052;gm=0.08550479;be=0.69336945
    Pt=c*(Rt-R0)**2
    return np.where(P<Pt, np.sqrt(np.clip(P,0,None)/c)+R0, 2**((P-be)/gm)-b)
def hlg(E):
    a=0.17883277;b=0.28466892;c=0.55991073
    return np.where(E<=0.5, E*E/3, (np.exp((E-c)/a)+b)/12)
M=np.array([[1.6605,-0.5876,-0.0728],[-0.1246,1.1329,-0.0083],[-0.0182,-0.1006,1.1187]])
def tonemap(x, exposure):
    x=np.clip(x*exposure,0,None)
    # ACES-ish filmic (Narkowicz)
    a,b,c,d,e=2.51,0.03,2.43,0.59,0.14
    return np.clip((x*(a*x+b))/(x*(c*x+d)+e),0,1)
def to709(y):
    return np.where(y<0.018, 4.5*y, 1.099*y**0.45-0.099)
def sat(y,s):
    l=(y*[0.2126,0.7152,0.0722]).sum(-1,keepdims=True); return np.clip(l+(y-l)*s,0,1)
def write(name,lin,exposure,s):
    lin=np.clip(lin@M.T,0,None)
    out=sat(to709(tonemap(lin,exposure)),s)
    LUTS.mkdir(parents=True, exist_ok=True)
    with open(LUTS / name,'w') as f:
        f.write(f'LUT_3D_SIZE {N}\n')
        for v in out: f.write(f'{v[0]:.6f} {v[1]:.6f} {v[2]:.6f}\n')
write('applelog.cube', applelog(rgb), 1.6, 1.12)
lh=hlg(rgb); lum=(lh@[0.2627,0.678,0.0593])[:,None]; lh=lh*np.power(np.clip(lum,1e-6,None),0.2)
write('hlg.cube', lh/0.203*0.18, 1.5, 1.08)
print('wrote', LUTS)
