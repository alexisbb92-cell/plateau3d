#!/usr/bin/env python3
"""Fabrique la version autonome : python3 build.py <dossier de l'appli> <node_modules> <sortie> <version>"""
import sys,os,re,shutil,json,hashlib
src,nm,out,ver=sys.argv[1:5];me=os.path.dirname(os.path.abspath(__file__))
shutil.rmtree(out,ignore_errors=True);shutil.copytree(src,out);j=os.path.join
def cp(a,b): os.makedirs(os.path.dirname(j(out,b)),exist_ok=True);shutil.copy(a,j(out,b))
cp(j(nm,'three/build/three.module.js'),'lib/three/three.module.js');done=set()
def addon(p):
    p=os.path.normpath(p)
    if p in done: return
    done.add(p);f=j(nm,'three/examples/jsm',p);cp(f,'lib/three/addons/'+p)
    for m in re.findall(r"""(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]""",open(f).read()): addon(j(os.path.dirname(p),m))
for d,_,fs in os.walk(j(src,'js')):
    for f in fs:
        for m in re.findall(r"three/addons/([\w/.]+\.js)",open(j(d,f)).read()): addon(m)
cp(j(nm,'jspdf/dist/jspdf.umd.min.js'),'lib/jspdf.umd.min.js')
for f in('pdf.min.js','pdf.worker.min.js'): cp(j(nm,'pdfjs-dist/build',f),'lib/'+f)
css=''
for w in(400,500,600,700):
    cp(j(nm,f'@fontsource/figtree/files/figtree-latin-{w}-normal.woff2'),f'lib/figtree-{w}.woff2')
    css+=f"@font-face{{font-family:Figtree;font-weight:{w};font-display:swap;src:url(figtree-{w}.woff2) format('woff2')}}\n"
cp(j(nm,'@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-600-normal.woff2'),'lib/bricolage-600.woff2');css+="@font-face{font-family:'Bricolage Grotesque';font-weight:600;font-display:swap;src:url(bricolage-600.woff2) format('woff2')}\n"
open(j(out,'lib/police.css'),'w').write(css)
lic=''.join(f'===== {n} =====\n{open(j(nm,p)).read()}\n' for n,p in[('three.js','three/LICENSE'),('jsPDF','jspdf/LICENSE'),('pdf.js','pdfjs-dist/LICENSE'),('Figtree','@fontsource/figtree/LICENSE'),('Bricolage Grotesque','@fontsource/bricolage-grotesque/LICENSE')])
open(j(out,'lib/LICENCES.txt'),'w').write(lic)
def sub(path,pairs):
    s=open(j(out,path)).read()
    for a,b in pairs:
        assert a in s,(path,a);s=s.replace(a,b)
    open(j(out,path),'w').write(s)
sub('js/app.js',[('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','lib/jspdf.umd.min.js'),('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/','lib/')])
h=open(j(out,'index.html')).read()
h,n=re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis[^>]+>','<link rel="stylesheet" href="lib/police.css">',h);assert n==1
h=h.replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js','./lib/three/three.module.js').replace('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/','./lib/three/addons/')
h=re.sub(r'<title>.*?</title>','<title>Plateau 3D</title>',h);h=re.sub(r'<meta name="claude:search"[^>]*>','',h)
h=h.replace('</head>','<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icones/192.png"><link rel="apple-touch-icon" href="icones/180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Plateau 3D"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="theme-color" content="#000000"><script src="autonome.js"></script></head>')
open(j(out,'index.html'),'w').write(h)
shutil.copytree(j(me,'icones'),j(out,'icones'))
json.dump({'name':'Plateau 3D','short_name':'Plateau 3D','lang':'fr','start_url':'./','scope':'./','display':'standalone','background_color':'#000000','theme_color':'#000000','icons':[{'src':f'icones/{s}.png','sizes':f'{s}x{s}','type':'image/png'} for s in(192,512)]+[{'src':'icones/masque.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},open(j(out,'manifest.webmanifest'),'w'),ensure_ascii=False)
open(j(out,'autonome.js'),'w').write(open(j(me,'autonome.js')).read().replace('__VERSION__',ver))
L=sorted(os.path.relpath(j(d,f),out).replace(os.sep,'/') for d,_,fs in os.walk(out) for f in fs)
open(j(out,'sw.js'),'w').write(open(j(me,'sw.js')).read().replace('__VERSION__',ver).replace('__FILES__',json.dumps(L)))
json.dump({'version':ver,'fichiers':{f:hashlib.sha256(open(j(out,f),'rb').read()).hexdigest() for f in L}},open(j(out,'version.json'),'w'))
left=[f for f in L if f.endswith(('.html','.js','.css')) and not f.startswith('lib/') and re.search(r'cdnjs|jsdelivr|googleapis|unpkg',open(j(out,f),errors='ignore').read())]
print(len(L),'fichiers',sum(os.path.getsize(j(out,f)) for f in L)//1024,'Ko ; liens externes restants :',left)
