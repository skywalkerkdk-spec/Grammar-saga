# art/의 원본 그림을 게임용 가벼운 webp로 바꿉니다. 그림이 바뀌면 다시 실행하고 game.js의 ARTV를 올립니다.
import glob,os
from PIL import Image
here=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','art');os.makedirs(here+'/web',exist_ok=True);tot=0
for f in sorted(glob.glob(here+'/*.png')+glob.glob(here+'/*.jpg')):
    if 'preview' in f:continue
    n=os.path.basename(f)[:-4];i=Image.open(f);w=900 if n=='paper' else 1200 if n=='cert' else 1280 if f.endswith('jpg') else 640
    i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS);o=f'{here}/web/{n}.webp';i.save(o,quality=82,method=6);tot+=os.path.getsize(o)
print(tot//1024,'KB')
