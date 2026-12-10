import numpy as np, subprocess, json, sys
sys.path.insert(0,'/tmp/claude-0/s/314972740964/scratchpad')
import comp
SC='/tmp/claude-0/s/314972740964/scratchpad/'; OUT=sys.argv[1]
P=json.load(open('/home/user/MedWise/heart-score-urban-sketch/film/patches.json'))
rd=lambda f: subprocess.Popen(['ffmpeg','-v','error','-i',f,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
A,B=rd(SC+'drive/face_edit.mp4'),rd(SC+'sketch.mp4')
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i',SC+'drive/face_edit.mp4',
  '-map','0:v','-map','1:a','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','copy','-shortest','-movflags','+faststart',OUT],stdin=subprocess.PIPE)
N=1080*1920*3; i=0; inp=False
while True:
    fa=A.stdout.read(N); fb=B.stdout.read(N)
    if len(fa)<N or len(fb)<N: break
    t=i/30; now=any(a<=t<b for a,b in P)
    if now:
        if not inp: comp.prev[0]=None
        img=comp.compose(np.frombuffer(fb,np.uint8).reshape(1920,1080,3), np.frombuffer(fa,np.uint8).reshape(1920,1080,3))
        enc.stdin.write(img.tobytes())
    else: enc.stdin.write(fa)
    inp=now; i+=1
    if i%300==0: print(i,flush=True)
enc.stdin.close(); enc.wait(); print('frames',i)
