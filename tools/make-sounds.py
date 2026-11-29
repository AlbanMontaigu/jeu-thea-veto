#!/usr/bin/env python3
"""Fabrique les bruitages et les cris de sounds/ (synthèse simple, aucun fichier externe, aucune voix).
Usage : python3 tools/make-sounds.py   (réécrit sounds/*.wav)"""
import math, random, struct, wave
from pathlib import Path

RATE = 22050
OUT = Path(__file__).resolve().parent.parent / "sounds"
random.seed(7)


def env(i, n, a=0.01, r=0.5):
    t = i / RATE; d = n / RATE
    return min(1, t / a) * max(0.0, 1 - max(0, t - (d - r * d)) / (r * d))


def write(name, samples):
    OUT.mkdir(exist_ok=True)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s)) * 30000)) for s in samples))


def sweep(f0, f1, dur, vol=.5, harm=(1,), shape=None, a=.01, r=.4, vib=0.0):
    """son dont la hauteur va de f0 à f1 (shape(t) en 0..1 pour une courbe), avec quelques harmoniques"""
    n = int(dur * RATE); out = []; ph = 0.0
    for i in range(n):
        t = i / n
        k = shape(t) if shape else t
        f = f0 + (f1 - f0) * k
        f *= 1 + vib * math.sin(2 * math.pi * 6 * i / RATE)
        ph += 2 * math.pi * f / RATE
        s = sum(math.sin(ph * h) / h for h in harm) / sum(1 / h for h in harm)
        out.append(s * vol * env(i, n, a, r))
    return out


def noise(dur, vol=.5, lp=.15):
    n = int(dur * RATE); out = []; y = 0
    for i in range(n):
        y += lp * (random.uniform(-1, 1) - y)
        out.append(y * vol * 3 * env(i, n, .005, .9))
    return out


def silence(d):
    return [0.0] * int(d * RATE)


def mix(*tracks):
    n = max(len(t) for t in tracks)
    return [sum(t[i] if i < len(t) else 0 for t in tracks) for i in range(n)]


tone = lambda f, d, v=.4: sweep(f, f, d, v, harm=(1, 2))
pop = sweep(660, 2000, .09, .5)
ding = tone(1046, .22) + tone(1318, .5)
non = sweep(330, 250, .14, .35, harm=(1, 2)) + silence(.05) + sweep(300, 220, .18, .35, harm=(1, 2))
bip = tone(1760, .1, .3) + silence(.08) + tone(1760, .1, .3)
gloup = []
for k in range(4):
    gloup += sweep(300, 700, .09, .45, shape=lambda t: t * t) + silence(.12)
calin = mix(sweep(523, 523, .9, .25, harm=(1, 3), r=.7), silence(.15) + sweep(659, 659, .75, .22, harm=(1, 3), r=.7),
            silence(.3) + sweep(784, 784, .6, .2, harm=(1, 3), r=.7))
scratch = noise(.12, .4, .5) + noise(.1, .3, .5)
tampon = mix(noise(.12, .7, .08), sweep(140, 70, .15, .6))
gargouille = mix(sweep(90, 160, .7, .45, harm=(1, 2, 3), shape=lambda t: .5 + .5 * math.sin(t * 18), r=.3), noise(.7, .08, .03))
snif = noise(.12, .3, .6) + silence(.1) + noise(.18, .35, .6)

# Les cris : à la façon d'un jouet qui couine, pas une imitation parfaite
chien = []
for k in range(2):
    chien += mix(sweep(520, 300, .16, .55, harm=(1, 2, 3, 4), a=.005, r=.5), noise(.16, .12, .4)) + silence(.1)
chat = sweep(480, 820, .6, .45, harm=(1, 2, 3), shape=lambda t: math.sin(math.pi * t), r=.35, vib=.015)
lapin = []
for k in range(3):
    lapin += sweep(1500, 2100, .07, .35, harm=(1, 2)) + silence(.06)
ours = mix(sweep(95, 130, .9, .55, harm=(1, 2, 3, 4, 5), shape=lambda t: math.sin(math.pi * t), r=.3, vib=.06), noise(.9, .1, .05))

cochon = []
for k in range(2):
    cochon += mix(sweep(180, 140, .18, .5, harm=(1, 2, 3, 4, 5, 6), a=.005, r=.4, vib=.08), noise(.18, .12, .3)) + silence(.08)
souris = []
for k in range(3):
    souris += sweep(2600, 3200, .05, .3, harm=(1,), shape=lambda t: math.sin(math.pi * t)) + silence(.05)

# Examens et soins de la version 2
spray = noise(.35, .35, .9)
bulles = []
for k in range(7):
    bulles += sweep(random.uniform(500, 900), random.uniform(1200, 1800), .05, .3) + silence(random.uniform(.03, .09))
dodo = tone(659, .35, .25) + tone(523, .35, .25) + tone(392, .7, .25)
glace = mix(tone(2093, .25, .18), silence(.08) + tone(2637, .3, .15), silence(.16) + tone(3136, .35, .12))
toux = noise(.11, .5, .35) + silence(.12) + noise(.13, .45, .35)
coeur = []
for k in range(2):
    coeur += sweep(70, 50, .08, .7, harm=(1, 2)) + silence(.07) + sweep(65, 45, .08, .55, harm=(1, 2)) + silence(.45)
coeurvite = []
for k in range(5):
    coeurvite += sweep(80, 55, .06, .7, harm=(1, 2)) + silence(.05) + sweep(75, 50, .06, .55, harm=(1, 2)) + silence(.12)
zoom = sweep(300, 1200, .3, .3, harm=(1, 2), shape=lambda t: t * t)
clic = noise(.02, .6, .9) + silence(.03) + tone(1400, .05, .2)

for name, s in dict(pop=pop, ding=ding, non=non, bip=bip, gloup=gloup, calin=calin, scratch=scratch, tampon=tampon,
                    gargouille=gargouille, snif=snif, chien=chien, chat=chat, lapin=lapin, ours=ours, cochon=cochon, souris=souris,
                    spray=spray, bulles=bulles, dodo=dodo, glace=glace, toux=toux, coeur=coeur, coeurvite=coeurvite, zoom=zoom, clic=clic).items():
    write(name, s)
print("sons écrits :", ", ".join(sorted(p.name for p in OUT.glob("*.wav"))))
