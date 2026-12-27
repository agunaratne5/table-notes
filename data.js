const seed=[
["0","Leonardo’s Pizza Palace","Carlton","Pizza","Pepperoni pizza with hot honey","29 Grattan St","","Pair it with orange wine.","","","Tried","9","9.8"],
["1","Chowon","Kew","Japanese","Mackerel maki and charred broccoli","6 Cotham Rd","$20–40","","","","To try","",""],
["2","Jinro Pocha","CBD","Korean","Creamy spicy prawn pasta","Basement, 388 Lonsdale St","$20–40","","","","To try","",""],
["3","Kaprica","Carlton","Italian","Lamb ragù pasta","","$40–60","","","","To try","",""],
["4","KURA Robata & Sake","Brunswick East","Japanese","Robata grill","Shop 1, 22–30 Lygon St","$80–180","Try a seat at the bar for a view of the grill.","","","To try","",""],
["5","Ho Liao Melbourne by Ho Jiak","CBD","Malaysian","Kon loh mee with fatty char siu","","$15","Enter from Rainbow Alley. Try the herbal iced tea with the noodles. Skip the Hainanese chicken rice.","","","Tried","",""],
["6","Askal Melbourne","CBD","Filipino","Kare-kare doughnut","","$60–160","Try the Mango Claro cocktail or head upstairs for rooftop drinks.","","","To try","",""],
["7","Doju","CBD","Korean","","","$100–200","Consider the bar for a view of the kitchen.","","","To try","",""],
["8","Republic Economica","South Yarra","Café","","160 Toorak Rd","$20–40","Check the walk-in policy for groups under 15.","","","To try","",""],
["9","Ten Don San","CBD","Japanese","","","$20–40","Marked permanently closed in Maps.","","","Archive","",""],
["10","Marko’s Schnitzel","Moorabbin","Sandwiches","Markos Special","","Under $20","Chicken schnitzel sub or pita.","9.3","9","Tried","",""],
["11","Bun Bun Bakery","Springvale","Vietnamese","Crispy pork bánh mì","","$9","Try a tiger roll as well.","9.2","10","Tried","",""],
["12","Hong’s Dumplings","Box Hill South","Chinese","Shengjianbao","","","","9.2","","Tried","","9.5"],
["13","Rocco’s Deli","Yarraville","Sandwiches","Rocco Roll","","$17.50","Prosciutto, chicken, hot sopressa, cheese, olives and roasted capsicum.","9.0","8.5","Tried","",""],
["14","Krispy’s","Melbourne","Burgers","OG smash burger","","","","9.0","","Tried","",""],
["15","ChickyBoi","Fitzroy","Burgers","Fried chicken burger","","","","8.8","","Tried","","9.4"],
["16","Katsumo","Glen Huntly","Japanese","Tonkatsu","","","Also try the menchi katsu.","8.7","","Tried","",""],
["17","Bandak","CBD","Korean","Korean fried chicken","","","","8.7","","Tried","","9.2"],
["18","ChangGo","CBD","Korean","Pork BBQ","","","","8.7","","Tried","",""],
["19","Mansae","CBD","Korean","Beef BBQ","","","","8.7","","Tried","",""],
["20","Sederhana","CBD","Indonesian","Padang dishes","","","","8.6","","Tried","",""],
["21","Spazio Paradiso","Melbourne","Sandwiches","Salumi sandwich","","","","8.6","","Tried","",""],
["22","The Resistance","Hawthorn","Burgers","Fried chicken burger","","","","8.5","","Tried","",""],
["23","Leon’s","Melbourne","Burgers","Smash burger","","","","8.5","","Tried","",""],
["24","Loafers","Melbourne","Sandwiches","Schnitzel and salad roll","","$14+","Extra schnitzel costs more.","8.5","9","Tried","",""],
["25","Suzuran","Camberwell","Japanese","Takeaway sushi","","","","8.5","","Tried","",""],
["26","Kikanbo","CBD","Japanese","Ramen","","","","8.5","","Tried","",""],
["27","Jerry’s","Malvern","Vietnamese","Crispy pork bánh mì","","","","8.5","","Tried","",""],
["28","Hi Chong Qing","CBD","Chinese","Dry noodles","","","Near RMIT.","8.5","","Tried","",""],
["29","Goldieboy","Melbourne","Burgers","Smash burger","","","","8.4","","Tried","",""],
["30","Good Good","Melbourne","Burgers","Smash burger","","","","8.3","","Tried","",""],
["31","Juanita Peaches","Brunswick","Burgers","Fried chicken burger","","","","8.3","","Tried","",""],
["32","KCrunch","Fairfield","Burgers","Fried chicken thigh burger","","","","8.3","","Tried","",""],
["33","Lil Lane","Melbourne","Sandwiches","La Veneta or Mortazza","","","","8.3","","Tried","",""],
["34","Mr Baller Sandwich Deli","Moorabbin","Sandwiches","Wagyu meatball sub","476 South Rd","","","8.4","","Tried","",""],
["35","Toast It","Malvern East / Moorabbin","Sandwiches","Toastie","","","Two locations. Choose a branch before travelling.","8.4","","Tried","",""],
["36","Smash Burger Club","Springvale","Burgers","Smash burger","","","Choose the smash burger over the fried chicken burger.","","","Tried","",""],
["37","Sear by Tungthit","Springvale","Sandwiches","Wagyu brisket cheesesteak","377B Springvale Rd","","","8.4","","Tried","",""],
["38","Tiffin Box","Clayton South","Sandwiches","Butter chicken sandwich","","","","8.4","8.5","Tried","",""],
["39","Arshee Fried Chicken","Burwood","Burgers","Fried chicken burger","","","","7.0","","Tried","",""],
["40","Village Kebab & Gozleme","Dandenong / Dandenong South","Turkish","Adana kebab plate and gözleme","","","Check the suburb before travelling.","8.4","","Tried","",""],
["41","Suburbia Deli","Mordialloc","Sandwiches","Cold cut sandwich","","","","8.4","","Tried","",""],
["42","Stars and Stripes Burger","Moorabbin","Burgers","Smash burger","67–73 Cochranes Rd","","Food truck. Check today’s location.","8.4","","Tried","",""],
["43","Toasted Truck and Deli","Moorabbin","Sandwiches","Toastie","157 Chesterville Rd","","","8.4","","Tried","",""],
["44","South Levain Bakery","Malvern East","Bakery","Almond croissant","Chadstone Rd","","","8.4","","Tried","",""],
["45","Proserpina Bakehouse","Ferny Creek","Bakery","Sweet treats and bakes","","","","8.4","","Tried","",""],
["46","Market Pavilion","Chadstone","Market","Sandwich, bagel and dessert stalls","","","Market collection, individual stall to choose.","8.4","","Tried","",""],
["47","Liyin Rice Roll Master","Melbourne","Chinese","Rice rolls","","","","9.2","","Tried","","9.6"],
["48","Supernormal","CBD","Asian fusion","Lobster roll","","","","8.8","","Tried","","9.2"],
["49","Porchana","CBD","Thai","","","","Check spelling and location.","","","To try","",""],
["50","Boonchou","CBD","Thai","","","","Strong flavours and plenty of fish sauce. Check listing name.","","","To try","",""],
["51","Taste Hunan","CBD","Chinese","Hunan dishes","","","Flagged as very spicy.","8.0","","Tried","",""],
["52","ByKorea","CBD","Korean","Pork bibimbap","","","Allow time for a queue.","9.0","","Tried","","9.4"],
["53","Sushi Hotaru","CBD","Japanese","Sushi train","","","Casual sushi train.","","","To try","",""],
["54","Peck’s Road","Melbourne","Filipino","Filipino bánh mì","","","","","","To try","",""],
["55","Lulu’s","CBD","Malaysian","Char kway teow","","","Rich and oily.","8.3","","Tried","",""],
["56","Roti Bar","CBD","Malaysian","","","","","","","To try","",""],
["57","Marmak","CBD","Malaysian","","","","Check spelling and location.","","","To try","",""],
["58","Breadcetera","Malvern East","Sandwiches","Sandwich","","$15","Dry, bland filling.","4.5","","Tried","",""],
["59","Alimentari","Melbourne","Sandwiches","Cold cut sandwich","","","","5.0","","Tried","",""],
["60","Slowpoke World","Melbourne","Burgers","Smash burger","","","Heavy on the sauce.","5.0","","Tried","",""],
["61","NOMAD Melbourne","CBD","Mediterranean","Sunday roast","Flinders Lane","","Sunday roast on Flinders Lane.","","","To try","",""],
["62","Shyun Ramen Bar","Carnegie","Japanese","Ramen","","","Go for the broth. Compare it with Kikanbo in the CBD.","","","To try","",""],
["63","Yakamoz","Brunswick East","Turkish","Turkish-style burgers","","","Turkish-style burgers in Brunswick East.","","","To try","",""],
["64","Kadota","Daylesford","Japanese","Chawanmushi and wagyu tartare","","","Japanese degustation outside Melbourne.","","","To try","",""],
["65","Ata Foodary","Moorabbin","Vietnamese","BBQ pork bánh mì","","","A Cantonese twist on a Vietnamese roll. Compare with Bun Bun Bakery in Springvale.","","","To try","",""],
["66","Common Cuts","CBD","Steakhouse","","","","Asian-fusion steakhouse.","","","To try","",""],
["67","Crazy Food Melbourne","Footscray","Cantonese","BBQ roast meats and banquet dishes","","","Check the lunch specials and roast meats.","","","To try","",""],
["68","Namoo Izakaya","Melbourne","Japanese","Beef tsukune skewers","","$12","Late-night Japanese-Korean izakaya. Book ahead for the skewers.","","","Tried","",""],
["69","Yaki Kami","South Yarra","Japanese","Hikiniku Hamburg set with egg yolk","","$35","The $35 price is for the lunch set.","","","Tried","",""],
["70","Isme","Thornbury","Lebanese","Prawn fatteh and lamb hummus","","","Try the mezze, labneh with chilli oil and zaatar on charred bread. Skip the HSP bites.","","","To try","",""],
["71","Eddie’s Inn","Moonee Ponds","Burgers","Smash burgers","","","Behind the Frank O’Connor car park.","","","To try","",""],
["72","Da Guido La Pasta","Carlton","Italian","","","","","","","To try","",""],
["73","Warkop CBD","CBD","Sandwiches","Fried chicken","","","","8.4","","Tried","","8.8"],
["74","YMONE Haejanggook","Glen Waverley","Korean","Garlic chive pancake","","","","9.2","","Tried","","9.6"],
["75","Candied Bakery","Spotswood","Bakery","Choc hazelnut praline","","","","8.2","","Tried","","8.6"],
["76","Grazia Restaurant","Glen Iris","Italian","Pappardelle pasta","","","","8.2","","Tried","","8.6"],
["77","Lennox St Deli","Moonee Ponds","Sandwiches","Cotoletta","","","","9.1","","Tried","","9.5"],
["78","Jess Lemon Bakery","Nunawading","Bakery","Dark chocolate caramel mochi","","","","8.8","","Tried","","9.2"],
["79","Bill & Ellie’s","Malvern East","Italian","Sesame sizzle","","","","8.8","","Tried","","9.2"],
["80","Bakemono Bakers","CBD","Bakery","Dubai chewy cookie","","","","8.0","","Tried","","8.4"],
["81","Gimme Dat Chicken","Keysborough","Korean","Raising Cane’s dupe","","","","8.5","","Tried","","8.9"],
["82","Rosa’s Canteen","CBD","Italian","Squid ink spaghetti","","","","8.1","","Tried","","8.5"],
["83","Everyday Noodles 天天手工面","Balwyn","Chinese","Cumin coriander beef","","","","8.3","","Tried","","8.7"],
["84","Calico Bakehouse","Abbotsford","Bakery","Pain au suisse","","","","9.2","","Tried","","9.6"],
["85","Baker Bleu","Cremorne","Bakery","Pain au chocolat","","","","9.2","","Tried","","9.6"],
["86","Through Road Pantry","Camberwell","Bakery","Beef curry pie","","","","8.4","","Tried","","8.8"],
["87","Luke’s Bánh Mì","Moonee Ponds","Vietnamese","Half and half pork","","","","9.3","","Tried","","9.7"],
["88","Croix Croissant","Flemington","Bakery","Crookie","","","","8.3","","Tried","","8.7"],
["89","St. Burgs","Maribyrnong","Burgers","Egg sando","","","","8.5","","Tried","","8.9"],
["90","Foodie Fair 食集","Glen Waverley","Chinese","Braised beef noodles (Chongqing)","","","","8.4","","Tried","","8.8"],
["91","To Be Frank Bakery","Collingwood","Bakery","Choc passionfruit suisse","","","","8.7","","Tried","","9.1"],
["92","Penang Island Kopitiam","Vermont","Malaysian","Har mee","","","","9.4","","Tried","","9.8"],
["93","District Pho","Deepdene","Vietnamese","Pork sausage bánh mì","","","","8.8","","Tried","","9.2"],
["94","Provence Artisan Bakers","Camberwell","Bakery","Almond croissant","","","","8.3","","Tried","","8.7"],
["95","Munch Bowl 川小碗","CBD","Chinese","Sichuan crispy pork","","","","8.1","","Tried","","8.5"],
["96","BAM","Essendon","Sandwiches","Caesar toastie","","","","8.8","","Tried","","9.2"],
["97","LaManna Supermarket","Essendon Fields","Italian","Salami, hot honey pizza","","","","9.3","","Tried","","9.7"],
["98","Bakmi Lim Noodle Project QV","CBD","Indonesian","3 combination noodles","","","","8.5","","Tried","","8.9"],
["99","KL Malaysian Hawker","Doncaster","Malaysian","Curry laksa","","","","9.0","","Tried","","9.4"],
["100","Penang Flavours","Doncaster","Malaysian","Har mee","","","","8.1","","Tried","","8.5"],
["101","Ermou Gyros","Richmond","Greek","Mixed gyros","","","","","","To try","",""],
["102","Kenangan","CBD","Indonesian","Grilled beef rib with rice","","","","9.0","","Tried","","9.4"],
["103","48h Pizza e Gnocchi Bar","South Yarra","Italian","Parma pizza","","","","9.5","","Tried","","9.9"],
["104","1800 Lasagne","Thornbury","Italian","Beef and pork lasagne","","","","9.0","","Tried","","9.4"],
["105","Noi Pizzeria","Preston","Italian","Prosciutto pizza","","","","8.9","","Tried","","9.3"],
["106","Gong Gan Korean Pantry","Kew East","Korean","Galbi","","","","8.3","","Tried","","8.7"],
["107","Roll Bae","Brunswick","Bakery","Blueberry walnut cinnamon roll","","","","7.9","","Tried","","8.3"],
["108","Romo Pizza Bar","CBD","Italian","","","","","8.4","","Tried","","8.8"],
["109","Straits Cafe","Wantirna South","Malaysian","Char koay teow","","","","8.5","","Tried","","8.9"],
["110","Katsuretsu Co","CBD","Japanese","Tonkatsu","","","","8.8","","Tried","","9.2"],
["111","Chuan Wazi","CBD","Chinese","","","","","8.0","","Tried","","8.4"],
["112","Tatin","Balwyn North","Sandwiches","Chicken avo baguette","","","","8.1","","Tried","","8.5"],
["113","Teller","Brunswick East","Pub","Schnitzel special","","","","8.8","","Tried","","9.2"],
["114","San Telmo","CBD","Argentinian","","","","","","","To try","",""],
["115","Aunty’s Dumplings","Carlton","Chinese","Pan-fried pork dumplings","","","","8.8","","Tried","","9.2"],
["116","Il Caminetto","Moonee Ponds","Italian","","","","","8.0","","Tried","","8.4"],
["117","Charming Spice","Box Hill","Chinese","","","","","9.2","","Tried","","9.6"],
["118","Sourdough Kitchen","Ashburton","Bakery","Ham and cheese croissant","","","","8.8","","Tried","","9.2"],
["119","Amann Patisserie","Carlton North","Bakery","","","","","8.9","","Tried","","9.3"],
["120","Agathé Pâtisserie","South Melbourne","Bakery","","","","","9.5","","Tried","","9.9"],
["121","Calle Bakery","Carlton North","Bakery","","","","","9.6","","Tried","","10.0"],
["122","Indochine Vietnamese Restaurant","Box Hill","Vietnamese","Bun with Hanoi spring rolls","","","","8.2","","Tried","","8.6"],
["123","Palette. & Palette.atnight","North Melbourne","Dessert","Croffle","","","","8.5","","Tried","","8.9"],
["124","Marion Wine Bar","Fitzroy","Wine bar","Flatbread","","","","8.8","","Tried","","9.2"],
["125","Old Kingdom","Surrey Hills","Chinese","","","","","8.6","","Tried","","9.0"],
["126","Shanghai Red Chadstone","Chadstone","Chinese","Sheng jian bao","","","","8.9","","Tried","","9.3"],
["127","Soi 38","CBD","Thai","Crying tiger","","","","","","To try","",""],
["128","Old Beijing","CBD","Chinese","Peking duck","","","","9.4","","Tried","","9.8"],
["129","Taqueria Sin Nombre","CBD","Mexican","Carnitas taco","","","","","","To try","",""],
["130","Bar Mercado","West Melbourne","Argentinian","","","","","","","To try","",""],
["131","Demazzi","Essendon","Dessert","Sticky date","","","","9.0","","Tried","","9.4"],
["132","Mansae Korean BBQ Burwood","Burwood East","Korean","","","","","9.5","","Tried","","9.9"],
["133","France-Soir","South Yarra","French","Steak tartare","","","","8.8","","Tried","","9.2"],
["134","Seven Star Pocha","CBD","Korean","","","","","8.0","","Tried","","8.4"],
["135","Zita’s Focaccia","South Yarra","Sandwiches","Eggplant parma","","","","9.4","","Tried","","9.8"]
].map(([id,name,sub,type,dish,address,price,tip,ref,refValue,state,food,graze])=>({id,name,sub,type,dish,address,price,tip,ref,refValue,state,food,graze,note:"",value:"",trip:"",paid:"",photos:[]}))
const menus={
 "5": [
  [
   "Kon loh mee",
   "$15",
   8.5,
   ""
  ],
  [
   "Char siu in the noodles",
   "Included",
   9,
   "Ingredient"
  ],
  [
   "Herbal iced tea",
   "",
   9,
   "Drink"
  ],
  [
   "Hot teh tarik",
   "",
   8,
   "Drink"
  ],
  [
   "Char kway teow",
   "$15",
   7.5,
   ""
  ],
  [
   "Chilli crab",
   "$180 for 900 g",
   7.5,
   ""
  ],
  [
   "Roast duck",
   "",
   7.5,
   ""
  ],
  [
   "Nasi lemak",
   "$15",
   6,
   ""
  ],
  [
   "Hainanese chicken rice",
   "$15",
   5,
   ""
  ]
 ],
 "36": [
  [
   "Smash burger",
   "",
   8.1,
   ""
  ],
  [
   "Fried chicken burger",
   "",
   6.5,
   ""
  ]
 ],
 "68": [
  [
   "Beef tsukune skewers",
   "$12",
   9.2,
   ""
  ],
  [
   "Motsu nabe with wagyu",
   "$54 + $17 wagyu",
   8.6,
   ""
  ],
  [
   "Pork katsu don",
   "$24",
   8,
   ""
  ],
  [
   "Snowing cheese fried chicken",
   "$26",
   8,
   ""
  ],
  [
   "Salmon aburi roll",
   "$18",
   7.5,
   ""
  ]
 ],
 "69": [
  [
   "Hikiniku Hamburg with egg yolk",
   "$35 lunch set",
   9,
   ""
  ],
  [
   "Curry Hamburg set",
   "",
   8.5,
   ""
  ],
  [
   "Plum wine cocktail",
   "",
   8.5,
   "Drink"
  ]
 ]
}
