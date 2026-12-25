// Catalogue étendu : projecteurs, ponts, dalles LED. Une valeur absente reste absente : elle s'affiche « non documentée ».
// Éclairement en lux à d mètres converti en candelas : lx × d².
const L=(cat,mk,n,o)=>({t:'light',cat,mk,n,...o}),A='https://www.ayrton.eu/',RZ='https://www.robe.cz/api/robe/pdfs/en/product/';
const G='Volume, faisceau et réglages typiques de cette famille : à remplacer par la fiche du modèle loué.';
export const LIGHTS={
 megapointe:L('Lyre beam et hybride','Robe','MegaPointe',{w:.396,h:.64,d:.23,kg:22,W:670,zoom:[1.8,42],lm:20375,cd:55e6,cdz:1.8,mv:1,gobo:1,prism:1,lr:.075,src:'https://www.robe.cz/res/downloads/catalogues/ROBE_MegaPointe_leaflet.pdf',note:'Mode beam 1,8 à 21°, mode spot 3 à 42°.'}),
 ipointe:L('Lyre beam et hybride','Robe','iPointe, IP55',{w:.42,h:.7,d:.27,genDim:1,kg:38,W:550,zoom:[1.8,42],lm:7477,cd:39616500,cdz:1.8,mv:1,gobo:1,prism:1,lr:.075,src:RZ+'621',note:'Mode beam 1,8 à 21°, mode spot 3 à 42°.'}),
 pointe:L('Lyre beam et hybride','Robe','Pointe',{w:.36,h:.55,d:.23,genDim:1,W:470,zoom:[2.5,20],lm:9870,cd:32960000,cdz:2.5,mv:1,gobo:1,prism:1,lr:.055,src:RZ+'2'}),
 sharpyplus:L('Lyre beam et hybride','Claypaky','Sharpy Plus',{w:.38,h:.6,d:.25,genDim:1,kg:23,zoom:[3,36],vis:3e6,mv:1,gobo:1,prism:1,lr:.07,src:'https://claypaky.it/products/sharpy-plus/claypaky_sharpyplus_leaflet',note:'Lampe de 330 W. Consommation totale non relevée.'}),
 mythos2:L('Lyre beam et hybride','Claypaky','Mythos 2',{w:.396,h:.628,d:.42,kg:32,zoom:[4,50],vis:3e6,mv:1,gobo:1,prism:1,lr:.08,src:'https://goknight.com/content/documentation/Mythos2_Datasheet_07.2019.pdf',note:'Lampe de 440 W, mode beam fixe à 2,5°. Consommation totale non relevée.'}),
 perseobeam:L('Lyre beam et hybride','Ayrton','Perseo Beam, IP65',{w:.49,h:.71,d:.33,genDim:1,kg:41.5,zoom:[2,42],lm:18000,mv:1,gobo:1,prism:1,lr:.084,src:A+'produit/perseo-beam/'}),
 diablo:L('Lyre spot','Ayrton','Diablo S',{w:.37,h:.6,d:.22,kg:22,W:550,zoom:[7,53],lm:19000,mv:1,gobo:1,prism:1,lr:.06,src:A+'?p=5513',note:'Dimensions et consommation relevées chez un revendeur.'}),
 mistral:L('Lyre spot','Ayrton','Mistral S',{w:.37,h:.6,d:.22,genDim:1,kg:18.9,zoom:[6.7,53],lm:18000,mv:1,gobo:1,prism:1,lr:.06,src:A+'wp-content/uploads/2019/05/AYRTON-2019.pdf'}),
 khamsin:L('Lyre spot','Ayrton','Khamsin S',{w:.47,h:.8,d:.32,genDim:1,zoom:[7,58],lm:40000,mv:1,gobo:1,prism:1,lr:.079,src:'https://fullcompass.com/prod/625943-ayrton-khamsin-s-750w-led-profile-7-to-58-degree',note:'Source LED de 750 W. Consommation totale non relevée.'}),
 perseo:L('Lyre spot','Ayrton','Perseo S, IP65',{w:.49,h:.71,d:.33,kg:38.8,zoom:[7,58],lm:30000,mv:1,gobo:1,prism:1,lr:.074,src:A+'produit/perseo/',note:'Source LED de 500 W. Consommation totale non relevée.'}),
 huracan:L('Lyre spot','Ayrton','Huracán X',{w:.5,h:.85,d:.36,genDim:1,zoom:[6.2,62],lm:50000,mv:1,gobo:1,prism:1,lr:.085,src:A+'wp-content/uploads/2019/05/AYRTON-2019.pdf',note:'Source LED de 1 000 W. Consommation totale non relevée.'}),
 ledbeam150:L('Lyre wash','Robe','LEDBeam 150',{w:.224,h:.337,d:.149,kg:5.7,W:220,zoom:[3.8,60],lm:3550,cd:305000,cdz:3.8,pan:450,tilt:228,sh:'wash',lr:.07,rgb:1,src:RZ+'668'}),
 auraxb:L('Lyre wash','Martin','MAC Aura XB',{w:.302,h:.36,d:.302,kg:6.5,W:350,zoom:[10,60],lm:6000,mv:1,tilt:232,sh:'wash',lr:.1,rgb:1,src:'https://www.la-bs.com/objetsmultimedia/24890/FR/MACAURA-XB_MARTIN_dt.pdf',note:'Dimensions relevées chez un loueur.'}),
 x4:L('Lyre wash','GLP','impression X4',{w:.33,h:.38,d:.2,genDim:1,zoom:[7,50],vis:3e5,mv:1,sh:'wash',lr:.12,rgb:1,src:'https://glp.de/en/component/content/article/impression-x4-product-data?catid=55',note:'19 LED de 15 W.'}),
 x4bar20:L('Barre LED','GLP','impression X4 Bar 20',{w:1,h:.24,d:.1,kg:16,W:550,zoom:[7,50],lm:4300,tilt:210,tilts:1,sh:'bar',nl:20,lr:.03,rgb:1,src:'https://glp.de/files/products/impression-x4-bar-10-product-data/GLP_X4Bar.pdf'}),
 x4bar10:L('Barre LED','GLP','impression X4 Bar 10',{w:.5,h:.24,d:.1,kg:8,W:280,zoom:[7,50],vis:2e5,tilt:210,tilts:1,sh:'bar',nl:10,lr:.03,rgb:1,src:'https://glp.de/files/products/impression-x4-bar-10-product-data/GLP_X4Bar.pdf'}),
 barled:L('Barre LED',null,'Barre LED 1 m, générique',{w:1,h:.14,d:.09,genDim:1,zoom:[25,25],vis:3e4,sh:'bar',nl:12,lr:.025,rgb:1,gen:1,note:G}),
 jdc1:L('Strobe et blinder','GLP','JDC1',{w:.39,h:.251,d:.15,kg:11.6,W:1200,zoom:[100,100],vis:6e4,tilts:1,sh:'strobe',rgb:1,bi:.35,src:'https://www.glp.de/en/products/strobes-led/jdc1',note:'Angle de rendu choisi pour la vue 3D.'}),
 burst1:L('Strobe et blinder','GLP','JDC Burst 1',{w:.412,h:.26,d:.193,kg:14,W:1400,zoom:[100,100],vis:8e4,tilts:1,tilt:185,sh:'strobe',rgb:1,bi:.35,src:'https://glp.de/en/products/strobes-led/jdc-burst-1',note:'Consommation issue d’une fiche préliminaire. Angle de rendu choisi pour la vue 3D.'}),
 atomic:L('Strobe et blinder','Martin','Atomic 3000 DMX',{w:.5,h:.24,d:.235,W:740,zoom:[100,100],cd:100989,sh:'strobe',bi:.35,src:'https://www.panavision.com/lighting/lighting-products/heads/product-detail/cb5naa9-atomic-3000-dmx-strobe',note:'Lampe de 3 000 W en éclair, 740 W de consommation relevée chez un loueur.'}),
 blind2:L('Strobe et blinder','Ignition','2bright Blind FC LED IP',{w:.4,h:.26,d:.23,kg:9,zoom:[90,90],vis:5e4,sh:'blind',nl:2,rgb:1,bi:.35,src:'https://www.thomann.fr/ignition_2bright_blind_fc_led_ip.htm'}),
 blind4:L('Strobe et blinder',null,'Blinder 4 lampes, générique',{w:.42,h:.44,d:.16,genDim:1,zoom:[60,60],vis:9e4,sh:'blind',nl:4,col:'#ffdfae',bi:.4,gen:1,note:G}),
 blind8:L('Strobe et blinder',null,'Blinder 8 lampes, générique',{w:.42,h:.84,d:.16,genDim:1,zoom:[60,60],vis:15e4,sh:'blind',nl:8,col:'#ffdfae',bi:.4,gen:1,note:G}),
 cx60:L('PAR LED','Stairville','CX-60 HEX',{w:.275,h:.405,d:.275,kg:3.3,W:170,zoom:[25,25],vis:5e4,sh:'par',lr:.1,rgb:1,src:'https://www.thomann.fr/stairville_cx_60_hex.htm',note:'Angle de rendu choisi pour la vue 3D.'}),
 parq418:L('PAR LED','Showtec','LED Par 64 Short Q4-18',{w:.23,h:.31,d:.23,kg:3,zoom:[40,40],vis:3e4,sh:'par',lr:.1,rgb:1,src:'https://www.thomann.fr/showtec_led_par_64_short_q418_black.htm'}),
 parcob:L('PAR LED','Eurolite','LED PAR-64 COB RGBW Zoom MK2',{w:.26,h:.44,d:.26,kg:3.7,W:140,zoom:[11,35],vis:6e4,sh:'par',lr:.1,rgb:1,src:'https://www.thomann.fr/eurolite_led_par_64_cob_rgbw_mk2_bundle.htm',note:'Plage de zoom reprise du modèle 3000 K de la même série.'}),
 parcob3k:L('PAR LED','Eurolite','LED PAR-64 COB 3000 K Zoom',{w:.26,h:.44,d:.26,kg:3.55,W:110,zoom:[11,35],vis:7e4,sh:'par',lr:.1,col:'#ffe3bd',src:'https://www.thomann.de/be/eurolite_led_par_64_cob_3000k_100w_zoom.htm'}),
 par64:L('Projecteur traditionnel','Eurolite','PAR 64 long, 1000 W',{w:.26,h:.5,d:.26,genDim:1,W:1000,zoom:[10,60],vis:25e4,sh:'par',lr:.1,col:'#ffdfae',src:'https://www.kirstein.de/fr/Live-Studio/Lumieres/Projecteurs/Eurolite-PAR-64-Spot-Long-Avec-Prise-Noir.html',note:'1 000 W au maximum. L’angle dépend de la lampe : CP60, CP61 ou CP62.'}),
 pc1k:L('Projecteur traditionnel','Robert Juliat','310HPC, PC 1000/1200 W',{w:.33,h:.4,d:.43,genDim:1,kg:10.5,W:1200,zoom:[8,63],vis:12e4,sh:'pc',lr:.1,soft:1,col:'#ffe0b4',src:'https://www.la-bs.com/ObjetsMultimedia/387/FR/310HPC_ROBERT-JULIAT_dt.pdf'}),
 pc2k:L('Projecteur traditionnel','Robert Juliat','329HPC, PC 2000/2500 W',{w:.4,h:.48,d:.5,genDim:1,kg:16,W:2500,zoom:[16,72],vis:2e5,sh:'pc',lr:.1,soft:1,col:'#ffe0b4',src:'https://www.la-bs.com/Objets/329HPC_dt.pdf'}),
 fr1k:L('Projecteur traditionnel','ADB','F101, Fresnel 1000/1200 W',{w:.34,h:.42,d:.34,kg:6,W:1200,zoom:[13,59],vis:8e4,sh:'pc',lr:.075,soft:1,col:'#ffe0b4',src:'https://www.la-bs.com/Objets/F101_dt.pdf'}),
 pcadb:L('Projecteur traditionnel','ADB','C101, PC 1000/1200 W',{w:.34,h:.42,d:.48,kg:8,W:1200,zoom:[10,65],vis:1e5,sh:'pc',lr:.075,soft:1,col:'#ffe0b4',src:'https://www.la-bs.com/Objets/F101_dt.pdf'}),
 dec1k:L('Projecteur traditionnel',null,'Découpe 1 kW, générique',{w:.3,h:.45,d:.8,genDim:1,W:1000,zoom:[15,38],vis:15e4,sh:'s4',lr:.09,gobo:1,col:'#ffe6c2',gen:1,note:G}),
 dec2k:L('Projecteur traditionnel',null,'Découpe 2 kW, générique',{w:.35,h:.5,d:1,genDim:1,W:2000,zoom:[10,30],vis:4e5,sh:'s4',lr:.1,gobo:1,col:'#ffe6c2',gen:1,note:G}),
 horiz:L('Projecteur traditionnel',null,'Horiziode 1 kW, générique',{w:.32,h:.3,d:.2,genDim:1,W:1000,zoom:[90,90],vis:3e4,sh:'strobe',col:'#ffe0b4',bi:.15,gen:1,note:G}),
 acl4:L('Projecteur traditionnel',null,'Barre de 4 ACL, générique',{w:1.4,h:.5,d:.25,genDim:1,W:1000,zoom:[8,8],vis:3e5,sh:'bar',nl:4,big:1,lr:.09,col:'#ffe9c9',bi:.9,gen:1,note:G}),
 sunstrip:L('Projecteur traditionnel',null,'Rampe type Sunstrip, 10 lampes',{w:1,h:.12,d:.12,genDim:1,W:750,zoom:[45,45],vis:4e4,sh:'bar',nl:10,lr:.03,col:'#ffd9a0',gen:1,note:G}),
 poursuite:L('Poursuite et laser',null,'Poursuite, générique',{w:.4,h:.55,d:1.2,genDim:1,zoom:[4,16],vis:3e6,sh:'s4',lr:.1,bi:1.2,gen:1,note:G}),
 laser:L('Poursuite et laser',null,'Laser d’effet RGB, générique',{w:.35,h:.22,d:.4,genDim:1,zoom:[1,1],mv:1,sh:'laser',lr:.004,rgb:1,bi:9,gen:1,safe:'Laser : opérateur formé, zones de sécurité et accord de la salle obligatoires. Jamais de faisceau vers le public sans étude.',note:G}),
 lyrebeam:L('Lyre beam et hybride',null,'Lyre beam, générique',{w:.3,h:.45,d:.25,genDim:1,zoom:[2,4],vis:4e6,mv:1,gobo:1,prism:1,lr:.06,gen:1,note:G}),
 lyrewash:L('Lyre wash',null,'Lyre wash LED, générique',{w:.32,h:.4,d:.25,genDim:1,zoom:[10,60],vis:2e5,mv:1,sh:'wash',lr:.12,rgb:1,gen:1,note:G}),
 lyrespot:L('Lyre spot',null,'Lyre spot LED, générique',{w:.35,h:.55,d:.25,genDim:1,zoom:[8,40],vis:5e5,mv:1,gobo:1,prism:1,lr:.06,gen:1,note:G})
};
const PY='https://prolyte.com/products/aluminium-truss/',tab=s=>Object.fromEntries(s.split(' ').map(r=>{const[a,u,c]=r.split('/');return[+a,[+u,+c]]}));
const H40='3/835.4/2198.9 4/625/1712.4 5/498.8/1435.8 6/414.6/1234.4 7/354.5/1080.9 8/277.5/959.8 9/218/861.7 10/175.4/780.4 11/143.9/711.8 12/119.9/653.1 13/101.2/602.2 14/86.4/557.5 15/74.5/517.9 16/64.7/482.5 17/56.6/450.7 18/49.8/421.8 19/44.1/395.5 20/39.2/371.3';
const N='Table de charge : charges statiques, travée simple appuyée aux deux extrémités.',CN='Masse estimée sur la longueur développée, d’après le pont droit. Une forme courbe demande une note de calcul du fabricant.',NN='Masse à renseigner. Charge admissible du nœud à demander au fabricant.';
const Tr=(cat,mk,n,o)=>({t:'truss',cat,mk,n,...o});
export const TRUSS={
 h40v:Tr('Pont carré','Prolyte','H40V',{w:.387,h:.387,kgm:6.9,tab:tab(H40),src:'https://cdn.shopify.com/s/files/1/1864/7093/files/LOADING_TABLE_TRUSS_TYPE_H40V_LENGTHS_EN_20153.pdf',note:N}),
 s36v:Tr('Pont carré','Prolyte','S36V',{w:.359,h:.359,kgm:12,tab:tab('3/1532.2/2269.7 4/1146.5/1873 5/862.3/1591.5 6/595.5/1380.8 7/434.7/1216.9 8/330.3/1085.3 9/258.7/977 10/207.5/886.2 11/169.6/808.7 12/140.8/741.7 13/118.4/682.9 14/100.6/630.9 15/86.2/584.5 16/74.5/542.6 17/64.7/504.5 18/56.6/469.8 19/49.7/437.8 20/43.8/408.3'),src:'https://www.prolyte.com/getmedia/2e463295-c4bb-4ded-9f62-86c5784d611a/Product-Data-Sheet-S36V_1.pdf.aspx',note:N}),
 s52sv:Tr('Pont carré','Prolyte','S52SV',{w:.52,h:.52,kgm:15,tab:tab('3/1880.2/2946.1 4/1406.8/2505.6 5/1122.7/2179.5 6/933.4/1925.9 7/686.7/1722.6 8/522.6/1555.6 9/410.1/1415.7 10/329.6/1296.6 11/270.1/1193.7 12/224.8/1103.8 13/189.5/1024.4 14/161.6/953.6 15/139/889.9 16/120.5/832.3 17/105.2/779.7 18/92.4/731.5 19/81.5/687.1 20/72.3/646'),src:PY+'square-truss/s52sv-l100-square-52-length-100-cm',note:N+' Section dessinée à 52 cm, d’après la désignation.'}),
 e20v:Tr('Pont carré','Prolyte','E20V, petit pont décoratif',{w:.22,h:.22,kgm:2.1,r:.016,tab:tab('1/381.8/381.8 2/189.8/379.7'),src:'https://www.scribd.com/document/727151350/Loading-and-Tech-specs',note:N+' Seules les portées de 1 et 2 m ont pu être relevées. Section dessinée à 22 cm.'}),
 h30d:Tr('Pont triangulaire','Prolyte','H30D',{w:.287,h:.255,ch:3,kgm:5,tab:tab('3/562.4/782.3 4/342/606 5/217.3/492.8 6/149.5/413.6 7/108.6/354.9 8/82.1/309.4 9/63.9/273 10/50.9/243.1 11/41.3/217.9 12/34/196.5 13/28.3/177.8 14/23.8/161.4 15/20.1/146.9 16/17.2/133.8'),src:PY+'triangular-truss/h30d-l100-triangle-30-length-100-cm-48x3',note:N}),
 h40d:Tr('Pont triangulaire','Prolyte','H40D',{w:.387,h:.342,ch:3,kgm:5,tab:tab('3/724.4/1048.3 4/487.6/824.1 5/310.4/677.3 6/214.2/573.4 7/156.2/495.7 8/118.5/435.3 9/92.7/386.8 10/74.2/347 11/60.6/313.5 12/50.2/284.9 13/42.1/260.2 14/35.7/238.5 15/30.5/219.3 16/26.3/202.1 17/22.7/186.6 18/19.8/172.4 19/17.3/159.5 20/15.2/147.6'),src:PY+'triangular-truss/h40d-l100-triangle-40-length-100-cm-48x3',note:N}),
 ech30:Tr('Échelle',null,'Échelle 30, générique',{w:.05,h:.287,ch:2,kgm:null,gen:1,note:'Masse et charge à renseigner. Une échelle doit être maintenue latéralement.'}),
 ech40:Tr('Échelle',null,'Échelle 40, générique',{w:.05,h:.387,ch:2,kgm:null,gen:1,note:'Masse et charge à renseigner. Une échelle doit être maintenue latéralement.'}),
 tour40:Tr('Tour verticale','Prolyte','H40V en tour',{vert:1,w:.387,h:.387,kgm:6.9,src:PY+'square-truss/h40v-l100-square-40-length-100-cm',note:'La table de charge en flexion ne s’applique pas à une tour. Embase et haubanage non chiffrés.'}),
 tour52:Tr('Tour verticale','Prolyte','S52SV en tour',{vert:1,w:.52,h:.52,kgm:15,src:PY+'square-truss/s52sv-l100-square-52-length-100-cm',note:'La table de charge en flexion ne s’applique pas à une tour. Embase et haubanage non chiffrés.'})
};
for(const[s,w,kgm,nm]of[['30',.287,6.3,'H30V'],['40',.387,6.9,'H40V']]){const b={w,h:w,kgm};Object.assign(TRUSS,{
 ['ring'+s]:Tr('Pont arrondi','Prolyte',`Cercle ${s}`,{...b,ring:1,sh:'ring',rt:s==='40'?1:0,src:s==='40'?'https://www.prolyte.com/getmedia/a7e46fd6-c695-444b-9fe4-f46d4f68109d/LOADING-TABLE-TRUSS-TYPE-H40V-CIRCLES-EN-20153.pdf.aspx?ext=.pdf':undefined,note:s==='40'?'Table de charge du fabricant pour 3 à 10 points de suspension régulièrement répartis, diamètres de 4 à 14 m. Masse estimée d’après le pont droit.':CN}),
 ['arc'+s]:Tr('Pont arrondi','Prolyte',`Arrondi ${s}, à plat`,{...b,sh:'arc',cv:1,note:CN}),
 ['arch'+s]:Tr('Pont arrondi','Prolyte',`Arche ${s}, debout`,{...b,sh:'arch',cv:1,note:CN}),
 ['ang'+s]:Tr('Angles et nœuds','Prolyte',`Angle ${s}, 45 à 135°`,{...b,kgm:null,node:1,sh:'ang',note:NN}),
 ['te'+s]:Tr('Angles et nœuds','Prolyte',`Té ${s}, 3 voies`,{...b,kgm:null,node:1,sh:'te',note:NN}),
 ['croix'+s]:Tr('Angles et nœuds','Prolyte',`Croix ${s}, 4 voies`,{...b,kgm:null,node:1,sh:'croix',note:NN}),
 ['coin'+s]:Tr('Angles et nœuds','Prolyte',`Coin ${s}, 3 voies avec pied`,{...b,kgm:null,node:1,sh:'coin',note:NN}),
 ['tep'+s]:Tr('Angles et nœuds','Prolyte',`Té ${s}, 4 voies avec pied`,{...b,kgm:null,node:1,sh:'tep',note:NN})})}
// Cercle H40V : diamètre → nombre de points → [réparti kg/m, ponctuel kg]
export const RING40={4:{3:[115,318],4:[430,1122],6:[739,1398],8:[1041,1535],10:[1336,1610]},6:{3:[58,232],4:[256,946],6:[464,1264],8:[668,1440],10:[869,1541]},8:{3:[34,182],4:[173,818],6:[328,1154],8:[483,1356],10:[636,1478]},10:{3:[21,146],4:[125,719],6:[248,1060],8:[373,1281],10:[496,1419]},12:{3:[14,116],4:[95,641],6:[196,981],8:[301,1213],10:[404,1365]},14:{3:[10,93],4:[75,578],6:[159,911],8:[249,1152],10:[338,1314]}};
const D=(n,pw,ph,px,pitch,o={})=>({t:'decor',cat:'Mur LED en dalles',n,f:'led',pn:1,pw,ph,w:6,h:3.5,d:.08,cols:Math.round(6/pw),rows:Math.max(1,Math.round(3.4/ph)),px,pitch,cur:[-10,10],c:'#101014',layer:'video',gen:1,note:'Dalle type du marché : masse, consommation et nombre maximal de dalles à prendre sur la fiche du modèle loué.',...o});
export const TILES={
 g500:D('Dalle 50 × 50 cm, générique',.5,.5,[128,128],'3,91'),
 g1000:D('Dalle 50 × 100 cm, générique',.5,1,[128,256],'3,91'),
 gfin:D('Dalle fine 50 × 50 cm, générique',.5,.5,[192,192],'2,6'),
 gsol:D('Dalle de sol 50 × 50 cm, générique',.5,.5,[128,128],'3,91',{cur:null,d:.12,sol:1,note:'Dalle prévue pour marcher dessus : charge admissible au sol à prendre sur la fiche du modèle loué.'}),
 gtrans:D('Rideau LED transparent 100 × 50 cm',1,.5,[128,64],'7,8',{tr:1,d:.04})
};
