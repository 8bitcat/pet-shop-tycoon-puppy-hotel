# kontaktkarta: python tools/omrit/karta.py ut.png kolumner bredd <bilder…>
import sys
from PIL import Image
ut,k,b,f=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4:]
I=[Image.open(x).convert('RGB') for x in f]; h=max(round(i.height*b/i.width) for i in I); n=-(-len(I)//k)
S=Image.new('RGB',(k*(b+6),n*(h+6)),(40,40,40))
for j,i in enumerate(I): S.paste(i.resize((b,round(i.height*b/i.width)),Image.LANCZOS),((j%k)*(b+6),(j//k)*(h+6)))
S.save(ut)
