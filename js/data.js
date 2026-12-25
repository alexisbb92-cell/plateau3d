// Données. Statut s : 1 = officielle vérifiée, 2 = estimée à confirmer, 3 = indisponible.
// Règle : une valeur sans source officielle ne reçoit jamais le statut 1.
const SR='http://www.theatre-sartrouville.com/wp-content/uploads/2019/06/fichetech_GrandeSalle.pdf';
const CQ='https://www.104.fr/media/espaces-a-louer/salle-400-fiche-technique-104-paris.pdf';
const AT='https://www.athenee-theatre.com/media/pdf/GS_fiche_technique_generale_v2.pdf';
const PL='https://www.sallepleyel.com/app/uploads/2025/01/DOSSIER-DE-PRESENTATION-SALLE-PLEYEL_OK.pdf',BA='https://www.batiactu.com/edito/salle-pleyel-pleine-renovation-2552.php';
const PB={name:'Parterre bas',d0:1.6,depth:10.2,rows:12,rise:0,w:20,seats:400,aisles:2,R:45},PR=[{name:'Parterre haut',d0:12,depth:18.3,rows:22,rise:.18,w:25,seats:900,aisles:2,R:45},{name:'Premier balcon',d0:22.5,depth:7.6,rows:8,rise:.38,y0:5.2,base:4.8,w:25.6,seats:320,aisles:2,R:45},{name:'Deuxième balcon',d0:23.6,depth:6.7,rows:7,rise:.45,y0:10,base:9.6,w:25.6,seats:280,aisles:2,R:45}];
const ok=(v,src,n)=>({v,s:1,src,n}), est=(v,n)=>({v,s:2,n}), no=n=>({v:null,s:3,n});

export const FIELDS=[['adresse','Adresse'],['geo','Coordonnées géographiques'],['site','Site officiel'],['capacite','Capacité maximale'],['assisDebout','Configuration assise et debout'],
['ouverture','Ouverture du cadre'],['murs','Largeur de mur à mur'],['profondeur','Profondeur de scène'],['avantScene','Avant-scène'],['hScene','Hauteur de scène'],['hGril','Hauteur sous gril'],['hPlafond','Hauteur sous plafond en salle'],
['fosse','Fosse'],['balcons','Balcons'],['gradin','Gradin'],['chargeSol','Charge au sol'],['porteuses','Porteuses'],['levage','Moyens de levage'],['passerelles','Passerelles en salle'],
['accroche','Points d’accroche en salle'],['chargesPoints','Charges admissibles des points hauts'],['livraison','Accès de livraison'],['elec','Électricité'],['son','Sonorisation en place'],['limite','Niveau sonore maximal']];

export const VENUES=[
{id:'sartrouville',img:'img/sartrouville.jpg',look:'Fauteuils orangés, joues de bois, charpente blanche et bandeau de régie relevés sur photographies publiques. Formes et teintes interprétées : ce n’est pas un relevé.',name:'Théâtre de Sartrouville, grande salle',dept:'Yvelines',city:'Sartrouville',date:'Fiche technique 2019-2020',
 d:{adresse:{v:'Place Jacques-Brel, 78500 Sartrouville',s:1,src:'https://www.yvelines.fr/wp-content/uploads/2015/ficheODY16-partenaires.pdf'},geo:no(),site:ok('theatre-sartrouville.com',SR),
 capacite:ok('823 places, dont 14 PMR',SR,'La même fiche indique aussi 800 places assises, strapontins compris. À faire confirmer.'),assisDebout:ok('Assis, gradins fixes',SR),
 ouverture:ok('11,70 à 19,60 m, hauteur 9,20 m',SR),murs:ok('25,00 m',SR),profondeur:ok('14,50 m derrière le rideau',SR),avantScene:ok('2,75 m dans l’axe, rayon 20,90 m',SR),hScene:ok('0,95 m au premier rang',SR),
 hGril:ok('10,40 m sous gril, 12,00 m sous faux gril',SR),hPlafond:no('Modélisée à 11,8 m pour l’affichage.'),fosse:ok('Fosse d’orchestre 15 × 1,89 m, optionnelle',SR),balcons:ok('Aucun balcon mentionné',SR),gradin:ok('28 m de large, 15 m de profondeur',SR,'Nombre de rangs et pente non fournis : 17 rangs et 0,30 m par rang sont estimés.'),
 chargeSol:ok('500 kg/m²',SR),porteuses:ok('36 contrebalancées (CMU 300 kg) et 3 électriques (CMU 800 kg), 23 m',SR,'Entraxes non fournis.'),levage:ok('2 palans 1 t, 3 treuils 300 kg',SR),passerelles:ok('À 3,70 m et 11 m du nez de scène, hauteur 9,55 m. Latérales : plancher à 7,85 m du sol de la salle',SR),
 accroche:ok('Lisse de fond de salle à 15,50 m, hauteur 8,80 m',SR),chargesPoints:no('CMU des passerelles et points hauts en salle à demander au théâtre.'),livraison:ok('Portes 5 × 5 m, camion de plain-pied au lointain',SR),elec:ok('250 kVA gradués, 4 × 125 A et 4 × 32 A',SR),son:ok('NEXO GEO S12 (6 par côté), 2 subs RS15 par côté',SR),limite:no()},
 m:{kind:'frontal',stageW:25,frameW:19.6,frameH:9.2,frameZ:-2.75,backZ:-17.25,lift:.95,gridH:10.4,gridTop:12,ceilH:11.8,hallW:30,hallBack:19.2,apronR:20.9,trap:.98,rear:{w:13,h:5,d:10},
  battenL:23,battenC:300,catwalks:[{z:3.7,y:9.55},{z:11,y:9.55},{side:1,y:6.51}],rail:{z:15.5,y:8.8},
  tiers:[{name:'Gradin',d0:2.4,depth:15,rows:17,rise:.3,w:28,seats:823,R:20.9,aisles:2}],balc:[],foh:[0,3.4,14.6]}},
{id:'cq104',img:'img/cq104.jpg',look:'Lames de chêne irrégulières, fauteuils aux rouges variés et mur de fond bleu-gris relevés sur photographies publiques. Formes et teintes interprétées : ce n’est pas un relevé.',name:'Le Centquatre-Paris, salle 400',dept:'Paris',city:'Paris 19e',date:'Fiche technique, date non indiquée',
 d:{adresse:no(),geo:no(),site:ok('104.fr',CQ),capacite:no('La fiche n’indique pas de jauge.'),assisDebout:ok('Gradin rétractable',CQ),ouverture:ok('16,80 m, sans cadre',CQ),murs:ok('16,80 m',CQ),profondeur:ok('10,80 m',CQ),avantScene:no(),hScene:est('De plain-pied','Déduit : la fiche ne mentionne pas de plateau surélevé.'),
 hGril:ok('9,70 m sous gril, 9,30 m sous porteuse',CQ),hPlafond:no(),fosse:ok('Aucune mentionnée',CQ),balcons:ok('Aucun balcon mentionné',CQ),gradin:ok('Salle de 26,00 m mur à mur, 24,20 m du gradin au mur',CQ,'La fiche ne dit pas si le gradin est alors replié ou déplié. Dans le modèle, le gradin déplié occupe 12,40 m : emprise, rangs, pente et sièges sont estimés, à confirmer par la salle.'),
 chargeSol:ok('1 000 daN/m²',CQ),porteuses:ok('16 électriques, 13,60 m, CMU 350 daN',CQ,'Entraxes non fournis.'),levage:no(),passerelles:ok('Périphérique, 7,30 m, 250 daN/m²',CQ),accroche:no(),chargesPoints:no(),livraison:ok('Monte-charge 5,2 t : 6,30 × 3 × 2,99 m',CQ),elec:ok('40 kVA, 72 × 3 kW et 12 × 5 kW',CQ),son:no(),limite:ok('102 dB',CQ)},
 configs:['Gradin déplié','Gradin replié, debout'],
 m:{kind:'box',stageW:16.8,frameW:16.8,frameH:9.7,frameZ:0,backZ:-10.8,lift:0,gridH:9.7,gridTop:10.6,ceilH:10.6,hallW:16.8,hallBack:15.2,apronR:0,battenL:13.6,battenC:350,catwalks:[{side:1,y:7.3}],
  tiers:[{name:'Gradin',d0:2.8,depth:12.4,rows:13,rise:.34,w:16,seats:338,aisles:2}],tiers2:[{name:'Parterre debout',d0:1.2,depth:13.6,rows:19,rise:0,w:15.6,seats:380,stand:1}],balc:[],foh:[0,5.8,14.6]}},
{id:'athenee',img:'img/athenee.jpg',look:'Balcons ornés, colonnettes, coupole peinte, lustre et rideau rouge relevés sur photographies publiques. Les ornements sont un motif original, pas une copie du décor. Formes et teintes interprétées : ce n’est pas un relevé.',name:'Athénée Théâtre Louis-Jouvet, grande salle',dept:'Paris',city:'Paris 9e',date:'Fiche technique du 30/10/2018',
 d:{adresse:ok('Accès décors : 24 rue Caumartin',AT,'Adresse d’accueil du public absente de la fiche.'),geo:no(),site:ok('athenee-theatre.com',AT),capacite:ok('549 places',AT),assisDebout:ok('Assis, salle à l’italienne',AT),ouverture:ok('7,84 m, hauteur 6,87 m sous lambrequin',AT),murs:ok('13,60 m',AT),profondeur:ok('7,70 m derrière le rideau de fer',AT),avantScene:ok('Nez arrondi à 8,79 m du lointain',AT),hScene:ok('1,09 m',AT),
 hGril:ok('13,80 m',AT),hPlafond:no('Modélisée à 11,5 m pour l’affichage.'),fosse:ok('Automatisée, jusqu’à −2,23 m du plateau',AT),balcons:ok('3 niveaux : corbeille 154, balcon 122, galerie 57',AT,'Hauteurs et galbe des balcons estimés.'),gradin:ok('Orchestre : 216 places',AT),
 chargeSol:no(),porteuses:ok('25 contrebalancées, 10 m, CMU 300 kg',AT),levage:ok('4 palans 500 kg à 2 m/min, 1 palan 500 kg à 4 m/min',AT),passerelles:ok('Première passerelle de service en scène : 8,90 m dessous, plancher à 9,42 m, 10,80 m entre passerelles',AT),accroche:ok('Cerce galerie CMU 800 kg, cerce balcon CMU 300 kg (30 kg/ml)',AT),chargesPoints:no(),livraison:ok('Porche 3,30 × 2,55 m, monte-décors 2 000 kg',AT),elec:no(),son:no(),limite:no()},
 m:{kind:'horseshoe',stageW:13.6,frameW:7.84,frameH:6.87,frameZ:-1.09,backZ:-8.79,lift:1.09,gridH:13.8,gridTop:15,ceilH:11.5,hallW:14.4,hallBack:15,apronR:9,trap:1,battenL:10,battenC:300,catwalks:[{side:1,stage:1,under:8.9,top:9.42,inner:10.8}],R:7.2,zc:7.6,
  tiers:[{name:'Orchestre',d0:2,depth:10.4,rows:13,rise:.06,w:10,seats:216,round:5.3}],balc:[{name:'Corbeille',y:1.5,rows:3,seats:154,rin:4.75},{name:'Balcon',y:4.3,rows:2,seats:122,rin:5.1},{name:'Galerie',y:7.1,rows:1,seats:57,rin:5.8}],foh:[0,2.4,12.6]}},
{id:'pleyel',img:'img/pleyel.jpg',look:'Murs sombres, panneaux de bois éclairés, balcons plaqués bois et plafond à lames relevés sur photographies publiques de la salle rénovée. Formes et teintes interprétées : ce n’est pas un relevé.',name:'Salle Pleyel, grande salle',dept:'Paris',city:'Paris 8e',date:'Dossier de présentation officiel, janvier 2025',
 d:{adresse:ok('252 rue du Faubourg Saint-Honoré, 75008 Paris',PL),geo:no(),site:ok('sallepleyel.com',PL),capacite:ok('2 471 places + 20 PMR, assis-debout',PL,'Le même dossier donne aussi 2 491, et 2 500 en arrondi.'),assisDebout:ok('Assis : 2 004 + 20 PMR. Assis-debout : 2 471 + 20 PMR',PL),
 ouverture:ok('22 m, cadre de 18 × 10 m',PL,'Autre page du dossier : ouverture de 18 à 22 m.'),murs:{v:'27 m en salle',s:2,src:BA,n:'Presse, travaux de 2006. À confirmer.'},profondeur:ok('13 m',PL,'Autre page du dossier : de 12 à 15 m.'),avantScene:no('Cadre placé à 1,5 m du nez de scène pour l’affichage.'),hScene:ok('0,95 à 1,40 m',PL,'Modélisée à 1,20 m.'),
 hGril:no('Modélisée à 12 m pour l’affichage.'),hPlafond:{v:'19 m au plus haut',s:2,src:BA,n:'Presse, travaux de 2006. Courbe de la voûte estimée.'},fosse:ok('Parterre bas à 400 fauteuils amovibles',PL),balcons:ok('1er balcon 320, 2e balcon 280',PL,'S’y ajoutent quatre balcons latéraux de 19 places. Hauteurs et pentes estimées.'),gradin:ok('Parterre haut 900, parterre bas 400',PL,'Les niveaux du dossier totalisent 1 900 places, sans explication de l’écart avec 2 004. Rangs et pente estimés.'),
 chargeSol:no(),porteuses:no(),levage:no(),passerelles:no('Une passerelle est citée dans le dossier, sans position ni hauteur.'),accroche:no(),chargesPoints:no(),livraison:no(),elec:ok('Son 125 A + 63 A + 4 × 32 A. Lumière 400 A + 2 × 125 A + 2 × 63 A + 4 × 32 A. Vidéo 125 A',PL),son:ok('L-Acoustics K2 (16) et SB28 (4), 6 K2 et 4 SB28 en rapproché, 6 front fills 8XT, rappels Meyer Sound et Kiva',PL),limite:no()},
 configs:['Tout assis','Parterre bas debout'],
 m:{kind:'frontal',funnel:{w0:11.6,h0:11.4},stageW:22,frameW:18,frameH:10,frameZ:-1.5,backZ:-13,lift:1.2,gridH:12,gridTop:13,ceilH:17.8,hallW:27,hallBack:31,apronR:0,trap:1,battenL:null,battenC:null,catwalks:[],
  tiers:[PB,...PR],tiers2:[{name:'Parterre bas debout',d0:1.5,depth:10.2,rows:22,rise:0,w:20,seats:867,stand:1},...PR],side:{w:1.14,z0:1.6,z1:21.6,y:[5.2,10],n:19},balc:[],foh:[0,1,17]}}
];

// Cotes chiffrées des fiches officielles, comparées à la 3D construite : [libellé, mesure, valeur ou intervalle, cote recalable, {note}]
const OFF={
 sartrouville:[['Plateau, mur à mur','stageW',25,'stageW'],['Ouverture maximale du cadre','frameW',19.6,'frameW'],['Hauteur du cadre','frameH',9.2,'frameH'],['Profondeur derrière le rideau','depth',14.5,'depth'],['Avant-scène dans l’axe','apron',2.75],['Hauteur du nez de scène','lift',.95,'lift'],['Hauteur sous gril','gridH',10.4,'gridH'],['Largeur du gradin','gW',28],['Profondeur du gradin','gD',15,'gd'],['Première passerelle au nez de scène','cat0',3.7],['Deuxième passerelle au nez de scène','cat1',11],['Plancher des passerelles latérales, depuis la salle','latF',7.85],['Places assises','seats',823,0,{n:'La fiche donne aussi 800 places, strapontins compris.'}]],
 cq104:[['Largeur de la salle','stageW',16.8,'stageW'],['Profondeur de l’espace scénique','depth',10.8,'depth'],['Longueur de la salle, mur à mur','total',26,'hallBack'],['Hauteur sous gril','gridH',9.7,'gridH'],['Dessous de la passerelle de pourtour','latU',7.3]],
 athenee:[['Plateau, mur à mur','stageW',13.6,'stageW'],['Ouverture du cadre','frameW',7.84,'frameW'],['Hauteur du cadre, sous lambrequin','frameH',6.87,'frameH'],['Profondeur derrière le rideau de fer','depth',7.7,'depth'],['Nez arrondi au mur du lointain','nose',8.79],['Hauteur de la scène','lift',1.09,'lift'],['Hauteur sous gril','gridH',13.8,'gridH'],['Dessous de la passerelle de service','scU',8.9],['Entre les passerelles de service','scI',10.8],['Orchestre','zone:Orchestre',216],['Corbeille','zone:Corbeille',154],['Balcon','zone:Balcon',122],['Galerie','zone:Galerie',57]],
 pleyel:[['Ouverture de scène','stageW',22,'stageW'],['Ouverture du cadre','frameW',18,'frameW'],['Hauteur du cadre','frameH',10,'frameH'],['Profondeur de scène, depuis le nez','nose',13],['Hauteur du plateau','lift',[.95,1.4],'lift'],['Parterre bas','zone:Parterre bas',400],['Parterre haut','zone:Parterre haut',900],['Premier balcon','zone:Premier balcon',320],['Deuxième balcon','zone:Deuxième balcon',280],['Total assis','seats',2004,0,{n:'Les niveaux du dossier officiel totalisent 1 900 places, 1 976 avec les balcons latéraux : la fiche ne dit pas où sont les autres.'}]]
};for(const v of VENUES)v.off=OFF[v.id];
VENUES.push(...BOWLS);

export const PENDING=[['Paris',['Accor Arena','Zénith Paris – La Villette','Olympia','Adidas Arena','Le Bataclan','Le Trianon','Le Grand Rex','Le Dôme de Paris','Casino de Paris','Le Cirque d’Hiver','Théâtre du Châtelet','Philharmonie de Paris','Le Trabendo','La Cigale','L’Élysée Montmartre','Le Palais des Congrès de Paris']],
['Seine-et-Marne',['Le Millénaire']],['Yvelines',['Vélodrome National de Saint-Quentin-en-Yvelines','Théâtre de Saint-Quentin-en-Yvelines','La Batterie, Guyancourt']],['Essonne',['Le Plan, Ris-Orangis','Les Arènes de l’Agora']],
['Hauts-de-Seine',['Paris La Défense Arena','La Seine Musicale','Maison de la musique de Nanterre']],['Seine-Saint-Denis',['Stade de France']],['Val-de-Marne',['MAC VAL']],['Val-d’Oise',[]]];

const LA='https://l-acoustics.com/products/',RB='https://cdn.aws.robe.cz/print/en_product_',TH='https://www.thomann.co.uk/chainmaster_d8_ultra_dc_';
// type : array, spk, sub, light, truss, motor, batten, decor
import {BOWLS} from './bowl.js';
import {LIGHTS,TRUSS,TILES} from './gear.js';
export const CAT={
 kara2:{t:'array',cat:'Line array',mk:'L-Acoustics',n:'KARA II',w:.733,h:.252,d:.5,kg:26,spl:142,H:[70,110],dH:{110:-2},V:10,f:[55,20000],n0:8,src:LA+'kara-ii',note:'142 dB crête à 70°. La fiche annonce 2 dB de plus à 70° : 140 dB retenus à 110°.'},
 k2:{t:'array',cat:'Line array',mk:'L-Acoustics',n:'K2',w:1.338,h:.354,d:.4,kg:56,spl:147,H:[70,110],V:10,f:[35,20000],n0:8,src:LA+'k2/',note:'147 dB crête à 70°. Valeur à 110° non trouvée : même niveau affiché, à confirmer.'},
 geom12:{t:'array',cat:'Line array',mk:'NEXO',n:'GEO M1210',w:.7,h:.37,d:.446,kg:34,spl:140,H:[80,120],V:10,f:[50,20000],n0:6,src:'https://www.nexo-sa.com/products/geo-m1210/'},
 x12:{t:'spk',cat:'Point source, front fill, retour',mk:'L-Acoustics',n:'X12',w:.43,h:.496,d:.375,kg:20,spl:136,H:[90],V:60,f:[59,20000],src:LA+'X12',note:'Angle retour de scène : 35° sans cale.'},
 ks21:{t:'sub',cat:'Subwoofer',mk:'L-Acoustics',n:'KS21',w:.764,h:.571,d:.601,kg:49,spl:138,H:[360],V:360,f:[29,100],src:LA+'KS21'},
 esprite:{t:'light',cat:'Lyre spot',mk:'Robe',n:'ESPRITE (moteur HP)',w:.443,h:.733,d:.264,kg:28.2,W:950,zoom:[5.5,50],lm:34000,cd:2125000,cdz:5.5,pan:540,tilt:265,dmx:'49, 42, 50 ou 43 canaux',gobo:1,prism:1,src:RB+'651.pdf'},
 spiider:{t:'light',cat:'Lyre wash',mk:'Robe',n:'Spiider',w:.39,h:.477,d:.252,kg:13.3,W:660,zoom:[4,50],lm:13700,cd:1252500,cdz:5.6,pan:540,tilt:220,dmx:'10 modes, 27 à 123 canaux',src:'https://robe.cz/api/robe/pdfs/en/product/667'},
 espfres:{t:'light',cat:'Lyre Fresnel',mk:'Robe',n:'ESPRITE Fresnel (moteur HP)',w:.443,h:.719,d:.264,kg:26,W:950,zoom:[6,61],lm:24400,cd:765000,cdz:6,pan:540,tilt:265,dmx:'34, 30, 35 ou 31 canaux',soft:1,src:RB+'2951.pdf'},
 s4led:{t:'light',cat:'Découpe LED',mk:'ETC',n:'Source Four LED S3 Lustr X8',w:.3,h:.45,d:.7,genDim:1,kg:12.82,W:305,tubes:{19:144856,26:82357,36:47215,50:26017},lmt:{19:8921,26:10120,36:10426,50:8499},dmx:'5 modes, 1 à 12 canaux',gobo:1,src:'https://goknight.com/content/documentation/S4LEDS3LS%20Spec%20Sheet.pdf',note:'Masse : 8,87 kg avec barillet et 3,95 kg de tube XDLT 26°. Dimensions absentes de la fiche : volume générique. 305 W en valeur typique.'},
 h30v:{t:'truss',cat:'Pont carré',mk:'Prolyte',n:'H30V',w:.287,h:.287,kgm:6.3,src:'https://prolyte.com/getmedia/d41813c5-e5c5-46cf-982f-76c17ddea6fb/Product-Data-Sheet-H30V.pdf.aspx',note:'Table de charge : charges statiques, portée simple avec appuis aux deux extrémités.'},
 tower:{t:'truss',cat:'Tour verticale',mk:'Prolyte',n:'H30V en tour',vert:1,w:.287,h:.287,kgm:6.3,src:'https://prolyte.com/products/aluminium-truss/square-truss/h30v-l100-square-30-length-100-cm',note:'La table de charge en flexion ne s’applique pas à une tour. Embase et haubanage non chiffrés.'},
 ring:{t:'truss',cat:'Cercle',mk:'Générique',n:'Pont circulaire',ring:1,w:.287,h:.287,kgm:null,note:'Aucune référence fabricant associée : masse et charge à renseigner.'},
 cm250:{t:'motor',cat:'Moteur à chaîne',mk:'ChainMaster',n:'D8+ Ultra 250 kg',wll:250,kg:16,ch:.35,v:4,src:TH+'250kg_1875m_h_h.htm',note:'Vitesse reprise de la gamme (4 m/min). Volume 3D générique.'},
 cm500:{t:'motor',cat:'Moteur à chaîne',mk:'ChainMaster',n:'D8+ Ultra 500 kg',wll:500,kg:22,ch:.59,v:4,src:TH+'500kg_25m_h_h.htm'},
 cm1000:{t:'motor',cat:'Moteur à chaîne',mk:'ChainMaster',n:'D8+ Ultra 1000 kg',wll:1000,kg:36,ch:1.3,v:4,src:TH+'1000kg_25m_h_h.htm',note:'Volume 3D générique.'},
 batten:{t:'batten',cat:'Porteuse de la salle',mk:'Équipement maison',n:'Porteuse',note:'Longueur et CMU issues de la fiche technique de la salle ouverte.'},
 pendrillon:{t:'decor',cat:'Rideaux',n:'Pendrillon',f:'drape',w:3,h:8,d:.12,c:'#17171a'},
 frise:{t:'decor',cat:'Rideaux',n:'Frise',f:'drape',w:20,h:2,d:.12,c:'#17171a',hang:1},
 rideau:{t:'decor',cat:'Rideaux',n:'Rideau de scène',f:'drape',w:10,h:9,d:.2,c:'#7d1626'},
 cyclo:{t:'decor',cat:'Rideaux',n:'Cyclorama',f:'flat',w:16,h:8,d:.03,c:'#dcdad4'},
 praticable:{t:'decor',cat:'Scène',n:'Praticable 2 × 1 m',f:'riser',w:2,h:.4,d:1,c:'#26262a'},
 estrade:{t:'decor',cat:'Scène',n:'Estrade, plateforme',f:'riser',w:4,h:.6,d:3,c:'#26262a'},
 escalier:{t:'decor',cat:'Scène',n:'Escalier',f:'stairs',w:1.2,h:.8,d:1.2,c:'#2c2c30'},
 bp2:{t:'decor',cat:'Mur LED en dalles',mk:'ROE Visual',n:'Black Pearl BP2V2',f:'led',pn:1,pw:.5,ph:.5,w:6,h:3.5,d:.09,cols:12,rows:7,kg:9.35,Wp:190,Wa:95,px:[176,176],pitch:'2,84',hangM:20,stackM:12,cur:[0,10],c:'#101014',layer:'video',src:'https://www.roevisual.com/uploads/files/Product%20File/Black%20Pearl/bp2v2-brochure-en-feb.-3-2024.pdf'},
 bp3:{t:'decor',cat:'Mur LED en dalles',mk:'ROE Visual',n:'Black Pearl BP3',f:'led',pn:1,pw:.5,ph:.5,w:6,h:3.5,d:.09,cols:12,rows:7,kg:8.7,Wp:170,Wa:85,px:[128,128],pitch:'3,91',c:'#101014',layer:'video',src:'https://www.roevisual.com/uploads/assets/uploads/bp-brochure-preview-mar-29-2022.pdf'},
 cb5:{t:'decor',cat:'Mur LED en dalles',mk:'ROE Visual',n:'Carbon CB5',f:'led',pn:1,pw:.6,ph:1.2,w:7.2,h:3.6,d:.077,cols:12,rows:3,kg:13.9,Wp:500,px:[104,208],pitch:'5,77',hangM:20,stackM:4,cur:[-10,15],c:'#101014',layer:'video',src:'https://uploads-ssl.webflow.com/598b131322e8860001ad5b6f/5c8bbbaa6e31fc277a481783_Mediatec%20ROE_CB5_Frame_2019.pdf'},
 led:{t:'decor',cat:'Écrans génériques',n:'Écran sur mesure',f:'led',w:8,h:4.5,d:.1,c:'#101014',layer:'video'},
 totem:{t:'decor',cat:'Écrans génériques',n:'Totem LED',f:'led',w:.5,h:3,d:.25,c:'#101014',layer:'video'},
 sparkular:{t:'sfx',cat:'Étincelles froides',mk:'Showven',n:'SPARKULAR',fx:'spark',w:.2,h:.305,d:.218,kg:8.5,W:500,Hr:[1.5,5],H0:3.5,D0:4,over:1,rad:1,safe:'La notice demande au moins 1 m libre au-dessus de la hauteur réglée et un rayon de 1 m autour de la machine.',src:'https://manuals.plus/m/549f4c0f3432c4a4beb35eae792047a4258f798ea30d743ad19c48bd6315b775'},
 stageflame:{t:'sfx',cat:'Flammes',mk:'MAGICFX',n:'STAGE FLAME',fx:'flame',w:.31,h:.21,d:.36,kg:11.5,W:100,Hs:[3,4,6],H0:4,D0:.8,clear:{3:6,4:7,6:10},safe:'Hauteur libre minimale selon la notice : 6 m pour une flamme de 3 m, 7 m pour 4 m, 10 m pour 6 m.',src:'https://manuals.plus/magicfx/mfx1201-stage-flam-flame-projector-manual.pdf'},
 flameblazer:{t:'sfx',cat:'Flammes',mk:'MAGICFX',n:'FLAMEBLAZER',fx:'flame',w:.3,h:.281,d:.41,kg:19,W:395,Hr:[2,10],H0:6,D0:.8,safe:'Hauteur libre et rayon à relever dans la notice : non repris ici.',note:'Jusqu’à 10 m avec la buse L. Masse à vide.',src:'https://www.ltt-versand.de/en/technology/flame-effect-devices/67180/magic-fx-flameblazer'},
 co2jet:{t:'sfx',cat:'Jets CO₂ et fumée',mk:'MAGICFX',n:'CO2JET II',fx:'co2',w:.232,h:.125,d:.196,kg:3.7,W:20,Hr:[2,8],H0:6,D0:1.5,safe:'CO₂ en salle : surveillance de la concentration et ventilation à prévoir.',note:'Jusqu’à 8 m selon l’humidité. Bouteille de CO₂ non comptée.',src:'https://thomann.co.uk/magic_fx_co2_jet_ii.htm'},
 smokejet:{t:'sfx',cat:'Jets CO₂ et fumée',mk:'MAGICFX',n:'SMOKEJET',fx:'jetfog',w:.35,h:.39,d:.19,kg:11,W:1420,Hr:[2,10],H0:6,D0:2,safe:'Détection incendie de la salle à vérifier avant tout essai de fumée.',src:'https://www.thomann.de/be/magic_fx_smokejet.htm'},
 viper:{t:'sfx',cat:'Jets CO₂ et fumée',mk:'Look Solutions',n:'VIPER NT',fx:'fog',w:.23,h:.24,d:.47,kg:8.3,W:1300,Hr:[2,15],H0:7,D0:8,safe:'Détection incendie de la salle à vérifier avant tout essai de fumée.',note:'Portée jusqu’à 15 m. Masse sans bidon.',src:'https://hire.encore-emea.com/product/look-solutions-viper-nt-fog-machine-33/'},
 lourde:{t:'sfx',cat:'Jets CO₂ et fumée',n:'Fumée lourde, générique',fx:'low',w:.6,h:.5,d:.8,Hr:[1.5,8],H0:4.5,D0:12,gen:1,safe:'Détection incendie, sol glissant et ventilation à vérifier.'},
 blaster:{t:'sfx',cat:'Confettis et serpentins',mk:'MAGICFX',n:'STADIUMBLASTER',fx:'confetti',w:.6,h:1.1,d:.8,kg:84.3,Hr:[4,12],H0:9,D0:1.2,safe:'Ne jamais viser des personnes. Zone de tir à définir avec la notice.',note:'12 m de haut et 25 m de portée annoncés. Bouteille de CO₂ non comptée.',src:'https://manualedistruzioni.it/magicfx/power-tools/stadiumblaster-mfx0803/operating-manual/1mluu'},
 canon:{t:'sfx',cat:'Confettis et serpentins',n:'Canon à confettis, générique',fx:'confetti',w:.12,h:.5,d:.12,Hr:[3,12],H0:7,D0:.15,gen:1,safe:'Ne jamais viser des personnes. Zone de tir à définir avec la notice.'},
 swirl:{t:'sfx',cat:'Confettis et serpentins',mk:'MAGICFX',n:'SWIRLFAN II',fx:'swirl',w:.604,h:.577,d:.55,kg:23.5,W:850,Hr:[2,5],H0:5,D0:10,hang:1,safe:'Machine suspendue : élingue de sécurité et point d’accroche à valider.',note:'Diffusion jusqu’à 5 m de diamètre.',src:'https://www.musicstore.de/en_DE/EUR/MagicFX-Swirl-Fan-MK-II/art-LIG0017844-000'},
 etoile:{t:'decor',cat:'Décor',n:'Étoile à ampoules',f:'star',w:2.6,h:2.6,d:.2,c:'#b3142c',gen:1,note:'Décor générique : masse, consommation et stabilité à renseigner.'},
 bassin:{t:'decor',cat:'Décor',n:'Bassin d’eau',f:'eau',w:4,h:.15,d:3,c:'#2b5563',gen:1,note:'Décor générique. L’eau pèse 10 kg par m² et par centimètre de hauteur : charge du plancher, étanchéité et risque électrique à faire valider.'},
 arche:{t:'decor',cat:'Décor',n:'Arche',f:'arch',w:4,h:4.5,d:.5,c:'#8b7f73'},
 chassis:{t:'decor',cat:'Décor',n:'Châssis décor',f:'flat',w:2,h:3.5,d:.05,c:'#6d5f57'},
 lune:{t:'decor',cat:'Décor',n:'Disque suspendu',f:'disc',w:3,h:3,d:.1,c:'#d8d2c6',hang:1},
 volume:{t:'decor',cat:'Décor',n:'Volume sur mesure',f:'box',w:1,h:1,d:1,c:'#7a7a80'},
 table:{t:'decor',cat:'Mobilier',n:'Table',f:'table',w:1.6,h:.75,d:.8,c:'#6b4a32'},
 artiste:{t:'decor',cat:'Mobilier',n:'Personne, échelle humaine',f:'person',w:.5,h:1.75,d:.3,c:'#4c5560',nomass:1},
 import:{t:'decor',cat:'Import',n:'Objet importé',f:'import',w:1,h:1,d:1,c:'#8a8a90'}
};
// Prolyte H30V : portée → [UDL kg/m, charge ponctuelle centrée kg]
export const H30V={3:[649,1667.9],4:[485.3,1298.1],5:[387.1,1074.2],6:[321.6,914.4],7:[255.6,794.4],8:[194.4,700.6],9:[152.4,625.2],10:[122.3,563.2],11:[100.1,511],12:[83.2,466.5],13:[70.1,428],14:[59.6,394.3],15:[51.2,364.5],16:[44.3,337.8],17:[38.6,313.8],18:[33.8,292],19:[29.8,272.2],20:[26.3,253.9]};
CAT.h30v.tab=H30V;Object.assign(CAT.ring,{old:1,note:'Ancien pont circulaire : préférez Cercle 30 ou Cercle 40.'});CAT.spiider.sh='wash';CAT.spiider.lr=.14;CAT.s4led.sh='s4';
Object.assign(CAT,LIGHTS,TRUSS,TILES);
// Lyres sans débattement relevé : 540° et 265° pour la simulation seulement
for(const k in CAT){const c=CAT[k];if(c.t==='light'&&c.mv){c.genMv=!c.pan;c.pan??=540;c.tilt??=265}}
export const LAYERS={archi:'Architecture',son:'Son',lumiere:'Lumière',rigging:'Rigging',decor:'Décors',video:'Vidéo',sfx:'SFX',elec:'Électricité'};
export const layerOf=k=>{const c=CAT[k];return c.layer||({array:'son',spk:'son',sub:'son',light:'lumiere',truss:'rigging',motor:'rigging',batten:'rigging',sfx:'sfx',decor:'decor'})[c.t]};
export const TYPES=['Concert','Festival','Spectacle de danse','Théâtre','Événement d’entreprise','Tournée','Installation permanente'];
export const BANDS=[63,125,250,500,1000,2000,4000,8000];

for(const p of PENDING)p[1]=p[1].filter(n=>!/^(accor arena|(paris )?la d[ée]fense arena|paris la d[ée]fense|plenitude|stade de france|parc des princes)/i.test(n));
