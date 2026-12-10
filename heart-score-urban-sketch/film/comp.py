# composite: sketch frame + his cut-out (person segmentation) lower right
import numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
from PIL import Image, ImageFilter
SC='/tmp/claude-0/s/314972740964/scratchpad/'
seg=vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=BaseOptions(model_asset_path=SC+'seg.tflite'),output_confidence_masks=True))
S=.5; prev=[None]
def cutout(face, smooth=True):
    m=np.squeeze(seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(face))).confidence_masks[0].numpy_view()).astype(np.float32)
    if smooth and prev[0] is not None: m=.6*m+.4*prev[0]
    prev[0]=m
    M=Image.fromarray((np.clip((m-.35)/.3,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5))
    im=Image.fromarray(face).convert('RGBA'); im.putalpha(M)
    w,h=int(1080*S),int(1920*S); im=im.resize((w,h)); al=im.split()[3]
    return im, al, al.filter(ImageFilter.MaxFilter(15))
def compose(sketch, face, smooth=True):
    im,al,border=cutout(face,smooth); w,h=im.size
    out=Image.fromarray(sketch).convert('RGB') if isinstance(sketch,np.ndarray) else sketch.convert('RGB')
    x,y=1080-w+40,1920-h+ int(h*.07)   # bottom right; crop just below the mic
    out.paste((252,250,244),(x,y),border); out.paste(im,(x,y),al)
    return out
if __name__=='__main__':
    import subprocess,sys
    for t in sys.argv[1:]:
        fr=subprocess.run(['ffmpeg','-v','error','-ss',t,'-i',SC+'drive/face_edit.mp4','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
        face=np.frombuffer(fr,np.uint8).reshape(1920,1080,3)
        compose(Image.open(SC+f'sk/t_{t}.jpg'),face,False).save(SC+f'sk/c_{t}.jpg',quality=88)
