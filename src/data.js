/* Testovací podniky a nabídky – nahrají se do databáze při prvním spuštění */
const SEED_PLACES = [
 {id:'bistro', name:'Bistro Na Rynku', cat:'Gastro', kind:'restaurant', img:'bistro', ic:'food', addr:'Náměstí 1. máje 12, Chomutov', dist:'350 m', hours:'Po–Ne 11:00–22:00', open:'otevřeno do 22:00', rating:4.7, reviews:312, of:6, reward:'Oběd zdarma',
  desc:'Moderní česká kuchyně, polední menu a domácí dezerty. Salonek pro oslavy až pro 20 lidí.', lunch:{t:'Svíčková, gulášová polévka a káva', p:159, o:189},
  menu:[['Svíčková na smetaně, knedlík',189],['Kuřecí steak, šťouchané brambory',179],['Polévka dne: gulášová',59],['Domácí limonáda 0,4 l',69],['Mrkvový dort',89]]},
 {id:'dvorek', name:'Kavárna Dvorek', cat:'Gastro', kind:'cafe', img:'coffee', ic:'food', addr:'Ruská 34, Chomutov', dist:'420 m', hours:'Po–So 7:30–19:00', open:'otevřeno do 19:00', rating:4.8, reviews:214, of:5, reward:'Káva zdarma',
  desc:'Výběrová káva, domácí dorty a snídaně celý den.', menu:[['Flat white',75],['Cappuccino',69],['Dort dne',89],['Snídaně Dvorek',179]]},
 {id:'barber', name:'Barber Hrabě', cat:'Krása', kind:'service', img:'barber', ic:'cut', addr:'Husova 7, Chomutov', dist:'610 m', hours:'Po–So 9:00–20:00', open:'otevřeno do 20:00', rating:4.8, reviews:342, of:8, reward:'Úprava vousů zdarma', interval:28,
  services:[['Pánský střih',390],['Vousy',250],['Střih + vousy',590]], desc:'Klasický barber, střih strojkem i nůžkami, horký ručník.'},
 {id:'lea', name:'Studio Lea', cat:'Krása', kind:'service', img:'beauty', ic:'cut', addr:'Palackého 18, Chomutov', dist:'450 m', hours:'Po–Pá 8:00–19:00', open:'otevřeno do 19:00', rating:4.9, reviews:87, of:6, reward:'Ošetření zdarma', interval:42,
  services:[['Ošetření pleti',890],['Řasy',1190],['Manikúra',590]], desc:'Kosmetika, řasy, manikúra a dárkové poukazy.'},
 {id:'pneu', name:'Pneuservis Král', cat:'Auto', kind:'service', img:'tyres', ic:'car', addr:'Spořická 210, Chomutov', dist:'1,8 km', hours:'Po–Pá 7:00–17:00, So 8–12', open:'otevřeno do 17:00', rating:4.5, reviews:231, of:4, reward:'Uskladnění zdarma',
  services:[['Přezutí osobní',590],['Uskladnění kol',490],['Vyvážení',290]], desc:'Přezutí, uskladnění a prodej pneumatik.'},
 {id:'servis', name:'Autoservis Novák', cat:'Auto', kind:'service', img:'mechanic', ic:'wrench', addr:'Pražská 45, Chomutov', dist:'2,1 km', hours:'Po–Pá 7:00–17:00', open:'otevřeno do 17:00', rating:4.6, reviews:198, of:4, reward:'Příprava na STK zdarma', interval:365,
  services:[['Servisní prohlídka',1490],['Klimatizace',990],['Příprava na STK',690]], desc:'Servis všech značek, diagnostika a STK.'},
 {id:'hotel', name:'Hotel Na Nábřeží', cat:'Ubytování', kind:'stay', img:'hotel', ic:'bed', addr:'Nábřežní 2, Chomutov', dist:'1,3 km', hours:'Recepce nonstop', open:'recepce nonstop', rating:4.6, reviews:512, of:5, reward:'Pátá noc zdarma',
  services:[['Pokoj pro 2',1890],['Wellness pobyt',3490]], desc:'32 pokojů, wellness a restaurace se salonkem.'},
 {id:'fyzio', name:'Fyzio Pohyb', cat:'Zdraví', kind:'service', img:'massage', ic:'med', addr:'Zahradní 9, Chomutov', dist:'950 m', hours:'Po–Pá 7:00–19:00', open:'otevřeno do 19:00', rating:4.9, reviews:154, of:10, reward:'Masáž zdarma', interval:30,
  services:[['Masáž 60 min',790],['Fyzioterapie',990]], desc:'Fyzioterapie, masáže a cvičení na záda.'},
 {id:'kvetiny', name:'Květiny Rosa', cat:'Obchody', kind:'shop', img:'flowers', ic:'leaf', addr:'Žižkovo nám. 3, Chomutov', dist:'300 m', hours:'Po–So 8:00–18:00', open:'otevřeno do 18:00', rating:4.7, reviews:61, of:6, reward:'Kytice zdarma',
  desc:'Kytice, rozvoz a dárky.', menu:[['Kytice sezónní',349],['Kytice růže',590],['Přáníčko',39],['Doručení po Chomutově',89]]},
 {id:'boty', name:'Obuv Krok', cat:'Obchody', kind:'shop', img:'boots', ic:'store', addr:'OC Chomutovka, přízemí', dist:'1,4 km', hours:'Po–Ne 9:00–21:00', open:'otevřeno do 21:00', rating:4.4, reviews:96, of:5, reward:'Sleva 300 Kč',
  desc:'Zimní a sportovní obuv.', menu:[['Zimní boty Trek (rezervace k vyzkoušení)',1499],['Dětské sněhule',899]]},
 {id:'oc', name:'OC Chomutovka', cat:'Nákupní centra', kind:'mall', img:'mall', ic:'store', addr:'Kadaňská 5313, Chomutov', dist:'1,4 km', hours:'Po–Ne 9:00–21:00', open:'otevřeno do 21:00', rating:4.4, reviews:5240, of:0, reward:'',
  desc:'35 obchodů, restaurace a parkování pro 600 aut. Průvodce centrem přímo v aplikaci.'}
];
const SEED_OFFERS = [
 {place:'bistro', title:'Polední menu + káva', price:159, old:189, img:'lunch', aud:'all'},
 {place:'lea', title:'Dárkový poukaz −15 %', price:425, old:500, img:'beauty', aud:'all'},
 {place:'pneu', title:'Přezutí na zimní', price:472, old:590, img:'tyres', aud:'fav'},
 {place:'dvorek', title:'Dort pro fanoušky −30 %', price:483, old:690, img:'cake', aud:'fav'},
 {place:'boty', title:'Zimní boty −25 %', price:1499, old:1999, img:'boots', aud:'all'},
 {place:'barber', title:'Střih + vousy pro fanoušky', price:490, old:590, img:'barber', aud:'fav'}
];
const SHOPS = [['Parfumerie Iris','1. patro','Dárkové sady −20 %','Kosmetika','perfume'],['Obuv Krok','přízemí','Zimní boty −25 %','Obuv','boots'],['Knihkupectví Kapitola','1. patro','Druhá kniha za polovic','Knihy','books'],['Hračky Kostka','1. patro','','Hračky','toys'],['ElektroBod','přízemí','Sluchátka −15 %','Elektro','electro'],['Kavárna Atrium','přízemí','Káva + croissant 79 Kč','Gastro','coffee'],['Móda Linie','1. patro','','Móda',''],['Lékárna Zdraví','přízemí','','Zdraví',''],['Drogerie Bára','přízemí','','Drogerie',''],['Potraviny Fresh','přízemí','','Potraviny',''],['Sport Arena','1. patro','','Sport',''],['Optika Jasno','1. patro','','Optika',''],['Banka a bankomat','přízemí','','Služby',''],['Restaurace Terasa','1. patro','Polední menu 149 Kč','Gastro','lunch']];
const INTERESTS = ['Gastro','Káva','Krása','Wellness','Auto','Sport','Móda','Technika','Výlety s dětmi','Kultura','Zdraví','Dárky'];
const MAPPOS = {bistro:[48,42],dvorek:[56,52],barber:[30,30],lea:[68,40],pneu:[82,70],servis:[18,74],hotel:[76,22],fyzio:[40,64],kvetiny:[42,20],boty:[88,48],oc:[90,44]};
