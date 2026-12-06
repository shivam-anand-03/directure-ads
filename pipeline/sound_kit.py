"""Synthesize the ad sound kit: SFX one-shots (remotion/public/sfx) and a music bed (remotion/public/music.wav).

usage: sound_kit.py [music_seconds] [bpm]
"""
import sys, os
import numpy as np
from paths import PUBLIC
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
rng = np.random.default_rng(7)
OUT = str(PUBLIC / "sfx")
os.makedirs(OUT, exist_ok=True)


def t(sec):
    return np.arange(int(sec * SR)) / SR


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def sweep_filter(x, f0, f1, q=3.0, block=256):
    """Time-varying bandpass by processing blocks with interpolated centre freq."""
    out = np.zeros_like(x)
    n = len(x)
    for i in range(0, n, block):
        fr = i / n
        fc = f0 * (f1 / f0) ** fr
        lo, hi = fc / (1 + 1 / q), min(fc * (1 + 1 / q), SR / 2 - 100)
        sos = butter(2, [lo, hi], "band", fs=SR, output="sos")
        seg = x[max(0, i - 2048): i + block]
        out[i: i + block] = sosfilt(sos, seg)[-len(x[i: i + block]):]
    return out


def reverb(x, sec=1.6, mix=0.25, damp=3000):
    ir_t = t(sec)
    ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 6.0 / sec)
    ir = lp(ir, damp)
    ir /= np.sqrt(np.sum(ir ** 2))
    wet = fftconvolve(x, ir)[: len(x) + len(ir_t)]
    dry = np.pad(x, (0, len(wet) - len(x)))
    return dry * (1 - mix) + wet * mix * 0.6


def stereo(x, width=0.0):
    if width == 0:
        return np.stack([x, x], 1)
    d = int(SR * 0.012 * width)
    r = np.concatenate([np.zeros(d), x])[: len(x)]
    return np.stack([x, r * 0.92 + x * 0.08], 1)


def save(name, x, peak=0.9, out=None):
    import wave
    if x.ndim == 1:
        x = stereo(x)
    x = norm(x, peak)
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(out or os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def env_ad(n, a, d_shape=4.0):
    tt = np.linspace(0, 1, n)
    att = int(n * a)
    e = np.ones(n)
    e[:att] = np.linspace(0, 1, att) ** 2
    e[att:] = np.exp(-d_shape * np.linspace(0, 1, n - att))
    return e


# ---------- SFX ----------
def whoosh(dur=0.55, f0=300, f1=5000, peak_at=0.6):
    n = int(dur * SR)
    x = rng.standard_normal(n)
    x = sweep_filter(x, f0, f1, q=1.8)
    tt = np.linspace(0, 1, n)
    e = np.where(tt < peak_at, (tt / peak_at) ** 2.2, np.exp(-(tt - peak_at) / (1 - peak_at) * 5))
    y = x * e
    return reverb(y, 0.8, 0.2)


def riser(dur=1.6):
    n = int(dur * SR)
    tt = np.linspace(0, 1, n)
    noise = sweep_filter(rng.standard_normal(n), 200, 9000, q=2.5) * tt ** 2
    ph = 2 * np.pi * np.cumsum(110 * 2 ** (tt * 2.5)) / SR
    tone = (np.sin(ph) + 0.5 * np.sin(ph * 1.5) + 0.3 * np.sin(ph * 2.01)) * tt ** 3 * 0.25
    y = noise + tone
    y *= np.where(tt > 0.97, (1 - tt) / 0.03, 1)
    return reverb(y, 1.2, 0.25)


def impact(dur=2.2, sub=55):
    tt = t(dur)
    f = sub * (1 + 1.5 * np.exp(-tt * 18))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.2)
    click = hp(rng.standard_normal(len(tt)), 1500) * np.exp(-tt * 60) * 0.6
    crunch = bp(rng.standard_normal(len(tt)), 150, 1200) * np.exp(-tt * 9) * 0.5
    y = body * 1.0 + click + crunch
    return reverb(y, 2.2, 0.3, 2000)


def pop():
    tt = t(0.12)
    f = 900 * np.exp(-tt * 25) + 500
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 45)
    return reverb(y, 0.3, 0.12)


def tick():
    tt = t(0.04)
    y = hp(rng.standard_normal(len(tt)), 3000) * np.exp(-tt * 180) + np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 200) * 0.5
    return y


def glitch(dur=0.35):
    n = int(dur * SR)
    y = np.zeros(n)
    i = 0
    while i < n:
        L = int(rng.uniform(0.008, 0.04) * SR)
        kind = rng.integers(3)
        seg_t = np.arange(L) / SR
        if kind == 0:
            s = np.sign(np.sin(2 * np.pi * rng.uniform(80, 1600) * seg_t)) * 0.5
        elif kind == 1:
            s = bp(rng.standard_normal(L), 1000, 8000) * 1.2
        else:
            s = np.zeros(L)
        y[i:i + L] = s[: n - i]
        i += L
    return y * env_ad(n, 0.02, 1.5)


def shimmer(dur=1.8):
    tt = t(dur)
    y = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * (2 + k)) * a
            for k, (f, a) in enumerate([(1318.5, 1), (1975.5, 0.6), (2637, 0.4), (3951, 0.2)]))
    y *= np.clip(tt / 0.01, 0, 1)
    return reverb(y, 2.5, 0.45, 6000)


def shutter():
    tt = t(0.18)
    a = hp(rng.standard_normal(len(tt)), 2000) * np.exp(-tt * 90)
    b = np.roll(a, int(0.07 * SR)) * 0.7
    return a + b


def bass_drop(dur=1.4):
    tt = t(dur)
    f = 120 * np.exp(-tt * 3) + 35
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.5)


def reverse_swell(dur=1.0):
    y = impact(1.6)[: int(1.6 * SR)][::-1]
    return y[-int(dur * SR):]


save("whoosh.wav", stereo(whoosh(), 1))
save("whoosh_fast.wav", stereo(whoosh(0.32, 600, 7000, 0.55), 1))
save("whoosh_low.wav", stereo(whoosh(0.8, 120, 1800, 0.65), 1))
save("riser.wav", stereo(riser(), 1))
save("riser_long.wav", stereo(riser(2.8), 1))
save("impact.wav", stereo(impact(), 0.5))
save("pop.wav", pop(), 0.7)
save("tick.wav", tick(), 0.6)
save("glitch.wav", stereo(glitch(), 0.6), 0.8)
save("shimmer.wav", stereo(shimmer(), 1), 0.7)
save("shutter.wav", shutter(), 0.7)
save("bassdrop.wav", bass_drop(), 0.9)
save("reverse.wav", stereo(reverse_swell(), 0.8), 0.85)

# ---------- MUSIC ----------
dur = float(sys.argv[1]) if len(sys.argv) > 1 else 70
bpm = float(sys.argv[2]) if len(sys.argv) > 2 else 100
beat = 60 / bpm
N = int(dur * SR)
L = np.zeros(N)
Rr = np.zeros(N)


def add(buf, x, at):
    i = int(at * SR)
    if i >= N:
        return
    x = x[: N - i]
    buf[i: i + len(x)] += x


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


# A minor-ish cinematic progression: Am - F - C - G (one bar each, 4 beats)
prog = [[57, 60, 64], [53, 57, 60], [48, 55, 60, 64], [55, 59, 62]]
roots = [45, 41, 48, 43]
bar = 4 * beat
nbars = int(np.ceil(dur / bar))

# pads: detuned saws, low-passed, slow attack
for b in range(nbars):
    ch = prog[b % 4]
    tt = t(bar + 0.6)
    pad = np.zeros(len(tt))
    for m in ch:
        for det in (-0.08, 0.0, 0.08):
            f = midi(m + 12) * 2 ** (det / 12)
            ph = (f * tt) % 1.0
            pad += (2 * ph - 1)
    pad = lp(pad, 1400, 2) * 0.05
    e = np.clip(tt / 0.5, 0, 1) * np.clip((bar + 0.6 - tt) / 0.6, 0, 1)
    pad *= e
    add(L, pad, b * bar)
    add(Rr, np.roll(pad, 300), b * bar)

# sub bass: root on every beat with sidechain-ish shape
for b in range(nbars):
    r = roots[b % 4]
    for q in range(8):
        tt = t(beat / 2)
        s = np.sin(2 * np.pi * midi(r - 12 + 12) * tt) * 0.35
        s += np.sin(2 * np.pi * midi(r) * tt * 2) * 0.05
        s *= np.clip(tt / 0.02, 0, 1) * np.exp(-tt * 3)
        add(L, s, b * bar + q * beat / 2)
        add(Rr, s, b * bar + q * beat / 2)

# pluck arpeggio 16ths
arp_pat = [0, 1, 2, 1, 2, 0, 1, 2]
for b in range(nbars):
    ch = prog[b % 4]
    for k in range(16):
        m = ch[arp_pat[k % 8] % len(ch)] + 24
        tt = t(0.4)
        f = midi(m)
        s = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(4 * np.pi * f * tt) + 0.15 * np.sin(6 * np.pi * f * tt))
        s *= np.exp(-tt * 14) * 0.08 * (1.0 if k % 4 == 0 else 0.7)
        at = b * bar + k * beat / 4
        pan = 0.5 + 0.35 * np.sin(k * 0.8)
        add(L, s * (1 - pan) * 2, at)
        add(Rr, s * pan * 2, at)

# drums: kick on beats, snare/clap on 2 & 4 from bar 2, hats 8ths
kick_t = t(0.45)
kick = np.sin(2 * np.pi * np.cumsum(50 + 120 * np.exp(-kick_t * 30)) / SR) * np.exp(-kick_t * 7) * 0.9
kick += hp(rng.standard_normal(len(kick_t)), 3000) * np.exp(-kick_t * 200) * 0.15
clap_t = t(0.3)
clap = bp(rng.standard_normal(len(clap_t)), 900, 5000) * np.exp(-clap_t * 22) * 0.35
hat_t = t(0.08)
hat = hp(rng.standard_normal(len(hat_t)), 7000) * np.exp(-hat_t * 70) * 0.12
for b in range(nbars):
    for q in range(4):
        at = b * bar + q * beat
        if b >= 1:
            add(L, kick, at); add(Rr, kick, at)
        if b >= 2 and q in (1, 3):
            add(L, clap, at); add(Rr, np.roll(clap, 200), at)
        if b >= 1:
            add(L, hat * 0.8, at + beat / 2); add(Rr, hat, at + beat / 2)

# sidechain duck from kick
duck = np.ones(N)
for b in range(1, nbars):
    for q in range(4):
        i = int((b * bar + q * beat) * SR)
        n = int(beat * SR)
        seg = 1 - 0.45 * np.exp(-np.arange(n) / SR * 9)
        duck[i: i + n] = seg[: max(0, min(n, N - i))]
mix = np.stack([L, Rr], 1) * duck[:, None]
# glue: gentle tanh saturation, master fade out
mix = np.tanh(mix * 1.4) / 1.4
fo = int(1.5 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix[: int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))[:, None]
save("music.wav", mix, 0.85, out=str(PUBLIC / "music.wav"))
print("beat_sec", beat, "bar_sec", bar)
