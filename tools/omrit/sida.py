# efter-bilderna (tools/out/omritning/) och tornsidan med före och efter.   python tools/omrit/sida.py
import glob,os,re,shutil
from PIL import Image
O='tools/out/omritning'; T='D:/GamesProjects/kontrolltorn/app/rapporter/pet-shop-tycoon-puppy-hotel-omritning'; os.makedirs(T+'/b',exist_ok=True)
fore={}; efter={}
for f in glob.glob(O+'/*-fore.png'):
    m=re.match(r'(.+)-(\d+)-fore$',os.path.basename(f)[:-4])
    if m and not m[1].startswith('ark'): fore.setdefault(m[1],[]).append((int(m[2]),f))
for f in glob.glob('spel/bilder/test/sv-*.png'):
    m=re.match(r'sv-(\d+)-(.+)$',os.path.basename(f)[:-4]); efter.setdefault(m[2],[]).append((int(m[1]),f))
for d in (fore,efter):
    for k in d: d[k].sort()
for k,v in efter.items():
    for i,(n,f) in enumerate(v): shutil.copy(f,f'{O}/{k}-{n:02d}-efter.png')
def jpg(src,namn):
    i=Image.open(src).convert('RGB'); 
    if i.width>780: i=i.resize((780,round(i.height*780/i.width)),Image.LANCZOS)
    i.save(f'{T}/b/{namn}.jpg',quality=86)
G=[('Hunddagiset',[('guide-0-valkommen','Första dagen'),('niva-10-dag','Fullt dagis på nivå 10'),('niva-10-skrollad','Alla åtta rummen'),('kvall-agarna','Ägarna hämtar'),('natt-kvall','Hundar som sover över'),('leksak-leker','Lek i rastgården'),('jul-morgon','Julveckan'),('jul-dag-sno','Snö utanför'),('regn-dag','Regnveckan'),('inred-lobby-2','Ny inredning i lobbyn')]),
('Kvällspromenaden och utställningen',[('promenad-start','Promenaden'),('promenad-mitt','Snäckor och pinnar'),('utst-domaren','Domaren'),('utst-pallen','Prispallen')]),
('Hundarna och kläderna',[('meny-hundbok-raser','Raserna'),('raser-nya','Nya raser'),('meny-garderob','Garderoben'),('jul-garderob','Julkläder'),('strand-garderob','Temakläder'),('natt-ruta','Mopsen'),('godis-kort-igen','Godis från en kompis')]),
('Menyer och rutor',[('meny-butik','Butiken (priserna går att läsa nu)'),('meny-bygg','Bygg'),('meny-meny','Menyn'),('ruta-gava','Dagens gåva'),('ruta-uppdrag','Uppdragen'),('ruta-nyNiva','Ny nivå'),('ruta-erbjudande','Startpaketet'),('kvall-resultat','Dagen är klar'),('pass-ark','Säsongspasset'),('jul-temarutan','Julrutan'),('ruta-kompisar','Kompisar'),('ruta-paus','Paus')])]
par=lambda n,t:f'<h3>{t}</h3><div class="par"><figure><img loading="lazy" src="b/{n}-fore.jpg" alt="Före"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{n}-efter.jpg" alt="Efter"><figcaption class="e">Efter</figcaption></figure></div>'
ut='';nav='';ant=0
for i,(g,L) in enumerate(G):
    b='';n=0
    for k,t in L:
        if k not in fore or k not in efter: print('saknas',k,k in fore,k in efter); continue
        jpg(fore[k][0][1],k+'-fore'); jpg(efter[k][0][1],k+'-efter'); b+=par(k,t); n+=1
    ant+=n; ut+=f'<section id="g{i}"><h2>{g} <span>{n} vyer</span></h2>{b}</section>'; nav+=f'<a href="#g{i}">{g}</a> '
Image.open(O+'/ikon-fore.png').convert('RGB').resize((640,640),0).save(T+'/b/ikon-fore.jpg',quality=92); Image.open('spel/assets/ui/appicon.png').resize((640,640),0).save(T+'/b/ikon-efter.jpg',quality=92)
shutil.copy('spel/assets/ui/appicon.png',O+'/ikon-efter.png')
ut+='<section id="ikon"><h2>Appikonen</h2>'+par('ikon','Ikonen på hemskärmen')+'</section>'; nav+='<a href="#ikon">Appikonen</a>'
css=re.search(r'<style>.*?</style>',open('D:/GamesProjects/kontrolltorn/app/rapporter/horse-stable-pixel-ranch-omritning/index.html',encoding='utf8').read(),re.S)[0]
html=f'<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pet Shop Tycoon: Puppy Hotel – omritningen, före och efter</title>{css}</head><body><header><h1>Pet Shop Tycoon: Puppy Hotel – omritningen</h1><p>{ant} vyer och appikonen, före till vänster och efter till höger. Allt är omritat i kod i Drömgården-stilen: hundar, människor, rum, lobby, strand, utställning, knappar och ikoner. Du kan spela den i TestFlight: 1.0 bygge 6. I App Store kommer den efter att Apple har godkänt 1.0.</p></header><nav>{nav}</nav><main>{ut}</main></body></html>'
open(T+'/index.html','w',encoding='utf8').write(html); print(ant,'par')
