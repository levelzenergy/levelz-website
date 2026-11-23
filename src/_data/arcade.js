/* Shop content: flavours, power-ups, crew, bundles, narrator lines, creators.
   Ported from the old data.js. Also sent to the browser as JSON for the cart. */
export default {
  "legal": "Each serving (2 gummies) contains 150mg of caffeine. Recommended use: Do not exceed 2 gummies per day. Chew thoroughly before swallowing. Intended for healthy adults only. Food supplements are not a substitute for a varied diet and healthy lifestyle. Not recommended if you are pregnant, breastfeeding, have a medical condition or are under medical supervision, please consult with your doctor before taking this product. Excessive consumption may produce laxative effects. Not suitable for children under 18. Keep out of the reach of children.",
  "ingredients": "Tapioca syrup, water, tapioca starch, pectin, sodium citrate, citric acid, malic acid, natural flavour (fruit extracts, which differ by flavour), monk fruit extract, natural extract (for colour).",
  "mission": "We are Levelz Energy. We make sugar-free caffeine gummies for gamers who want an alternative to energy drinks.",
  "marquee": "GAME. FOR LONGER.  ·  150MG CAFFEINE PER SERVING  ·  ZERO SUGAR  ·  VEGAN  ·  GLUTEN FREE  ·  LION'S MANE  ·  L-THEANINE  ·  60 GUMMIES PER POUCH  ·  NO ARTIFICIAL COLOURS  ·  ",
  "flavours": [
    {
      "id": "berry",
      "slug": "sour-mixed-berry",
      "gtin": "5070003815807",
      "ingredients": "Tapioca syrup, water, tapioca starch, pectin, sodium citrate, citric acid, malic acid, natural flavour (raspberry extract, blueberry extract, strawberry extract), monk fruit extract, natural extract (for colour).",
      "name": "Sour Mixed Berry",
      "price": "24.99",
      "art": "/assets/product/pouch-berry-front.png",
      "fruit": [
        "/assets/product/fruit-strawberry.png",
        "/assets/product/fruit-blueberry.png"
      ],
      "tagline": "Sharp. Dark. Relentless.",
      "blurb": "A sharp berry hit with guarana, Lion's Mane and L-theanine. 150mg of caffeine per serving, zero sugar and a proper sour kick.",
      "stats": [
        [
          "Focus",
          5
        ],
        [
          "Stamina",
          4
        ],
        [
          "Sourness",
          5
        ],
        [
          "Sweetness",
          2
        ]
      ]
    },
    {
      "id": "tropical",
      "slug": "sour-tropical-fruit",
      "gtin": "5070003815814",
      "ingredients": "Tapioca syrup, water, tapioca starch, pectin, sodium citrate, citric acid, malic acid, natural flavour (coconut extract, mango extract, pineapple extract, banana extract, lychee extract, dragon fruit extract), monk fruit extract, natural extract (for colour).",
      "name": "Sour Tropical Fruit",
      "price": "24.99",
      "art": "/assets/product/pouch-tropical-front.png",
      "fruit": [
        "/assets/product/fruit-pineapple.png",
        "/assets/product/fruit-orange.png"
      ],
      "tagline": "Bright. Loud. Unfair.",
      "blurb": "A tangy tropical punch with guarana, Lion's Mane and L-theanine. 150mg of caffeine per serving and zero sugar.",
      "stats": [
        [
          "Focus",
          5
        ],
        [
          "Stamina",
          4
        ],
        [
          "Sourness",
          4
        ],
        [
          "Sweetness",
          3
        ]
      ]
    }
  ],
  "powerups": [
    [
      "Guarana extract",
      "240mg",
      "Gives 60mg of the 150mg of caffeine in a serving.",
      5
    ],
    [
      "Lion's Mane",
      "500mg",
      "A mushroom extract popular in gaming supplements.",
      5
    ],
    [
      "L-Theanine",
      "150mg",
      "The green tea amino acid, matched one-to-one with the caffeine.",
      4
    ],
    [
      "L-Tyrosine",
      "500mg",
      "An amino acid found in protein-rich foods.",
      4
    ],
    [
      "Choline bitartrate",
      "150mg",
      "A nutrient found in eggs and soya beans.",
      3
    ],
    [
      "Vitamin B6",
      "2mg",
      "Contributes to normal psychological function.",
      3
    ],
    [
      "Vitamin B12",
      "5mcg",
      "Contributes to the reduction of tiredness and fatigue.",
      3
    ]
  ],
  "crew": [
    {
      "name": "Justin",
      "role": "Finance & Planning",
      "sprite": "/assets/characters/crew/team-justin.webp",
      "bio": "Co-owner of Levelz Energy. Favourite games: Elden Ring, GTA: San Andreas and COD BO1.",
      "picks": "berry",
      "session": "Long single-player runs, 3-4 hours",
      "setup": [
        "Console + ultrawide monitor",
        "Headset on, chat off",
        "Two gummies at the 90-minute mark"
      ],
      "why": "Mixed Berry. It's my go-to for long Elden Ring sessions, and I like the sour kick."
    },
    {
      "name": "Ian",
      "role": "Social Media & Strategy",
      "sprite": "/assets/characters/crew/team-ian.webp",
      "bio": "Co-owner of Levelz Energy. Gamer at heart: my all-time favourites are Elden Ring, Halo 3, Apex Legends, and Runescape.",
      "picks": "berry",
      "session": "Ranked, back-to-back, 4–8 hours",
      "setup": [
        "PlayStation",
        "Discord squad of three",
        "SteelSeries headset"
      ],
      "why": "Mixed Berry. It's what I reach for on long ranked nights with the squad."
    },
    {
      "name": "Fab",
      "role": "Social Media & Data",
      "sprite": "/assets/characters/crew/team-fab.webp",
      "bio": "A lifelong gamer with a passion for gaming communities - my favourite multiplayer games of all time are Apex Legends, Marvel Rivals, COD BO2 and MW2.",
      "picks": "tropical",
      "session": "Multiplayer, 3–6 hours",
      "setup": [
        "Xbox",
        "Comms always on",
        "Gummies over coffee"
      ],
      "why": "Tropical. It's the flavour I keep coming back to for a night of Apex with the squad."
    },
    {
      "name": "Ben",
      "role": "e-Sports & Collabs",
      "sprite": "/assets/characters/crew/team-ben.webp",
      "bio": "Favourite games: Elden Ring, Halo: Combat Evolved and Final Fantasy Online.",
      "picks": "berry",
      "session": "MMO raids, very long",
      "setup": [
        "PC, three monitors",
        "Raid comms + spreadsheets",
        "One serving, no top-ups"
      ],
      "why": "Berry. Raid nights are four hours and a powdered drink means a bathroom break at the worst moment."
    },
    {
      "name": "Rich",
      "role": "Marketing & Branding",
      "sprite": "/assets/characters/crew/team-rich.webp",
      "bio": "I'm a PC gamer and my favourites are mainly single player but with the occasional MMO - Homeworld, Dishonored, TES: Oblivion.",
      "picks": "tropical",
      "session": "Slow, methodical solo campaigns",
      "setup": [
        "PC, keyboard and mouse",
        "Ambient soundtrack",
        "Comms always off"
      ],
      "why": "Tropical, and honestly for the flavour. Strategy games need patience rather than reflexes."
    }
  ],
  "bundles": [
    {
      "id": "single",
      "label": "Single pouch",
      "packs": 1,
      "unit": 24.99,
      "off": 0,
      "note": "1 month supply",
      "sub": false
    },
    {
      "id": "double",
      "label": "Two pouches",
      "packs": 2,
      "unit": 24.99,
      "off": 0,
      "note": "2 months",
      "sub": false
    },
    {
      "id": "triple",
      "label": "Three pouches",
      "packs": 3,
      "unit": 24.99,
      "off": 0,
      "note": "3 months",
      "sub": false
    },
    {
      "id": "sub",
      "label": "Monthly subscription",
      "packs": 1,
      "unit": 24.99,
      "off": 0,
      "note": "One pouch a month",
      "sub": true
    }
  ],
  "narration": {
    "shop": "Welcome to the cabinet. Two flavours, both £24.99 a pouch. Pick a fighter.",
    "bundles": "Mix the flavours however you like.",
    "arcade": "This is my game. Tap to hop me through the bamboo — let's see how far you can get.",
    "powerups": "Every gummy carries this lot. Click one and I'll explain what it actually does.",
    "crew": "The five of us. Click a face and I'll tell you what they play and which flavour they take.",
    "cartAdd": "Nice. That's in the basket — keep shopping or hit checkout when you're ready.",
    "cartEmpty": "Basket's empty. That's a tragedy I can fix in two clicks.",
    "done": "Order placed. Go and win something."
  }
};
