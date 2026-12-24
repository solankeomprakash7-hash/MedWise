# Original music and effects for the "48 hours" reel, synthesised from scratch. usage: python sound.py out.wav
import sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=44100;D=32;N=SR*D;rs=np.random.RandomState(4);TAU=2*np.pi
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
# --- music: 16 bars of 2 s
ROOT=[45,41,48,43];CH=[[57,60,64],[57,60,65],[55,60,64],[55,59,62]] # Am F C G
ARP=[0,2,1,2,0,2,1,3]
def bar(b):return int(b)%4
full=lambda t:(7<=t<11.4)or(16<=t<17.25)or(18<=t<21.9)or(24<=t<28)or(28.6<=t<31.1)
B=.5
for q in range(64): # beats
    t=q*B;c=bar(t//2)
    kk=(3<=t<7)or full(t)or(12.5<=t<15.5)
    if t==28:kk=False
    if kk and not(3<=t<5 and q%2):add('drum',t,kick(),.95 if t>=7 else .75)
    if (full(t)or(12.5<=t<15.4)or 5<=t<7)and q%2:add('drum',t,clap(),.55)
    if full(t)or 5<=t<7 or 13<=t<15.4:
        add('drum',t+.25,hat(.05),.5,.15)
        if full(t):[add('drum',t+o,hat(.022),.26,-.2) for o in(0,.125,.375)]
for e in range(256): # 16ths / 8ths
    t=e*.125;c=bar(t//2);
    if full(t) and e%2==0:
        pat=[1,0,1,1,0,1,1,0][e//2%8]
        if pat:add('bass',t,bassn(ROOT[c]-12+(12 if e//2%8==6 else 0),.22),.42)
    if 12.5<=t<15.4 and e%8 in(0,3):add('bass',t,bassn(33,.3),.42)
    if 3<=t<7 and e%8==0:add('bass',t,bassn(ROOT[c]-12,.4),.3)
    if (2.5<=t<11.4 or 16<=t<17.25 or 18<=t<21.9 or 24<=t<31.1) and e%2==0:
        i=ARP[e//2%8];n=CH[c][i%3]+12*(1+i//3);g=.17 if t<7 else .24
        add('mus',t,pluck(n,.16 if t<24 else .2),g,.35*np.sin(e));add('mus',t+.1875,pluck(n,.12),g*.3,-.5*np.sin(e))
    if 24<=t<28 and e%4==2:add('mus',t,pluck(CH[c][e//4%3]+24,.14),.13,.4)
for b in range(16):
    t=b*2;c=bar(b)
    if b in(3,4,8,9,10,12,13):add('mus',t+(1 if b==3 else 0),pad(CH[c]+[ROOT[c]],2 if b!=3 else 1),.42 if b in(12,13) else .26)
add('mus',12.02,pad([45,52,57],3.4,.6),.3)
add('mus',28.62,pad([48,55,60,64,67],2.75,.01,.7),.62)
# --- effects, locked to the picture
fx=lambda t,x,g=1,p=0:add('fx',t,x,g,p)
for i in range(4):fx(i*.5,tick(2600 if i%2 else 2100),.55)
fx(.25,whoosh(.7,1,300,3500),.55);t=T(1.5);rat=np.zeros(len(t));
for k in range(150):
    a=int((.35+rs.rand()**1.4*1.1)*SR);g=T(.012);p=np.sin(TAU*rs.uniform(2500,7000)*g)*np.exp(-g*500);rat[a:a+len(p)]+=p[:len(rat[a:a+len(p)])]*rs.rand()
fx(.2,rat,.22);n=nz(1.5);fx(.95,flt(n,'band',[3500,9000])*np.linspace(.2,1,len(n))**2,.05)
fx(1.55,whoosh(1.05,1,150,6500,.88),1.0);fx(2.5,boom(),.75);fx(2.5,pop(620),.7)
for t,f in((3,700),(3.5,780),(4.1,620),(4.5,660),(5,700),(5.75,780),(6,880),(6.25,990),(6.5,1180)):fx(t,pop(f),.62)
fx(6.5,whoosh(.5,1,400,3000),.35)
for i,t in enumerate((7,7.75,8.5,9,9.5,10,10.5,11)):fx(t,click(),.75);fx(t,pop(330+i*45),.55);fx(t-.05,whoosh(.16,1,900,5000),.25)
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
for i,t in enumerate((22,22.25,22.5,22.75,23,23.125,23.25,23.375,23.5,23.625,23.75,23.875)):fx(t,pop(300*2**(i/7)),.75);fx(t,pluck(57+[0,3,7,10,12,15,19,22,24,27,31,34][i],.12),.42)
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
duck=np.ones(N+SR*4)
for q in range(64):
    t=q*B
    if full(t)or 3<=t<7 or 12.5<=t<15.5:i=int(t*SR);k=T(.24);duck[i:i+len(k)]*=1-.5*np.exp(-k*14)
def imp(d=1.6):n=nz(d);t=T(d);return flt(n,'band',[300,7000])*np.exp(-t*3.6)
rv=lambda x:np.stack([fftconvolve(x[:,k],imp()/28,'full')[:len(x)] for k in(0,1)],1)
env_=np.convolve(np.abs(bus['fx']).max(1),np.ones(2200)/2200,'same');fd=1-.42*np.clip(env_/.18,0,1)
m=bus['drum']*.8*fd[:,None]**.6+(bus['bass']*1.0+bus['mus']*1.35+rv(bus['mus'])*.55)*duck[:,None]*fd[:,None]+bus['fx']*.62+rv(bus['fx'])*.22
m=m[:N];m=np.tanh(m*.62);f=int(.02*SR);m[-f:]*=np.linspace(1,0,f)[:,None];m/=np.abs(m).max()/.89
wavfile.write(sys.argv[1],SR,(m*32767).astype(np.int16))
