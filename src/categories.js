/* Kategorie podniků podle Google firemních profilů (výběr pro podniky se zákazníky).
   [gcid, český název, typ: r=gastro, s=služby, o=obchod, u=ubytování, m=obchodní centrum]
   České názvy jsou pracovní překlad; po napojení na Google Business Profile API se nahradí oficiálními (languageCode=cs). */
const GCATS = [
// gastro
['restaurant','Restaurace','r'],['cafe','Kavárna','r'],['coffee_shop','Kavárna s kávou s sebou','r'],['espresso_bar','Espresso bar','r'],['bistro','Bistro','r'],
['bar','Bar','r'],['pub','Hospoda','r'],['beer_hall','Pivnice','r'],['brewpub','Restaurace s pivovarem','r'],['brewery','Pivovar','r'],['wine_bar','Vinárna','r'],
['cocktail_bar','Koktejlový bar','r'],['bar_and_grill','Bar a gril','r'],['pizza_restaurant','Pizzerie','r'],['pizza_delivery_service','Rozvoz pizzy','r'],
['fast_food_restaurant','Rychlé občerstvení','r'],['snack_bar','Občerstvení','r'],['hamburger_restaurant','Hamburgerová restaurace','r'],['meal_takeaway','Jídlo s sebou','r'],
['meal_delivery','Rozvoz jídla','r'],['family_restaurant','Rodinná restaurace','r'],['breakfast_restaurant','Snídaňová restaurace','r'],['brunch_restaurant','Restaurace s brunchem','r'],
['czech_restaurant','Česká restaurace','r'],['italian_restaurant','Italská restaurace','r'],['asian_restaurant','Asijská restaurace','r'],['chinese_restaurant','Čínská restaurace','r'],
['vietnamese_restaurant','Vietnamská restaurace','r'],['thai_restaurant','Thajská restaurace','r'],['japanese_restaurant','Japonská restaurace','r'],['sushi_restaurant','Sushi restaurace','r'],
['indian_restaurant','Indická restaurace','r'],['mexican_restaurant','Mexická restaurace','r'],['greek_restaurant','Řecká restaurace','r'],['american_restaurant','Americká restaurace','r'],
['seafood_restaurant','Restaurace s mořskými plody','r'],['steak_house','Steakhouse','r'],['barbecue_restaurant','Grilovací restaurace','r'],['chicken_restaurant','Restaurace s kuřecími specialitami','r'],
['vegetarian_restaurant','Vegetariánská restaurace','r'],['vegan_restaurant','Veganská restaurace','r'],['kebab_shop','Kebab','r'],['sandwich_shop','Bageterie','r'],['buffet_restaurant','Bufet','r'],
['canteen','Jídelna','r'],['catering_service','Catering','r'],['ice_cream_shop','Zmrzlinárna','r'],['dessert_shop','Dezerty','r'],['tea_house','Čajovna','r'],['bakery','Pekárna','r'],
['pastry_shop','Cukrárna','r'],['cake_shop','Cukrárna s dorty na zakázku','r'],['donut_shop','Koblihárna','r'],['juice_shop','Džusový bar','r'],['winery','Vinařství','r'],['night_club','Noční klub','r'],
['hookah_bar','Shisha bar','r'],['sports_bar','Sportovní bar','r'],['karaoke_bar','Karaoke bar','r'],['food_court','Food court','r'],
// obchody – potraviny
['grocery_store','Obchod s potravinami','o'],['supermarket','Supermarket','o'],['hypermarket','Hypermarket','o'],['convenience_store','Večerka','o'],['deli','Lahůdky','o'],
['butcher_shop','Řeznictví','o'],['butcher_shop_deli','Řeznictví a uzenářství','o'],['fish_store','Rybárna','o'],['fruit_and_vegetable_store','Ovoce a zelenina','o'],['health_food_store','Zdravá výživa','o'],
['organic_food_store','Bioprodukty','o'],['farm_shop','Farmářský obchod','o'],['farmers_market','Farmářské trhy','o'],['market','Tržnice','o'],['cheese_shop','Sýrárna','o'],
['chocolate_shop','Čokoládovna','o'],['candy_store','Cukrovinky','o'],['coffee_store','Obchod s kávou','o'],['tea_store','Obchod s čajem','o'],['wine_store','Vinotéka','o'],
['liquor_store','Obchod s alkoholem','o'],['beer_store','Obchod s pivem','o'],['tobacco_shop','Trafika','o'],['newsstand','Novinový stánek','o'],['kiosk','Kiosek','o'],['asian_grocery_store','Asijské potraviny','o'],
// obchody – ostatní
['store','Obchod','o'],['clothing_store','Obchod s oblečením','o'],['womens_clothing_store','Dámská móda','o'],['mens_clothing_store','Pánská móda','o'],['childrens_clothing_store','Dětské oblečení','o'],
['boutique','Butik','o'],['fashion_accessories_store','Módní doplňky','o'],['lingerie_store','Spodní prádlo','o'],['shoe_store','Obuv','o'],['sportswear_store','Sportovní oblečení','o'],
['sporting_goods_store','Sportovní potřeby','o'],['outdoor_sports_store','Outdoorové vybavení','o'],['bicycle_store','Prodejna kol','o'],['thrift_store','Second hand','o'],['used_clothing_store','Obchod s použitým oblečením','o'],
['jewelry_store','Klenotnictví','o'],['jeweler','Zlatník','o'],['watch_store','Hodinářství','o'],['optician','Optika','o'],['cosmetics_store','Kosmetika','o'],['perfume_store','Parfumerie','o'],
['drugstore','Drogerie','o'],['pharmacy','Lékárna','o'],['medical_supply_store','Zdravotnické potřeby','o'],['vitamin_and_supplements_store','Doplňky stravy','o'],['florist','Květinářství','o'],
['garden_center','Zahradní centrum','o'],['plant_nursery','Zahradnictví','o'],['gift_shop','Dárky','o'],['souvenir_store','Suvenýry','o'],['toy_store','Hračkářství','o'],
['baby_store','Potřeby pro miminka','o'],['book_store','Knihkupectví','o'],['stationery_store','Papírnictví','o'],['craft_store','Kreativní potřeby','o'],['art_supply_store','Výtvarné potřeby','o'],
['music_store','Hudebniny','o'],['electronics_store','Elektro','o'],['cell_phone_store','Mobilní telefony','o'],['cell_phone_accessory_store','Příslušenství k mobilům','o'],['computer_store','Počítače','o'],
['appliance_store','Domácí spotřebiče','o'],['furniture_store','Nábytek','o'],['home_goods_store','Bytové doplňky','o'],['mattress_store','Matrace','o'],['kitchen_supply_store','Kuchyňské potřeby','o'],
['lighting_store','Svítidla','o'],['carpet_store','Koberce','o'],['flooring_store','Podlahy','o'],['hardware_store','Železářství','o'],['home_improvement_store','Hobby market','o'],
['building_materials_store','Stavebniny','o'],['paint_store','Barvy a laky','o'],['tool_store','Nářadí','o'],['electrical_supply_store','Elektroinstalační materiál','o'],['pet_store','Zverimex','o'],
['pet_supply_store','Chovatelské potřeby','o'],['feed_store','Krmiva','o'],['auto_parts_store','Autodíly','o'],['car_accessories_store','Autodoplňky','o'],['tire_shop','Pneuservis','s'],
['department_store','Obchodní dům','o'],['discount_store','Diskontní prodejna','o'],['variety_store','Smíšené zboží','o'],['general_store','Smíšené zboží – venkovská prodejna','o'],['print_shop','Tiskárna a kopírovací centrum','o'],
['photo_shop','Fotografické potřeby','o'],['video_game_store','Videohry','o'],['e_cigarette_store','Elektronické cigarety','o'],['cbd_store','CBD shop','o'],['bridal_shop','Svatební salon','o'],
['fabric_store','Látky a galanterie','o'],['haberdashery','Galanterie','o'],['bag_shop','Kabelky a tašky','o'],['eyewear_store','Brýle','o'],['hearing_aid_store','Naslouchadla','o'],
// služby – krása a zdraví
['beauty_salon','Kosmetický salon','s'],['hair_salon','Kadeřnictví','s'],['unisex_hairdresser','Kadeřnictví dámské a pánské','s'],['barber_shop','Holičství','s'],['nail_salon','Nehtové studio','s'],
['beautician','Kosmetička','s'],['eyelash_salon','Prodlužování řas','s'],['eyebrow_bar','Úprava obočí','s'],['makeup_artist','Vizážistka','s'],['tanning_studio','Solárium','s'],
['massage_therapist','Masér','s'],['massage_spa','Masážní salon','s'],['thai_massage_therapist','Thajské masáže','s'],['spa','Lázně a spa','s'],['day_spa','Denní wellness','s'],['wellness_center','Wellness centrum','s'],
['sauna','Sauna','s'],['tattoo_shop','Tetovací studio','s'],['piercing_shop','Piercing','s'],['skin_care_clinic','Péče o pleť','s'],['laser_hair_removal_service','Laserová epilace','s'],
['pedicurist','Pedikúra','s'],['podiatrist','Podolog','s'],['physiotherapist','Fyzioterapeut','s'],['physiotherapy_center','Rehabilitace','s'],['chiropractor','Chiropraktik','s'],['osteopath','Osteopat','s'],
['dentist','Zubař','s'],['dental_clinic','Zubní klinika','s'],['dental_hygienist','Dentální hygiena','s'],['orthodontist','Ortodontista','s'],['doctor','Lékař','s'],['general_practitioner','Praktický lékař','s'],
['pediatrician','Dětský lékař','s'],['gynecologist','Gynekolog','s'],['dermatologist','Dermatolog','s'],['ophthalmologist','Oční lékař','s'],['optometrist','Optometrista','s'],['psychologist','Psycholog','s'],
['psychotherapist','Psychoterapeut','s'],['nutritionist','Výživový poradce','s'],['medical_clinic','Poliklinika','s'],['medical_center','Zdravotní středisko','s'],['veterinarian','Veterinář','s'],
['pet_groomer','Psí salon','s'],['dog_trainer','Výcvik psů','s'],['pet_boarding_service','Hlídání zvířat','s'],
// služby – sport a volný čas
['gym','Posilovna','s'],['fitness_center','Fitness centrum','s'],['personal_trainer','Osobní trenér','s'],['yoga_studio','Jóga studio','s'],['pilates_studio','Pilates studio','s'],
['dance_school','Taneční škola','s'],['martial_arts_school','Bojová umění','s'],['swimming_pool','Bazén','s'],['bowling_alley','Bowling','s'],['climbing_gym','Lezecká stěna','s'],
['escape_room_center','Úniková hra','s'],['amusement_center','Zábavní centrum','s'],['childrens_party_service','Dětské oslavy','s'],['indoor_playground','Dětský koutek','s'],['cinema','Kino','s'],
['theater','Divadlo','s'],['museum','Muzeum','s'],['art_gallery','Galerie','s'],['tourist_attraction','Turistická atrakce','s'],['golf_course','Golfové hřiště','s'],['tennis_club','Tenisový klub','s'],
['sports_club','Sportovní klub','s'],['ski_school','Lyžařská škola','s'],['equestrian_facility','Jezdecký areál','s'],['event_venue','Prostory pro akce','s'],['banquet_hall','Sál pro oslavy','s'],
// služby – auto a doprava
['auto_repair_shop','Autoservis','s'],['car_repair','Opravy a údržba aut','s'],['auto_body_shop','Karosárna','s'],['car_wash','Myčka aut','s'],['car_detailing_service','Čištění a detailing aut','s'],
['car_inspection_station','Stanice technické kontroly','s'],['auto_electrical_service','Autoelektrikář','s'],['motorcycle_repair_shop','Motoservis','s'],['bicycle_repair_shop','Cykloservis','s'],
['car_dealer','Autosalon','s'],['used_car_dealer','Ojeté vozy','s'],['car_rental_agency','Autopůjčovna','s'],['gas_station','Čerpací stanice','s'],['electric_vehicle_charging_station','Nabíjecí stanice','s'],
['taxi_service','Taxi','s'],['towing_service','Odtahová služba','s'],['driving_school','Autoškola','s'],['parking_garage','Parkovací dům','s'],
// služby – domácnost a ostatní
['dry_cleaner','Čistírna','s'],['laundry','Prádelna','s'],['laundromat','Samoobslužná prádelna','s'],['tailor','Krejčovství','s'],['clothing_alteration_service','Úpravy oděvů','s'],
['shoe_repair_shop','Opravna obuvi','s'],['key_duplication_service','Výroba klíčů','s'],['locksmith','Zámečnictví','s'],['watch_repair_service','Opravna hodinek','s'],['mobile_phone_repair_shop','Opravna mobilů','s'],
['computer_repair_service','Opravna počítačů','s'],['appliance_repair_service','Opravna spotřebičů','s'],['house_cleaning_service','Úklidová služba','s'],['handyman','Hodinový manžel','s'],
['electrician','Elektrikář','s'],['plumber','Instalatér','s'],['painter','Malíř pokojů','s'],['carpenter','Truhlář','s'],['gardener','Zahradník','s'],['landscaper','Zahradní architekt','s'],
['photographer','Fotograf','s'],['photography_studio','Fotoateliér','s'],['wedding_photographer','Svatební fotograf','s'],['wedding_service','Svatební služby','s'],['event_planner','Organizátor akcí','s'],
['travel_agency','Cestovní kancelář','s'],['real_estate_agency','Realitní kancelář','s'],['insurance_agency','Pojišťovna','s'],['bank','Banka','s'],['accountant','Účetní','s'],['lawyer','Advokát','s'],
['notary_public','Notář','s'],['post_office','Pošta','s'],['shipping_and_mailing_service','Výdejní místo zásilek','s'],['copy_shop','Kopírovací centrum','s'],['language_school','Jazyková škola','s'],
['tutoring_service','Doučování','s'],['music_school','Hudební škola','s'],['art_school','Výtvarná škola','s'],['day_care_center','Dětská skupina','s'],['kindergarten','Mateřská škola','s'],
['funeral_home','Pohřební služba','s'],['coworking_space','Coworking','s'],['marketing_agency','Marketingová agentura','s'],['website_designer','Tvorba webových stránek','s'],
// ubytování
['hotel','Hotel','u'],['guest_house','Penzion','u'],['bed_and_breakfast','Penzion se snídaní','u'],['hostel','Hostel','u'],['motel','Motel','u'],['resort_hotel','Resort','u'],['spa_hotel','Lázeňský hotel','u'],
['wellness_hotel','Wellness hotel','u'],['holiday_apartment','Apartmán','u'],['holiday_home','Rekreační dům','u'],['cottage','Chata','u'],['campground','Kemp','u'],['farmstay','Agroturistika','u'],['mountain_cabin','Horská chata','u'],
// obchodní centra
['shopping_center','Obchodní centrum','m'],['outlet_mall','Outletové centrum','m'],['market_hall','Tržnice (hala)','m']
];
