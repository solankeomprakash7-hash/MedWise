# merges four pictures into each 30 fps frame for motion blur: python blur.py <in> <out>
import sys,glob,os,numpy as np
from PIL import Image
from multiprocessing import Pool
I,O=sys.argv[1:3];os.makedirs(O,exist_ok=True)
def f(i):
    a=[np.asarray(Image.open(f'{I}/{i*4+k:05d}.jpg'),np.float32) for k in range(4)]
    Image.fromarray((sum(a)/4+.5).astype(np.uint8)).save(f'{O}/{i:04d}.jpg',quality=95,subsampling=0)
if __name__=='__main__':
    with Pool(4) as p:p.map(f,range(len(glob.glob(I+'/*.jpg'))//4),8)
