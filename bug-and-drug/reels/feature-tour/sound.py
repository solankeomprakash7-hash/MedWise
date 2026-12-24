# Original music and effects for the feature-tour reel, played by free sampled instruments plus synthesised effects. usage: python sound.py out.wav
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
# hook: ticking, rising questions
for i in range(16):prc(i*.125,76 if i%4==0 else 77,[92,30,56,30][i%4])
for t,n in((0,57),(.25,64),(.5,60),(.75,64),(1,69),(1.5,76)):piz(t,n,90);piz(t,n+12,56)
for n in(45,52):stc(1,n,58,1.4)
# phone lands, typing: sneaky pizzicato and walking bass
kit(2.5,49,84)
for q,n in((0,69),(1,72),(1.5,71),(2,69),(3,76),(6,77),(6.5,76),(7,74),(8,79)):
    t=2.5+q*.5;piz(t,n,98);mar(t,n,74)
for i,n in enumerate((45,52,57,52,41,48,43,47,50)):bs(2.5+i*.5,n-(0 if n<48 else 12),94,.3)
for q in range(5,14):prc(q*.5,82,60);prc(q*.5+.25,82,40);(kit(q*.5,39,70) if q%2 else kk(q*.5,.75))
for i,v in enumerate((50,62,76,92)):kit(6.5+i*.125,38,v)
# look up + learn: the groove
kit(7,49,100);groove(7,13.375,1)
for t,ns in((9.5,(69,72,76)),(10,(69,74,77)),(10.5,(72,76,81))):[brs(t,n,92,.14) for n in ns]
kit(11.5,49,84)
for i in range(8):cel(11.6+i*.11,[72,74,76,79,81,84,86,88][i],80,.2)
# how to give: thin, dripping
tim(13.5,33,110,1)
for e in range(27*4,33*4):
    t=e/8;q=e%16
    if e%2==0:stc(t,[45,45,48,45,52,45,51,50][q//2],62+int((t-13.5)*8),.09)
for i,t in enumerate((14.5,15,15.5)):cel(t,[81,84,88][i],104,.8);mar(t,[69,72,76][i],92,.4);kk(t,.6)
for n in(57,64,72):trm(14.2,n,60,1.9)
# matrix: everything climbs
for e in range(33*4,18*8):
    t=e/8;u=(t-16.5)/1.5
    if t<17.25 and e%2==0 or t>=17.25:kit(t,38,int(34+84*u**1.3))
    if t>=17.5:kit(t+.0625,38,int(20+90*u))
    n=[57,60,62,64,67,69,72,74,76,79,81,84][e-33*4];piz(t,n,96);mar(t,n+12,88);stc(t,n,60+int(40*u),.1)
kk(16.5);kit(16.5,49,96);[trm(16.5,n,80,1.4) for n in(52,56,59,64)]
# 6,816: the big one, on through the quick-fire tools
for n in(57,64,69,72,76):brs(18,n,112,.5)
kit(18,49,122);tim(18,33,120,1.5);groove(18,22.9,2,2)
for b in(9,10):[stc(b*2,n+12,84,1.95) for n in CHD[b%4]];[chr_(b*2,n+12,70,1.95) for n in CHD[b%4][:3]]
for i in range(6):[brs(20+i*.5,n,88,.09) for n in(CHD[(10+i//4)%4][0]+12,CHD[(10+i//4)%4][2]+12)]
kit(20,49,100)
# ward: heartbeat and low strings
tim(23.5,33,112,1)
for e in range(47*4,int(27.75*8)):
    t=e/8;q=e%16
    if e%2==0:n=[45,45,48,45,52,45,51,50][q//2];stc(t,n,56+int((t-23.5)*9),.09)
for i in range(4):
    t=23.5+i;KK.append(t);add('drum',t,kick(),.7);add('drum',t+.19,kick(),.42)
for t,ns in((23.6,(57,64)),(25,(57,64,69)),(26,(53,60,69,72))):[trm(t,n,66+int(t-23)*5,{23.6:1.3,25:.95,26:1.75}[t]) for n in ns]
for i,n in enumerate((69,72,76,81)):cel(26+i*.0625,n+12,92,.8)
for q,n in((26.5,76),(27,79),(27.5,83)):mar(q,n,78,.3);piz(q,n-12,64)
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
C=lambda m:mid(m)
for i in range(3):fx(i*.5,whoosh(.45,1,500,4500),.22,(-1)**i*.5)
fx(1.5,pop(C(81)),.8);fx(1.65,whoosh(.55,1,400,7000,.92),.75);fx(2.5,boom(),.8);fx(2.5,whoosh(.7,0,300,4000,.1),.45)
fx(4,click(),1);fx(4,pop(C(69)),.7)
for i,t in enumerate((4.5,4.75,5,5.25)):fx(t,click(),1.1);fx(t,pop(C([69,72,74,76][i])),.45)
fx(5.45,whoosh(.35,1,600,5000),.4)
for i in range(7):fx(5.5+i*.06,tick(1500+i*170),.35)
fx(6.28,tick(2300),.5);fx(6.5,click(),1.4);fx(6.5,pop(C(57)),.9);fx(6.65,whoosh(.4,1,250,6000,.85),.7)
for i in range(9):fx(7+1.2*(i/9)**1.8,tick(1700),.55,(-1)**i*.3)
fx(7,whoosh(1.2,0,400,5000,.12),.5);fx(8.35,whoosh(.5,1),.35);fx(9,boom(1,44),.4)
for i,t in enumerate((9.5,10,10.5)):fx(t-.08,whoosh(.18,1,700,5000),.35);fx(t,pop(C([69,72,76][i])),.8);fx(t,click(),.7)
fx(11.1,whoosh(.45,1,400,7000,.85),.65);fx(12,click(),.6);fx(12.05,whoosh(.6,1,300,2200,.5),.3);fx(13.35,whoosh(.4,1,2500,200,.6),.5)
for t in(14.5,15,15.5):
    g=T(.16);fx(t,np.sin(TAU*np.cumsum(700+900*np.minimum(1,g/.07))/SR)*np.exp(-g*26)*np.minimum(1,g/.004),.6,.3)
fx(14.15,whoosh(.25,1,500,3500),.4);fx(16,whoosh(.52,1,300,7000,.95),.7);fx(16.5,boom(1.4,42),.85)
for i in range(16):fx(16.52+(i/16)**1.4*.55,tick(1400+rs.randint(0,1800)),.4,rs.uniform(-.7,.7))
r=T(1.5);fx(16.5,flt(nz(1.5),'high',2500)*(r/1.5)**3,.2)
fx(18,boom(2.2,36),1.15);fx(18,whoosh(.9,0,200,9000,.05),.6)
for i in range(6):fx(19.88+i*.5,whoosh(.2,1,700,5500,.6),.45,(-1)**i*-.4);fx(20+i*.5,click(),.9)
fx(22.4,whoosh(.45,1,500,4000,.5),.45);fx(22.8,whoosh(.5,1,4000,150,.6),.7);fx(23.5,boom(1.8,34),.8)
fx(24.1,whoosh(.65,1,300,1800,.5),.28);fx(25,click(),1.4);fx(25,pop(C(57)),.9);fx(25.75,whoosh(.32,1,250,4500,.85),.6);fx(26,boom(1.6,40),.7);fx(26,bell(81,1.4),.45)
fx(27.8,whoosh(.85,1,150,8000,.95),1.05);fx(28.62,boom(2.4,33),1.15);fx(28.62,whoosh(.8,0,300,9000,.04),.45)
for m,d in((72,0),(76,.05),(79,.1)):fx(28.63+d,bell(m),.26)
fx(29,bell(84,1.6),.5);fx(29,pop(880),.5)
for t in(29.2,29.4,29.6):fx(t,click(),.4)
fx(31.25,whoosh(.6,1,3500,200,.6),.7)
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
for a,b in((13.42,13.5),(23.02,23.5),(28.02,28.6)):gap[int(a*SR):int(b*SR)]=0
gap=np.convolve(gap,np.ones(700)/700,'same')
m=(drm*fd[:,None]**.5+(low+dry*1.25)*duck[:,None]*fd[:,None])*gap[:,None]+rv(send)*.8+bus['fx']*.36+rv(bus['fx'],1.2)*.10
m=sosfilt(butter(2,28,'high',fs=SR,output='sos'),m[:N],axis=0)
m=np.tanh(m*GAIN)
f=int(.02*SR);m[-f:]*=np.linspace(1,0,f)[:,None];m/=np.abs(m).max()/.89
wavfile.write(sys.argv[1],SR,(m*32767).astype(np.int16))
if len(sys.argv)>2:
    for k,x in(('drums',drm),('bass',low),('melody',dry),('fx',bus['fx']*.36)):print(k,round(20*np.log10(np.sqrt((x[18*SR:22*SR]**2).mean())),1),'dB in the big section')
