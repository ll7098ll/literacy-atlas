from pathlib import Path
import subprocess,sys
from PIL import Image
b=Path(__file__).resolve().parent
a=sys.argv[1]
cc=a[0]
N=84 if cc=='t' else 42
prv=b/'proof';prv.mkdir(exist_ok=True)
subprocess.run(['pdftoppm','-scale-to','1024','-png',str(b.parent/'outputs'/('writing-'+a+'.pdf')),str(prv/cc)],check=True)
for i in range(0,N,12):
    contact=Image.new('RGB',(900,951),'#c4d1d2')
    for r in range(min(12,N-i)):
        im=Image.open(prv/f'{cc}-{i+r+1:02d}.png')
        im.thumbnail((221,314))
        contact.paste(im, (2+r%4*225,2+r//4*317))
    contact.save(prv/(cc+str(i//12)+'.png'))
print('ok',N)
