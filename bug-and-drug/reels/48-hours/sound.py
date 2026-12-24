# Original music and effects for the "48 hours" reel, played by free sampled instruments plus synthesised effects. usage: python sound.py out.wav
import sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=44100;GAIN=.9;D=32;N=SR*D;rs=np.random.RandomState(4);TAU=2*np.pi
bus={k:np.zeros((N+SR*4,2)) for k in('drum','bass','mus','fx')}
def add(b,t,x,g=1,pan=0):
    i=int(t*SR);
    if i<0:x=x[-i:];i=0
    x=x[:len(bus[b])-i];bus[b][i:i+len(x)]+=np.stack([x*g*min(1,1-pan),x*g*min(1,1+pan)],1)
T=lambda d:np.arange(int(d*SR))/SR
def flt(x,k,f,o=2):return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
nz=lambda d:rs.randn(int(d*SR));env=lambda t,a,d:np.minimum(1,t/a)*np.exp(-t/d)
mid=lambda m:440*2**((m-69)/12)
def kick(g=1):
    t=T(.38);return (np.sin(TAU*(48*t+34*(1-np.exp(-t*32))*.115*8/8*1.0+0*t))*np.exp(-t*8.5)*1.0+flt(nz(.38),'high',3000)*np.exp(-t*300)*.25)*g
def kick(g=1):
    t=T(.38);f=48+150*np.exp(-t*38);return (np.sin(TAU*np.cumsum(f)/SR)*np.exp(-t*8)+flt(nz(.38),'high',2500)*np.exp(-t*260)*.3)*g
def clap():
    t=T(.25);e=sum(np.where(t>=o,np.exp(-(t-o)*(90 if o<.02 else 22)),0) for o in(0,.011,.022));return flt(nz(.25),'band',[900,5200])*e*.7
def hat(d=.035):t=T(.16);return flt(nz(.16),'high',7500)*np.exp(-t/d)*.5
def pluck(m,d=.28,br=1):
    t=T(d*4);f=mid(m);x=sum(np.sin(TAU*f*k*t)*np.exp(-t*(1/d)*(1+.55*k))/k**1.1 for k in range(1,7));return x*np.minimum(1,t/.002)*.5*br
def saw(f,t,n=14):return sum(np.sin(TAU*f*k*t)/k for k in range(1,n) if f*k<9000)
def bassn(m,d):t=T(d);f=mid(m);x=np.tanh(1.7*(np.sin(TAU*f*t)+.35*saw(f,t,7)*np.exp(-t*7)));return x*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.02)
def pad(ms,d,a=.05,r=.3):
    t=T(d);x=sum(saw(mid(m)*q,t,9) for m in ms for q in(.997,1.003));return flt(x,'low',1500)*np.minimum(1,t/a)*np.minimum(1,(d-t)/r)*.12
def pop(f=520,g=1):t=T(.11);return np.sin(TAU*np.cumsum(f*(1+1.3*np.exp(-t*60)))/SR)*np.exp(-t*38)*g
def click():t=T(.06);return flt(nz(.06),'band',[1800,6500])*np.exp(-t*190)*1.1+np.sin(TAU*1900*t)*np.exp(-t*140)*.35
def tick(f=2600):t=T(.05);return np.sin(TAU*f*t)*np.exp(-t*130)*.5+flt(nz(.05),'high',5000)*np.exp(-t*240)*.3
def whoosh(d,up=1,lo=250,hi=5200,pk=.7):
    n=int(d*SR);x=rs.randn(n);t=np.linspace(0,1,n);out=np.zeros(n);B=24
    for b in range(B):
        c=lo*(hi/lo)**(b/(B-1));y=flt(x,'band',[c*.88,min(c*1.12,20000)],1);pos=b/(B-1);tr=t/pk if up else 1-t;out+=y*np.exp(-((np.clip(tr,0,1.0)-pos)/.13)**2)
    e=np.where(t<pk,(t/pk)**2.2,np.clip((1-t)/(1-pk),0,1)**1.6);return out*e*.55
def boom(d=1.6,f=38):t=T(d);return np.sin(TAU*np.cumsum(f+70*np.exp(-t*16))/SR)*np.exp(-t*3)*1.1+flt(nz(d),'low',900)*np.exp(-t*7)*.5
def bell(m,d=1.2):t=T(d*2);f=mid(m);return sum(a*np.sin(TAU*f*r*t)*np.exp(-t/d*q) for r,a,q in((1,1,2.2),(2.01,.45,3.4),(3.98,.22,6),(5.4,.1,9)))*.5
# --- music: played by sampled instruments (FluidR3 GM, MIT licence), 16 bars of 2 s
import mido,subprocess,tempfile,os
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
class Tr:
    def __init__(s,prog,g,pan=0,verb=.2,drum=0,lo=None,hi=None):s.p,s.g,s.pan,s.v,s.d,s.lo,s.hi=prog,g,pan,verb,drum,lo,hi;s.n=[]
    def __call__(s,t,m,v=90,d=.2):
        t+=rs.uniform(-.004,.004)*(0 if s.d else 1);v=int(np.clip(v+rs.randint(-5,6),1,127));s.n.append((max(0,t),m,v,d))
    def audio(s):
        ev=[(t,1,m,v)for t,m,v,d in s.n]+[(t+d,0,m,0)for t,m,v,d in s.n];ev.sort();mf=mido.MidiFile(ticks_per_beat=960);tk=mido.MidiTrack();mf.tracks.append(tk);ch=9 if s.d else 0
        tk.append(mido.MetaMessage('set_tempo',tempo=500000));tk.append(mido.Message('program_change',program=s.p,channel=ch));last=0
        for t,on,m,v in ev:
            k=round(t*1920);tk.append(mido.Message('note_on' if on else 'note_off',note=m,velocity=v,channel=ch,time=k-last));last=k
        d=tempfile.mkdtemp();mf.save(d+'/a.mid');subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','.6','-r',str(SR),'-F',d+'/a.wav',SF,d+'/a.mid'],check=True,capture_output=True)
        x=wavfile.read(d+'/a.wav')[1].astype(float)/32768;x=np.pad(x,((0,max(0,N+SR*4-len(x))),(0,0)))[:N+SR*4]
        if s.lo:x=sosfilt(butter(2,s.lo,'high',fs=SR,output='sos'),x,axis=0)
        if s.hi:x=sosfilt(butter(2,s.hi,'low',fs=SR,output='sos'),x,axis=0)
        x/=np.percentile(np.abs(x[np.abs(x).max(1)>1e-4]),99)+1e-9;return x*s.g*np.array([min(1,1-s.pan),min(1,1+s.pan)])
mar=Tr(12,.30,.18,.22,lo=180);piz=Tr(45,.30,-.25,.35,lo=120);cel=Tr(8,.13,.35,.5,lo=500);ep=Tr(4,.20,-.15,.25,lo=170,hi=6500);bs=Tr(33,.42,0,.03,hi=2600);slp=Tr(36,.16,0,.05,lo=250)
stc=Tr(48,.20,.1,.4,lo=140);trm=Tr(44,.24,0,.45,lo=160);pno=Tr(0,.26,.05,.3,lo=120);brs=Tr(61,.17,-.1,.35,lo=180);kit=Tr(0,.42,0,.10,drum=1);prc=Tr(0,.20,.25,.16,drum=1);chr_=Tr(52,.16,0,.6,lo=200);tim=Tr(47,.34,0,.4)
KK=[] # kick times
def kk(t,g=1):add('drum',t,kick(),.62*g);kit(t,36,int(98*g));KK.append(t)
def sn(t,v=100):kit(t,38,v);kit(t,39,int(v*.8));add('drum',t,clap(),.22*v/100)
RT=[45,41,48,43];CHD=[[57,60,64,67],[57,60,64,65],[55,60,64,67],[55,59,62,67]] # Am7 Fmaj7 C G
HOOK=[[(0,76),(.75,76),(1.5,74),(2,72),(2.5,74),(3,76),(3.5,79)],[(0,81),(.75,79),(1.5,76),(2,72),(3,74),(3.5,72)],[(0,76),(.75,76),(1.5,74),(2,72),(2.5,74),(3,76),(3.5,79)],[(0,74),(.75,71),(1.5,74),(2,79),(3,76),(3.5,74)]]
BASS=[(0,0),(.75,0),(1.5,12),(2,0),(2.75,7),(3,12),(3.5,10)]
def groove(t0,t1,lvl=1,hook=1,stab=1):
    for e in range(int(round(t0*8)),int(round(t1*8))): # 16ths
        t=e/8;b=int(t//2)%4;p=e%16;sw=.012 if e%2 else 0
        if p in((0,4,8,12) if lvl>=1 else (0,8)) or (lvl>=1 and p==14 and b%2):kk(t,1 if p!=14 else .6)
        if p in(4,12):sn(t,100 if lvl>=1 else 70)
        if lvl>=1 and p in(7,15):kit(t+sw,38,24)
        prc(t+sw,82,[72,38,60,42][e%4]) # shaker
        if lvl>=1 and e%4==2:kit(t,46 if p==14 else 42,74,.1)
        elif lvl>=2 and e%2==0:kit(t,42,48,.05)
    for b in range(int(t0//2),int(np.ceil(t1/2))):
        c=b%4;T0=b*2
        for q,iv in BASS:
            t=T0+q*.5
            if t0-1e-6<=t<t1-1e-6:bs(t,RT[c]-12+iv,106 if q in(0,2) else 88,.2);slp(t,RT[c]+iv,80,.08)
        if stab:
            for q in(.5,1.5,2.5,3.5):
                t=T0+q*.5
                if t0<=t<t1:[ep(t,n,82 if q in(1.5,3.5) else 62,.11) for n in CHD[c]]
        if hook:
            for q,n in HOOK[c]:
                t=T0+q*.5
                if t0-1e-6<=t<t1-1e-6:
                    mar(t,n,104,.25);piz(t,n-12,84,.2)
                    if hook>1:cel(t,n+12,88,.3)
# opening: clock and a held breath
for i in range(20):prc(i*.125,76 if i%4==0 else 77,[92,30,52,30][i%4])
for t,n in((0,57),(.5,64),(1,60),(1.5,64),(1.75,65),(2,67),(2.25,68)):piz(t,n,84);piz(t,n+12,50)
for n in(45,52):stc(1.25,n,62,1.2)
# "Hi, I'm the bug": sneaky pizzicato and walking bass
for q,n in((0,69),(1,72),(1.5,71),(2,69),(3.25,76),(4,74),(4.5,72),(5,71),(5.5,69),(6.5,72),(7,74),(7.5,76),(8,77),(8.5,79)):
    t=2.5+q*.5;piz(t,n,98);mar(t,n+(12 if q>=4 else 0),74)
for i,n in enumerate((45,52,57,52,41,48,43,47,50)):bs(2.5+i*.5,n-(0 if n<48 else 12),94,.3)
for q in range(3,14):prc(q*.5,82,60);prc(q*.5+.25,82,40);(kit(q*.5,39,70) if q%2 else kk(q*.5,.75))
for i,v in enumerate((50,62,76,92)):kit(6.5+i*.125,38,v)
kit(7,49,84);groove(7,11.375,1)
stc(11.25,57,20,.05)
# lights off: low strings and a heartbeat
tim(12,33,120,1);kit(12,49,96)
for e in range(12*8,int(15.375*8)):
    t=e/8;q=e%16
    if e%2==0:n=[45,45,48,45,52,45,51,50][q//2];stc(t,n,70+int((t-12)*13),.09);stc(t,n-12,66+int((t-12)*12),.09)
    if 13<=t and e%2==0:prc(t,42 if e%4 else 82,50)
for t in(12.5,13,13.5,14,14.5,15):kk(t,.95);kk(t+.19,.5) if t<15 else 0
for t in(12.75,13.75,14.75):sn(t,64)
for t,ns in((12,(57,64)),(13.86,(57,64,72)),(14.75,(56,64,71))):[trm(t,n,70,(15.4 if t>14 else t+1.2)-t) for n in ns]
# wall of drugs
kit(16,49,112);[brs(16,n,104,.45) for n in(57,64,69,72,76)];groove(16,17.25,1.0);[brs(16.75,n,90,.12) for n in(60,64,69)]
# "when not to": light and cheeky, one gag per bar
for b in range(2):
    pass
groove(18,21.75,.9 if 0 else 1,0,1)
G=[[69,72,76,72],[69,72,77,72],[67,72,76,79],[67,71,74,71]]
for b in range(4):
    for i,n in enumerate(G[b]):piz(18+b+i*.125*(2 if i>1 else 1.0)+(.0 if i<2 else -.0),n,96);cel(18+b+i*.25,n+12,60,.2)
    [brs(18+b+.75,n,82,.08) for n in(CHD[b][0]+12,CHD[b][2]+12)]
# doubling: everything climbs
for e in range(22*8,24*8):
    t=e/8;u=(t-22)/2
    if t<23 and e%2==0 or t>=23:kit(t,38,int(30+88*u**1.3))
    if t>=23.5:kit(t+.0625,38,int(20+90*u))
for i,t in enumerate((22,22.25,22.5,22.75,23,23.125,23.25,23.375,23.5,23.625,23.75,23.875)):
    n=[57,60,62,64,67,69,72,74,76,79,81,83][i];piz(t,n,100);mar(t,n+12,92);stc(t,n,60+i*5,.11)
[trm(22,n,66,1.9) for n in(52,56,59)];[trm(23,n,96,.95) for n in(64,68,71,76)]
# the matrix, the eye
for n in(57,64,69,72,76):brs(24,n,112,.5)
kit(24,49,122);tim(24,33,120,1.5);groove(24,28,2,2)
for b in(12,13):[stc(b*2,n+12,84,1.95) for n in CHD[b%4]];[chr_(b*2,n+12,70,1.95) for n in CHD[b%4][:3]]
for i,v in enumerate((60,70,82,96,108)):kit(27.375+i*.125,[45,45,43,43,41][i],v)
# the logo: home chord
L0=28.62
for n in(36,48):pno(L0,n,108,2.6)
for n in(60,64,67,72,74,79):pno(L0,n,100,2.6);stc(L0,n,80,2.5)
[chr_(L0,n,84,2.5) for n in(60,67,72,76)];kit(L0,49,112);tim(L0,36,112,1.5)
for i,n in enumerate((72,74,76,79,84)):cel(28.75+i*.0625,n+12,86,.6)
cel(29,96,110,1.2);mar(29,84,100,.4)
for q,n in((0,76),(.75,76),(1.5,79),(2,84),(3,83),(3.5,79)):t=29.25+q*.25;mar(t,n,82,.25);piz(t,n-12,70)
for t,n in((29.5,36),(30,43),(30.5,36),(31,43)):bs(t,n,84,.3);prc(t,39,50);prc(t+.25,82,46)
for i in range(3):prc(31.25+i*.25,76 if i%2==0 else 77,60)
STEMS=[mar,piz,cel,ep,bs,slp,stc,trm,pno,brs,kit,prc,chr_,tim]
# --- effects, locked to the picture
fx=lambda t,x,g=1,p=0:add('fx',t,x,g,p)
for i in range(4):fx(i*.5,tick(2600 if i%2 else 2100),.55)
fx(.25,whoosh(.7,1,300,3500),.55);t=T(1.5);rat=np.zeros(len(t));
for k in range(150):
    a=int((.35+rs.rand()**1.4*1.1)*SR);g=T(.012);p=np.sin(TAU*rs.uniform(2500,7000)*g)*np.exp(-g*500);rat[a:a+len(p)]+=p[:len(rat[a:a+len(p)])]*rs.rand()
fx(.2,rat,.22);n=nz(1.5);fx(.95,flt(n,'band',[3500,9000])*np.linspace(.2,1,len(n))**2,.05)
fx(1.55,whoosh(1.05,1,150,6500,.88),1.0);fx(2.5,boom(),.75);fx(2.5,pop(620),.7)
for t,f in((3,659),(3.5,784),(4.1,523),(4.5,587),(5,659),(5.75,784),(6,880),(6.25,1047),(6.5,1319)):fx(t,pop(f),.5)
fx(6.5,whoosh(.5,1,400,3000),.35)
for i,t in enumerate((7,7.75,8.5,9,9.5,10,10.5,11)):fx(t,click(),.75);fx(t,pop(mid([57,60,62,64,67,69,72,76][i])),.5);fx(t-.05,whoosh(.16,1,900,5000),.25)
fx(11.3,whoosh(.32,0),.45);fx(11.77,whoosh(.2,1),.3);fx(11.95,click(),1.3);fx(12,boom(2.2,34),1.0);fx(11.97,whoosh(.6,1,150,1800,.35),.7)
fx(12.5,pop(420),.4);fx(12.95,click(),.6)
for i in range(6):fx(13.05+.95*(.18+.13*i),tick(1500-i*130),.75)
fx(13.84,click(),1.1);fx(13.86,pop(300),.8);
for t in(14.42,14.74):b=T(.13);fx(t,np.sin(TAU*988*b)*np.minimum(1,(.13-b)/.02)*np.minimum(1,b/.004),.26)
fx(15.42,click(),1.4);fx(15.42,pop(240),.8);fx(15.4,whoosh(.9,1,150,5500,.65),.95);fx(16,boom(1.4),.7)
fx(17.15,whoosh(.6,1,400,8000,.93),.95);fx(17.7,pop(300),1);fx(17.7,boom(.8,50),.45)
fx(18.05,pop(520),.8);s=T(.42);fx(18.45,flt(nz(.42),'band',[2500,6000])*(np.sin(TAU*24*s)>0)*np.minimum(1,(.42-s)/.1),.16)
fx(19.05,pop(700),.8)
for k in range(6):fx(19.3+k*.035,tick(1800+k*260),.4,(-1)**k*.4)
fx(20.05,pop(520),.8);g=T(.2);fx(20.27,np.sin(TAU*np.cumsum(np.linspace(900,260,len(g)))/SR)*np.minimum(1,(.2-g)/.03),.22);fx(20.45,pop(190),1);fx(20.72,pop(260),.6)
fx(21.05,pop(480),.8);h=T(.5);fx(21.3,flt(nz(.5)*(1+.9*np.sign(np.sin(TAU*70*h))),'band',[700,2600])*np.exp(-h*5),.16)
for w in(18,19,20,21):fx(w+.3,click(),.7)
r=T(2);fx(22,flt(nz(2),'high',2500)*(r/2)**3,.22);fx(22,np.sin(TAU*np.cumsum(120*2**(r*1.6))/SR)*(r/2)**2.5,.16)
fx(24,boom(2.2,36),1.15);fx(24,whoosh(.9,0,200,9000,.05),.6)
fx(25.6,whoosh(1.15,1,200,4500,.72),.85);fx(26.8,boom(1,44),.5)
for t in(26.95,27.2,27.57):fx(t,tick(1200),.4)
fx(27.8,whoosh(.85,1,150,8000,.95),1.05);fx(28.62,boom(2.4,33),1.15);fx(28.62,whoosh(.8,0,300,9000,.04),.45)
for m,d in((72,0),(76,.05),(79,.1)):fx(28.63+d,bell(m),.26)
fx(29,bell(84,1.6),.5);fx(29,pop(880),.5)
for t in(29.2,29.4,29.6):fx(t,click(),.4)
fx(31.1,pop(520),.6);fx(31.3,whoosh(.72,1,6500,200,.45),.8);fx(31.93,tick(2100),.3)
# --- mix: kick ducks the music, effects duck everything
def imp(d,sd):
    r=np.random.RandomState(sd);t=T(d);x=flt(r.randn(len(t)),'band',[250,5200])*np.exp(-t*3.8/d*1.6)*np.minimum(1,t/.012);x=np.concatenate([np.zeros(int(.018*SR)),x]);return x/np.sqrt((x**2).sum())
def rv(x,d=1.7):return np.stack([fftconvolve(x[:,k],imp(d,k+1),'full')[:len(x)] for k in(0,1)],1)
duck=np.ones(N+SR*4)
for t in KK:i=int(t*SR);k=T(.22);duck[i:i+len(k)]*=1-.38*np.exp(-k*15)
dry=np.zeros((N+SR*4,2));low=np.zeros_like(dry);drm=bus['drum'].copy();send=np.zeros_like(dry)
for s in STEMS:
    x=s.audio();send+=x*s.v
    if s.d:drm+=x
    elif s is bs:low+=x
    else:dry+=x
env_=np.convolve(np.abs(bus['fx']).max(1),np.ones(2200)/2200,'same');fd=1-.3*np.clip(env_/.2,0,1)
gap=np.ones(N+SR*4) # hard stops: before the switch, before the logo
for a,b in((11.44,12),(17.3,17.68),(28.02,28.6)):gap[int(a*SR):int(b*SR)]=0
gap=np.convolve(gap,np.ones(700)/700,'same')
m=(drm*fd[:,None]**.5+(low+dry*1.25)*duck[:,None]*fd[:,None])*gap[:,None]+rv(send)*.8+bus['fx']*.36+rv(bus['fx'],1.2)*.10
m=sosfilt(butter(2,28,'high',fs=SR,output='sos'),m[:N],axis=0)
m=np.tanh(m*GAIN)
f=int(.02*SR);m[-f:]*=np.linspace(1,0,f)[:,None];m/=np.abs(m).max()/.89
wavfile.write(sys.argv[1],SR,(m*32767).astype(np.int16))
if len(sys.argv)>2:
    for k,x in(('drums',drm),('bass',low),('melody',dry),('fx',bus['fx']*.36)):print(k,round(20*np.log10(np.sqrt((x[24*SR:28*SR]**2).mean())),1),'dB in the big section')
