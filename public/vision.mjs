// On-device candidate ranking: MobileCLIP zero-shot vision; not a calibrated vehicle classifier.
const makes={
Acura:'Integra,TLX,MDX,RDX,NSX,ILX,RLX,TSX', 'Alfa Romeo':'Giulia,Stelvio,Tonale,4C,Spider,33 Stradale', 'Aston Martin':'Vantage,DB12,DB11,DB9,DBS,Vanquish,DBX,Valhalla,Valkyrie',Audi:'A3,A4,A5,A6,A7,A8,Q3,Q4 e-tron,Q5,Q7,Q8,e-tron,RS3,RS5,RS6,RS7,R8,TT',Bentley:'Continental GT,Flying Spur,Bentayga,Mulsanne,Arnage',BMW:'2 Series,3 Series,4 Series,5 Series,6 Series,7 Series,8 Series,X1,X2,X3,X4,X5,X6,X7,XM,i3,i4,i5,i7,i8,iX,Z4,M2,M3,M4,M5,M8',Bugatti:'Veyron,Chiron,Divo,Tourbillon',Buick:'Envista,Encore,Envision,Enclave,Regal,LaCrosse,Century',Cadillac:'CT4,CT5,ATS,CTS,XT4,XT5,XT6,Escalade,Lyriq,Optiq,Celestiq,DeVille',Chevrolet:'Corvette,Camaro,Malibu,Impala,Cruze,Sonic,Spark,Volt,Bolt EV,Equinox,Traverse,Tahoe,Suburban,Trax,Trailblazer,Blazer,Colorado,Silverado',Chrysler:'300,200,Pacifica,Voyager,Town and Country,PT Cruiser',Dodge:'Charger,Challenger,Durango,Hornet,Dart,Journey,Grand Caravan,Viper,Magnum',Ferrari:'488,458,296 GTB,812 Superfast,F8 Tributo,SF90 Stradale,Roma,Portofino,Purosangue,12Cilindri,LaFerrari,Enzo,F40,F50,Testarossa,California',Fiat:'500,500X,124 Spider,Panda,600',Ford:'Mustang,Mustang Mach-E,F-150,F-250,F-350,Ranger,Maverick,Bronco,Bronco Sport,Explorer,Escape,Expedition,Edge,Fusion,Focus,Fiesta,Taurus,GT,Transit',Genesis:'G70,G80,G90,GV60,GV70,GV80',GMC:'Sierra,Canyon,Yukon,Terrain,Acadia,Hummer EV',Honda:'Civic,Accord,CR-V,HR-V,Pilot,Passport,Odyssey,Ridgeline,Prologue,Fit,Insight,S2000,Prelude',Hyundai:'Elantra,Sonata,Accent,Kona,Tucson,Santa Fe,Palisade,Venue,Ioniq 5,Ioniq 6,Veloster,Santa Cruz,Azera',Infiniti:'Q50,Q60,Q70,QX30,QX50,QX55,QX60,QX80,G35,G37,FX35',Jaguar:'F-Type,F-Pace,E-Pace,I-Pace,XE,XF,XJ,XK,E-Type',Jeep:'Wrangler,Gladiator,Grand Cherokee,Cherokee,Compass,Renegade,Wagoneer,Grand Wagoneer',Kia:'Forte,K4,K5,Rio,Soul,EV6,EV9,Niro,Seltos,Sportage,Sorento,Telluride,Carnival,Stinger,Optima',Koenigsegg:'Agera,Regera,Jesko,Gemera,CCX',Lamborghini:'Huracan,Aventador,Revuelto,Urus,Temerario,Gallardo,Murcielago,Diablo,Countach', 'Land Rover':'Defender,Discovery,Discovery Sport,Range Rover,Range Rover Sport,Range Rover Velar,Range Rover Evoque,LR4',Lexus:'IS,ES,GS,LS,LC,RC,LFA,UX,NX,RX,GX,LX,TX,RZ',Lincoln:'Navigator,Aviator,Nautilus,Corsair,Continental,MKZ,MKC,MKX,Town Car',Lotus:'Emira,Evora,Elise,Exige,Eletre,Emeya,Esprit',Lucid:'Air,Gravity',Maserati:'Ghibli,Quattroporte,Levante,Grecale,GranTurismo,GranCabrio,MC20',Mazda:'Mazda3,Mazda6,MX-5 Miata,CX-3,CX-30,CX-5,CX-50,CX-70,CX-9,CX-90,RX-7,RX-8',McLaren:'570S,600LT,650S,720S,750S,765LT,Artura,GT,GTS,Senna,P1,Speedtail,F1', 'Mercedes-Benz':'A-Class,C-Class,E-Class,S-Class,CLA,CLS,GLA,GLB,GLC,GLE,GLS,G-Class,SL,SLK,AMG GT,EQS,EQE,EQB,Maybach',MINI:'Cooper,Countryman,Clubman,Paceman',Mitsubishi:'Outlander,Outlander Sport,Eclipse Cross,Mirage,Lancer,Eclipse,3000GT,Pajero',Nissan:'Altima,Maxima,Sentra,Versa,Leaf,Ariya,Kicks,Rogue,Murano,Pathfinder,Armada,Frontier,Titan,GT-R,350Z,370Z,Z,Juke',Pagani:'Zonda,Huayra,Utopia',Polestar:'2,3,4,1',Pontiac:'Firebird,Trans Am,GTO,G8,Grand Prix,Solstice,Vibe,Grand Am',Porsche:'911,718 Cayman,718 Boxster,Cayenne,Macan,Panamera,Taycan,918 Spyder,Carrera GT,944,928',Ram:'1500,2500,3500,ProMaster',Rivian:'R1T,R1S,R2,R3', 'Rolls-Royce':'Phantom,Ghost,Wraith,Dawn,Cullinan,Spectre',Saab:'9-3,9-5,900,9000',Subaru:'Impreza,WRX,Legacy,Outback,Forester,Crosstrek,Ascent,BRZ,Solterra',Suzuki:'Jimny,Swift,Vitara,Grand Vitara,Samurai,SX4',Tesla:'Model 3,Model Y,Model S,Model X,Cybertruck,Roadster',Toyota:'Corolla,Camry,Prius,Avalon,Crown,GR86,GR Supra,Mirai,Yaris,RAV4,Highlander,Grand Highlander,4Runner,Land Cruiser,Sequoia,Tacoma,Tundra,Sienna,bZ4X,Corolla Cross',Volkswagen:'Golf,GTI,Golf R,Jetta,Passat,Arteon,Beetle,Tiguan,Taos,Atlas,ID.4,ID.Buzz,ID.3,Polo,Touareg',Volvo:'S60,S90,V60,V90,XC40,XC60,XC90,EX30,EX90,EC40,C30,240',BYD:'Seal,Dolphin,Atto 3,Han,Tang,Song',Renault:'Clio,Megane,Scenic,Captur,Austral,5 E-Tech',Peugeot:'208,308,508,2008,3008,5008',Skoda:'Octavia,Superb,Kodiaq,Karoq,Enyaq,Fabia',SEAT:'Leon,Ibiza,Ateca,Arona',Citroen:'C3,C4,C5 Aircross,Ami',Dacia:'Duster,Sandero,Jogger,Spring',Opel:'Corsa,Astra,Mokka,Insignia,Grandland',Isuzu:'D-Max,MU-X',Mahindra:'Thar,Scorpio,XUV700',Tata:'Nexon,Harrier,Safari,Tiago',Nio:'ET5,ET7,ES6,ES8',Xpeng:'P7,G6,G9',Geely:'Coolray,Monjaro',Chery:'Tiggo,Arrizo',Holden:'Commodore,Monaro,Colorado',Oldsmobile:'Cutlass,442,Alero,Aurora',Mercury:'Grand Marquis,Milan,Mariner,Cougar',Saturn:'Sky,Vue,Aura,SL',Scion:'tC,xB,FR-S,iQ',Plymouth:'Barracuda,Road Runner,Prowler,Satellite'
};
let modelsCache, library;
async function load(progress){
 if(modelsCache)return modelsCache;
 library=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
 const {env,AutoTokenizer,AutoProcessor,CLIPTextModelWithProjection,CLIPVisionModelWithProjection}=library;
 env.allowLocalModels=false;env.backends.onnx.wasm.numThreads=1;
 const id='Xenova/mobileclip_s0';
 const opts={device:'wasm',dtype:'q8',progress_callback:p=>{if(p.status==='progress'&&Number.isFinite(p.progress))progress('Downloading visual model… '+Math.round(p.progress)+'%');else if(p.status==='initiate')progress('Preparing visual recognition…')}};
 const tokenizer=await AutoTokenizer.from_pretrained(id),processor=await AutoProcessor.from_pretrained(id);
 const text=await CLIPTextModelWithProjection.from_pretrained(id,opts),vision=await CLIPVisionModelWithProjection.from_pretrained(id,opts);
 modelsCache={tokenizer,processor,text,vision};return modelsCache;
}
export async function recognize(src, progress){
 const {tokenizer,processor,text,vision}=await load(progress);
 const img=await library.RawImage.read(src);
 progress('Analyzing vehicle shape and design…');
 const imageInputs=await processor(img);
 const imageOut=await vision(imageInputs);
 const embedding=imageOut.image_embeds.normalize().tolist()[0];
 async function rank(labels){
  const results=[];
  for(let i=0;i<labels.length;i+=12){
   if(labels.length>100)progress('Comparing vehicle models… '+Math.round(i/labels.length*100)+'%');
   const batch=labels.slice(i,i+12);
   await new Promise(resolve=>setTimeout(resolve,0));
   const inputs=tokenizer(batch.map(x=>'a photo of a '+x),{padding:'max_length',truncation:true});
   const out=await text(inputs);
   const vectors=out.text_embeds.normalize().tolist();
   batch.forEach((label,k)=>results.push({label,score:library.dot(embedding,vectors[k])}));
  }
  return results.sort((a,b)=>b.score-a.score);
 }
 progress('Comparing vehicle models…');
 const candidates=Object.entries(makes).flatMap(([make,models])=>models.split(',').map(model=>({make,model,label:make+' '+model})));
 const rankedModels=await rank(candidates.map(c=>c.label));
 return rankedModels.slice(0,5).map(r=>{let x=candidates.find(c=>c.label===r.label);return {make:x.make,model:x.model}});
}
