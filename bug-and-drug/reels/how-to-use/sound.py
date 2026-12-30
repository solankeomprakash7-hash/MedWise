# "Voxel Revolution" by Kevin MacLeod (incompetech.com, CC BY 4.0), cut to this reel, plus our own effects. usage: python sound.py v120.wav out.wav (v120: see ../feature-tour/sound-voxel.py)
import sys,os
inp,out=sys.argv[1:3];s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../feature-tour/sound.py')).read()
exec(s[:s.index('# --- music: played')])
x=wavfile.read(inp)[1].astype(float)/32768;mid0=mid;mid=lambda m:mid0(m-3)
fx=lambda t,x,g=1,p=0:add('fx',t,x,g,p)
for i,t in enumerate((0,.8,1.6)):fx(t,pop(mid([69,72,76][i])),.8);fx(t,click(),.5)
fx(2.7,bell(mid(81) and 81,1),.25);fx(3.4,whoosh(.6,1,300,5000,.7),.5)
for t in(4.6,6.25,10.5,12.2,18.4,19.3,19.62,20.4):fx(t,click(),1.4);fx(t,pop(mid(64)),.6)
for t in(4.9,5.1,5.3,5.5,10.8,11,11.2,11.4,18.65,18.85,19.05,19.8,20):fx(t,click(),.8);fx(t+.07,tick(1900),.35)
for t in(6.35,12.3,13.4,20.95):fx(t,whoosh(.4,1,400,4000,.5),.35)
for t in(7,13.9):fx(t,whoosh(.4,1,300,5000,.6),.4);fx(t+.2,bell(81),.4);fx(t+.28,bell(88),.3)
for t in(7.7,14.5,15.5,16.5,22.2):fx(t,tick(2300),.8);fx(t,pop(mid(76)),.45)
for t in(9.65,17.65,24.65):fx(t,whoosh(.45,1,300,5000,.7),.5)
fx(21.4,boom(1.6,40),1);fx(21.42,pop(mid(52)),.8);fx(21.55,pop(mid(51)),.8)
for t in(25,25.5,26,26.5):fx(t,pop(mid(72)),.5);fx(t,click(),.6)
fx(27.4,whoosh(.6,1,200,8000,.95),.8);fx(28,boom(2.2,36),1);fx(28.05,bell(81),.35);fx(28.15,bell(88),.35)
for t in(28.4,28.7,29,29.4):fx(t,click(),.5)
t=np.arange(N)/SR;m=np.zeros((N,2));n=int(28*SR);a=int(62.038*SR);m[:n]=x[a:a+n] # the song's own drop lands at 18 s
g=np.ones(N)
for p,q in((17.88,17.99),(27.86,28)):g[(t>=p)&(t<q)]=0
m*=np.convolve(g,np.ones(300)/300,'same')[:,None]
i=n;L=N-i;d=int(80.03*SR);m[i:]=x[d:d+L]*np.clip((4-np.arange(L)/SR)/1.1,0,1)[:,None]
f=bus['fx'][:N];e=np.convolve(np.abs(f).max(1),np.ones(2200)/2200,'same')
y=np.tanh((m/np.abs(m).max()*.85*(1-.3*np.clip(e/.2,0,1))[:,None]+f*.3)*1.05);y/=np.abs(y).max()/.89
wavfile.write(out,SR,(y*32767).astype(np.int16))
