"""Erzeugt den Durchsage-Gong (eigene Tonfolge, 16 Bit mono) nach tor-bugfix/bugfix/quellcode/bahn/db_gong.wav"""
import os,wave
import numpy as np
R=32000; laut=np.zeros(int(R*2.6))
for start,f in ((0,659.3),(.42,523.3),(.84,784.0)):
    t=np.arange(int(R*1.7))/R
    ton=sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*d) for k,a,d in ((1,1,2.6),(2,.35,4),(3,.12,6)))*np.minimum(1,t/.008)*np.minimum(1,(1.7-t)/.1)
    i=int(R*start); laut[i:i+len(t)]+=ton
laut*=.8/abs(laut).max()
with wave.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../tor-bugfix/bugfix/quellcode/bahn/db_gong.wav'),'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((laut*32767).astype('<i2').tobytes())
