import json
W=json.load(open('drive/words.json'))
keeps=[(0.5,12.9),(21.6,50.95),(58.0,75.9),(76.5,84.4),(85.4,93.6),(104.0,112.72),(116.1,123.8)]
pieces=[]
for a,b in keeps:
    ws=[w for w in W if w[0]>=a-0.05 and w[0]<b]
    s=max(a,ws[0][0]-0.08); cur=[s,None]
    for i,w in enumerate(ws):
        if i+1<len(ws) and ws[i+1][0]-w[1]>0.42:   # long pause: keep 0.3 s of it
            cur[1]=min(ws[i+1][0]-0.12,w[1]+0.35); pieces.append(tuple(cur)); cur=[ws[i+1][0]-0.1,None]
    cur[1]=min(b,ws[-1][1]+0.4); pieces.append(tuple(cur))
t=0; edl=[]
for a,b in pieces: edl.append([round(a,3),round(b,3),round(t,3)]); t+=b-a
json.dump({'pieces':edl,'dur':round(t,3)},open('/home/user/MedWise/heart-score-urban-sketch/film/edl.json','w'))
print(len(edl),'pieces, new length',round(t,1),'s')
