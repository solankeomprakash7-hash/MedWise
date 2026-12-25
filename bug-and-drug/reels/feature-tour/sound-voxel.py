# Upbeat version: "Voxel Revolution" by Kevin MacLeod (incompetech.com, CC BY 4.0), cut to the reel, plus our own effects.
# First slow the track from 121.9 to 120 bpm: ffmpeg -i "Voxel Revolution.mp3" -ar 44100 -af rubberband=tempo=0.98425 v120.wav
# usage: python sound-voxel.py v120.wav out.wav
import sys,os
inp,out=sys.argv[1:3];s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sound.py')).read()
exec(s[:s.index('# --- music: played')]);KEY=0
x=wavfile.read(inp)[1].astype(float)/32768
# key of the song, so the pops and bells are in tune with it
F=np.abs(np.fft.rfft(x[int(62*SR):int(94*SR)].mean(1)));f=np.fft.rfftfreq(int(94*SR)-int(62*SR),1/SR);k=(f>110)&(f<1760);ch=np.bincount(np.round(69+12*np.log2(f[k]/440)).astype(int)%12,F[k]**2,12)
mi=np.array([6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]);ma=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88])
c=[(np.corrcoef(np.roll(p,r),ch)[0,1],r,n)for n,p in(('minor',mi),('major',ma))for r in range(12)];b=max(c);root=b[1] if b[2]=='minor' else (b[1]-3)%12
KEY=(root-9+6)%12-6;print('key',b,'effects moved by',KEY,'semitones');mid0=mid;mid=lambda m:mid0(m+KEY)
exec(s[s.index('# --- effects, locked'):s.index('# --- mix:')])
OFF=62.038 # the song's break starts at 64.04 s and drops at 80.04 s: reel 2 s and 18 s
m=np.zeros((N,2));n=int(28.02*SR);a=int(OFF*SR);m[:n]=x[a:a+n]
t=np.arange(N)/SR
low=sosfilt(butter(3,420,'low',fs=SR,output='sos'),m,axis=0);w=np.clip((t-23.05)/.35,0,1)*np.clip((25.98-t)/.03,0,1);m=m*(1-w)[:,None]+low*(w*.8)[:,None] # ward mode: lights down, music heard through a wall
g=np.ones(N)
for p,q in((17.86,17.99),(28.0,28.62)):g[(t>=p)&(t<q)]=0
g=np.convolve(g,np.ones(300)/300,'same');m*=g[:,None]
i=int(28.62*SR);L=N-i;d=int(80.030*SR);tail=x[d:d+L]*(np.minimum(1,np.arange(L)/90)*np.clip((3.2-np.arange(L)/SR)/.9,0,1))[:,None];m[i:]+=tail
fxb=bus['fx'][:N];e=np.convolve(np.abs(fxb).max(1),np.ones(2200)/2200,'same')
y=m/np.abs(m).max()*.9*(1-.28*np.clip(e/.2,0,1))[:,None]+fxb*.26
y=np.tanh(y*1.05);f=int(.02*SR);y[-f:]*=np.linspace(1,0,f)[:,None];y/=np.abs(y).max()/.89
wavfile.write(out,SR,(y*32767).astype(np.int16))
