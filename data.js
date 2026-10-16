window.LZ_ARCADE = {
  legal: "Each serving (2 gummies) contains 150mg of caffeine. Recommended use: Do not exceed 2 gummies per day. Chew thoroughly before swallowing. Intended for healthy adults only. Food supplements are not a substitute for a varied diet and healthy lifestyle. Not recommended if you are pregnant, breastfeeding, have a medical condition or are under medical supervision, please consult with your doctor before taking this product. Excessive consumption may produce laxative effects. Not suitable for children under 18. Keep out of the reach of children.",
  ingredients: "Tapioca syrup, water, tapioca starch, pectin, sodium citrate, citric acid, malic acid, natural flavour (raspberry extract, blueberry extract, strawberry extract), monk fruit extract, natural extract (for colour).",
  mission: "We are Levelz energy and we want to bring a healthier solution to gamers who want to focus for longer and stay in-game.",
  marquee: "GAME. FOR LONGER.  ·  150MG CAFFEINE PER SERVING  ·  ZERO SUGAR  ·  VEGAN  ·  LION'S MANE  ·  L-THEANINE  ·  60 GUMMIES PER POUCH  ·  NO MESS. NO MIXING. NO CRASH.  ·  18+  ·  ",
  flavours: [
    { id:'berry', name:'Sour Mixed Berry', price:'24.99', art:'assets/product/pouch-berry-front.png',
      fruit:['assets/product/fruit-strawberry.png','assets/product/fruit-blueberry.png'],
      tagline:'Sharp. Dark. Relentless.',
      blurb:"A sharp berry hit infused with natural guarana, Lion's Mane mushroom, and a clean dose of plant-based caffeine to sharpen reflexes, enhance focus, and keep your energy steady with no crash or jitters.",
      stats:[['Focus',5],['Stamina',4],['Sourness',5],['Sweetness',2]] },
    { id:'tropical', name:'Sour Tropical Fruit', price:'24.99', art:'assets/product/pouch-tropical-front.png',
      fruit:['assets/product/fruit-pineapple.png','assets/product/fruit-orange.png'],
      tagline:'Bright. Loud. Unfair.',
      blurb:"A tangy tropical punch infused with natural guarana, Lion's Mane mushroom, and a clean dose of plant-based caffeine to sharpen reflexes, enhance focus, and keep your energy steady with no crash or jitters.",
      stats:[['Focus',5],['Stamina',4],['Sourness',4],['Sweetness',3]] }
  ],
  powerups: [
    ['Guarana extract','240mg','A clean hit of caffeine plus plant compounds for quick thinking.',5],
    ["Lion's Mane",'500mg','Helps promote focus and mental agility.',5],
    ['L-Theanine','150mg','Balances out a caffeine buzz, giving calm focus.',4],
    ['L-Tyrosine','500mg','Helps make key brain chemicals for clear thinking.',4],
    ['Choline bitartrate','150mg','Boost memory and control mood.',3],
    ['Vitamin B6','2mg',"Keeps your brains 'gearbox' running smooth.",3],
    ['Vitamin B12','5mcg','Fuels red blood cells and supports the nervous system.',3]
  ],
  crew: [
    { name:'Justin', role:'Finance & Planning', sprite:'assets/characters/crew/team-justin.png',
      bio:'Co-owner of Levelz Energy. Favourite games: Elden Ring, GTA: San Andreas and COD BO1.',
      picks:'berry', session:'Long single-player runs, 3-4 hours',
      setup:['Console + ultrawide monitor','Headset on, chat off','Two gummies at the 90-minute mark'],
      why:"Mixed Berry. It's my go-to for long Elden Ring sessions, and I like the sour kick." },
    { name:'Ian', role:'Social Media & Strategy', sprite:'assets/characters/crew/team-ian.png',
      bio:'Co-owner of Levelz Energy. Gamer at heart: my all-time favourites are Elden Ring, Halo 3, Apex Legends, and Runescape.',
      picks:'berry', session:'Ranked, back-to-back, 4–8 hours',
      setup:['PlayStation','Discord squad of three','SteelSeries headset'],
      why:"Mixed Berry. It's what I reach for on long ranked nights with the squad." },
    { name:'Fab', role:'Social Media & Data', sprite:'assets/characters/crew/team-fab.png',
      bio:'A lifelong gamer with a passion for gaming communities - my favourite multiplayer games of all time are Apex Legends, Marvel Rivals, COD BO2 and MW2.',
      picks:'tropical', session:'Multiplayer, 3–6 hours',
      setup:['Xbox','Comms always on','Gummies over coffee'],
      why:"Tropical. It's the flavour I keep coming back to for a night of Apex with the squad." },
    { name:'Ben', role:'e-Sports & Collabs', sprite:'assets/characters/crew/team-ben.png',
      bio:'Favourite games: Elden Ring, Halo: Combat Evolved and Final Fantasy Online.',
      picks:'berry', session:'MMO raids, very long',
      setup:['PC, three monitors','Raid comms + spreadsheets','One serving, no top-ups'],
      why:"Berry. Raid nights are four hours and a powdered drink means a bathroom break at the worst moment." },
    { name:'Rich', role:'Marketing & Branding', sprite:'assets/characters/crew/team-rich.png',
      bio:"I'm a PC gamer and my favourites are mainly single player but with the occasional MMO - Homeworld, Dishonored, TES: Oblivion.",
      picks:'berry', session:'Slow, methodical solo campaigns',
      setup:['PC, keyboard and mouse','Ambient soundtrack','Comms always off'],
      why:"Berry, and honestly for the flavour. Strategy games need patience rather than reflexes." }
  ],

  bundles: [
    { id:'single', label:'Single pouch', packs:1, unit:24.99, off:0, note:'1 month supply', sub:false },
    { id:'double', label:'Two pouches', packs:2, unit:24.99, off:0, note:'2 months', sub:false },
    { id:'triple', label:'Three pouches', packs:3, unit:24.99, off:0, note:'3 months', sub:false },
    { id:'sub', label:'Monthly subscription', packs:1, unit:24.99, off:0, note:'One pouch a month', sub:true }
  ],

  rewards: [
    { at:8,  code:'LEVELUP5',  off:'5%',  label:'BRONZE' },
    { at:16, code:'LEVELUP10', off:'10%', label:'SILVER' },
    { at:26, code:'LEVELUP15', off:'15%', label:'GOLD' },
    { at:40, code:'PANDAMODE', off:'20%', label:'PANDA' }
  ],

  narration: {
    shop:      "Welcome to the cabinet. Two flavours, both £24.99 a pouch. Pick a fighter.",
    bundles:   "Mix the flavours however you like.",
    arcade:    "Bamboo Hop. Tap to hop the panda through the gaps — see how far you can get.",
    powerups:  "Every gummy carries this lot. Click one and I'll explain what it actually does.",
    crew:      "The five of us. Click a face and I'll tell you what they play and which flavour they take.",
    cartAdd:   "Nice. That's in the cart — keep shopping or hit checkout when you're ready.",
    cartEmpty: "Cart's empty. That's a tragedy I can fix in two clicks.",
    checkout:  "Right, the boring bit. Nothing here is real — it's a prototype, so put in whatever you like.",
    done:      "Order placed. Go and win something."
  },
  creators: [
    ['assets/creators/marzgaming02.jpg','@marzgaming02'],
    ['assets/creators/abicoops.jpg','@abicoops'],
    ['assets/creators/trisp.jpg','@trisp'],
    ['assets/creators/northernsausage.jpg','@northernsausage'],
    ['assets/creators/thejameslife.jpg','@thejameslife'],
    ['assets/creators/depthplayscod.jpg','@depthplayscod']
  ]
};
